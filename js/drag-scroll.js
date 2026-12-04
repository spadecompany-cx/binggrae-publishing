/* =========================================================
   공통 — 모바일 가로 스크롤 탭·칩: 마우스 드래그 스와이프 + 2뎁스 탭 우측 확장 + 선택 탭 시작 정렬
   (모든 페이지 공통 · ≤1023px에서만 동작, PC 레이아웃·동작에는 영향 없음)

   1) 드래그 스와이프
      · 터치는 브라우저 기본 스와이프 그대로, 마우스(PC 좁은 창·PT 시연 목업)는 끌어서 넘김
      · 내용이 넘칠 때만 동작 / 4px 이상 움직였을 때만 드래그로 판단 → 그 뒤 손을 뗀 탭은 클릭되지 않음
      · 캐러셀([data-track])은 자체 드래그가 있어 대상에서 제외
   2) 2뎁스 탭 우측 확장 (.nsub · .ctabs)
      · 탭이 콘텐츠 폭을 넘치면 탭 줄과 밑줄을 화면 오른쪽 끝까지 연장(is-overflow) → 잘린 탭이 가장자리까지 보임
      · 콘텐츠 폭 안에 다 들어오는 경우는 기존 그대로
   3) Active Tab Auto Scroll (window.BGTabAlign.align)
      · 첫 탭: 처음 위치(좌측 콘텐츠 여백) / 중간 탭: 첫 탭 자리로 시작 정렬
      · 끝 쪽 탭: 최대 스크롤 범위까지만 이동 → 마지막 탭은 우측 끝이 콘텐츠 우측 여백에 맞고 이전 탭들이 함께 보임
      · 후행 여백을 추가하지 않음(빈 공간 없음)
      · 280ms ease-out(감속만, 오버슈트 없음) → 끝에서 정확한 값으로 고정 · 이동 중 스냅 해제로 떨림 방지
      · 사용자가 손대면(드래그·휠·터치) 즉시 중단 / 가로 스크롤만 제어(페이지 세로 위치 불변)
      · 내용이 넘치지 않거나 PC 폭이면 false 반환 → 각 페이지의 기존 동작 유지
   ※ 페이지 스크립트보다 먼저 불러와야 함 (초기화 시 BGTabAlign 사용)
   ========================================================= */
