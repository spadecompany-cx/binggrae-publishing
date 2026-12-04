/* =========================================================
   Binggrae 제품소개 — Interaction (Vanilla JS)
   모듈: viewport / header(GNB·사이트맵·모바일 메뉴) / reveal / hero / counter
         parallax·sticker hover / marquee / brands(tab·search·more) / top button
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
  /* 대표 브랜드(PC): 화면 하단에 걸치는 순간 바로 등장 — 앞 브랜드 등장이 끝나기 전에 다음 제품이 걸쳐 보이도록 */
  const ioEarly = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      ioEarly.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px 0px 0px', threshold: 0 }); // 화면에 들어오는 순간 시작 — 등장 모션이 화면 밖에서 지나가지 않도록
  $$('[data-reveal], [data-visual]').forEach((el) => {
    if (el.closest('[data-hero]')) return; // 히어로는 로드 시퀀스로 처리
    (!isMobile() && el.closest('.showcase') ? ioEarly : io).observe(el);
  });

  /* ================= Hero entrance + counter ================= */
  const hero = $('[data-hero]');
  function countUp(el) {
    const end = +el.dataset.count;
    if (mqReduce.matches) { el.textContent = end; return; }
    const dur = 1200; const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  function startHero() {
    if (hero.classList.contains('is-loaded')) return;
    hero.classList.add('is-loaded');
    $$('[data-reveal]', hero).forEach((el) => el.classList.add('is-in'));
    // 숫자 카운트도 각 박스가 올라오는 순서(--d)에 맞춰 시작
    $$('[data-count]', hero).forEach((el) => {
      const d = parseFloat(el.closest('[data-reveal]')?.style.getPropertyValue('--d')) || 0.9;
      setTimeout(() => countUp(el), mqReduce.matches ? 0 : (d + 0.25) * 1000);
    });
  }
  $$('[data-count]', hero).forEach((el) => { if (!mqReduce.matches) el.textContent = '0'; });
  const heroImg = $('.hero__bg img', hero);
  if (heroImg.complete) requestAnimationFrame(startHero);
  else { heroImg.addEventListener('load', startHero); setTimeout(startHero, 1500); }

  /* ================= Sticker parallax & hover wobble (PC) ================= */
  const parallaxEls = $$('[data-parallax]');
  function updateParallax() {
    if (isMobile() || mqReduce.matches) return;
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const raw = (r.top + r.height / 2 - vh / 2) * -parseFloat(el.dataset.parallax);
      const offset = Math.max(-36, Math.min(36, raw)); // 과도한 이동 방지
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  }
  $$('[data-brand-row]').forEach((row) => {
    const photo = $('.visual.pc-only .visual__photo', row);
    if (!photo) return;
    photo.addEventListener('mouseenter', () => { row.classList.remove('is-hover'); void row.offsetWidth; row.classList.add('is-hover'); });
    row.addEventListener('animationend', (e) => { if (e.animationName === 'wobble') row.classList.remove('is-hover'); });
  });

  /* ================= ICONS 스마일 일러스트 순차 드로잉 =================
     진입 시(1회) 스마일 곡선 왼→오 → 별(*) 팔이 중심에서 바깥으로 하나씩 (전체 1.6s)
     원본 도형은 그대로 두고 중심선 마스크로 드러냄 → 완료 후 마스크 제거 · 모션 줄이기: 정적 */
  const smileSvg = $('[data-smile-draw]');
  if (smileSvg && !mqReduce.matches) {
    const art = $('.icons__deco-art', smileSvg);
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const pens = $$('mask[id="icons-smile-mask"] path', smileSvg).map((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L} ${L + 2}`; p.style.strokeDashoffset = L;
      return { p, L, t0: parseFloat(p.dataset.t0), t1: parseFloat(p.dataset.t1) };
    });
    art.setAttribute('mask', 'url(#icons-smile-mask)');
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - start) / 1600);
        pens.forEach(({ p, L, t0, t1 }) => { const q = Math.max(0, Math.min(1, (k - t0) / (t1 - t0))); p.style.strokeDashoffset = L * (1 - ease(q)); });
        if (k < 1) requestAnimationFrame(tick); else art.removeAttribute('mask');
      };
      requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(smileSvg);
  }

  /* ================= Marquee ribbons ================= */
  const ribbon = $('[data-ribbon]');
  const tracks = $$('[data-marquee]').map((track) => {
    const seq = $('.tape__seq', track);
    const tape = track.parentElement;
    // 테이프 길이를 채울 만큼 시퀀스 복제 (끊김 없는 루프)
    const fill = () => {
      $$('.tape__seq', track).slice(1).forEach((n) => n.remove());
      const w = seq.offsetWidth; const need = tape.offsetWidth + w;
      let total = w;
      while (total < need) { const c = seq.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); total += c.offsetWidth; }
      return w;
    };
    return { track, tape, dir: +track.dataset.marquee, speed: +track.dataset.speed, phase: +(track.dataset.phase || 0), width: fill(), fill, x: 0, slow: 1 };
  });
  let boost = 0; let lastScrollY = window.scrollY; let lastT = performance.now();
  tracks.forEach((t) => {
    t.tape.addEventListener('mouseenter', () => { if (!isMobile()) t.slow = 0.3; });
    t.tape.addEventListener('mouseleave', () => { t.slow = 1; });
  });
  let ribbonVisible = true;
  new IntersectionObserver(([en]) => { ribbonVisible = en.isIntersecting; }, { rootMargin: '200px 0px' }).observe(ribbon);
  window.addEventListener('resize', () => tracks.forEach((t) => { t.width = t.fill(); }));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => tracks.forEach((t) => { t.width = t.fill(); }));

  // 무한 루프: 시퀀스 1개 폭(W) 단위로 위치를 순환 → 항상 [-W, 0) 범위에 그려 이음새 없이 반복
  // phase = Figma 시작 위치(테이프 왼쪽에서 첫 글자까지 거리, 모바일은 390 기준 비율)
  function renderTape(t) {
    const phase = t.phase * (isMobile() ? 194 / 335 : 1);
    const x = ((((t.x + phase) % t.width) + t.width) % t.width) - t.width;
    t.track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
  }
  tracks.forEach(renderTape);
  window.addEventListener('resize', () => tracks.forEach(renderTape));

  function tickMarquee(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
    if (ribbonVisible && !mqReduce.matches) {
      boost *= 0.92; // 속도 부스트 자연 감소
      const mobileFactor = isMobile() ? 0.8 : 1;
      tracks.forEach((t) => {
        t.cur = t.cur == null ? t.slow : t.cur + (t.slow - t.cur) * 0.08;
        const v = t.speed * mobileFactor * t.cur * (1 + boost);
        t.x = (t.x + t.dir * v * dt) % t.width;
        renderTape(t);
      });
    }
    requestAnimationFrame(tickMarquee);
  }
  requestAnimationFrame(tickMarquee);

  /* ================= Brands: tab / search / more ================= */
  const DATA = window.BRAND_DATA;
  const grid = $('[data-grid]');
  const tabsWrap = $('[data-tabs]');
  const tabs = $$('.tab', tabsWrap);
  const indicator = $('[data-tab-indicator]');
  const chips = $('[data-chips]');
  const chipsScroll = $('[data-chips-scroll]');
  const moreBtn = $('[data-more]');
  const moreCount = $('[data-more-count]');
  const searchForm = $('[data-search]');
  const searchInput = $('.search__input', searchForm);

  const state = { cat: 'ice', query: '', shown: 0 };
  const pageSize = () => (isMobile() ? 4 : 8);

  function list() {
    const q = state.query.trim().toLowerCase();
    return DATA.brands.filter((b) => (state.cat === 'all' || b.cat === state.cat) &&
      (!q || (b.name + b.desc).toLowerCase().includes(q)));
  }
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function cardHTML(b, i, row) {
    // 클릭(링크) 영역 = 섬네일 전체 / 텍스트 정보는 링크 밖
    return `<li class="bcard" style="--i:${i};--row:${row}">
      <a class="bcard__link" href="${b.href || '#'}" style="--glow:${b.glow}" aria-label="${esc(b.name)} 제품 보러가기">
        <span class="bcard__thumb">
          <span class="bcard__glow" aria-hidden="true"></span>
          <img class="bcard__img" src="assets/product/${b.img}" alt="${esc(b.name)} 제품 이미지" width="${b.iw}" height="${b.ih}" loading="lazy" style="${b.fit ? `object-fit:${b.fit};` : ''}${b.hs ? `--hs:${b.hs};` : ''}--iw:${b.iw}px;--ih:${b.ih}px;--miw:calc(${b.mw}px * var(--k, 1));--mih:calc(${b.mh}px * var(--k, 1))">
          <span class="bcard__more" aria-hidden="true"><span class="bcard__more-in"><i class="bcard__dot"></i>제품 보러가기</span><img class="bcard__arrow" src="assets/icon/arrow-small.svg" alt=""></span>
        </span>
      </a>
      <div class="bcard__info">
        <strong class="bcard__name">${esc(b.name)}</strong>
        <span class="bcard__desc">${esc(b.desc)}</span>
        <span class="bcard__counts">${b.counts.map((c) => `<span class="count">${esc(c)}</span>`).join('')}</span>
      </div>
    </li>`;
  }

  function updateMore(items) {
    const total = state.query ? items.length : DATA.categories[state.cat].total;
    moreCount.textContent = `${Math.min(state.shown, total)} / ${total}`;
    const hasMore = state.shown < items.length;
    moreBtn.disabled = !hasMore;
    moreBtn.parentElement.hidden = items.length === 0;
    moreBtn.title = hasMore ? '' : '현재 시안에 포함된 제품을 모두 표시했습니다';
  }

  function render(animate = true) {
    const items = list();
    state.shown = Math.min(pageSize(), items.length);
    const cols = isMobile() ? 2 : 4;
    if (!items.length) {
      grid.innerHTML = state.query
        ? `<li class="brands__empty"><strong>'${esc(state.query)}'에 대한 검색 결과가 없습니다.</strong>제품명 또는 브랜드명을 다시 확인해 주세요.</li>`
        : `<li class="brands__empty"><strong>${DATA.categories[state.cat].label} 제품 정보를 준비 중입니다.</strong>곧 더 많은 제품을 소개해 드릴게요.</li>`;
    } else {
      grid.innerHTML = items.slice(0, state.shown).map((b, i) => cardHTML(b, animate ? i : 0, Math.floor(i / cols))).join('');
    }
    updateMore(items);
  }

  function switchTo(cat, { animate = true } = {}) {
    state.cat = cat;
    tabs.forEach((t) => {
      const on = t.dataset.cat === cat;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    moveIndicator(animate);
    if (animate && !mqReduce.matches) {
      grid.classList.add('is-leaving');
      setTimeout(() => { render(); grid.classList.remove('is-leaving'); }, 200);
    } else render(animate);
    if (isMobile()) centerTab(animate);
  }

  function moveIndicator(animate) {
    const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (!cur) return;
    indicator.classList.toggle('no-anim', !animate);
    indicator.style.width = cur.offsetWidth + 'px';
    indicator.style.height = cur.offsetHeight + 'px';
    indicator.style.transform = `translate(${cur.offsetLeft}px, ${cur.offsetTop}px)`;
  }
  function centerTab(smooth) {
    const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (window.BGTabAlign && BGTabAlign.align(chipsScroll, cur, { smooth })) return; // 모바일: 공통 탭 자동 정렬 (js/drag-scroll.js)
    const left = cur.offsetLeft - (chipsScroll.clientWidth - cur.offsetWidth) / 2;
    chipsScroll.scrollTo({ left: Math.max(0, left), behavior: smooth ? 'smooth' : 'auto' });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { if (t.dataset.cat !== state.cat) switchTo(t.dataset.cat); });
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); n.click();
    });
  });
  // 스크롤 끝에서 페이드 제거
  chipsScroll.addEventListener('scroll', () => {
    chips.classList.toggle('is-end', chipsScroll.scrollLeft + chipsScroll.clientWidth >= chipsScroll.scrollWidth - 2);
  }, { passive: true });
  // 첫 진입 시 탭 줄이 살짝 밀렸다 돌아오며 '넘길 수 있음'을 안내 (세션당 1회)
  new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting || !isMobile() || mqReduce.matches) return;
    let seen = false; try { seen = sessionStorage.getItem('chipNudge') === '1'; } catch (e) { /* storage unavailable */ }
    if (!seen) {
      chips.classList.add('is-nudge');
      chips.addEventListener('animationend', () => chips.classList.remove('is-nudge'), { once: true });
      try { sessionStorage.setItem('chipNudge', '1'); } catch (e) { /* ignore */ }
    }
    obs.disconnect();
  }, { threshold: 0.8 }).observe(chips);

  // 검색 (입력 시 실시간 필터 + 제출)
  let searchTimer;
  const searchClear = $('[data-search-clear]', searchForm);
  const syncClear = () => {
    const has = searchInput.value.length > 0;
    searchClear.hidden = !has;
    searchForm.classList.toggle('has-value', has);
  };
  // X 아이콘: 검색어 삭제 → 목록 복원 → 입력창에 포커스 유지
  searchClear.addEventListener('click', () => {
    searchInput.value = ''; syncClear();
    clearTimeout(searchTimer); state.query = ''; render();
    searchInput.focus();
  });
  searchInput.addEventListener('input', () => {
    syncClear();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.query = searchInput.value; render(); }, 250);
  });
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault(); clearTimeout(searchTimer);
    state.query = searchInput.value; render();
    if (isMobile()) searchInput.blur();
  });
  // 모바일: 키보드가 올라오면 검색창을 화면 위쪽으로
  searchInput.addEventListener('focus', () => {
    if (!isMobile()) return;
    setTimeout(() => {
      const y = searchForm.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: y, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    }, 300);
  });

  // 더보기
  moreBtn.addEventListener('click', () => {
    const items = list();
    const start = state.shown;
    const next = items.slice(start, start + pageSize());
    if (!next.length) return;
    moreBtn.classList.remove('is-pressed'); void moreBtn.offsetWidth; moreBtn.classList.add('is-pressed');
    const cols = isMobile() ? 2 : 4;
    grid.insertAdjacentHTML('beforeend', next.map((b, i) => cardHTML(b, i, Math.floor(i / cols))).join(''));
    state.shown += next.length;
    updateMore(items);
    if (isMobile()) {
      const first = grid.children[start];
      const y = first.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: y, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    }
  });

  switchTo('ice', { animate: false });
  let lastMobile = isMobile();
  window.addEventListener('resize', () => {
    moveIndicator(false);
    if (lastMobile !== isMobile()) { lastMobile = isMobile(); render(false); }
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveIndicator(false));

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
  /* ================= GNB 카테고리 → 전체 브랜드 탭 연결 =================
     GNB·사이트맵·모바일 메뉴의 #icecream / #milk / #yogurt / #ambient (다른 페이지에서는 index.html#…)
     → 해당 탭 선택 + 전체 브랜드 영역(제목·탭이 보이도록)으로 스크롤. 페이지 진입 시 해시도 동일하게 처리 */
  const HASH_CAT = { 'all-brands': 'all', icecream: 'ice', milk: 'milk', yogurt: 'yogurt', ambient: 'ambient' }; // #all-brands: 전체 탭 (모바일 GNB 제품소개 > 전체보기)
  function goCategory(hash, smooth) {
    const cat = HASH_CAT[(hash || '').replace('#', '')];
    if (!cat) return false;
    if (state.query) { searchInput.value = ''; syncClear(); state.query = ''; }
    if (cat !== state.cat) switchTo(cat, { animate: smooth });
    else render(false);
    const head = $('#brands-title') || $('#all-brands');
    const headerH = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 0;
    const y = Math.max(0, head.getBoundingClientRect().top + window.scrollY - headerH - 40);
    if (smooth) scrollToY(y); else window.scrollTo(0, y);
    return true;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.getAttribute('href'), location.href);
    if (url.pathname !== location.pathname || !HASH_CAT[url.hash.slice(1)]) return;
    e.preventDefault();
    history.replaceState(null, '', url.hash);
    requestAnimationFrame(() => goCategory(url.hash, true)); // 메뉴 닫힘(스크롤 잠금 해제) 이후 이동
  });
  // 탭 버튼 id(#icecream 등)가 주소 해시와 같아, 다른 페이지 GNB로 진입·해시 변경 시 브라우저가 탭에 자동 포커스 → 포커스 테두리(붉은 선)가 보이지 않도록 해제
  const releaseHashFocus = () => { const a = document.activeElement; if (a && a.classList.contains('tab') && tabs.includes(a)) a.blur(); };
  window.addEventListener('hashchange', () => { goCategory(location.hash, true); releaseHashFocus(); });
  if (HASH_CAT[location.hash.slice(1)]) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    releaseHashFocus();
    window.addEventListener('load', () => setTimeout(() => { goCategory(location.hash, false); releaseHashFocus(); }, 60));
  }

  $('[data-totop]', aside).addEventListener('click', () => scrollToY(0));
  $('[data-todown]', aside).addEventListener('click', () => scrollToY(document.documentElement.scrollHeight - window.innerHeight));
  const updateAside = () => aside.classList.toggle('is-top', window.scrollY >= 300);

  /* ================= Hero cover (흰 배경 시트가 키비주얼을 덮으며 올라옴) ================= */
  const icons = $('.icons');
  function updateCover() {
    const vh = window.innerHeight;
    const top = icons.getBoundingClientRect().top;          // 시트 상단 위치
    // 시트 상단이 화면 하단(vh)에서 화면 상단(0)까지 올라오는 동안 0 → 1
    const p = Math.min(Math.max((vh - top) / vh, 0), 1);
    root.style.setProperty('--cover', p.toFixed(3));
  }

  /* ================= Scroll loop ================= */
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const now = performance.now();
    boost = Math.min(boost + Math.abs(y - lastScrollY) / 260, 2.5); // 빠른 스크롤 시 리본 가속
    lastScrollY = y;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onHeaderScroll();
      updateCover();
      updateParallax();
      updateAside();
      ticking = false;
    });
    void now;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
