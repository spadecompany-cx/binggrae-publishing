/* =========================================================
   Binggrae 공통 레이아웃 — GNB(메가메뉴)·사이트맵·모바일 메뉴·스크롤 등장·Top 버튼
   (js/main.js의 헤더 모듈과 동일 동작, 서브 페이지용)
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const mqMobile = window.matchMedia('(max-width: 1023px)');
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isMobile = () => mqMobile.matches;
  const root = document.documentElement;

  /* ---------------- Viewport scale (모바일 390 기준 비주얼 스테이지) ---------------- */
  function setScale() {
    const k = Math.min(Math.max(root.clientWidth / 390, 0.82), 1.4);
    root.style.setProperty('--k', k.toFixed(4));
  }
  setScale();
  window.addEventListener('resize', setScale);

  /* ---------------- Scroll lock ---------------- */
  let lockCount = 0;
  const lock = (on) => {
    lockCount = Math.max(0, lockCount + (on ? 1 : -1));
    root.classList.toggle('is-locked', lockCount > 0);
  };

  /* ================= Header ================= */
  const header = $('[data-header]');
  const gnb = $('[data-gnb]');
  const hamburger = $('[data-hamburger]');
  const sitemap = $('[data-sitemap]');
  const mmenu = $('[data-mmenu]');

  // 메가 메뉴: 가장 긴 2depth 높이만큼 헤더가 아래로 열림 (기존 사이트 방식)
  function measureMega() {
    const h = Math.max(...$$('.gnb__sub', gnb).map((ul) => ul.scrollHeight));
    header.style.setProperty('--mega-h', h + 'px');
  }
  const openMega = () => { if (isMobile() || sitemap.classList.contains('is-open')) return; measureMega(); header.classList.add('is-open'); };
  const closeMega = () => header.classList.remove('is-open');
  // 2depth: 진입 시 기본 선택 없음 → 클릭한 메뉴만 활성(굵게) 유지, Hover는 CSS로 굵게
  $$('.gnb__sub a', gnb).forEach((a) => a.addEventListener('click', () => {
    $$('.gnb__sub li.is-active', gnb).forEach((li) => li.classList.remove('is-active'));
    a.parentElement.classList.add('is-active');
  }));
  gnb.addEventListener('mouseenter', openMega);
  header.addEventListener('mouseleave', closeMega);
  gnb.addEventListener('focusin', openMega);
  header.addEventListener('focusout', (e) => { if (!header.contains(e.relatedTarget)) closeMega(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeMega(); closeSitemap(); closeMmenu();
  });

  // 스크롤: PC — 내리면 숨김 / 올리면 다시 표시 (흰 배경 + 옅은 그림자)
  //        Mobile — GNB 항상 상단 고정 (숨기지 않음, 스크롤 시 옅은 그림자만)
  let lastY = window.scrollY;
  function onHeaderScroll() {
    const y = window.scrollY;
    const delta = y - lastY;
    header.classList.toggle('is-scrolled', y > 0);
    if (isMobile()) { header.classList.remove('is-hidden'); lastY = y; return; }
    if (header.classList.contains('is-open') || lockCount) { lastY = y; return; }
    if (y > header.offsetHeight && delta > 4) header.classList.add('is-hidden');
    else if (delta < -4 || y <= header.offsetHeight) header.classList.remove('is-hidden');
    lastY = y;
  }

  // 언어 선택
  const lang = $('[data-lang]');
  const langBtn = $('.lang__btn', lang);
  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = lang.classList.toggle('is-open');
    langBtn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', (e) => { if (!lang.contains(e.target)) { lang.classList.remove('is-open'); langBtn.setAttribute('aria-expanded', false); } });

  // 햄버거: PC → 사이트맵 / Mobile → 우측 패널 메뉴
  function openSitemap() {
    closeMega();
    sitemap.classList.add('is-open'); sitemap.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('is-active'); hamburger.setAttribute('aria-expanded', 'true');
    gnb.style.visibility = 'hidden'; lock(true);
  }
  function closeSitemap() {
    if (!sitemap.classList.contains('is-open')) return;
    sitemap.classList.remove('is-open'); sitemap.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('is-active'); hamburger.setAttribute('aria-expanded', 'false');
    gnb.style.visibility = ''; lock(false);
  }
  function openMmenu() {
    mmenu.classList.add('is-open'); mmenu.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('is-active'); hamburger.setAttribute('aria-expanded', 'true');
    lock(true);
    // 현재 메뉴(제품소개) 펼쳐서 표시
    const cur = $('.m-menu__item.is-current', mmenu);
    if (cur && !cur.classList.contains('is-open')) toggleAcc(cur, true, true);
  }
  function closeMmenu() {
    if (!mmenu.classList.contains('is-open')) return;
    mmenu.classList.remove('is-open'); mmenu.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('is-active'); hamburger.setAttribute('aria-expanded', 'false');
    $$('.m-menu__item.is-open', mmenu).forEach((li) => toggleAcc(li, false));
    lock(false);
  }
  hamburger.addEventListener('click', () => {
    if (isMobile()) mmenu.classList.contains('is-open') ? closeMmenu() : openMmenu();
    else sitemap.classList.contains('is-open') ? closeSitemap() : openSitemap();
  });
  $$('[data-mmenu-close]', mmenu).forEach((el) => el.addEventListener('click', closeMmenu));
  $$('a', mmenu).concat($$('a', sitemap)).forEach((a) => a.addEventListener('click', () => { if (a.hash) { closeMmenu(); closeSitemap(); } }));
  mqMobile.addEventListener('change', () => { closeMmenu(); closeSitemap(); closeMega(); });

  // 모바일 아코디언 (slideDown / slideUp, 한 번에 하나만 열림)
  function toggleAcc(li, open, instant) {
    const sub = $('.m-menu__sub', li);
    const btn = $('.m-menu__toggle', li);
    const full = sub.scrollHeight;
    if (instant) sub.style.transition = 'none';
    if (open) {
      li.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      sub.style.height = full + 'px';
      const done = () => { if (li.classList.contains('is-open')) sub.style.height = 'auto'; };
      instant ? done() : sub.addEventListener('transitionend', done, { once: true });
    } else {
      li.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
      sub.style.height = full + 'px';
      sub.offsetHeight; // reflow
      sub.style.height = '0px';
    }
    if (instant) { sub.offsetHeight; sub.style.transition = ''; }
  }
  $$('.m-menu__item', mmenu).forEach((li) => {
    $('.m-menu__toggle', li).addEventListener('click', () => {
      const willOpen = !li.classList.contains('is-open');
      $$('.m-menu__item.is-open', mmenu).forEach((o) => o !== li && toggleAcc(o, false));
      toggleAcc(li, willOpen);
    });
  });

  /* ================= Reveal on scroll (공통 진입 감지) =================
     기본: rootMargin 하단 여백(-20% 등)만큼 화면 안으로 들어와야 등장 → 스크롤 시 기존 모션 그대로
     보완(2026-12-04): 세로가 큰 화면에서 최초 진입 시 이미 화면에 보이는 콘텐츠가 하단 여백 구간에 걸려
       스크롤 전까지 빈 영역으로 남던 문제 →
       1) 최초 진입: 사용자가 스크롤하기 전, 요소의 첫 판정 시점에 실제 뷰포트(0 ~ innerHeight) 안이면 바로 등장
       2) 리사이즈(창 크기·해상도 변경): 대기 중인 요소 중 실제 뷰포트 안에 있는 것을 등장
          (모바일 주소창 높이 변화처럼 스크롤 중 발생하는 높이 변화는 제외 → 모바일 스크롤 등장은 기존과 동일)
       3) 최초 단계 재판정: 아래 sweepInitial 참고
     · 해상도 하드코딩 없이 getBoundingClientRect 기준 · 등장 모션/지연(--d)/순차는 각 요소 CSS 그대로 */
  const pending = new Map(); // el → fire()
  const REVEAL_GROUP = '[data-reveal-group], .blineup'; // 함께 등장하는 영역 (브랜드 상세 제품 라인업 공통)
  let initialPhase = true;   // 첫 사용자 입력(스크롤·터치·키·클릭) 전까지
  let layoutRO = null;
  const endInitial = () => { initialPhase = false; if (layoutRO) { layoutRO.disconnect(); layoutRO = null; } };
  ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach((t) => window.addEventListener(t, endInitial, { once: true, passive: true }));
  const inViewport = (r) => r.width > 0 && r.height > 0 && r.top < window.innerHeight && r.bottom > 0;
  /* 3) 최초 단계 재판정 (2026-12-04 · 전 브랜드 상세 공통)
        사용자 입력 전, 웹폰트·이미지 로드나 스크롤 복원(새로고침)·#해시 이동처럼 레이아웃·위치가 바뀌어
        화면 안에 들어온 대기 요소가 빈 채로 남지 않도록 실제 위치 기준으로 다시 판정 (고정 딜레이 없음)
        · 키비주얼(히어로)과 무관하게 독립 실행 · 등장 콜백은 요소당 1회(fire 내부 done 가드) */
  let sweepRaf = 0;
  const sweepInitial = () => {
    if (!initialPhase || sweepRaf) return;
    sweepRaf = requestAnimationFrame(() => {
      sweepRaf = 0;
      if (!initialPhase) return;
      pending.forEach((fire, el) => { if (inViewport(el.getBoundingClientRect())) fire(); });
    });
  };
  window.addEventListener('load', sweepInitial);
  window.addEventListener('pageshow', sweepInitial);           // 뒤로가기(bfcache) 복원 포함
  window.addEventListener('scroll', sweepInitial, { passive: true }); // 입력 없는 스크롤 = 스크롤 복원·해시 이동
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sweepInitial);
  if ('ResizeObserver' in window) { layoutRO = new ResizeObserver(sweepInitial); layoutRO.observe(document.body); } // 문서 높이 변화(이미지·폰트 로드 등)
  function onEnter(el, cb, margin = '0px 0px -20% 0px') {
    if (!el) return;
    let first = true; let done = false;
    const fire = (fromGroup) => {
      if (done) return; done = true; ob.disconnect(); pending.delete(el); cb(el);
      // 묶음 등장 (2026-12-04): 제품 라인업(.blineup) 등 묶음 영역은 첫 요소(제목)가 등장하면
      // 아직 화면 아래에 있는 썸네일 카드도 스크롤을 기다리지 않고 함께 등장 (모션·순차 지연은 각 요소 CSS 그대로)
      if (fromGroup) return;
      const grp = el.closest(REVEAL_GROUP);
      if (grp) pending.forEach((f, other) => { if (grp.contains(other)) f(true); });
    };
    const ob = new IntersectionObserver((ens) => {
      ens.forEach((en) => {
        const atStart = first && initialPhase && inViewport(en.boundingClientRect);
        first = false;
        if (en.isIntersecting || atStart) fire();
      });
    }, { rootMargin: margin });
    pending.set(el, fire);
    ob.observe(el);
  }
  // 리사이즈 재판정 (가로 변경 또는 스크롤과 무관한 세로 변경)
  let lastW = window.innerWidth; let lastScrollT = 0; let rzT;
  window.addEventListener('scroll', () => { lastScrollT = performance.now(); }, { passive: true });
  window.addEventListener('resize', () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      const wChanged = window.innerWidth !== lastW; lastW = window.innerWidth;
      if (!wChanged && performance.now() - lastScrollT < 400) return; // 모바일 주소창 등 스크롤 중 높이 변화
      pending.forEach((fire, el) => { if (inViewport(el.getBoundingClientRect())) fire(); });
    }, 150);
  });
  const addIn = (el) => el.classList.add('is-in');
  const io = { observe: (el) => onEnter(el, addIn) }; // 기존 revealObserver.observe(el) 호환
  $$('[data-reveal], [data-visual]').forEach((el) => {
    if (el.closest('[data-hero]')) return; // 히어로는 로드 시퀀스로 처리
    io.observe(el);
  });

  /* ================= Top / Down 버튼 (bing.co.kr 동일) =================
     스크롤 300px 미만: 아래로 버튼(맨 아래로) · 300px 이상: 맨 위로 버튼 · 이동 1000ms(jQuery swing 이징) */
  const aside = $('[data-aside-top]');
  const swing = (p) => 0.5 - Math.cos(p * Math.PI) / 2;
  function scrollToY(y) {
    if (mqReduce.matches) { window.scrollTo(0, y); return; }
    const y0 = window.scrollY; const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1000); window.scrollTo(0, y0 + (y - y0) * swing(p)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  $('[data-totop]', aside).addEventListener('click', () => scrollToY(0));
  $('[data-todown]', aside).addEventListener('click', () => scrollToY(document.documentElement.scrollHeight - window.innerHeight));
  const updateAside = () => aside.classList.toggle('is-top', window.scrollY >= 300);

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onHeaderScroll();
      updateAside();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 다른 스크립트(brand.js)에서 재사용
  /* ---------------- 공식 스토어 바로가기: 모바일 화면에서는 네이버 브랜드스토어 모바일 페이지로 (새 창 유지) ---------------- */
  const storeLinks = $$('a.bh__cta[href*="//brand.naver.com/"]');
  storeLinks.forEach((a) => { a.dataset.pcHref = a.getAttribute('href'); });
  const syncStore = () => storeLinks.forEach((a) => {
    a.setAttribute('href', isMobile() ? a.dataset.pcHref.replace('//brand.naver.com/', '//m.brand.naver.com/') : a.dataset.pcHref);
  });
  syncStore();
  mqMobile.addEventListener('change', syncStore);
  // 모바일: 휴대폰 크기의 새 창으로 열기 (실제 휴대폰에서는 일반 새 탭으로 열림)
  storeLinks.forEach((a) => a.addEventListener('click', (e) => {
    if (!isMobile() || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const w = window.open(a.href, 'bgStoreMobile', 'popup=yes,width=430,height=932');
    if (w) { e.preventDefault(); try { w.opener = null; } catch (err) { /* noop */ } }
  }));

  /* ================= 영양정보 숫자 롤 (공통 · 2026-12-04) =================
     - 열량(kcal)과 영양표 수치(110mg · 6% · 3.6g · '0.5g 미만' 등)의 숫자만 굴리고 단위·문구는 목표값 그대로 유지
     - 소수점 자릿수는 목표값 기준 · 진입·맛/제품 전환 모두 항상 0에서 시작 (값이 같아도 롤)
     - 섹션 최초 진입: primeRoll로 0 상태를 만든 뒤 enterRoll로 0 → 실제 값 (행 간 0.03s 순차, 인터랙션 정의서 N-02)
     - prefers-reduced-motion: 롤 없이 값만 표시 */
  const ROLL_SEL = '[data-n="kcal"], .nrow dd[data-n]';
  const NUM_RE = /\d+(?:\.\d+)?/g;
  const rollState = new WeakMap(); // el → { raf, timer }
  const decOf = (n) => (n.split('.')[1] || '').length;
  function rollText(el, to, { delay = 0, dur = 600 } = {}) {
    if (!el) return;
    to = String(to);
    el.dataset.rollTo = to; // 최종 목표값 (진행 중 프레임이 아닌 값을 기준으로 삼기 위함)
    delete el.dataset.rollPrimed;
    const st = rollState.get(el); if (st) { cancelAnimationFrame(st.raf); clearTimeout(st.timer); }
    const toNums = to.match(NUM_RE);
    if (!toNums || mqReduce.matches) { el.textContent = to; return; }
    // 숫자는 항상 0에서 올라감 (2026-12-04 · 이전 맛/제품과 값이 같아도 매번 롤)
    const fromNums = toNums.map(() => 0);
    const parts = to.split(NUM_RE);
    const targets = toNums.map(Number); const decs = toNums.map(decOf);
    const frame = (k) => parts[0] + targets.map((t, i) => (fromNums[i] + (t - fromNums[i]) * k).toFixed(decs[i]) + parts[i + 1]).join('');
    el.textContent = frame(0);
    const state = { raf: 0, timer: 0 }; rollState.set(el, state);
    const start = () => {
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = p < 1 ? frame(1 - Math.pow(1 - p, 3)) : to; // ease-out cubic, 끝은 원문 그대로
        if (p < 1) state.raf = requestAnimationFrame(step);
      };
      state.raf = requestAnimationFrame(step);
    };
    if (delay > 0) state.timer = setTimeout(start, delay); else start();
  }
  // 진입 전: 숫자를 0으로 (값은 data-roll-to에 보관) · 진입 시 enterRoll
  function primeRoll(root) {
    if (!root || mqReduce.matches) return;
    root.querySelectorAll(ROLL_SEL).forEach((el) => {
      const st = rollState.get(el); if (st) { cancelAnimationFrame(st.raf); clearTimeout(st.timer); } // 초기 제품 설정 롤 중이면 중단
      const v = el.dataset.rollTo || el.textContent;
      if (!NUM_RE.test(v)) { NUM_RE.lastIndex = 0; return; }
      NUM_RE.lastIndex = 0;
      el.dataset.rollTo = v; el.dataset.rollPrimed = '1';
      el.textContent = v.replace(NUM_RE, (m) => (0).toFixed(decOf(m)));
    });
  }
  function enterRoll(root, force) {
    if (!root) return;
    if (root.dataset.rollHold && !force) return; // 라인업 → 영양정보 이동 중: 도착 후 releaseRoll에서 실행
    const rows = [];
    root.querySelectorAll(ROLL_SEL).forEach((el) => {
      if (!el.dataset.rollPrimed) return;
      const row = el.closest('.nrow');
      const idx = row ? Array.prototype.indexOf.call(row.parentElement.children, row) + 1 : 0; // 열량 0 → 표 행 순서
      rows.push([el, idx]);
    });
    rows.forEach(([el, idx]) => rollText(el, el.dataset.rollTo, { delay: idx * 30, dur: 900 }));
  }

  // 라인업 카드 → 영양정보 이동 (2026-12-04): 이동하는 동안 숫자를 0으로 대기 → 스크롤이 멈춰 도착하면 0부터 롤
  //  (클릭 즉시 롤하면 스크롤 도중 끝나 보이지 않던 문제 · 최초 진입 롤과 중복 실행되지 않도록 hold)
  function holdRoll(root) {
    if (!root || mqReduce.matches) return;
    root.dataset.rollHold = '1';
    primeRoll(root);
  }
  function releaseRoll(root) {
    if (!root || !root.dataset.rollHold) return;
    delete root.dataset.rollHold;
    primeRoll(root);
    enterRoll(root, true);
  }

  window.BG = { $, $$, mqMobile, mqReduce, isMobile, lock, revealObserver: io, onEnter, rollText, primeRoll, enterRoll, holdRoll, releaseRoll };
})();
