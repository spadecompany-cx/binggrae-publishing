/* =========================================================
   공통 — 스토리 사진 등장(iris 원형 · mshape 아래→위) 합성 처리
   - 기존: clip-path 트랜지션 → 매 프레임 큰 사진 전체를 다시 그림(타일 단위 래스터)
     → 실제 GPU(레티나)에서 타일이 늦게 채워지며 폴라로이드 안착 즈음 사진이 '잘린 듯' 보임
   - 변경: 같은 모양·타이밍·이징을 transform만으로 재현 (다시 그리기 없음)
       iris  : 원형 창(border-radius 50% + overflow hidden)을 scale로 키우고, 안쪽 사진은 역보정해 제자리 유지
       mshape: 창을 아래에서 위로 이동, 안쪽 사진은 반대로 이동해 제자리 유지
   - 종료 후 값을 바꾸지 않음(최종 상태 = 원본과 동일) · 모션 줄이기 환경은 기존 CSS(정적) 그대로
   - 페이지 스크립트가 붙이는 .is-in 을 감지해 시작 (페이지별 등장 시점·조건 변경 없음)
   ========================================================= */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = Array.from(document.querySelectorAll('[data-iris]'));
  if (!els.length) return;

  // CSS cubic-bezier(.65,0,.35,1) 과 동일한 곡선
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t;
    const sy = (t) => ((ay * t + by) * t + cy) * t;
    const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const e = sx(t) - x; const d = dx(t); if (Math.abs(e) < 1e-6 || !d) break; t -= e / d; }
      return sy(Math.min(1, Math.max(0, t)));
    };
  }
  const ease = bezier(0.65, 0, 0.35, 1);

  const items = [];
  els.forEach((box) => {
    const kind = box.classList.contains('iris') ? 'iris' : box.classList.contains('mshape') ? 'shape' : null;
    if (!kind) return;
    const clip = document.createElement('span');
    const inner = document.createElement('span');
    clip.className = 'reveal-clip'; inner.className = 'reveal-inner';
    while (box.firstChild) inner.appendChild(box.firstChild);
    clip.appendChild(inner); box.appendChild(clip);
    box.classList.add('is-cmp', kind === 'iris' ? 'is-cmp-iris' : 'is-cmp-shape');
    const it = { box, clip, inner, kind, p: box.classList.contains('is-in') ? 1 : 0, raf: 0, t0: 0, dur: kind === 'iris' ? 1300 : 1200 };
    items.push(it);
  });
  if (!items.length) return;

  // 박스 크기 기준 기하값 (리사이즈·브레이크포인트 변경 시 재계산)
  function geo(it) {
    const w = it.box.clientWidth; const h = it.box.clientHeight;
    it.w = w; it.h = h;
    it.inner.style.width = w + 'px'; it.inner.style.height = h + 'px';
    if (it.kind === 'iris') {
      // clip-path: circle(0% at 50% 55%) → circle(75% at 50% 50%) · % 반지름 기준 = √((w²+h²)/2)
      it.R = 0.75 * Math.sqrt((w * w + h * h) / 2);
      it.clip.style.width = it.clip.style.height = (2 * it.R) + 'px';
    } else {
      // clip-path: inset(100% 0 0 0) → inset(-2% 0 0 0): 창 = 박스 위 2% 확장 영역
      it.top = -0.02 * h;
      it.clip.style.width = w + 'px'; it.clip.style.height = (h - it.top) + 'px';
    }
  }
  function apply(it) {
    const p = ease(it.p);
    if (it.kind === 'iris') {
      const s = Math.max(p, 0.0005);
      const cx = it.w * 0.5; const cy = it.h * (0.55 - 0.05 * p);
      it.clip.style.transform = `translate(${(cx - it.R).toFixed(3)}px, ${(cy - it.R).toFixed(3)}px) scale(${s.toFixed(5)})`;
      it.inner.style.transform = `translate(${(it.R - cx / s).toFixed(3)}px, ${(it.R - cy / s).toFixed(3)}px) scale(${(1 / s).toFixed(5)})`;
    } else {
      const H = it.h - it.top; // 창 높이
      const d = (1 - p) * H; // 창이 아래로 내려가 있는 거리 (0이면 완전히 열림)
      it.clip.style.transform = `translateY(${(it.top + d).toFixed(3)}px)`;
      it.inner.style.transform = `translateY(${(-it.top - d).toFixed(3)}px)`;
    }
  }
  function play(it) {
    if (it.raf || it.p >= 1) return;
    it.t0 = performance.now() - it.p * it.dur;
    const step = (now) => {
      it.p = Math.min(1, (now - it.t0) / it.dur);
      apply(it);
      it.raf = it.p < 1 ? requestAnimationFrame(step) : 0;
    };
    it.raf = requestAnimationFrame(step);
  }

  items.forEach((it) => { geo(it); apply(it); });
  const mo = new MutationObserver((ms) => ms.forEach((m) => {
    const it = items.find((x) => x.box === m.target);
    if (it && it.box.classList.contains('is-in')) play(it);
  }));
  items.forEach((it) => { mo.observe(it.box, { attributes: true, attributeFilter: ['class'] }); if (it.box.classList.contains('is-in')) play(it); });

  let rq = 0;
  const relayout = () => { rq = 0; items.forEach((it) => { geo(it); apply(it); }); };
  window.addEventListener('resize', () => { if (!rq) rq = requestAnimationFrame(relayout); });
  window.addEventListener('load', () => { if (!rq) rq = requestAnimationFrame(relayout); });
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!rq) rq = requestAnimationFrame(relayout); }); items.forEach((it) => ro.observe(it.box)); }
})();