(function () {
  'use strict';

  const mq = window.matchMedia('(max-width: 1023px)');
  const DRAG_SEL = '.chips__scroll, .btabs__scroll, .pills, .ncat, .nsub, .cpills, .ctabs__list';
  const root = document.documentElement;

  /* ---------------- 1) 마우스 드래그 스와이프 ---------------- */
  let el = null; let pid = null; let sx = 0; let sl = 0; let moved = false;

  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !mq.matches) return;
    const t = e.target.closest && e.target.closest(DRAG_SEL);
    if (!t || t.closest('[data-track]') || t.scrollWidth <= t.clientWidth + 1) return;
    el = t; pid = e.pointerId; sx = e.clientX; sl = t.scrollLeft; moved = false;
  });

  document.addEventListener('pointermove', (e) => {
    if (!el || e.pointerId !== pid) return;
    const dx = e.clientX - sx;
    if (!moved) {
      if (Math.abs(dx) <= 4) return;
      moved = true;
      root.classList.add('is-drag-scroll');
      el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto';
      try { el.setPointerCapture(pid); } catch (err) { /* noop */ }
    }
    el.scrollLeft = sl - dx;
  });

  const end = () => {
    if (!el) return;
    el.style.scrollSnapType = ''; el.style.scrollBehavior = '';
    el = null; pid = null;
    root.classList.remove('is-drag-scroll');
    if (moved) setTimeout(() => { moved = false; }, 0); // 바로 이어지는 click만 막고 해제
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);

  // 드래그 직후 손을 뗀 탭이 선택되지 않도록 (캡처 단계에서 차단)
  document.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener('dragstart', (e) => { if (mq.matches && e.target.closest && e.target.closest(DRAG_SEL)) e.preventDefault(); });

  /* ---------------- 3) 선택 탭 시작 정렬 (Snap to Start) ---------------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DUR = 280;
  const anims = new Map();      // scroller → { raf, to }
  const lastTab = new Map();    // scroller → 마지막으로 정렬한 탭 (리사이즈·탭 목록 변경 시 재정렬)
  const bound = new WeakSet();
  const relLeft = (sc, el) => el.getBoundingClientRect().left - sc.getBoundingClientRect().left - sc.clientLeft + sc.scrollLeft;
  const siblingsOf = (tab) => Array.from(tab.parentElement.children).filter((c) => c.tagName === tab.tagName && !/__ind\b/.test(c.className) && c.offsetWidth > 0);

  function cancelAnim(sc) {
    const a = anims.get(sc);
    if (!a) return;
    cancelAnimationFrame(a.raf); anims.delete(sc);
    sc.style.scrollSnapType = ''; sc.style.scrollBehavior = '';
  }
  // 목표 = 선택 탭을 첫 탭 자리로 옮기는 거리, 0 ~ 최대 스크롤 범위로 제한 (넘치지 않는 줄은 null)
  function targetX(sc, tab, items) {
    sc.style.paddingRight = ''; // 이전 버전의 후행 여백 잔여분 제거
    const max = sc.scrollWidth - sc.clientWidth;
    if (max <= 1) return null;
    return Math.max(0, Math.min(max, Math.round(relLeft(sc, tab) - relLeft(sc, items[0]))));
  }
  function scrollToX(sc, x, smooth) {
    cancelAnim(sc);
    const x0 = sc.scrollLeft;
    if (!smooth || reduce.matches || Math.abs(x - x0) < 1) { sc.scrollLeft = x; return; }
    sc.style.scrollSnapType = 'none'; sc.style.scrollBehavior = 'auto';
    const t0 = performance.now();
    const a = { raf: 0, to: x };
    const step = (t) => {
      const k = Math.min(1, (t - t0) / DUR);
      const e = 1 - Math.pow(1 - k, 3); // easeOutCubic: 감속만, 목표를 넘지 않음
      sc.scrollLeft = x0 + (a.to - x0) * e;
      if (k < 1) { a.raf = requestAnimationFrame(step); return; }
      sc.scrollLeft = a.to; // 정확한 위치에 정착
      anims.delete(sc); sc.style.scrollSnapType = ''; sc.style.scrollBehavior = '';
    };
    a.raf = requestAnimationFrame(step);
    anims.set(sc, a);
  }
  function align(sc, tab, opts) {
    if (!sc || !tab || !mq.matches) return false;
    const items = siblingsOf(tab);
    const x = items.length ? targetX(sc, tab, items) : null;
    if (x == null) { lastTab.delete(sc); return false; }
    lastTab.set(sc, tab);
    scrollToX(sc, x, !opts || opts.smooth !== false);
    if (!bound.has(sc)) { bound.add(sc); sc.addEventListener('pointerdown', () => cancelAnim(sc), { passive: true }); }
    return true;
  }
  // 탭 목록·폭이 바뀌면 마지막 정렬 탭 기준으로 다시 맞춤 (애니메이션 중이면 목표만 갱신)
  function realign(sc) {
    const tab = lastTab.get(sc);
    if (!tab || !tab.isConnected || !mq.matches) return;
    const x = targetX(sc, tab, siblingsOf(tab));
    if (x == null) return;
    const a = anims.get(sc);
    if (a) a.to = x; else sc.scrollLeft = x;
  }
  // 사용자 조작 시 진행 중인 자동 이동 중단
  ['wheel', 'touchstart'].forEach((type) => document.addEventListener(type, (e) => {
    anims.forEach((a, sc) => { if (sc.contains(e.target)) cancelAnim(sc); });
  }, { passive: true }));
  window.addEventListener('resize', () => { lastTab.forEach((t, sc) => realign(sc)); });
  mq.addEventListener('change', () => { lastTab.forEach((t, sc) => cancelAnim(sc)); lastTab.clear(); });
  window.BGTabAlign = { align, realign, enabled: () => mq.matches };

  /* ---------------- 2) 2뎁스 탭 우측 확장 ---------------- */
  // [밑줄을 가진 요소, 실제 스크롤되는 탭 줄]
  const pairs = [];
  document.querySelectorAll('.nsub').forEach((n) => pairs.push([n, n]));
  document.querySelectorAll('.ctabs').forEach((c) => { const l = c.querySelector('.ctabs__list'); if (l) pairs.push([c, l]); });
  if (!pairs.length) return;

  function update() {
    pairs.forEach(([box, list]) => {
      if (!mq.matches) { box.classList.remove('is-overflow'); return; }
      const was = box.classList.contains('is-overflow');
      if (was) box.classList.remove('is-overflow'); // 확장 전(콘텐츠 폭) 기준으로 측정
      const over = list.scrollWidth > list.clientWidth + 1;
      box.classList.toggle('is-overflow', over);
      realign(list);
      if (over !== was) list.dispatchEvent(new Event('scroll')); // 인디케이터 위치 재계산
    });
  }
  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  update();
  window.addEventListener('load', schedule);
  window.addEventListener('resize', schedule);
  mq.addEventListener('change', schedule);
  if (document.fonts) document.fonts.ready.then(schedule);
  // 1뎁스 선택에 따라 2뎁스 탭이 다시 그려지면 재측정
  const mo = new MutationObserver(schedule);
  pairs.forEach(([, list]) => mo.observe(list, { childList: true }));
})();
