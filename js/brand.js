/* =========================================================
   Binggrae 주력 브랜드(바나나맛우유) — Interaction (Vanilla JS)
   INTERACTION_SPEC.md 기준
   모듈: hero / sticky tabs(scroll-spy) / story(밴드·점선·아이리스·형광펜) /
         timeline / features / nutrition(맛 전환·숫자 롤) / carousel(미디어·다른 브랜드) /
         recipe(masonry·더보기) / faq(아코디언)
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, mqMobile, mqReduce, isMobile, revealObserver } = window.BG;
  const root = document.documentElement;

  /* 한 번만 실행되는 진입 감지 */
  function onEnter(el, cb, margin) { window.BG.onEnter(el, cb, margin); } // 공통(layout.js): 최초 뷰포트·리사이즈 판정 포함

  /* ================= Hero: 포커스 인 → 라인 마스크 → 스티커 부착 ================= */
  const hero = $('[data-bhero]');
  const heroImg = $('.bh__bg img', hero);
  const startHero = () => hero.classList.add('is-loaded');
  // 스티커 Stamp-in 종료 후 정적 상태로 고정 (Hover 흔들림 이후 재생 방지)
  const sticker = $('.bh__sticker', hero);
  if (sticker) sticker.addEventListener('animationend', (e) => { if (e.animationName === 'stickerStamp') sticker.classList.add('is-stamped'); });
  if (heroImg.complete) requestAnimationFrame(startHero);
  else { heroImg.addEventListener('load', startHero, { once: true }); setTimeout(startHero, 1500); }

  /* ================= Sticky tabs + scroll-spy ================= */
  const tabsNav = $('[data-btabs]');
  const tabsScroll = $('[data-btabs-scroll]');
  const tabs = $$('.btab', tabsNav);
  const ind = $('[data-btabs-ind]');
  const sections = tabs.map((t) => document.getElementById(t.hash.slice(1)));
  let current = 0;
  let spyLock = 0;

  function moveInd(animate = true) {
    const t = tabs[current];
    ind.style.transition = animate ? '' : 'none';
    ind.style.width = t.offsetWidth + 'px';
    ind.style.transform = `translateX(${t.parentElement.offsetLeft}px)`;
    if (!animate) { ind.offsetWidth; ind.style.transition = ''; }
  }
  function setActive(i, animate = true) {
    if (i === current && animate) return;
    tabs[current].classList.remove('is-active'); tabs[current].removeAttribute('aria-current');
    current = i;
    tabs[i].classList.add('is-active'); tabs[i].setAttribute('aria-current', 'true');
    moveInd(animate);
    // 모바일: 활성 탭을 첫 번째 탭 위치로 시작 정렬 (공통 js/drag-scroll.js) · PC·미지원 시 기존 중앙 정렬
    if (window.BGTabAlign && BGTabAlign.align(tabsScroll, tabs[i].parentElement, { smooth: animate })) { /* 시작 정렬 */ }
    else if (tabsScroll.scrollWidth > tabsScroll.clientWidth) {
      const t = tabs[i];
      tabsScroll.scrollTo({ left: t.parentElement.offsetLeft - (tabsScroll.clientWidth - t.offsetWidth) / 2, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    }
  }
  const stickOffset = () => tabsNav.getBoundingClientRect().height + (isMobile() ? 0 : 8);
  tabs.forEach((t, i) => t.addEventListener('click', (e) => {
    e.preventDefault();
    const sec = sections[i];
    // 탭을 누르면 헤더가 숨겨지는 방향(아래)으로 이동하는 경우가 대부분 → 탭 높이만 보정
    const y = sec.getBoundingClientRect().top + window.scrollY - stickOffset() + 1;
    setActive(i);
    spyLock = performance.now() + 900;
    window.scrollTo({ top: y, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', t.hash);
  }));
  function spy() {
    tabsNav.classList.toggle('is-stuck', tabsNav.getBoundingClientRect().top <= parseFloat(getComputedStyle(tabsNav).top) + 1);
    if (performance.now() < spyLock) return;
    // 활성 기준선 — PC: 탭 높이 + 화면 25% / 모바일: 고정 탭 바로 아래 + 60px (이전 섹션 본문이 탭 아래로 지나간 뒤 전환)
    const line = isMobile() ? tabsNav.getBoundingClientRect().bottom + 60 : stickOffset() + window.innerHeight * 0.25;
    let idx = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) idx = i; });
    // 모바일: 페이지 끝에 닿으면 화면에 들어온 마지막 섹션 활성 (짧은 마지막 섹션이 기준선까지 못 올라오는 경우)
    if (isMobile() && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top < window.innerHeight) idx = Math.max(idx, i); });
    }
    setActive(idx);
  }
  moveInd(false);
  window.addEventListener('resize', () => moveInd(false));
  document.fonts && document.fonts.ready.then(() => moveInd(false));

  /* ================= Story: 타이포 밴드 / 병 / 점선 / 아이리스 / 형광펜 ================= */
  const band = $('[data-band]');
  onEnter(band, (el) => el.classList.add('is-in'), '0px 0px -25% 0px');
  // 밴드 아이콘 플로팅·트윙클(무한 반복)은 화면에 보일 때만 재생
  if (band) new IntersectionObserver(([en]) => band.classList.toggle('is-off', !en.isIntersecting)).observe(band);
  const bottle = $('[data-bottle]');
  /* Bottle float (Soft Floating Motion): 등장 트랜지션(0.3s 지연 + 1.2s)이 끝난 뒤 플로팅 시작, 뷰포트 밖에서는 일시 정지 */
  if (bottle && !mqReduce.matches) {
    const bottleImg = $('img', bottle);
    const startFloat = () => bottle.classList.add('is-floating');
    bottleImg.addEventListener('transitionend', (e) => { if (e.propertyName === 'translate') startFloat(); });
    onEnter(band, () => setTimeout(startFloat, 1600), '0px 0px -25% 0px'); // transitionend 누락 대비
    new IntersectionObserver(([en]) => bottle.classList.toggle('is-paused', !en.isIntersecting)).observe(bottle);
  }
  const dotlines = $$('[data-dotline]');
  const srows = $('.srows');
  const moClip = $('.srows__line-mo-clip');
  const moImg = moClip && moClip.firstElementChild;
  $$('[data-iris]').forEach((el) => onEnter(el, (e) => e.classList.add('is-in'), '0px 0px -15% 0px'));
  $$('.srow__text').forEach((el) => onEnter(el, (e) => e.classList.add('is-hl'), '0px 0px -30% 0px'));

  function updateStory() {
    const vh = window.innerHeight;
    // 병: 스크롤 연동 이동·회전은 Soft Floating Motion으로 대체 (아래 Bottle float 참고)
    // 점선: 화면 기준선(높이 65%)이 지나간 만큼 목표값 설정 → 실제 그리기는 drawLoop에서 천천히 따라감
    if (mqReduce.matches) { drawTarget = 1; drawCur = 1; applyDraw(); return; }
    let t;
    if (!isMobile() && linePath) {
      // PC: 경로 길이 기준 — 기준선(화면 65%)보다 처음 아래로 내려가는 지점까지만 그림
      const lr = lineSvg.getBoundingClientRect();
      const y = (vh * 0.65 - lr.top) * (LINE_H / lr.height);
      let i = 0; while (i < lineMaxY.length && lineMaxY[i] <= y) i++;
      t = i / (lineMaxY.length - 1 || 1);
    } else {
      const line = dotlines.find((d) => d.offsetParent) || dotlines[0];
      const lr = line.getBoundingClientRect();
      t = (vh * 0.65 - lr.top) / lr.height;
    }
    // 스크롤 위치에 선형으로 연동(레퍼런스: ScrollMagic scrub, Linear) — 내리면 그려지고 올리면 되감김
    drawTarget = Math.min(1, Math.max(0, t));
    if (!drawRaf) drawRaf = requestAnimationFrame(drawLoop);
  }

  // PC 점선(Figma 원본 경로): 길이를 따라 펜으로 긋듯 표시 — 마스크 경로의 dashoffset으로 제어
  const lineSvg = $('[data-dotline-path]');
  const linePath = lineSvg && $('.srows__line-reveal', lineSvg);
  const LINE_H = 2252.26;
  let lineLen = 0; const lineMaxY = [];
  if (linePath) {
    lineLen = linePath.getTotalLength();
    linePath.style.strokeDasharray = `${lineLen} ${lineLen}`;
    let maxY = -Infinity;
    for (let k = 0; k <= 240; k++) { maxY = Math.max(maxY, linePath.getPointAtLength((lineLen * k) / 240).y); lineMaxY.push(maxY); }
  }
  // 점선 구간 분할 드로잉 (2026-12-03 · 마스크 없는 방식)
  // 단일 마스크(굵기 12)는 교차 지점에서 나중에 그려질 점선 조각까지 미리 드러냈고, 구간별 마스크는 스크롤 중 매 프레임 큰 마스크를
  // 다시 그려 깜빡임이 생겼음 → 원본 경로를 베지어 구간별 Path로 나누고, 마스크 없이 각 구간의 stroke-dasharray만으로 그림
  //   · 그려진 길이까지만 원본 대시 패턴(6 8)을 만들고 나머지는 긴 공백 → 아직 도달 전 점선·교차 구간은 노출되지 않음
  //   · 구간별 dashoffset = 앞 구간 누적 길이(패턴 위상) → 이음매에서 대시 간격이 끊기지 않음
  //   · 투명도는 그룹으로 옮겨 이음매·교차점에서 점이 겹쳐 진해지지 않게 함 (색·두께·간격·곡률 동일)
  // 3차 베지어를 약 120px 이하 조각들로 분할(de Casteljau) → 그리는 동안 다시 그려지는 영역이 작아져 섬네일 깜빡임 방지 (2026-12-03)
  function splitCubic(p0, n) {
    let P = [p0[0], p0[1], n[0], n[1], n[2], n[3], n[4], n[5]];
    const est = Math.hypot(P[2] - P[0], P[3] - P[1]) + Math.hypot(P[4] - P[2], P[5] - P[3]) + Math.hypot(P[6] - P[4], P[7] - P[5]);
    const k = Math.max(1, Math.ceil(est / 120));
    const out = [];
    for (let i = k; i >= 1; i--) {
      const t = 1 / i;
      const L = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const a = [P[0], P[1]], b = [P[2], P[3]], c = [P[4], P[5]], d = [P[6], P[7]];
      const ab = L(a, b), bc = L(b, c), cd = L(c, d), abc = L(ab, bc), bcd = L(bc, cd), m = L(abc, bcd);
      const f = (v) => +v.toFixed(2);
      out.push(`M ${f(a[0])} ${f(a[1])} C ${f(ab[0])} ${f(ab[1])} ${f(abc[0])} ${f(abc[1])} ${f(m[0])} ${f(m[1])}`);
      P = [m[0], m[1], bcd[0], bcd[1], cd[0], cd[1], d[0], d[1]];
    }
    return out;
  }
  const DASH = [6, 8]; const DASH_P = DASH[0] + DASH[1];
  function dashUpTo(phase, shown, len) {
    const end = phase + shown; const arr = []; let pos = 0; let k = 0;
    while (pos < end) {
      const w = Math.min(DASH[k % 2], end - pos);
      if (k % 2 === 0 && w < 0.05) break; // 길이 0 대시(라운드 캡 점) 방지
      arr.push(+w.toFixed(2)); pos += w; k++;
    }
    if (arr.length % 2 === 0) arr[arr.length - 1] += len + DASH_P; else arr.push(len + DASH_P);
    return arr.join(' ');
  }
  const lineSegs = [];
  let segTotal = 0;
  if (linePath) {
    const NS = 'http://www.w3.org/2000/svg';
    const srcPath = $('.srows__line-path', lineSvg);
    const srcMask = $('mask', lineSvg);
    const parts = srcPath.getAttribute('d').trim().split(/\s*C\s*/);
    let prev = parts[0].replace(/^M\s*/, '').trim().split(/[\s,]+/).map(Number);
    const segD = parts.slice(1).flatMap((seg) => {
      const n = seg.trim().split(/[\s,]+/).map(Number);
      const pieces = splitCubic(prev, n); // 긴 곡선은 짧은 조각으로
      prev = n.slice(4, 6);
      return pieces;
    });
    // 원본 경로(groups) 하나를 구간 Path 묶음으로 교체 — 원본의 clip/mask 등 속성은 그룹에 그대로 유지
    const splitInto = (src, keepOpacity) => {
      const g = document.createElementNS(NS, 'g');
      [...src.attributes].forEach((at) => { if (!['d', 'mask', 'class', 'stroke-dasharray', 'stroke-opacity'].includes(at.name) || (at.name === 'mask' && at.value !== `url(#${srcMask.id})`)) g.setAttribute(at.name, at.value); });
      if (keepOpacity && src.getAttribute('stroke-opacity')) g.setAttribute('opacity', src.getAttribute('stroke-opacity'));
      const paths = segD.map((d) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.style.visibility = 'hidden';
        g.appendChild(p); return p;
      });
      src.replaceWith(g);
      return paths;
    };
    const backPaths = splitInto(srcPath, true);
    segD.forEach((d, i) => {
      const len = backPaths[i].getTotalLength();
      lineSegs.push({ paths: [backPaths[i]], start: segTotal, phase: segTotal % DASH_P, len, shown: -1 });
      segTotal += len;
    });
    // 섬네일 위 화이트 점선(.srows__front): 같은 원본 마스크를 쓰던 그룹 → 마스크 제거, 안의 Path도 같은 구간으로 나눠 뒤 점선과 같은 속도로 그림
    $$(`[mask="url(#${srcMask.id})"]`).forEach((g0) => {
      g0.removeAttribute('mask');
      [...g0.querySelectorAll('path')].forEach((src) => {
        const paths = splitInto(src, false);
        paths.forEach((p, i) => lineSegs[i].paths.push(p));
      });
    });
  }
  function applyLine(p) {
    // 대시 1칸(6+8) 단위로만 갱신 → 다시 그리기 최소화 (끝에서는 정확히 전체)
    const D = p >= 1 ? segTotal : Math.floor((segTotal * p) / DASH_P) * DASH_P;
    lineSegs.forEach((s) => {
      const shown = Math.min(s.len, Math.max(0, D - s.start));
      if (Math.abs(shown - s.shown) < 0.05 && !(shown === s.len && s.shown !== s.len) && !(shown === 0 && s.shown !== 0)) return;
      s.shown = shown;
      let vis = ''; let arr; let off;
      if (shown <= 0.05) vis = 'hidden';
      else if (shown >= s.len) { arr = DASH.join(' '); off = s.phase; }
      else { arr = dashUpTo(s.phase, shown, s.len); off = s.phase; }
      s.paths.forEach((el) => {
        el.style.visibility = vis;
        if (arr) { el.style.strokeDasharray = arr; el.style.strokeDashoffset = off.toFixed(2); }
      });
    });
  }
  function applyDraw() {
    // 모바일 점선: 창(clip)을 위로, 이미지를 같은 거리만큼 아래로 → 위에서부터 drawCur만큼 드러남 (transform만 변경 = 다시 그리기 없음)
    if (moClip) {
      const off = ((1 - drawCur) * 100).toFixed(3);
      moClip.style.transform = `translateY(-${off}%)`;
      moImg.style.transform = `translateY(${off}%)`;
    }
    if (lineSegs.length) applyLine(drawCur);
  }

  // 스크롤을 부드럽게 따라감: 보간(약 0.4s)으로 살짝 천천히 그려짐 · 속도 제한 없음
  let drawTarget = 0; let drawCur = 0; let drawRaf = 0; let drawT = 0;
  function drawLoop(now) {
    const dt = drawT ? Math.min((now - drawT) / 1000, 0.05) : 0.016; drawT = now;
    drawCur += (drawTarget - drawCur) * (1 - Math.pow(1 - 0.1, dt * 60));
    if (Math.abs(drawTarget - drawCur) < 0.0005) drawCur = drawTarget;
    applyDraw();
    if (drawCur !== drawTarget) drawRaf = requestAnimationFrame(drawLoop);
    else { drawRaf = 0; drawT = 0; }
  }

  /* ================= Wave divider: 주요 비주얼 섹션만 최초 진입 시 1회 펼침 (CSS에서 PC·모션 허용 환경만 동작) ================= */
  const waves = $$('.wave[data-wave="reveal"]');
  waves.forEach((el) => onEnter(el, (e) => e.classList.add('is-revealed'), '0px 0px -12% 0px'));

  /* ================= Wave divider: 스크롤 연동 물결 모핑 (전체 섹션 경계 곡선) =================
     참고: Codrops On-Scroll Path Animations — Path 형태가 스크롤에 맞춰 물결치듯 흐름
     - 화면에 보이는 동안 물결이 곡선을 따라 가로로 천천히 흐름(시간) + 스크롤하면 흐름이 빨라짐(스크롤 이동량)
     - 화면 중앙에선 잔잔하게(원본에 가까움), 아래에서 들어오거나 위로 벗어날수록 출렁임이 커짐 · 관성 보간
     - Path의 y좌표에만 사인 변위를 더함(x 고정) · 상단 경계(y=0, V0)는 고정
     - Mobile 진폭 60% / 화면 밖 곡선은 계산 안 함 / 모션 줄이기 환경에서는 원본 유지 */
  const WAVE_BASE = 0.12;    // 항상 흐르는 잔물결 진폭 (viewBox 높이 대비)
  const WAVE_AMP = 0.28;     // 화면 위·아래 가장자리에서 더해지는 출렁임
  const WAVE_SPEED = 0.7;    // 시간 흐름 속도 (rad/s)
  const WAVE_SCROLL = 0.005; // 스크롤 1px당 흐름 이동 (rad)
  const WAVE_EASE = 0.08;    // 관성(낮을수록 느리게 따라옴)
  const parsePath = (d) => (d.match(/[MCLSQHVZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || []).reduce((segs, t) => {
    if (/[a-z]/i.test(t)) segs.push({ c: t.toUpperCase(), n: [] }); else segs[segs.length - 1].n.push(+t);
    return segs;
  }, []);
  const waveSets = $$('.wave').map((wrap, i) => ({
    wrap, cur: 0, visible: false, seed: i * 1.7, // 곡선마다 위상 차이
    paths: $$('path', wrap).map((p) => {
      const vb = p.ownerSVGElement.viewBox.baseVal;
      return { p, d0: p.getAttribute('d'), w: vb.width, h: vb.height, mo: p.ownerSVGElement.classList.contains('wave__svg--mo'), segs: parsePath(p.getAttribute('d')) };
    }),
  }));
  function renderWave(o, k, phase) {
    const amp = o.h * (WAVE_BASE + WAVE_AMP * Math.min(1, Math.abs(k))) * (o.mo ? 0.6 : 1);
    const dy = (x) => amp * Math.sin((x / o.w) * Math.PI * 2 * 1.1 - phase);
    // 위로 올라가는 변위는 상단 경계(y=0)에 가까울수록 부드럽게 감쇠 → 곡선이 섹션 위로 넘어가 '일자로 잘린' 듯 보이던 현상 방지
    const move = (x, y) => { const d = dy(x); return d >= 0 ? y + d : (y * y) / (y - d); };
    let cx = 0;
    const f = (v) => +v.toFixed(2);
    const d = o.segs.map(({ c, n }) => {
      if (c === 'Z') return 'Z';
      if (c === 'H') { cx = n[n.length - 1]; return c + n.map(f).join(' '); }
      // 상단 경계(V0)는 2px 위로 겹쳐 그림 → 소수점 위치에서 섹션 경계에 생기던 1px 미만 틈(아래 섹션 배경색 일자 선) 방지
      if (c === 'V') return c + n.map((y) => f(y === 0 ? -2 : move(cx, y))).join(' ');
      const out = [];
      for (let i = 0; i < n.length; i += 2) { cx = n[i]; out.push(f(n[i]), f(n[i + 1] <= 0 ? n[i + 1] : move(n[i], n[i + 1]))); }
      return c + out.join(' ');
    }).join('');
    o.p.setAttribute('d', d);
  }
  const wavePos = (r) => Math.max(-1.2, Math.min(1.2, (r.top + r.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2)));
  let waveRaf = 0;
  let travel = window.scrollY * WAVE_SCROLL; // 스크롤 흐름(관성)
  function waveTick(t) {
    waveRaf = 0;
    if (mqReduce.matches) return;
    travel += (window.scrollY * WAVE_SCROLL - travel) * WAVE_EASE;
    const flow = (t / 1000) * WAVE_SPEED + travel;
    let any = false;
    waveSets.forEach((w) => {
      if (!w.visible) return;
      any = true;
      w.cur += (wavePos(w.wrap.getBoundingClientRect()) - w.cur) * WAVE_EASE;
      w.paths.forEach((o) => renderWave(o, w.cur, flow + w.seed + w.cur * 1.5));
    });
    if (any) waveRaf = requestAnimationFrame(waveTick); // 보이는 곡선이 있을 때만 계속 흐름
  }
  const requestWave = () => { if (!waveRaf && !mqReduce.matches) waveRaf = requestAnimationFrame(waveTick); };
  const waveIO = new IntersectionObserver((ens) => {
    ens.forEach((en) => {
      const w = waveSets.find((s) => s.wrap === en.target);
      if (en.isIntersecting && !w.visible) w.cur = wavePos(en.boundingClientRect); // 진입 시 튐 방지
      w.visible = en.isIntersecting;
    });
    requestWave();
  }, { rootMargin: '10% 0px' });
  waveSets.forEach((w) => waveIO.observe(w.wrap));
  window.addEventListener('scroll', requestWave, { passive: true });
  // 모션 줄이기로 전환되면 원본 형태로 복원
  mqReduce.addEventListener('change', () => { if (mqReduce.matches) waveSets.forEach((w) => w.paths.forEach((o) => o.p.setAttribute('d', o.d0))); else requestWave(); });

  /* ================= Brand story head: Synchronized Reveal =================
     타이틀 영역 진입 시(1회) 좌측 텍스트 Slide-up(CSS)과 우측 바나나 라인 Line Draw를 동시에 시작
     - Line Draw: Figma 원본 도형(형태·선 굵기·색·투명도 그대로)을 중심선 마스크로 가려 두고,
       마스크 선을 1200ms 동안 ease-in-out으로 그려 드러냄 → 완료 후 마스크 제거(원본 정적 상태)
     - 그리는 순서: 줄기 → 위쪽 바나나 → 왼쪽 꼭지 → 큰 바깥 곡선(한 획), 안쪽 선은 갈라지는 지점에서 함께 시작
     - 모션 줄이기 환경: 텍스트·일러스트 모두 정적 표시 */
  const storyHead = $('[data-story-head]');
  const bline = $('[data-bline]');
  if (storyHead) {
    const DRAW_MS = 1200;
    // 라인 이징: cubic-bezier(.4,0,.2,1) — 텍스트용(.22,1,.36,1)은 초반 200ms에 80%가 그려져 '그려지는' 느낌이 사라져 부드러운 ease-in-out 사용
    const bez = (x1, y1, x2, y2) => {
      const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
      const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      const sx = (t) => ((ax * t + bx) * t + cx) * t;
      const sy = (t) => ((ay * t + by) * t + cy) * t;
      return (x) => { let t = x; for (let i = 0; i < 8; i++) { const d = ((3 * ax * t + 2 * bx) * t + cx); if (Math.abs(d) < 1e-6) break; t -= (sx(t) - x) / d; } return sy(Math.max(0, Math.min(1, t))); };
    };
    const ease = bez(0.4, 0, 0.2, 1);
    let drawPrep = null;
    if (bline && !mqReduce.matches) {
      const art = $('.bline__art', bline);
      const total = parseFloat(bline.dataset.total);
      const pens = $$('.bline__pen path', bline).map((p) => {
        const L = p.getTotalLength();
        p.style.strokeDasharray = `${L} ${L + 2}`; p.style.strokeDashoffset = L;
        return { p, L, d0: parseFloat(p.dataset.d0) };
      });
      art.setAttribute('mask', 'url(#bl-mask)'); // 진입 전에는 가려 둠
      drawPrep = () => {
        const t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / DRAW_MS);
          const D = ease(k) * total;
          pens.forEach(({ p, L, d0 }) => { p.style.strokeDashoffset = L * (1 - Math.max(0, Math.min(1, (D - d0) / L))); });
          if (k < 1) requestAnimationFrame(tick); else art.removeAttribute('mask'); // 완료: 원본 정적 상태
        };
        requestAnimationFrame(tick);
      };
    }
    onEnter(storyHead, (el) => { el.classList.add('is-in'); if (drawPrep) drawPrep(); }, '0px 0px -15% 0px');
  }

  /* ================= Other brands: 스마일 일러스트 순차 드로잉 =================
     진입 시(1회) 스마일 곡선이 왼→오로 그려진 뒤 별(*) 팔이 중심에서 바깥으로 하나씩 그려짐 (전체 1.6s)
     원본 도형(형태·색·투명도)은 그대로 두고 중심선 마스크로 드러냄 → 완료 후 마스크 제거 · 모션 줄이기: 정적 */
  const smileSvg = $('[data-smile-draw]');
  if (smileSvg && !mqReduce.matches) {
    const art = $('.bother__smile-art', smileSvg);
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const pens = $$('mask path', smileSvg).map((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L} ${L + 2}`; p.style.strokeDashoffset = L;
      return { p, L, t0: parseFloat(p.dataset.t0), t1: parseFloat(p.dataset.t1) };
    });
    art.setAttribute('mask', 'url(#smile-mask)');
    const DUR = 1600;
    onEnter(smileSvg, () => {
      const start = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - start) / DUR);
        pens.forEach(({ p, L, t0, t1 }) => { const q = Math.max(0, Math.min(1, (k - t0) / (t1 - t0))); p.style.strokeDashoffset = L * (1 - ease(q)); });
        if (k < 1) requestAnimationFrame(tick); else art.removeAttribute('mask');
      };
      requestAnimationFrame(tick);
    }, '0px 0px -20% 0px');
  }

  /* ================= Timeline ================= */
  // 왼쪽(1974)부터 최신(2025)까지 순차 등장 — 타이밍은 CSS(--tl-start / --tl-step), 종료 후 Hover 활성
  onEnter($('[data-timeline] .tl'), (el) => {
    el.classList.add('is-in');
    const cs = getComputedStyle(el);
    const total = mqReduce.matches ? 0 : (parseFloat(cs.getPropertyValue('--tl-start')) + parseFloat(cs.getPropertyValue('--tl-step')) * 4 + 0.8) * 1000;
    setTimeout(() => el.classList.add('is-settled'), total);
    // 2025 링 깜빡임(무한 반복)은 화면에 보일 때만 재생
    new IntersectionObserver(([en]) => el.classList.toggle('is-off', !en.isIntersecting)).observe(el);
  }, '0px 0px -25% 0px');

  /* ================= Features: 젤리 팝 ================= */
  $$('.feat').forEach((el) => {
    onEnter(el, (e) => e.classList.add('is-in'));
    // 등장(jelly) 끝나면 고정 상태로 → Hover 통통(iconHop)은 이미지에만 적용
    $('.feat__icon', el).addEventListener('animationend', (e) => { if (e.animationName === 'jelly') el.classList.add('is-popped'); });
  });

  /* ================= Nutrition: 맛 전환 + 숫자 롤 ================= */
  // 바나나맛: Figma 제품 표시사항 전체 / 무가당: Figma 1773:23194 전체 / 그 외 맛: Figma 라인업에 표기된 용량·열량·당류만 확인됨
  // raw(원재료명)·date(기준일)가 없는 맛은 바나나맛 값 유지
  const NUTRI = {
    banana: { vol: '240ml', kcal: 204, na: '110mg', 'na%': '6%', carb: '27g', 'carb%': '8%', sugar: '27g', 'sugar%': '27%', fat: '3g', 'fat%': '15%', trans: '0g', sat: '5g', 'sat%': '33%', chol: '30mg', 'chol%': '10%', prot: '7g', 'prot%': '13%', full: true,
      raw: '원유 85.715%, 정제수, 설탕, 바나나농축과즙(고형분 70%) 0.315%, 카로틴, 합성향료, 천연향료', date: '2026.11.20' },
    nosugar: { vol: '240ml', kcal: 125, na: '80mg', 'na%': '4%', carb: '9g', 'carb%': '3%', sugar: '9g', 'sugar%': '9%', fat: '7g', 'fat%': '13%', trans: '0g', sat: '5g', 'sat%': '33%', chol: '30mg', 'chol%': '10%', prot: '6g', 'prot%': '11%', full: true,
      raw: '원유 80%, 정제수, 바나나농축과즙(고형분 70%) 0.315%, 감미료(수크랄로스, 아세설팜칼륨), 카로틴, 합성향료, 천연향료', date: '2026.09.16' },
    // Light: Figma 1870:527 / 딸기맛·메로나맛: Figma 1870:864 제품정보 표시사항 이미지
    light: { vol: '240ml', kcal: 142, na: '110mg', 'na%': '6%', carb: '21g', 'carb%': '6%', sugar: '21g', 'sugar%': '21%', fat: '3.6g', 'fat%': '7%', trans: '0g', sat: '2.5g', 'sat%': '17%', chol: '20mg', 'chol%': '7%', prot: '6.5g', 'prot%': '12%', full: true,
      raw: '원유 83%, 정제수, 설탕, 바나나농축과즙(고형분 70%) 0.315%, 카로틴, 향료 3종', date: '2026.09.16' },
    strawberry: { vol: '240ml', kcal: 195, na: '110mg', 'na%': '6%', carb: '27g', 'carb%': '8%', sugar: '27g', 'sugar%': '27%', fat: '7g', 'fat%': '13%', trans: '0g', sat: '4.5g', 'sat%': '30%', chol: '30mg', 'chol%': '10%', prot: '6g', 'prot%': '11%', full: true,
      raw: '원유 78%, 정제수, 설탕, 딸기농축과즙(고형분 65%) 0.11%, 혼합제제(토마토색소, 홍국색소), 향료 2종',
      origin: '원유 국산 · 딸기농축과즙 이스라엘산',
      allergy: '<b>우유, 토마토 함유</b>',
      maker: '㈜빙그레 · F4 : 논산공장/충남 논산시 가야곡면 동안로 1413-10' },
    melona: { vol: '240ml', kcal: 195, na: '110mg', 'na%': '6%', carb: '27g', 'carb%': '8%', sugar: '27g', 'sugar%': '27%', fat: '7g', 'fat%': '13%', trans: '0g', sat: '4.5g', 'sat%': '30%', chol: '30mg', 'chol%': '10%', prot: '6g', 'prot%': '11%', full: true,
      raw: '원유 78%, 정제수, 설탕, 메론농축과즙(고형분 65%) 0.1%, 정제소금, 치자청색소, 심황색소, 향료 2종',
      origin: '원유 국산 · 메론농축과즙 이스라엘산 · 정제소금 국산',
      allergy: '<b>우유 함유</b>',
      maker: '㈜빙그레 · F2 : 김해공장/경남 김해시 한림면 고모로 768' },
  };
  // 원재료·알레르기 등 표 항목이 없는 맛은 바나나맛 기본값(HTML 초기값) 사용
  const N_SHARED = ['raw', 'date', 'origin', 'allergy', 'maker'];
  N_SHARED.forEach((k) => { const el = $(`[data-n="${k}"]`); if (el && NUTRI.banana[k] == null) NUTRI.banana[k] = el.hasAttribute('data-n-html') ? el.innerHTML : el.textContent; });
  const nutri = $('[data-nutri]');
  const pills = $$('.pill', nutri);
  const fields = $$('[data-n]', nutri);
  const pending = $('[data-n-pending]', nutri);
  const kcalEl = $('[data-n="kcal"]', nutri);
  function setFlavor(key) {
    const d = NUTRI[key];
    pills.forEach((p) => { const on = p.dataset.flavor === key; p.classList.toggle('is-active', on); p.setAttribute('aria-selected', on); p.tabIndex = on ? 0 : -1; });
    fields.forEach((f) => {
      const k = f.dataset.n;
      if (k === 'kcal') return;
      const v = d[k] != null ? d[k] : (N_SHARED.includes(k) ? NUTRI.banana[k] : '–');
      if (f.hasAttribute('data-n-html')) { if (f.innerHTML !== v) f.innerHTML = v; return; }
      if (f.matches('.nrow dd')) { window.BG.rollText(f, v); return; } // 영양표 수치: 숫자 롤 (2026-12-04)
      if (f.textContent !== v) { f.classList.remove('is-swap'); void f.offsetWidth; f.classList.add('is-swap'); f.textContent = v; }
    });
    window.BG.rollText(kcalEl, d.kcal);
    pending.hidden = !!d.full;
    revealPill(pills.find((p) => p.dataset.flavor === key));
  }

  // 영양정보 최초 진입: 열량·표 수치 0 → 실제 값 롤 (2026-12-04)
  window.BG.primeRoll(nutri);
  onEnter($('.ntable', nutri) || nutri, () => window.BG.enterRoll(nutri));
  /* 맛 선택 칩 — 모바일에서 콘텐츠 폭을 넘으면 가로 스크롤 (마우스 드래그는 공통 js/drag-scroll.js)
     · 선택한 칩이 일부만 보이면 화면 안으로 스크롤 */
  const pillRow = $('.pills', nutri);
  const PILL_EDGE = 20; // 모바일 좌우 여백
  function revealPill(p) {
    if (window.BGTabAlign && BGTabAlign.align(pillRow, p)) return; // 모바일: 선택 칩을 첫 번째 칩 위치로 시작 정렬 (공통 js/drag-scroll.js)
    if (!p || pillRow.scrollWidth <= pillRow.clientWidth) return;
    const box = pillRow.getBoundingClientRect(); const r = p.getBoundingClientRect();
    let dx = 0;
    if (r.left < box.left + PILL_EDGE) dx = r.left - box.left - PILL_EDGE;
    else if (r.right > box.right - PILL_EDGE) dx = r.right - box.right + PILL_EDGE;
    if (dx) pillRow.scrollBy({ left: dx, behavior: mqReduce.matches ? 'auto' : 'smooth' });
  }
  pills.forEach((p, i) => {
    p.addEventListener('click', () => setFlavor(p.dataset.flavor));
    p.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = pills[(i + (e.key === 'ArrowRight' ? 1 : pills.length - 1)) % pills.length];
      n.focus(); n.click();
    });
  });
  pills.forEach((p) => { p.tabIndex = p.classList.contains('is-active') ? 0 : -1; });

  /* 라인업 카드 → 영양·원재료 정보: 해당 맛 선택 + 섹션 이동(고정 탭 높이 보정) + 표 강조 1회 */
  const nutriTables = $('.nutri__tables', nutri);
  $$('[data-flavor-link]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const key = a.dataset.flavorLink;
    setFlavor(key);
    const target = $('.nutri__summary', nutri) || nutri;
    // 고정 탭에 가리지 않는 위치 (2026-12-04 · 메로나·끌레도르·요플레 그릭과 동일 규칙)
    //  · PC: 아래로 이동하면 헤더가 숨고 고정 탭이 top -20px로 올라감 → 가림 높이 = 탭 높이 - 20, 탭 아래 24px
    //  · 모바일: 헤더 항상 노출 → 탭 sticky top(헤더 높이) + 탭 높이, 탭 아래 16px
    //  · 등장 모션(data-reveal translate) 영향 없도록 offsetTop 누적값 사용
    const cover = isMobile() ? parseFloat(getComputedStyle(tabsNav).top) + tabsNav.offsetHeight : tabsNav.offsetHeight - 20;
    let top = 0; for (let el = target; el; el = el.offsetParent) top += el.offsetTop;
    // 이동 위치 (2026-12-04)
    //  · 모바일: 맛/제품 선택 칩이 고정 탭 영역 바로 아래 12px (사용자 지정 기준 화면에서 콘텐츠 4px 위로 · 제목은 탭 뒤로)
    //  · PC: 섹션 제목(라벨+타이틀) 시작점이 탭 바 아래 24px
    let y = top - cover - (isMobile() ? 12 : 24);
    const head = target.closest('section') && target.closest('section').querySelector('.bhead');
    if (head && !isMobile()) { let ht = 0; for (let el = head; el; el = el.offsetParent) ht += el.offsetTop; y = ht - cover - 24; }
    const byKey = e.detail === 0; // Enter 등 키보드 활성화
    window.scrollTo({ top: y, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    // 스크롤이 멈추면 표 강조 + 선택된 맛 버튼으로 포커스(키보드 사용자)
    window.BG.holdRoll(nutri); // 이동 중 숫자 0 대기 → 도착 시 롤 (2026-12-04)
    let last = -1; let still = 0;
    const wait = () => {
      const cur = Math.round(window.scrollY);
      still = cur === last ? still + 1 : 0; last = cur;
      if (still < 4) { requestAnimationFrame(wait); return; }
      window.BG.releaseRoll(nutri); // 도착: 열량·영양 수치 0 → 값 롤
      nutriTables.classList.remove('is-flash'); void nutriTables.offsetWidth; nutriTables.classList.add('is-flash');
      const pill = pills.find((p) => p.dataset.flavor === key);
      if (pill && byKey) pill.focus({ preventScroll: true }); // 키보드 진입 시에만 포커스 (클릭·터치 시 포커스 링 미노출)
    };
    requestAnimationFrame(wait);
  }));
  nutriTables.addEventListener('animationend', () => nutriTables.classList.remove('is-flash'));

  /* ================= Carousel (미디어 / 다른 브랜드) ================= */
  // Figma 1153:15952 (19개, 트랙 순서·세로 오프셋·이미지 크기 원본 값)
  // ※ Figma 레이어명과 실제 이미지가 어긋난 카드는 이미지 기준으로 이름 표기
  // 비활성: Figma 1870:358 (흰 캡슐 + 제품) / 활성: Figma 1153:15952 (카드별 배경·그림자 색, 제품 -22° 회전 + 위로 dy, 이름·설명·CTA)
  // bg: 활성 배경 / sh: 활성 그림자 RGB(0 16 18, 20%) / dy: 활성 시 제품 위로 이동량
  const OTHER = [
    { name: '뽕따', desc: '짜 먹는 재미의 파우치 아이스', img: 'ppongtta.png', w: 266, h: 272, y: 6, bg: '#eaf7ff', sh: '3,75,117', dy: 70 },
    { name: '꽃게랑', desc: '꽃게 모양의 바삭한 스낵', img: 'kkotgerang.png', w: 155, h: 202, y: 58, bg: '#fff2ea', sh: '117,49,3', dy: 60 },
    { name: '바나나맛우유', desc: '가공유를 대표하는 국민 음료', img: 'banana-mini.png', w: 97, h: 126, y: 32, bg: '#fffcea', sh: '117,102,3', dy: 60 },
    { name: '옛날초코', desc: '추억의 진한 초코 우유', img: 'royal-choco.png', w: 256, h: 266, y: 68, bg: '#ffecea', sh: '117,14,3', dy: 60 },
    { name: '초코우유', desc: '설탕을 뺀 담백한 초코우유', img: 'choco-milk.png', w: 79, h: 155, y: 16, bg: '#fff2ea', sh: '93,42,16', dy: 59.5 },
    { name: '메로나', desc: '메론맛 아이스바의 대표 브랜드', img: 'melona.png', w: 276.547, h: 287.609, y: 50, bg: '#fafbeb', sh: '0,119,21', dy: 39.43, href: 'merona.html' },
    { name: '투게더', desc: '정통 아이스크림의 시작', img: 'together.png', w: 170, h: 222, y: 0, bg: '#fff7ea', sh: '117,75,3', dy: 60 },
    { name: '붕어싸만코', desc: '붕어 모양의 팥 아이스크림', img: 'samanco.png', w: 151, h: 95, y: 66, bg: '#ffeaec', sh: '117,3,14', dy: 49.5 },
    { name: '비비빅', desc: '통팥 아이스크림의 대표 브랜드', img: 'bbbig.png', w: 236, h: 308, y: 36, bg: '#ffefea', sh: '74,31,17', dy: 30 },
    { name: '요플레 오리지널', desc: '43년 전통의 대한민국 대표 발효유', img: 'yoplait.png', w: 120, h: 127, y: 78, bg: '#ffeaea', sh: '117,7,3', dy: 49.5 },
    { name: '끌레도르', desc: '프리미엄 아이스크림 브랜드', img: 'cledor.png', w: 215, h: 103.2, y: 20, bg: '#eaf4ff', sh: '3,56,117', dy: 40, href: 'cledor.html' },
    { name: '부라보콘', desc: '국민 콘 아이스크림', img: 'bravo.png', w: 257, h: 334, y: 64, bg: '#eaf9ff', sh: '3,83,117', dy: 60 },
    { name: '따옴', desc: '100% 프리미엄 냉장주스', img: 'ttaom.png', w: 72, h: 196, y: 8, bg: '#fff9ea', sh: '117,83,3', dy: 60 },
    { name: '누가바', desc: '쫀득한 누가의 아이스바', img: 'nugabar.png', w: 303, h: 315, y: 48, bg: '#fff5ea', sh: '117,64,3', dy: 39.5 },
    { name: '더:단백', desc: '일상에 건강을 더하다, 빙그레 건강tft', img: 'thedanbaek.png', w: 79.2, h: 190, y: 90, bg: '#fbeaff', sh: '98,3,117', dy: 70 },
    { name: '요맘때', desc: '신개념 프로즌 요거트', img: 'yomamttae.png', w: 148, h: 152, y: 24, bg: '#efeaff', sh: '30,3,117', dy: 60 },
    { name: '빵또아', desc: '빵샌드형 아이스크림의 대표 브랜드', img: 'bbangtoa.png', w: 279, h: 291, y: 70, bg: '#fffcea', sh: '117,100,3', dy: 39.5 },
    { name: '쿠앤크', desc: '쿠키앤크림 아이스크림의 대표 브랜드', img: 'cookienc.png', w: 198, h: 92, y: 12, bg: '#fffaea', sh: '111,85,9', dy: 40 },
    { name: '바밤바', desc: '밤 맛 디저트의 대명사', img: 'babamba.png', w: 215, h: 82.1, y: 56, bg: '#fff4ea', sh: '117,56,3', dy: 40 },
  ];
  const otrack = $('.otrack');
  // 무한 루프: [복제 세트][원본][복제 세트] — 복제는 보조기기·탭 이동에서 제외
  const ocardHTML = (b, clone) => `
    <li class="ocard" style="--oy:${b.y}px;--o-bg:${b.bg};--o-sh:rgba(${b.sh},.2);--o-dy:${b.dy}px"${clone ? ' aria-hidden="true" data-clone' : ''}>
      <a href="${b.href || 'index.html#all-brands'}" class="ocard__link"${clone ? ' tabindex="-1"' : ''}>
        <span class="ocard__img"><img src="assets/brand/other/${b.img}" alt="" style="--w:${b.w}px;--h:${b.h}px" loading="lazy"></span>
        <span class="ocard__info">
          <span class="ocard__name">${b.name}</span>${b.desc ? `<span class="ocard__desc">${b.desc}</span>` : ''}
          <span class="ocard__cta"><i></i>제품 보러가기<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </span>
      </a>
    </li>`;
  otrack.innerHTML = [true, false, true].map((clone) => OTHER.map((b) => ocardHTML(b, clone)).join('')).join('');

  /* 미디어: Figma 1773:22793(롤링 8개) / 활성 1773:23166 */
  const YT = 'https://www.youtube.com/channel/UCOmz8eDBQ04h6i0_8p_V7eg';
  const MEDIA = [
    { t: '지구를지켜바나나', img: 'v1.png' },
    { t: '빙그레 바나나맛우유 오리지널&무가당', img: 'v2.png', frame: true, url: 'https://www.youtube.com/watch?v=EAcTDhAKQZc' }, // Hover 그린 테두리 + Full 코너는 이 섬네일 전용(Figma 971:10297)
    { t: '바나나맛우유 X 신유빈', img: 'v3.png', url: 'https://www.youtube.com/watch?v=RoER-ab1QYw' },
    { t: '단지, 용기 하나면 돼', img: 'v4.png', url: 'https://www.youtube.com/watch?v=BvRdEBC1Mfo' },
    { t: '빙그레_바나나맛우유_#채워바나나', img: 'v5.png', url: 'https://www.youtube.com/watch?v=7fje9X_CbRw' },
    { t: '바나나맛우유 무가당 X 이영지', img: 'v6.png', url: 'https://www.youtube.com/watch?v=n4p5vBqeuuQ' },
    { t: '빙그레우스의 세상 나들이', img: 'v10.png', url: 'https://www.youtube.com/watch?v=NJu8ENyTITY&list=PLfL2EgK5XeabyO-W3XhgKDXTUJgD2Zf_1' },
    { t: '2024년 우리에게 가장 필요했던 용기는?', img: 'v8.png', pos: 'top' },
    { t: '마이스트로우(My Straw)', img: 'v9.png' }, // Figma 1870:325
  ];
  const mtrack = $('.mtrack');
  const vcardHTML = (v, clone) => `
    <li class="vcard${v.frame ? ' vcard--frame' : ''}"${clone ? ' aria-hidden="true" data-clone' : ''}>
      <a href="${v.url || YT}" target="_blank" rel="noopener"${clone ? ' tabindex="-1"' : ''}>
        <span class="vcard__thumb">
          <img class="vcard__img" src="assets/brand/media/${v.img}" alt=""${v.pos ? ` style="object-position:${v.pos}"` : ''} loading="lazy">
          <img class="vcard__play" src="assets/brand/media/play.svg" alt="">
          ${v.frame ? '<img class="vcard__deco" src="assets/brand/media/subtract.svg" alt="">' : ''}
          <span class="vcard__btn"><span class="vcard__btn-txt">PLAY VIDEO</span><img src="assets/brand/media/arrow.svg" alt="" width="20" height="20"></span>
        </span>
        <span class="vcard__title">${v.t.replace(/&/g, '&amp;')}</span>
      </a>
    </li>`;
  mtrack.innerHTML = [true, false, true].map((clone) => MEDIA.map((v) => vcardHTML(v, clone)).join('')).join('');

  function carousel(wrap) {
    const track = $('[data-track]', wrap);
    const items = Array.from(track.children);
    const dotsWrap = $('[data-dots]', wrap);
    const prev = $('[data-prev]', wrap);
    const next = $('[data-next]', wrap);
    const type = wrap.dataset.carousel;
    let page = 0; let pages = 1; let positions = []; let startPage = 0;
    let inited = false;
    const loop = wrap.hasAttribute('data-loop');
    const n = loop ? items.length / 3 : items.length; // 원본 세트 개수
    let setW = 0; let pageStep = 0; let loopStart = 0;
    const startIdx = () => +((isMobile() && wrap.dataset.startMo) || wrap.dataset.start || 0);
    const side = () => parseFloat(getComputedStyle(track).paddingLeft) || 0; // scroll-padding과 동일 값(해석된 px)
    const snapOf = (i) => items[i].offsetLeft - side();

    // 페이지 = 스크롤 가능한 위치를 아이템 단위로 나눈 값 (최대 3개 점 = Figma)
    function measure() {
      const max = track.scrollWidth - track.clientWidth;
      const step = items[1].offsetLeft - items[0].offsetLeft;
      // 점 개수 = 콘텐츠 페이지 수: 한 화면(콘텐츠 영역)에 온전히 보이는 카드 수만큼씩 넘김
      const gap = step - items[0].offsetWidth;
      const perView = Math.max(1, Math.floor((track.clientWidth - side() * 2 + gap) / step));
      pageStep = perView * step;
      if (loop) {
        // 원본 세트(가운데) 기준. 점 개수 = 원본 카드 수 / 한 화면 카드 수
        setW = items[n].offsetLeft - items[0].offsetLeft;
        loopStart = snapOf(n + startIdx());
        pages = Math.ceil(n / perView);
        positions = Array.from({ length: pages }, (_, i) => Math.round(loopStart + i * pageStep));
        const keep = inited ? (track.scrollLeft - loopStart) : 0; // 리사이즈 시 현재 위치 유지
        track.scrollLeft = loopStart + (inited ? keep : 0);
        if (!inited) { page = 0; inited = true; }
        renderDots();
        normalize(); sync();
        return;
      }
      const start = Math.max(0, Math.min(max, snapOf(startIdx())));
      // Figma 초기 위치 = 1번째 점. 그 앞(왼쪽에 걸친 카드)은 '이전' 화살표로 확인
      const pos = []; for (let x = start; x < max - 4; x += pageStep) pos.push(Math.round(x));
      pos.push(max);
      positions = pos.filter((x, i, a) => i === 0 || x - a[i - 1] > 4);
      pages = positions.length;
      startPage = 0;
      if (!inited) { track.scrollLeft = start; page = startPage; inited = true; }
      renderDots();
      sync();
    }
    // 모바일(≤767px) 숫자형 페이지네이션 "1 / 9" — 불릿과 같은 페이지 값을 사용 (PC는 불릿 그대로, CSS로 전환)
    let frac = $('.cfrac', wrap);
    if (!frac) {
      frac = document.createElement('p');
      frac.className = 'cfrac';
      frac.setAttribute('aria-live', 'polite');
      frac.innerHTML = '<span class="cfrac__cur" data-frac-cur>1</span><span class="cfrac__sep">/</span><span class="cfrac__total" data-frac-total>1</span>';
      dotsWrap.after(frac);
    }
    const fracCur = $('[data-frac-cur]', frac);
    const fracTotal = $('[data-frac-total]', frac);
    const setFrac = (i) => { const t = String(i + 1); if (fracCur.textContent !== t) fracCur.textContent = t; };
    function renderDots() {
      dotsWrap.innerHTML = positions.map((_, i) => `<li><button type="button" class="cdot" aria-label="${i + 1}번째 슬라이드"></button></li>`).join('');
      $$('.cdot', dotsWrap).forEach((b, i) => b.addEventListener('click', () => go(i, true)));
      fracTotal.textContent = positions.length;
      frac.setAttribute('aria-label', `전체 ${positions.length}개 중 현재 위치`);
    }
    // 루프: 현재 위치에서 가장 가까운 '같은 내용' 위치로 이동 (끝 → 처음이 자연스럽게 이어짐)
    function loopTarget(i) {
      const base = loopStart + i * pageStep;
      const k = Math.round((track.scrollLeft - base) / setW);
      return base + k * setW;
    }
    // 스크롤이 멈추면 원본 세트 범위로 조용히 되돌림 (보이는 화면은 동일)
    function normalize() {
      if (!loop || !setW) return;
      const x = track.scrollLeft;
      let d = 0;
      if (x < loopStart - setW / 2) d = setW; else if (x > loopStart + setW / 2) d = -setW;
      if (!d) return;
      const prevSnap = track.style.scrollSnapType; // 자동 흐름 중(none)이면 그대로 유지
      track.style.scrollSnapType = 'none';
      track.scrollLeft = x + d;
      requestAnimationFrame(() => { track.style.scrollSnapType = prevSnap; });
    }
    function go(i, fromDot) {
      if (loop) {
        const idx = ((i % pages) + pages) % pages;
        let target = loopTarget(idx);
        if (!fromDot) {
          // 이동 방향으로 가장 가까운 같은 페이지 (마지막 → 처음, 처음 → 마지막이 한 칸씩 자연스럽게 이어짐)
          const cur = track.scrollLeft; const base = loopStart + idx * pageStep;
          const k = i > page ? Math.ceil((cur + 4 - base) / setW) : Math.floor((cur - 4 - base) / setW);
          target = base + k * setW;
        }
        page = idx; lastTarget = target;
        track.scrollTo({ left: target, behavior: mqReduce.matches ? 'auto' : 'smooth' });
        sync(page);
        return;
      }
      page = Math.max(0, Math.min(pages - 1, i));
      track.scrollTo({ left: positions[page], behavior: mqReduce.matches ? 'auto' : 'smooth' });
      sync(page);
    }
    // 미디어: 콘텐츠 영역(1200) 밖에 걸친 카드는 반투명 (Figma opacity 40%)
    function applyDim(x) {
      if (type !== 'media') return;
      const box = wrap.getBoundingClientRect();
      const pad = side();
      const left = box.left + pad - 2; const right = box.right - pad + 2;
      items.forEach((it) => {
        const l = box.left + it.offsetLeft - x; const r = l + it.offsetWidth;
        const dim = !isMobile() && (l < left || r > right);
        it.classList.toggle('is-dim', dim);
        // 흐린 카드는 클릭·키보드 이동 제외 (복제 카드는 항상 제외)
        const a = it.querySelector('a'); if (a) a.tabIndex = (dim || it.hasAttribute('data-clone')) ? -1 : 0;
      });
    }
    let lastTarget = 0;
    // 자동 흐름 캐러셀: 인디케이터가 흐름을 따라감 — 페이지를 다 지나면 다음 점 활성(내림),
    // 활성 바는 현재 페이지 진행률만큼 왼쪽부터 채워짐(--p)
    const autoflow = wrap.hasAttribute('data-autoflow');
    function flowDots(x) {
      const rel = (((x - loopStart) % setW) + setW) % setW;
      const idx = Math.min(pages - 1, Math.floor((rel + 2) / pageStep));
      const segLen = idx === pages - 1 ? setW - idx * pageStep : pageStep;
      const prog = Math.max(0, Math.min(1, (rel - idx * pageStep) / segLen));
      page = idx;
      setFrac(idx);
      const ds = $$('.cdot', dotsWrap);
      // 화면에 표시된 활성 점과 비교 (go()가 page를 먼저 바꿔도 점이 따라오도록)
      if (!ds[idx] || !ds[idx].classList.contains('is-active')) {
        ds.forEach((d, i) => { d.classList.toggle('is-active', i === idx); d.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
      }
      if (ds[idx]) ds[idx].style.setProperty('--p', (prog * 100).toFixed(1) + '%');
    }
    function sync(force) {
      if (loop && autoflow) {
        flowDots(track.scrollLeft); // 화살표·점 이동 중에는 스크롤 위치를 따라 게이지가 차오른 뒤 다음 점으로
        prev.disabled = false; next.disabled = false;
        return;
      }
      if (loop) {
        if (force == null) {
          const rel = (((track.scrollLeft - loopStart) % setW) + setW) % setW;
          // 가장 가까운 페이지 시작점 (세트 끝 setW는 다시 1번째 페이지)
          let best = 0; let bd = Infinity;
          for (let k = 0; k <= pages; k++) {
            const d = Math.abs(rel - (k === pages ? setW : k * pageStep));
            if (d < bd) { bd = d; best = k % pages; }
          }
          page = best;
        }
        $$('.cdot', dotsWrap).forEach((d, i) => { d.classList.toggle('is-active', i === page); d.setAttribute('aria-current', i === page ? 'true' : 'false'); });
        setFrac(page);
        prev.disabled = false; next.disabled = false;
        applyDim(force != null ? lastTarget : track.scrollLeft);
        return;
      }
      if (force == null) {
        const x = track.scrollLeft;
        let best = 0; positions.forEach((p, i) => { if (Math.abs(p - x) < Math.abs(positions[best] - x)) best = i; });
        page = best;
      }
      $$('.cdot', dotsWrap).forEach((d, i) => { d.classList.toggle('is-active', i === page); d.setAttribute('aria-current', i === page ? 'true' : 'false'); });
      setFrac(page);
      prev.disabled = page === 0 && track.scrollLeft <= 4; next.disabled = page === pages - 1;
      applyDim(force != null ? positions[page] : track.scrollLeft);
    }
    prev.addEventListener('click', () => {
      if (loop) { go(page - 1); return; }
      if (page === 0) { track.scrollTo({ left: 0, behavior: mqReduce.matches ? 'auto' : 'smooth' }); return; }
      go(page - 1);
    });
    next.addEventListener('click', () => go(page + 1));
    let st;
    track.addEventListener('scroll', () => {
      if (autoflow && loop && setW) flowDots(track.scrollLeft); // 자동 흐름 캐러셀: 스크롤되는 동안 게이지 실시간 갱신
      clearTimeout(st); st = setTimeout(() => { if (!down) normalize(); sync(); }, 120);
    }, { passive: true });

    // PC 드래그 (마우스)
    let down = false; let sx = 0; let sl = 0; let moved = false;
    // 자동 흐름 캐러셀 드래그 (2026-12-04): 누르는 즉시 흐름 정지 → 포인터를 그대로 따라 이동(루프 경계에서도 같은 내용 위치로 순환)
    //  → 놓으면 스냅/페이지 복귀 없이 '놓은 위치'를 흐름의 새 시작점으로 동기화해 그 자리에서 이어서 흐름 (flow:release)
    const isFlow = loop && wrap.hasAttribute('data-autoflow');
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX;
      if (isFlow) { track.style.scrollSnapType = 'none'; track.scrollLeft = track.scrollLeft; } // 진행 중인 부드러운 스크롤 중단
      sl = track.scrollLeft; track.classList.add('is-drag');
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      let x = sl - dx;
      if (isFlow && setW) { // 무한 루프: 원본 세트 범위를 벗어나면 한 세트만큼 되돌려 끝없이 이어짐 (화면은 동일)
        if (x < loopStart - setW / 2) { sl += setW; x += setW; } else if (x > loopStart + setW / 2) { sl -= setW; x -= setW; }
      }
      track.scrollLeft = x;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false; track.classList.remove('is-drag');
      if (isFlow && !mqReduce.matches) {
        flowDots(track.scrollLeft);
        if (moved) wrap.dispatchEvent(new CustomEvent('flow:release')); // 놓은 위치에서 바로 이어서 흐름
        return;
      }
      sync(); go(page);
    });
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener('dragstart', (e) => e.preventDefault());
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(page + 1);
      if (e.key === 'ArrowLeft') go(page - 1);
    });

    // 자동 흐름 (data-autoflow · 무한 루프 캐러셀 전용): 오른쪽 → 왼쪽으로 천천히 계속 흐름
    // - 마우스 올림·키보드 포커스 시 멈춤 / 화살표·점·드래그·스와이프 후 잠시 멈췄다가 그 위치에서 이어서 흐름
    // - 화면 밖·탭 비활성·모션 줄이기 환경에서는 정지
    if (loop && wrap.hasAttribute('data-autoflow')) {
      const SPEED_PC = 48; const SPEED_MO = 32; // px/s
      let hover = false; let focusIn = false; let visible = false; let hold = 0;
      let fRaf = 0; let lastT = 0; let fx = 0;
      const canFlow = () => setW && visible && !hover && !focusIn && !down && !document.hidden && !mqReduce.matches && performance.now() >= hold;
      function flowTick(t) {
        fRaf = 0;
        if (!canFlow()) { lastT = 0; return; }
        if (!lastT || Math.abs(track.scrollLeft - fx) > 2) fx = track.scrollLeft; // 다른 조작으로 위치가 바뀌었으면 그 위치부터
        const dt = lastT ? Math.min(64, t - lastT) : 0; lastT = t;
        track.style.scrollSnapType = 'none';
        if (dt === 0) rampT0 = t; // 정지 → 재개(첫 프레임): 속도 램프 시작
        const rp = rampT0 ? Math.min(1, (t - rampT0) / RAMP) : 1; if (rp >= 1) rampT0 = 0;
        fx += ((isMobile() ? SPEED_MO : SPEED_PC) * (1 - Math.pow(1 - rp, 3)) * dt) / 1000; // 드래그 후 재개 시 속도 램프(ease-out)
        if (fx > loopStart + setW) fx -= setW; // 같은 내용 위치로 되돌려 끝없이 이어짐
        track.scrollLeft = fx;
        flowDots(fx); // 매 프레임 인디케이터 진행률 갱신
        fRaf = requestAnimationFrame(flowTick);
      }
      const kick = () => { if (!fRaf && canFlow()) fRaf = requestAnimationFrame(flowTick); };
    // 드래그를 놓은 직후: 놓은 위치를 흐름 위치(fx)로 동기화 (페이지 복귀·역행 없음)
    //  · 커서가 캐러셀 위에 있으면 Hover 정지 유지 → 벗어나면 그 위치에서 재개 / 밖에서 놓으면 바로 재개
    //  · 재개할 때마다 속도를 0 → 기존 속도로 0.5s 동안 부드럽게 올림 (flowTick 시작 시 rampT0)
    let rampT0 = 0; const RAMP = 500;
    wrap.addEventListener('flow:release', () => {
      hold = 0; fx = track.scrollLeft; lastT = 0;
      if (fRaf) { cancelAnimationFrame(fRaf); fRaf = 0; }
      kick();
    });
      const pause = (ms) => { hold = performance.now() + ms; setTimeout(kick, ms + 50); };
      wrap.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
      // 마우스가 영역 밖으로 나가면 항상 다시 흐름 (클릭으로 생긴 포커스는 무시)
      wrap.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; focusIn = false; kick(); } });
      // 키보드(Tab) 포커스일 때만 멈춤
      wrap.addEventListener('focusin', (e) => { focusIn = e.target.matches(':focus-visible'); });
      wrap.addEventListener('focusout', () => { focusIn = false; kick(); });
      [prev, next].forEach((b) => b.addEventListener('click', () => pause(2500)));
      dotsWrap.addEventListener('click', () => pause(2500));
      // 터치: 손대는 동안 스냅 복원(스와이프 자연스럽게) → 손 뗀 뒤 3초 후 재개
      track.addEventListener('touchstart', () => { hold = Infinity; track.style.scrollSnapType = ''; }, { passive: true });
      track.addEventListener('touchend', () => pause(3000), { passive: true });
      window.addEventListener('pointerup', () => { if (!hover) kick(); });
      document.addEventListener('visibilitychange', kick);
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(wrap);
    }

    window.addEventListener('resize', measure);
    mqMobile.addEventListener('change', () => { inited = false; measure(); });
    measure();
    window.addEventListener('load', measure);
  }
  $$('[data-carousel]').forEach(carousel);

  /* ================= Recipe: masonry + 더보기 ================= */
  // PC: Figma 4열(열당 2개) 순서 / Mobile: Figma 2열 노출 순서(말차·푸딩 / 티라미수·카페라떼)
  // 섬네일: Figma 1743:21229 렌더 원본(2x, 크롭 그대로) / 모바일: 1033:65 크롭(왜곡 없이 비율 보정)
  // mh: 모바일 시안이 없는 카드는 이미지 원비율(169px 폭 기준) 높이
  const RECIPES = [
    { t: '바나나맛우유 말차라떼', m: '5분 · 쉬움', img: 'r1.png', mimg: 'm-matcha.png', h: 320, mh: 192 },
    { t: '바나나 팬케이크', m: '20분 · 보통', img: 'r2.png', h: 240, mh: 144 },
    { t: '바나나맛우유 티라미수', m: '3시간 · 보통', img: 'r3.png', mimg: 'm-tiramisu.png', h: 220, mh: 132 },
    { t: '바나나맛우유 아이스크림', m: '4시간 · 쉬움', img: 'r4.png', h: 340, mh: 204 },
    { t: '바나나맛우유 푸딩', m: '40분 · 보통', img: 'r5.png', mimg: 'm-pudding.png', h: 280, mh: 168 },
    { t: '바나나맛우유 떡', m: '5분 · 쉬움', img: 'r6.png', h: 260, mh: 156 },
    { t: '바나나맛우유 카페라떼', m: '5분 · 쉬움', img: 'r7.png', mimg: 'm-latte.png', h: 360, mh: 216 },
    { t: '바나나우유 빙수', m: '20분 · 쉬움', img: 'r8.png', h: 220, mh: 132 },
    // 더보기 펼침(Figma 1743:21229 3~6행) — 8개 단위로 열 순서대로 2개씩 (PC 4열 배치와 동일)
    { t: '단지 쉐이크', m: '5분 · 쉬움', img: 'r9.png', h: 320, mh: 192 },
    { t: '바나나맛우유 프렌치토스트', m: '15분 · 쉬움', img: 'r10.png', h: 220, mh: 132 },
    { t: '바나나맛우유 아인슈페너', m: '10분 · 쉬움', img: 'r11.png', h: 220, mh: 132 },
    { t: '바나나맛우유 밀크티', m: '10분 · 쉬움', img: 'r12.png', h: 340, mh: 204 },
    { t: '바나나맛우유 스무디볼', m: '10분 · 쉬움', img: 'r13.png', h: 280, mh: 168 },
    { t: '바나나맛우유 아포가토', m: '5분 · 쉬움', img: 'r14.png', h: 260, mh: 156 },
    { t: '바나나맛우유 그래놀라볼', m: '5분 · 쉬움', img: 'r15.png', h: 360, mh: 216 },
    { t: '바나나맛우유 바바로아', m: '4시간 · 보통', img: 'r16.png', h: 220, mh: 132 },
    { t: '바나나맛우유 바스크 치즈케이크', m: '1시간 30분 · 어려움', img: 'r17.png', h: 320, mh: 192 },
    { t: '바나나맛우유 커스터드 크림', m: '30분 · 보통', img: 'r18.png', h: 240, mh: 144 },
    { t: '바나나맛우유 롤케이크', m: '2시간 · 어려움', img: 'r19.png', h: 220, mh: 132 },
    { t: '바나나맛우유 오트밀', m: '10분 · 쉬움', img: 'r20.png', h: 340, mh: 204 },
    { t: '바나나맛우유 크림 샌드위치', m: '15분 · 쉬움', img: 'r21.png', h: 280, mh: 168 },
    { t: '바나나맛우유 브레드 푸딩', m: '50분 · 보통', img: 'r22.png', h: 260, mh: 156 },
    { t: '바나나맛우유 슬러시', m: '3시간 · 쉬움', img: 'r23.png', h: 360, mh: 216 },
    { t: '바나나맛우유 수제 요거트', m: '8시간 · 보통', img: 'r24.png', h: 220, mh: 132 },
  ];
  // 모바일: 8개 단위마다 Figma 2열 노출 순서 적용
  const MO_ORDER = [0, 2, 4, 6, 1, 3, 5, 7];
  const RECIPE_TOTAL = RECIPES.length; // 24
  const recipeAt = (k, mo) => RECIPES[mo ? (k - (k % 8)) + MO_ORDER[k % 8] : k];
  const masonry = $('[data-masonry]');
  const rmore = $('[data-rmore]');
  const rlabel = $('[data-rlabel]');
  const rcount = $('[data-rcount]');
  let rShown = 0;
  const rPage = () => (isMobile() ? 4 : 8);
  function recipeHTML(r, i, delay) {
    return `<article class="rcard" style="--h:${r.h}px;--mh:${r.mh}px;--d:${delay}s" data-reveal data-k="${i}">
      <a class="rcard__link" href="#recipe" aria-label="${r.t} 레시피 보기">
        <div class="rcard__thumb"><img src="assets/brand/recipe/${isMobile() && r.mimg ? r.mimg : r.img}" alt="" loading="lazy">
          <span class="rcard__sticker" aria-hidden="true"><img class="rcard__sticker-ring" src="assets/brand/recipe/view-recipe-ring.svg" alt="" width="96" height="96"><img class="rcard__sticker-arrow" src="assets/brand/recipe/view-recipe-arrow.svg" alt="" width="96" height="96"></span></div>
        <h3 class="rcard__title">${r.t}</h3><p class="rcard__meta">${r.m}</p>
      </a></article>`;
  }
  function renderRecipes(count, animateFrom = 0) {
    const mo = isMobile();
    const cols = mo ? 2 : 4;
    const list = Array.from({ length: count }, (_, k) => recipeAt(k, mo));
    const colEls = Array.from({ length: cols }, () => []);
    // PC: 열 순서대로 2개씩 / Mobile: 좌우 교차
    list.forEach((r, k) => {
      const c = mo ? k % cols : Math.floor(k / 2) % cols;
      colEls[c].push(recipeHTML(r, k, k >= animateFrom ? ((c * 0.08) + (k - animateFrom) * 0.03) : 0));
    });
    masonry.innerHTML = colEls.map((c) => `<div class="masonry__col">${c.join('')}</div>`).join('');
    $$('[data-reveal]', masonry).forEach((el) => {
      const k = +el.dataset.k;
      if (k < animateFrom) { el.classList.add('is-in'); return; }
      revealObserver.observe(el);
    });
    rShown = count;
    rcount.textContent = `${count} / ${RECIPE_TOTAL}`;
    const done = count >= RECIPE_TOTAL;
    rmore.classList.toggle('is-done', done);
    rlabel.textContent = done ? '레시피 접기' : '레시피 더보기';
    rmore.setAttribute('aria-expanded', done);
    rmore.setAttribute('aria-label', done ? `레시피 접기, 전체 ${RECIPE_TOTAL}개 표시됨` : `레시피 더보기, 전체 ${RECIPE_TOTAL}개 중 ${count}개 표시`);
  }
  rmore.addEventListener('click', () => {
    // 모두 펼친 상태에서 누르면 처음 개수로 접고, 섹션 상단이 화면 밖이면 레시피 위치로 이동
    if (rShown >= RECIPE_TOTAL) {
      const n = rPage();
      renderRecipes(n, n);
      const sec = document.getElementById('recipe');
      if (sec.getBoundingClientRect().top < 0) {
        const y = sec.getBoundingClientRect().top + window.scrollY - stickOffset() + 1;
        window.scrollTo({ top: y, behavior: mqReduce.matches ? 'auto' : 'smooth' });
      }
      return;
    }
    const prevCount = rShown;
    renderRecipes(Math.min(RECIPE_TOTAL, rShown + rPage()), prevCount);
  });
  renderRecipes(Math.min(RECIPE_TOTAL, rPage()));

  // VIEW RECIPE 스티커 커서 따라가기 (PC 마우스 전용) — 카드 링크(섬네일 + 텍스트) 진입 시 커서 위치에 나타나 부드럽게 추적
  // 카드가 다시 그려져도 동작하도록 masonry에 위임. 좌표는 섬네일 기준(스티커가 섬네일 안에 있음)
  const mqFine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
  let rf = null; let rfRaf = 0; let cx = 0; let cy = 0;
  const rfTarget = () => { const r = rf.thumb.getBoundingClientRect(); return [cx - r.left, cy - r.top]; };
  const rfApply = () => { rf.sticker.style.setProperty('--rx', `${rf.x}px`); rf.sticker.style.setProperty('--ry', `${rf.y}px`); };
  function rfTick() {
    rfRaf = 0;
    if (!rf) return;
    const [tx, ty] = rfTarget();
    const k = mqReduce.matches ? 1 : 0.2;
    rf.x += (tx - rf.x) * k; rf.y += (ty - rf.y) * k;
    if (Math.abs(tx - rf.x) < 0.1 && Math.abs(ty - rf.y) < 0.1) { rf.x = tx; rf.y = ty; }
    rfApply();
    if (rf.x !== tx || rf.y !== ty) rfRaf = requestAnimationFrame(rfTick);
  }
  masonry.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !mqFine.matches) return;
    const link = e.target.closest('.rcard__link');
    if (!link) { rf = null; return; }
    cx = e.clientX; cy = e.clientY;
    if (!rf || rf.link !== link) {
      // 새 카드 진입: 커서 위치에서 바로 등장
      rf = { link, thumb: $('.rcard__thumb', link), sticker: $('.rcard__sticker', link) };
      [rf.x, rf.y] = rfTarget();
      rfApply();
      link.classList.add('is-follow');
    }
    if (!rfRaf) rfRaf = requestAnimationFrame(rfTick);
  });
  masonry.addEventListener('pointerleave', () => { rf = null; });
  // 호버 중 스크롤해도 커서 위치를 계속 따라감
  window.addEventListener('scroll', () => { if (rf && !rfRaf) rfRaf = requestAnimationFrame(rfTick); }, { passive: true });
  // 브레이크포인트 전환 시 다시 그림 — 이미 본 영역이면 등장 모션 없이 표시
  mqMobile.addEventListener('change', () => {
    const seen = masonry.getBoundingClientRect().top < window.innerHeight;
    const n = Math.min(RECIPE_TOTAL, Math.max(rShown, rPage()));
    renderRecipes(n, seen ? n : 0);
  });

  /* ================= News: READ MORE 스티커 커서 따라가기 (레시피 VIEW RECIPE와 동일, PC 마우스 전용) =================
     카드 링크(썸네일 + 텍스트) 진입 시 커서 위치에 나타나 부드럽게 추적 · 좌표는 링크 기준 */
  const newsWrap = $('.news');
  if (newsWrap) {
    let nf = null; let nfRaf = 0; let nx = 0; let ny = 0;
    const nfTarget = () => { const r = nf.link.getBoundingClientRect(); return [nx - r.left, ny - r.top]; };
    const nfApply = () => { nf.sticker.style.setProperty('--nx', `${nf.x}px`); nf.sticker.style.setProperty('--ny', `${nf.y}px`); };
    const nfTick = () => {
      nfRaf = 0;
      if (!nf) return;
      const [tx, ty] = nfTarget();
      const k = mqReduce.matches ? 1 : 0.2;
      nf.x += (tx - nf.x) * k; nf.y += (ty - nf.y) * k;
      if (Math.abs(tx - nf.x) < 0.1 && Math.abs(ty - nf.y) < 0.1) { nf.x = tx; nf.y = ty; }
      nfApply();
      if (nf.x !== tx || nf.y !== ty) nfRaf = requestAnimationFrame(nfTick);
    };
    newsWrap.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !mqFine.matches) return;
      const link = e.target.closest('.nfeat a, .nitem a');
      if (!link) { nf = null; return; }
      nx = e.clientX; ny = e.clientY;
      if (!nf || nf.link !== link) {
        nf = { link, sticker: $('.nsticker', link) };
        [nf.x, nf.y] = nfTarget();
        nfApply();
        link.classList.add('is-follow');
      }
      if (!nfRaf) nfRaf = requestAnimationFrame(nfTick);
    });
    newsWrap.addEventListener('pointerleave', () => { nf = null; });
    window.addEventListener('scroll', () => { if (nf && !nfRaf) nfRaf = requestAnimationFrame(nfTick); }, { passive: true });
  }

  /* ================= FAQ: 아코디언 (하나만 열림, 기본 모두 닫힘) ================= */
  // 답변: Figma 1854:24405 (펼침 상태 원문, 줄바꿈 유지)
  const FAQ = [
    { q: '바나나맛우유 1개 칼로리는 얼마인가요?', best: true,
      a: '바나나맛우유 1개(240ml)의 열량은 204kcal입니다.' },
    { q: '당류는 얼마나 들어 있나요?', best: true,
      a: '바나나맛우유 1개(240ml)에는 당류 27g이 들어 있습니다. 1일 영양성분 기준치의 27%에 해당합니다.<br>당류를 줄이고 싶으시다면 바나나맛우유 무가당(9g) 또는 Light(21g)를 선택하실 수 있습니다.' },
    { q: '바나나맛우유 용량이 줄어든 것 같아요.',
      a: '단지모양의 바나나맛우유는 출시부터 현재까지 240ml 용량을 유지하고 있습니다.' },
    { q: '바나나맛우유 무가당은 왜 무가당인데 당류가 있나요?',
      a: '바나나맛우유 무가당은 우유에서 유래한 당류(9g)를 포함하고 있으며, 별도로 설탕을 첨가하지 않은 제품입니다.<br>바나나맛우유 무가당은 설탕 첨가 없이 바나나맛우유의 풍미는 그대로 살린 깔끔한 맛의 제품입니다.' },
    { q: '어떻게 보관해야 하나요?',
      a: '0~10℃에서 냉장 보관하시고, 용기에 표기된 소비기한까지 드시기 바랍니다.<br>개봉 후에는 가급적 바로 드시는 것을 권장합니다. 냉장 보관하시더라도 하루를 넘기지 않는 것이 좋습니다.' },
    { q: '소비기한은 어떻게 읽나요?',
      a: "소비기한이 3개월 이내인 축산물의 경우 '년' 표시를 생략할 수 있습니다.<br>예를 들어 07.23 07시라고 적혀있다면 07월 23일 오전 7시까지입니다." },
    { q: '어디서 살 수 있나요?',
      a: '전국 편의점·대형마트 등 오프라인 매장과 아래 온라인 스토어에서 구입하실 수 있습니다.<br> · 네이버 빙그레 본사 직영몰 : 단지우유, 아이스크림, 더단백, 아카페라, 요플레, 따옴/캐옴, GLC더케어 등<br> · 네이버 빙그레 건강 TFT몰 : 비바시티, 프롬뉴트리, 닥터캡슐 프로바이오틱스, 잘키, 슬림바이브 등' },
    { q: '제품 문의는 어디로 하나요?',
      a: '<strong class="faq__em">고객상담실 080-022-0056</strong> (월~금, 공휴일 제외 09:00~17:30)<br>전화 연결이 어려우시면 홈페이지 고객센터의 1:1 문의하기를 이용해 주세요.<br>제품 이물 등 품질 관련 문의는 제품과 포장재를 보관하신 상태로 연락 주시면 빠른 확인이 가능합니다.' },
  ];
  const faq = $('[data-faq]');
  faq.innerHTML = FAQ.map((f, i) => `
    <div class="faq__item">
      <h3 class="faq__q"><button type="button" class="faq__btn" id="faq-q${i}" aria-expanded="false" aria-controls="faq-a${i}">
        <span class="faq__badge">Q</span><span class="faq__qtext">${f.q}${f.best ? '<span class="faq__best"><i></i>BEST</span>' : ''}</span>
        <svg class="faq__chev" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button></h3>
      <div class="faq__panel" id="faq-a${i}" role="region" aria-labelledby="faq-q${i}" hidden>
        <div class="faq__a"><span class="faq__badge faq__badge--a">A</span><p>${f.a}</p></div>
      </div>
    </div>`).join('');
  const faqItems = $$('.faq__item', faq);
  function toggleFaq(item, open) {
    const btn = $('.faq__btn', item);
    const panel = $('.faq__panel', item);
    if (open === item.classList.contains('is-open')) return;
    btn.setAttribute('aria-expanded', open);
    if (mqReduce.matches) { item.classList.toggle('is-open', open); panel.hidden = !open; return; }
    if (open) {
      panel.hidden = false;
      const h = panel.scrollHeight;
      panel.style.height = '0px'; panel.offsetHeight;
      item.classList.add('is-open');
      panel.style.height = h + 'px';
      panel.addEventListener('transitionend', () => { panel.style.height = ''; }, { once: true });
    } else {
      panel.style.height = panel.scrollHeight + 'px'; panel.offsetHeight;
      item.classList.remove('is-open');
      panel.style.height = '0px';
      panel.addEventListener('transitionend', () => { panel.hidden = true; panel.style.height = ''; }, { once: true });
    }
  }
  faqItems.forEach((item) => {
    $('.faq__btn', item).addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((o) => o !== item && toggleFaq(o, false));
      toggleFaq(item, willOpen);
    });
  });

  /* 빠른 스크롤·앵커 이동으로 IntersectionObserver가 건너뛴 요소 보정 */
  function sweepReveal() {
    const limit = window.innerHeight * 0.8;
    $$('[data-reveal]:not(.is-in), [data-iris]:not(.is-in), .feat:not(.is-in), .srow__text:not(.is-hl)').forEach((el) => {
      if (el.getBoundingClientRect().top < limit) {
        if (el.matches('.srow__text')) el.classList.add('is-hl');
        el.classList.add('is-in');
      }
    });
    waves.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight * 0.88) el.classList.add('is-revealed'); });
    [band, $('[data-timeline] .tl')].forEach((el) => { if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < window.innerHeight * 0.75) el.classList.add('is-in'); });
  }

  /* ================= Scroll loop ================= */
  let ticking = false;
  let sweepT;
  function onScroll() {
    clearTimeout(sweepT); sweepT = setTimeout(sweepReveal, 120);
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { spy(); updateStory(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
