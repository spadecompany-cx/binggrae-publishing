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

  /* ================= Reveal on scroll ================= */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -20% 0px', threshold: 0 });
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

  window.BG = { $, $$, mqMobile, mqReduce, isMobile, lock, revealObserver: io };
})();
