/* =========================================================
   Binggrae 일반 브랜드(끌레도르) — Interaction (Vanilla JS)
   주력 브랜드(바나나맛우유, js/brand.js) 퍼블 결과물과 동일한 모션 체계·수치
   모듈: hero / sticky tabs(scroll-spy) / wave / story head(쿠키 라인 드로잉) / band(패키지 플로팅) /
         lineup(카테고리 그룹) / features / nutrition(카테고리 → 제품 2단계) / other brands(스마일 드로잉·자동 흐름) / faq
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, mqMobile, mqReduce, isMobile, revealObserver } = window.BG;

  /* 한 번만 실행되는 진입 감지 */
  function onEnter(el, cb, margin) { window.BG.onEnter(el, cb, margin); } // 공통(layout.js): 최초 뷰포트·리사이즈 판정 포함
  const ease3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ================= Hero: 포커스 인 → 라인 마스크 → 스티커 부착 ================= */
  const hero = $('[data-bhero]');
  const heroImg = $('.bh__bg img', hero);
  const startHero = () => hero.classList.add('is-loaded');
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
    const y = sections[i].getBoundingClientRect().top + window.scrollY - stickOffset() + 1;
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

  /* ================= Line up: 카테고리 그룹 (Figma 972:2 / 1683:9) =================
     s: PC 이미지 박스(153) 안 제품컷 크기 · 카드 클릭 → 영양·원재료로 이동 + 해당 제품 선택 */
  const CATS = [
    { key: 'bar', label: '바', nLabel: '필름 바', items: [
      { id: 'cookiecream', name: '쿠키앤크림 바', tab: '쿠키앤크림', vol: '90ml', img: 'bar-cookiecream.png', s: 92, best: true }, // 대표 제품 배지 (Figma 2556:7926 · 2556:7935)
      { id: 'berrymix', name: '베리믹스 바', tab: '베리믹스', vol: '90ml', img: 'bar-berrymix.png', s: 92 },
      { id: 'cookiechoco', name: '쿠키앤초코 바', tab: '쿠키앤초코', vol: '90ml', img: 'bar-cookiechoco.png', s: 92 },
      { id: 'hazelnut', name: '헤이즐넛 초코', tab: '헤이즐넛 초코', vol: '90ml', img: 'bar-hazelnut.png', s: 92 },
      { id: 'creamcheese', name: '크림치즈바 블루베리', tab: '크림치즈 블루베리', vol: '85ml', img: 'bar-creamcheese.png', s: 92 },
    ] },
    { key: 'protein', label: '더단백 바', nLabel: '더단백 바', items: [
      { id: 'pchoco', name: '더단백바 초코', tab: '초코', vol: '85ml', img: 'protein-choco.png', s: 96 },
      { id: 'pcaramel', name: '더단백바 카라멜', tab: '카라멜', vol: '85ml', img: 'protein-caramel.png', s: 96 },
    ] },
    { key: 'cup', label: '미니컵', nLabel: '미니컵', items: [
      { id: 'redcarpet', name: '레드카펫 치즈케익', tab: '레드카펫 치즈케익', vol: '110ml', img: 'cup-redcarpet.png', s: 65 },
      { id: 'chocolat', name: '쇼콜라 치즈케익', tab: '쇼콜라 치즈케익', vol: '110ml', img: 'cup-chocolat.png', s: 65 },
    ] },
    { key: 'parfait', label: '파르페', nLabel: '파르페', items: [
      { id: 'cherry', name: '파르페 체리블라썸', tab: '체리블라썸', vol: '260ml', img: 'parfait-cherry.png', s: 85 },
      { id: 'pchoco2', name: '파르페 초코', tab: '초코', vol: '260ml', img: 'parfait-choco.png', s: 85 },
      { id: 'pcookie', name: '파르페 쿠키앤크림', tab: '쿠키앤크림', vol: '260ml', img: 'parfait-cookiecream.png', s: 85 },
    ] },
  ];
  // 영양정보 탭 순서: Figma 1단계 탭(필름 바 · 미니컵 · 파르페 · 더단백 바)
  const NUTRI_CAT_ORDER = ['bar', 'cup', 'parfait', 'protein'];
  const ARROW = '<img src="assets/cledor/icons/arrow-down.svg" alt="" width="16" height="16">';
  let k = 0;
  $('[data-cgroups]').innerHTML = CATS.map((c) => `
    <section class="cgroup" aria-label="${c.label} ${c.items.length}종">
      <h3 class="cgroup__label" data-reveal>${c.label} <span class="en-s">${c.items.length}</span></h3>
      <ul class="cgroup__cards">${c.items.map((p) => `
        <li class="lcard ccard" data-reveal style="--d:${((k++ % 7) * 0.08).toFixed(2)}s;--s:${p.s}px"><a class="lcard__link" href="#nutrition" data-product-link="${p.id}" aria-label="${p.name} 영양·원재료 정보 보기"><div class="lcard__img">${p.best ? '<span class="lcard__badge">대표 제품</span>' : ''}<img src="assets/cledor/${p.img}" alt="${p.name}" width="${p.s}" height="${p.s}" loading="lazy"><span class="lcard__more" aria-hidden="true">영양정보 보기${ARROW}</span></div><div class="lcard__info"><p class="lcard__name">${p.name}</p><p class="lcard__spec">${p.vol}<span data-card-kcal="${p.id}"></span></p></div></a></li>`).join('')}
      </ul>
    </section>`).join('');
  $$('[data-cgroups] [data-reveal]').forEach((el) => revealObserver.observe(el));

  /* ================= Wave divider: 최초 진입 펼침 + 스크롤 연동 물결 (brand.js 동일) ================= */
  const waves = $$('.wave[data-wave="reveal"]');
  waves.forEach((el) => onEnter(el, (e) => e.classList.add('is-revealed'), '0px 0px -12% 0px'));
  const WAVE_BASE = 0.12; const WAVE_AMP = 0.28; const WAVE_SPEED = 0.7; const WAVE_SCROLL = 0.005; const WAVE_EASE = 0.08;
  const parsePath = (d) => (d.match(/[MCLSQHVZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || []).reduce((segs, t) => {
    if (/[a-z]/i.test(t)) segs.push({ c: t.toUpperCase(), n: [] }); else segs[segs.length - 1].n.push(+t);
    return segs;
  }, []);
  const waveSets = $$('.wave').map((wrap, i) => ({
    wrap, cur: 0, visible: false, seed: i * 1.7,
    paths: $$('path', wrap).map((p) => {
      const vb = p.ownerSVGElement.viewBox.baseVal;
      return { p, d0: p.getAttribute('d'), w: vb.width, h: vb.height, mo: p.ownerSVGElement.classList.contains('wave__svg--mo'), segs: parsePath(p.getAttribute('d')) };
    }),
  }));
  function renderWave(o, kk, phase) {
    const amp = o.h * (WAVE_BASE + WAVE_AMP * Math.min(1, Math.abs(kk))) * (o.mo ? 0.6 : 1);
    const dy = (x) => amp * Math.sin((x / o.w) * Math.PI * 2 * 1.1 - phase);
    const move = (x, y) => { const d = dy(x); return d >= 0 ? y + d : (y * y) / (y - d); };
    let cx = 0;
    const f = (v) => +v.toFixed(2);
    const d = o.segs.map(({ c, n }) => {
      if (c === 'Z') return 'Z';
      if (c === 'H') { cx = n[n.length - 1]; return c + n.map(f).join(' '); }
      if (c === 'V') return c + n.map((y) => f(y === 0 ? -2 : move(cx, y))).join(' ');
      const out = [];
      for (let i = 0; i < n.length; i += 2) { cx = n[i]; out.push(f(n[i]), f(n[i + 1] <= 0 ? n[i + 1] : move(n[i], n[i + 1]))); }
      return c + out.join(' ');
    }).join('');
    o.p.setAttribute('d', d);
  }
  const wavePos = (r) => Math.max(-1.2, Math.min(1.2, (r.top + r.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2)));
  let waveRaf = 0;
  let travel = window.scrollY * WAVE_SCROLL;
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
    if (any) waveRaf = requestAnimationFrame(waveTick);
  }
  const requestWave = () => { if (!waveRaf && !mqReduce.matches) waveRaf = requestAnimationFrame(waveTick); };
  const waveIO = new IntersectionObserver((ens) => {
    ens.forEach((en) => {
      const w = waveSets.find((s) => s.wrap === en.target);
      if (en.isIntersecting && !w.visible) w.cur = wavePos(en.boundingClientRect);
      w.visible = en.isIntersecting;
    });
    requestWave();
  }, { rootMargin: '10% 0px' });
  waveSets.forEach((w) => waveIO.observe(w.wrap));
  window.addEventListener('scroll', requestWave, { passive: true });
  mqReduce.addEventListener('change', () => { if (mqReduce.matches) waveSets.forEach((w) => w.paths.forEach((o) => o.p.setAttribute('d', o.d0))); else requestWave(); });

  /* ================= Brand story head: Synchronized Reveal + 쿠키 라인 드로잉 =================
     타이틀 진입 시(1회) 텍스트 Slide-up(CSS)과 동시에 우측 쿠키 일러스트(Figma 1318:5670, stroke 31.5)를 그림
     - 외곽선(베어문 곡선 포함 한 획): 0 ~ 0.6 구간 Line Draw
     - 초코칩 6개: 외곽이 거의 그려진 뒤 하나씩 Scale 0 → 1 팝 (90ms 간격)
     - 전체 1.6s · 완료 후 원본 정적 상태 · 모션 줄이기: 정적 표시 */
  const storyHead = $('[data-story-head]');
  const cookie = $('[data-cookie-draw]');
  let cookieDraw = null;
  if (cookie && !mqReduce.matches) {
    const line = $('.ccookie__line', cookie);
    const chips = $$('.ccookie__chip', cookie);
    const L = line.getTotalLength();
    line.style.strokeDasharray = `${L} ${L + 2}`; line.style.strokeDashoffset = L;
    chips.forEach((c) => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = '50% 50%'; c.style.transform = 'scale(0)'; });
    const pop = (q) => { // 살짝 넘쳤다 돌아오는 팝 (ease-out-back)
      const c1 = 1.70158; const c3 = c1 + 1;
      return q <= 0 ? 0 : q >= 1 ? 1 : 1 + c3 * Math.pow(q - 1, 3) + c1 * Math.pow(q - 1, 2);
    };
    const DUR = 1600;
    cookieDraw = () => {
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / DUR);
        line.style.strokeDashoffset = L * (1 - ease3(Math.min(1, p / 0.6)));
        chips.forEach((c, i) => { const a = 0.5 + i * 0.09; c.style.transform = `scale(${pop((p - a) / 0.22).toFixed(3)})`; });
        if (p < 1) requestAnimationFrame(tick);
        else { line.style.strokeDasharray = ''; line.style.strokeDashoffset = ''; chips.forEach((c) => { c.style.transform = ''; }); }
      };
      requestAnimationFrame(tick);
    };
  }
  onEnter(storyHead, (el) => { el.classList.add('is-in'); if (cookieDraw) cookieDraw(); }, '0px 0px -15% 0px');

  /* ================= Band: 타이포 밴드 / 패키지 Soft Floating ================= */
  const band = $('[data-band]');
  onEnter(band, (el) => el.classList.add('is-in'), '0px 0px -25% 0px');
  if (band) new IntersectionObserver(([en]) => band.classList.toggle('is-off', !en.isIntersecting)).observe(band);
  const bottle = $('[data-bottle]');
  if (bottle && !mqReduce.matches) {
    const bottleImg = $('img', bottle);
    const startFloat = () => bottle.classList.add('is-floating');
    bottleImg.addEventListener('transitionend', (e) => { if (e.propertyName === 'translate') startFloat(); });
    onEnter(band, () => setTimeout(startFloat, 1600), '0px 0px -25% 0px');
    new IntersectionObserver(([en]) => bottle.classList.toggle('is-paused', !en.isIntersecting)).observe(bottle);
  }

  /* ================= Other brands: 스마일 일러스트 순차 드로잉 (brand.js 동일) ================= */
  const smileSvg = $('[data-smile-draw]');
  if (smileSvg && !mqReduce.matches) {
    const art = $('.bother__smile-art', smileSvg);
    const pens = $$('mask path', smileSvg).map((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L} ${L + 2}`; p.style.strokeDashoffset = L;
      return { p, L, t0: parseFloat(p.dataset.t0), t1: parseFloat(p.dataset.t1) };
    });
    art.setAttribute('mask', 'url(#smile-mask)');
    onEnter(smileSvg, () => {
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 1600);
        pens.forEach(({ p: el, L, t0, t1 }) => { const q = Math.max(0, Math.min(1, (p - t0) / (t1 - t0))); el.style.strokeDashoffset = L * (1 - ease3(q)); });
        if (p < 1) requestAnimationFrame(tick); else art.removeAttribute('mask');
      };
      requestAnimationFrame(tick);
    }, '0px 0px -20% 0px');
  }

  /* ================= Features: 젤리 팝 ================= */
  $$('.feat').forEach((el) => {
    onEnter(el, (e) => e.classList.add('is-in'));
    $('.feat__icon', el).addEventListener('animationend', (e) => { if (e.animationName === 'jelly') el.classList.add('is-popped'); });
  });

  /* ================= Nutrition: 카테고리(1단계) → 제품(2단계) + 숫자 롤 =================
     쿠키앤크림 바: Figma 971:9373 (마켓컬리 표시사항과 일치) / 베리믹스·쿠키앤초코·헤이즐넛 초코: 마켓컬리 표시사항
     그 외 제품: 용량만 확인됨(상세는 표시사항 확정 후 반영) */
  const NUTRI = {
    cookiecream: { kcal: 260, na: '85mg', 'na%': '4%', carb: '26g', 'carb%': '8%', sugar: '20g', 'sugar%': '20%', fat: '16g', 'fat%': '30%', trans: '0.3g', sat: '12g', 'sat%': '80%', chol: '15mg', 'chol%': '5%', prot: '3.5g', 'prot%': '6%', full: true,
      type: '아이스밀크 (유지방분 3% 함유) · 냉동제품',
      raw: '밀크초콜릿[설탕, 야자유(외국산), 코코아매스(스페인산), 혼합분유, 가공유지(분별유)], 원유(국산), 정제수, 블랙코코아비스킷[밀가루(밀:미국산, 호주산), 기타설탕, 쇼트닝(말레이시아산:팜유), 코코아분말1, 코코아분말2], 쿠키(설탕, 밀가루, 식물성유지1, 식물성유지2, 코코아분말), 설탕, 물엿, 유크림, 혼합분유, 야자유, 가당난황액, 유화제, 로커스트콩검, 카라기난, 정제소금, 바닐린, 향료 2종, 쿠키 6%, 유크림 4%, 원유 23% 함유',
      origin: '원유 국산 · 코코아매스 스페인산 · 밀 미국산, 호주산 · 팜유 말레이시아산',
      allergy: '<b>우유, 달걀, 대두, 밀 함유</b>땅콩, 호두, 복숭아, 토마토, 쇠고기, 오징어 혼입 가능',
      maker: '㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    // 베리믹스 · 쿠키앤초코 · 헤이즐넛 초코: 마켓컬리 상품 상세(goods/1002207352) 제품 표시사항 이미지 검수 반영 (2026.11.27)
    berrymix: { kcal: 215, na: '55mg', 'na%': '3%', carb: '20g', 'carb%': '6%', sugar: '18g', 'sugar%': '18%', fat: '14g', 'fat%': '26%', trans: '0.5g', sat: '10g', 'sat%': '67%', chol: '20mg', 'chol%': '7%', prot: '2g', 'prot%': '4%', full: true,
      type: '아이스밀크 (유지방분 2.5% 함유) · 냉동제품',
      raw: '원유(국산), 식물성크림[야자유(외국산), 설탕, 채종유(호주산), 전지분유, 혼합분유], 베리믹스시럽[딸기(국산), 설탕, 블루베리(캐나다산), 물엿, 라즈베리농축퓨레(독일산)], 정제수, 설탕, 야자유, 혼합분유, 물엿, 유크림, 가당난황액, 건조딸기(중국산), 유화제, 로커스트콩검, 카라기난, 정제소금, 향료 2종, 딸기 5%, 블루베리 1.5%, 원유 29%, 라즈베리농축퓨레 0.2%(고형분함량 18%) 함유',
      origin: '원유 국산 · 딸기 국산 · 블루베리 캐나다산 · 라즈베리농축퓨레 독일산 · 건조딸기 중국산 · 채종유 호주산',
      allergy: '<b>우유, 달걀, 대두 함유</b>땅콩, 호두, 밀, 복숭아, 토마토, 쇠고기, 오징어 혼입 가능',
      maker: '㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    cookiechoco: { kcal: 255, na: '80mg', 'na%': '4%', carb: '26g', 'carb%': '8%', sugar: '19g', 'sugar%': '19%', fat: '15g', 'fat%': '28%', trans: '0.2g', sat: '11g', 'sat%': '73%', chol: '15mg', 'chol%': '5%', prot: '3.8g', 'prot%': '7%', full: true,
      type: '아이스밀크 (유지방분 3% 함유) · 냉동제품',
      raw: '밀크초콜릿[설탕, 야자유(외국산), 코코아매스(스페인산), 혼합분유, 가공유지(분별유)], 원유(국산), 정제수, 설탕, 블랙코코아비스킷[밀가루(밀:미국산, 호주산), 기타설탕, 쇼트닝(말레이시아산:팜유), 코코아분말1(브라질산), 코코아분말2(말레이시아산)], 쿠키(인도네시아산: 설탕, 밀가루, 식물성유지1, 식물성유지2, 코코아분말), 유크림, 혼합분유, 야자유, 물엿, 코코아분말1(싱가포르산), 코코아분말2(싱가포르산), 가당난황액, 유화제, 로커스트콩검, 카라기난, 정제소금, 밀크베이스, 바닐린, 향료제제(프로필렌글리콜, 천연향료, 기타과당, 주정, 정제수, 합성향료, 트리아세틴), 향료 3종, 쿠키 6%, 밀크초콜릿 25%, 원유 23% 함유',
      origin: '원유 국산 · 코코아매스 스페인산 · 밀 미국산, 호주산 · 팜유 말레이시아산 · 쿠키 인도네시아산 · 코코아분말 브라질산, 말레이시아산, 싱가포르산',
      allergy: '<b>우유, 달걀, 대두, 밀 함유</b>땅콩, 호두, 복숭아, 토마토, 쇠고기, 오징어 혼입 가능',
      maker: '㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    hazelnut: { kcal: 230, na: '70mg', 'na%': '4%', carb: '21g', 'carb%': '6%', sugar: '19g', 'sugar%': '19%', fat: '15g', 'fat%': '28%', trans: '0.2g', sat: '11g', 'sat%': '73%', chol: '20mg', 'chol%': '7%', prot: '3g', 'prot%': '5%', full: true,
      type: '아이스밀크 (유지방분 2.5% 함유) · 냉동제품',
      raw: '정제수, 밀크초콜릿(싱가포르산: 설탕, 야자유, 코코아매스, 탈지분유, 버터오일), 원유(국산), 설탕, 헤이즐넛쿠키분태[밀가루(밀: 미국산, 호주산), 쇼트닝(말레이시아산), 헤이즐넛페이스트(헤이즐넛: 튀르키예산)], 야자유, 혼합분유, 헤이즐넛페이스트(헤이즐넛: 튀르키예산), 코코아분말(싱가포르산), 버터, 가당난황액, 물엿, 땅콩페이스트, 커피, 글리세린에스테르, 로커스트콩검, 카라기난, 정제소금, 유함유가공품, 향료 3종, 헤이즐넛페이스트 2.7%, 밀크초콜릿 26%, 원유 10% 함유',
      origin: '원유 국산 · 밀크초콜릿 싱가포르산 · 밀 미국산, 호주산 · 쇼트닝 말레이시아산 · 헤이즐넛 튀르키예산 · 코코아분말 싱가포르산',
      allergy: '<b>밀, 우유, 달걀, 대두, 땅콩 함유</b>호두, 복숭아, 토마토, 쇠고기, 오징어 혼입 가능',
      maker: '㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    // 미니컵: Figma 1911:1236 (오늘의집 상품 상세 표시사항 캡처) 반영 — 원산지는 원재료명 표기 기준 정리
    chocolat: { kcal: 180, na: '85mg', 'na%': '4%', carb: '21g', 'carb%': '6%', sugar: '18g', 'sugar%': '18%', fat: '10g', 'fat%': '19%', trans: '0.4g', sat: '6g', 'sat%': '40%', chol: '55mg', 'chol%': '18%', prot: '3g', 'prot%': '5%', full: true,
      type: '아이스크림 · 냉동제품',
      raw: '원유(국산), 유크림(원유:국산), 정제수, 설탕, 헤이즐넛초코시럽[기타과당, 설탕, 탈지분유(외국산:미국, 프랑스, 독일 등), 코코아분말(말레이시아산), 헤이즐넛페이스트], 치즈케익[미국산:크림치즈, 설탕, 계란, 통밀가루, 버터], 혼합분유, 코코아분말 3%(네덜란드산), 물엿, 가당난황액, 정제소금, 혼합제제(유화제, 구아검, 카라기난, 산도조절제, 비타민E), 합성향료, 천연향료',
      origin: '원유 국산 · 유크림 국산 · 탈지분유 미국, 프랑스, 독일 등 · 코코아분말 말레이시아산, 네덜란드산 · 치즈케익 미국산',
      allergy: '<b>우유, 달걀, 밀 함유</b>',
      maker: '㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    redcarpet: { kcal: 180, na: '85mg', 'na%': '4%', carb: '19g', 'carb%': '6%', sugar: '17g', 'sugar%': '17%', fat: '10g', 'fat%': '19%', trans: '0.4g', sat: '7g', 'sat%': '47%', chol: '40mg', 'chol%': '13%', prot: '3g', 'prot%': '5%', full: true,
      type: '아이스크림 · 냉동제품',
      raw: '원유(국산), 유크림(원유:국산), 설탕, 딸기시럽 9%[딸기(국산) 50%, 설탕, 물엿, 기타과당, 딸기농축액(딸기:국산)], 치즈케익[미국산:크림치즈, 설탕, 계란, 통밀가루, 버터], 혼합분유, 물엿, 정제수, 치즈케익베이스, 가당난황액, 정제소금, 혼합제제(유화제, 구아검, 카라기난, 산도조절제, 비타민E)',
      origin: '원유 국산 · 유크림 국산 · 딸기 국산 · 치즈케익 미국산',
      allergy: '<b>우유, 달걀, 밀 함유</b>',
      maker: '㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    // 파르페: G마켓 상품 상세(goodsCode 4402211760) 제품정보 이미지 반영 — 식품 유형 미표기(표시사항 확정 후 반영), 원산지는 원재료명 표기 기준 정리
    cherry: { kcal: 270, na: '90mg', 'na%': '5%', carb: '43g', 'carb%': '13%', sugar: '33g', 'sugar%': '33%', fat: '9.5g', 'fat%': '18%', trans: '0.3g', sat: '6.8g', 'sat%': '45%', chol: '25mg', 'chol%': '3%', prot: '3g', 'prot%': '5%', full: true,
      raw: '정제수, 설탕, 물엿, 체리퓨레시럽[설탕, 체리농축퓨레(폴렌드산), 다크스위트체리농축액(미국산), 구연산, 아미드펙틴], 체리농축액 4.9%(오스트리아산:체리99%, 고형분64%), 혼합분유(외국산:네덜란드, 아일랜드, 독일), 데어리스프레드, 야자유, 덱스트린, 우유, 레몬농축액, 혼합제제1(글리세린에스테르, 구아검, 로커스트콩검, 카라기난), 혼합제제2(정섬유소, 셀룰로스검), 혼합제제3(프로필렌글리콜에스테르, 구아검, 글리세린에스테르, 카라기난, 탄산칼슘, 구연산, 비타민E), 혼합제제4(글리세린에스테르, 셀룰로스검, 폴리소르베이트80, 카라기난, 구아검, 로커스트콩검), 비트레드, 기타가공품, 산도조절제, 정제소금, 셀룰로스검, 로커스트콩검, 바닐린, 천연향료, 합성향료, 과채가공품',
      origin: '체리농축퓨레 폴란드산 · 다크스위트체리농축액 미국산 · 체리농축액 오스트리아산 · 혼합분유 네덜란드, 아일랜드, 독일',
      allergy: '<b>우유 함유</b>',
      maker: '㈜빙그레 · 충남 논산시 가야곡면 동안로 1413-10', date: '2026.08.19' },
    pchoco2: { kcal: 260, na: '85mg', 'na%': '4%', carb: '43g', 'carb%': '13%', sugar: '32g', 'sugar%': '32%', fat: '8.5g', 'fat%': '16%', trans: '0.3g', sat: '5.7g', 'sat%': '38%', chol: '25mg', 'chol%': '8%', prot: '2.6g', 'prot%': '5%', full: true,
      raw: '정제수, 설탕, 물엿, 망고퓨레(인도산), 바나나퓨레(필리핀산:바나나99.95%), 데어리스프레드(외국산:뉴질랜드, 독일, 호주), 혼합분유, 당류가공품, 덱스트린, 유청, 야자유, 기타과당, 코코아분말 0.8%(스페인산), 우유, 혼합제제1(구아검, 카라기난, 유화제, 산도조절제, 비타민E), 혼합제제2(결정섬유소, 셀루로스검), 혼합제제3(구아검, 로커스트콩검, 카라기난, 유화제), 유화제, 카라멜색소, 카로틴, 구연산, 정제소금, 셀룰로스검, 로커스트콩검, 구아검, 천연향료, 합성향료',
      origin: '망고퓨레 인도산 · 바나나퓨레 필리핀산 · 데어리스프레드 뉴질랜드, 독일, 호주 · 코코아분말 스페인산',
      allergy: '<b>우유, 대두 함유</b>',
      maker: '㈜빙그레 · 충남 논산시 가야곡면 동안로 1413-10', date: '2026.08.19' },
    pcookie: { kcal: 290, na: '140mg', 'na%': '7%', carb: '47g', 'carb%': '15%', sugar: '38g', 'sugar%': '38%', fat: '10g', 'fat%': '19%', trans: '0.3g', sat: '6g', 'sat%': '40%', chol: '40mg', 'chol%': '13%', prot: '3.2g', 'prot%': '6%', full: true,
      raw: '정제수, 설탕, 사과퓨레시럽{사과퓨레[사과(국산), 비타민C], 설탕, 잔탄검, 비타민C, 젤란검}, 혼합분유[(외국산:네덜란드, 아일랜드, 독일 등):탈지분유, 유청], 데어리스프레드(외국산:뉴질랜드, 독일, 호주 등), 물엿, 초코시럽, 쿠키분말, 우유, 덱스트린, 사과농축액, 야자유, 유청, 가당난황액, 혼합제제1(프로필렌글리콜에스테르, 구연산, 글리세린에스테르, 구아검, 카라기난, 탄산칼슘, 비타민E), 혼합제제2(결정섬유소, 셀룰로스검), 혼합제제3(글리세린에스테르, 구아검, 셀룰로스검, 카라기난, 로커스트콩검, 폴리소르베이트80), DL-사과산, 글리세린에스테르, 구아검, 정제소금, 인스턴트커피, 유함유가공품, 셀룰로스검, 치자황색소, 비타민E, 구연산삼나트륨, 카라멜당시럽, 바닐린, 로커스트콩검, 향료 4종',
      origin: '사과 국산 · 혼합분유 네덜란드, 아일랜드, 독일 등 · 데어리스프레드 뉴질랜드, 독일, 호주 등',
      allergy: '<b>우유, 달걀, 대두, 밀 함유</b>',
      maker: '㈜빙그레 · 충남 논산시 가야곡면 동안로 1413-10', date: '2026.08.19' },
    // 크림치즈바 블루베리: 오늘의집 상품 상세(goods/3436377) 제품정보 이미지 반영 (광고자료 작성일 2026.09.30)
    creamcheese: { kcal: 165, na: '150mg', 'na%': '8%', carb: '22g', 'carb%': '7%', sugar: '17g', 'sugar%': '17%', fat: '7g', 'fat%': '13%', trans: '0.1g', sat: '5g', 'sat%': '33%', chol: '15mg', 'chol%': '5%', prot: '2.9g', 'prot%': '5%', full: true,
      type: '아이스밀크 (유지방분 6% 함유) · 냉동제품',
      raw: '정제수, 끼리 크림치즈(프랑스산:치즈, 유크림, 유단백질, 소금, 산도조절제), 블루베리시럽[블루베리(캐나다산), 설탕, 가당딸기(딸기:국산), 물엿, 라즈베리농축퓨레], 설탕, 혼합분유[외국산(네덜란드, 독일, 벨기에 등): 탈지분유, 유청], 물엿, 덱스트린, 야자유, 데어리스프레드, 글리세린에스테르, 혼합제제(구아검, 로커스트콩검, 카라기난, 셀룰로스검, 글리세린에스테르, 폴리소르베이트80), 셀룰로스검, 카라기난, 로커스트콩검, 정제소금, 젖산, 구연산삼나트륨, 유함유가공품, 향료, 끼리 크림치즈 16%, 블루베리 4.3% 함유',
      origin: '크림치즈 프랑스산 · 블루베리 캐나다산 · 딸기 국산 · 혼합분유 네덜란드, 독일, 벨기에 등',
      allergy: '<b>우유 함유</b>달걀, 땅콩, 대두, 호두, 밀, 복숭아, 토마토, 쇠고기, 오징어 혼입 가능',
      maker: '제조 ㈜동양아이스 · 경기도 용인시 처인구 이동읍 백옥대로652번길 21 / 유통전문판매원 ㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    // 더단백 바: 동원몰 상품 상세(productId 003703537) 제품 표시사항 이미지 반영 — 표 항목 외 에리스리톨·알룰로오스·당알콜 수치는 미표기
    pchoco: { kcal: 125, na: '100mg', 'na%': '5%', carb: '12g', 'carb%': '4%', sugar: '4.8g', 'sugar%': '5%', fat: '7.5g', 'fat%': '14%', trans: '0.5g 미만', sat: '4.2g', 'sat%': '28%', chol: '30mg', 'chol%': '10%', prot: '8g', 'prot%': '15%', full: true,
      type: '아이스밀크 (유지방분 7% 함유) · 냉동제품',
      raw: '정제수, 우유(원유:국산), 데어리스프레드(뉴질랜드산), 혼합분유[외국산(네덜란드, 아일랜드, 독일 등):탈지분유, 유청], 코코아분말(싱가포르산), 농축우유단백분말, 알룰로오스, 에리스리톨, 유청단백분말, 글리세린에스테르, 혼합제제(글리세린에스테르, 셀룰로스검, 폴리소르베이트80, 카라기난, 구아검, 로커스트콩검), 기타코코아가공품(코코아추출물:프랑스산), 유함유가공품, 셀룰로스검, 로커스트콩검, 카라기난, 수크랄로스(감미료), 향료 3종, 코코아분말 6%',
      origin: '원유 국산 · 데어리스프레드 뉴질랜드산 · 혼합분유 네덜란드, 아일랜드, 독일 등 · 코코아분말 싱가포르산 · 코코아추출물 프랑스산',
      allergy: '<b>우유 함유</b>대두, 밀, 달걀, 땅콩, 호두, 복숭아, 토마토, 쇠고기, 오징어 혼입 가능',
      maker: '제조 ㈜동양아이스 · 경기도 용인시 처인구 이동읍 백옥대로652번길 21 / 유통전문판매원 ㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
    pcaramel: { kcal: 115, na: '120mg', 'na%': '6%', carb: '12g', 'carb%': '4%', sugar: '4.8g', 'sugar%': '5%', fat: '6.3g', 'fat%': '12%', trans: '0.5g 미만', sat: '4g', 'sat%': '27%', chol: '40mg', 'chol%': '13%', prot: '8g', 'prot%': '15%', full: true,
      type: '아이스밀크 (유지방분 6% 함유) · 냉동제품',
      raw: '정제수, 우유(원유:국산), 알룰로오스, 농축우유단백분말(스페인산), 데어리스프레드(외국산:뉴질랜드, 독일, 호주 등), 혼합분유(탈지분유, 유청), 폴리덱스트로스, 카라멜시럽, 유청단백분말, 말티톨액(감미료), 카라멜색소Ⅲ, 글리세린에스테르, 유함유가공품, 셀룰로스검, 카라기난, 로커스트콩검, 정제소금, 혼합제제(글리세린에스테르, 셀룰로스검, 폴리소르베이트80, 카라기난, 구아검, 로커스트콩검), 향료제제(향료, 탄닌산, 커피추출물), 수크랄로스(감미료), 향료 4종, 카라멜시럽 1.6%',
      origin: '원유 국산 · 농축우유단백분말 스페인산 · 데어리스프레드 뉴질랜드, 독일, 호주 등',
      allergy: '<b>우유 함유</b>대두, 밀, 달걀, 땅콩, 호두, 복숭아, 토마토, 쇠고기, 오징어 혼입 가능',
      maker: '제조 ㈜동양아이스 · 경기도 용인시 처인구 이동읍 백옥대로652번길 21 / 유통전문판매원 ㈜빙그레 · 경기도 남양주시 다산순환로 45', date: '2026.08.19' },
  };
  // 라인업 카드 용량 옆 열량(Figma 971:9051 · 1682:2) — 영양정보 표와 같은 값 사용
  $$('[data-card-kcal]').forEach((el) => { const n = NUTRI[el.dataset.cardKcal]; if (n) el.textContent = ` · ${n.kcal}kcal`; });
  const PRODUCTS = {}; CATS.forEach((c) => c.items.forEach((p) => { PRODUCTS[p.id] = { ...p, cat: c.key }; }));
  const nutri = $('[data-nutri]');
  const catWrap = $('[data-cats]', nutri);
  const ptabs = $('[data-ptabs]', nutri);
  const ptabsInd = $('[data-ptabs-ind]', nutri);
  const fields = $$('[data-n]', nutri);
  const pending = $('[data-n-pending]', nutri);
  const kcalEl = $('[data-n="kcal"]', nutri);
  const BASE = NUTRI.cookiecream;
  const catsOrdered = NUTRI_CAT_ORDER.map((key) => CATS.find((c) => c.key === key));
  catWrap.innerHTML = catsOrdered.map((c) => `<button type="button" role="tab" class="cpill" aria-selected="false" data-cat="${c.key}"><span class="cpill__label">${c.nLabel}</span><span class="cpill__count en-s">${c.items.length}</span></button>`).join('');
  const catBtns = $$('.cpill', catWrap);
  let curCat = ''; let curProd = '';

  function moveTabInd(animate = true) {
    const on = $('.ctab.is-active', ptabs);
    if (!on) return;
    ptabsInd.style.transition = animate && !mqReduce.matches ? '' : 'none';
    ptabsInd.style.width = on.offsetWidth + 'px';
    ptabsInd.style.transform = `translateX(${on.offsetLeft - ptabs.scrollLeft}px)`;
    if (!animate) { ptabsInd.offsetWidth; ptabsInd.style.transition = ''; }
  }
  function renderProductTabs(catKey) {
    const c = CATS.find((x) => x.key === catKey);
    ptabs.innerHTML = c.items.map((p) => `<button type="button" role="tab" class="ctab" aria-selected="false" data-prod="${p.id}">${p.tab}</button>`).join('');
    $$('.ctab', ptabs).forEach((b, i, all) => {
      b.addEventListener('click', () => setProduct(b.dataset.prod));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); n.click();
      });
    });
  }
  function setProduct(id, animate = true) {
    const p = PRODUCTS[id];
    if (p.cat !== curCat) {
      curCat = p.cat;
      catBtns.forEach((b) => { const on = b.dataset.cat === curCat; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && window.BGTabAlign) BGTabAlign.align(catWrap, b); }); // 모바일: 제품군 탭도 시작 정렬
      renderProductTabs(curCat);
      animate = false; // 탭 목록이 바뀌면 인디케이터는 바로 위치
    }
    curProd = id;
    $$('.ctab', ptabs).forEach((b) => { const on = b.dataset.prod === id; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    moveTabInd(animate);
    const on = $('.ctab.is-active', ptabs);
    if (on && window.BGTabAlign && BGTabAlign.align(ptabs, on)) { /* 모바일 시작 정렬 (공통 js/drag-scroll.js) */ }
    else if (on && ptabs.scrollWidth > ptabs.clientWidth) ptabs.scrollTo({ left: on.offsetLeft - (ptabs.clientWidth - on.offsetWidth) / 2, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    const d = NUTRI[id] || {};
    fields.forEach((f) => {
      const key = f.dataset.n;
      if (key === 'kcal') return;
      let v = key === 'vol' ? p.vol : d[key];
      if (v == null) v = ['type', 'origin', 'allergy', 'maker', 'raw', 'date'].includes(key) ? (key === 'date' ? BASE.date : '제품 표시사항 확정 후 반영') : '–';
      if (key === 'allergy' && !d.full) v = '<b>제품 표시사항 확정 후 반영</b>';
      if (f.hasAttribute('data-n-html')) { if (f.innerHTML !== v) f.innerHTML = v; return; }
      if (f.matches('.nrow dd')) { window.BG.rollText(f, v); return; } // 영양표 수치: 숫자 롤 (2026-12-04)
      if (f.textContent !== v) { f.classList.remove('is-swap'); void f.offsetWidth; f.classList.add('is-swap'); f.textContent = v; }
    });
    window.BG.rollText(kcalEl, d.kcal == null ? '–' : d.kcal);
    pending.hidden = !!d.full;
  }
  catBtns.forEach((b, i) => {
    b.addEventListener('click', () => { if (b.dataset.cat !== curCat) setProduct(CATS.find((c) => c.key === b.dataset.cat).items[0].id); });
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = catBtns[(i + (e.key === 'ArrowRight' ? 1 : catBtns.length - 1)) % catBtns.length]; n.focus(); n.click();
    });
  });
  ptabs.addEventListener('scroll', () => moveTabInd(false), { passive: true });
  window.addEventListener('resize', () => moveTabInd(false));
  setProduct('cookiecream', false);
  // 영양정보 최초 진입: 열량·표 수치 0 → 실제 값 롤 (2026-12-04)
  window.BG.primeRoll(nutri);
  onEnter($('.ntable', nutri) || nutri, () => window.BG.enterRoll(nutri));
  document.fonts && document.fonts.ready.then(() => moveTabInd(false));

  /* 라인업 카드 → 영양·원재료: 해당 제품 선택 + 섹션 이동 + 표 강조 1회 */
  const nutriTables = $('.nutri__tables', nutri);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-product-link]');
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.productLink;
    setProduct(id);
    const target = $('.nutri__summary', nutri) || nutri;
    // 고정 탭에 가리지 않는 위치 (2026-12-04 · 메로나와 동일 규칙)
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
    window.BG.holdRoll(nutri); // 이동 중 숫자 0 대기 → 도착 시 롤 (2026-12-04)
    let last = -1; let still = 0;
    const wait = () => {
      const cur = Math.round(window.scrollY);
      still = cur === last ? still + 1 : 0; last = cur;
      if (still < 4) { requestAnimationFrame(wait); return; }
      moveTabInd(false);
      window.BG.releaseRoll(nutri); // 도착: 열량·영양 수치 0 → 값 롤
      nutriTables.classList.remove('is-flash'); void nutriTables.offsetWidth; nutriTables.classList.add('is-flash');
      const tab = $('.ctab.is-active', ptabs);
      if (tab && byKey) tab.focus({ preventScroll: true }); // 키보드 진입 시에만 포커스 (클릭·터치 시 포커스 링 미노출)
    };
    requestAnimationFrame(wait);
  });
  nutriTables.addEventListener('animationend', () => nutriTables.classList.remove('is-flash'));

  /* ================= Other brands carousel (brand.js와 동일 목록 19개 · 순서 동일) ================= */
  const OTHER = [
    { name: '뽕따', desc: '짜 먹는 재미의 파우치 아이스', img: 'ppongtta.png', w: 266, h: 272, y: 6, bg: '#eaf7ff', sh: '3,75,117', dy: 70 },
    { name: '꽃게랑', desc: '꽃게 모양의 바삭한 스낵', img: 'kkotgerang.png', w: 155, h: 202, y: 58, bg: '#fff2ea', sh: '117,49,3', dy: 60 },
    { name: '바나나맛우유', desc: '가공유를 대표하는 국민 음료', img: 'banana.png', w: 121, h: 172, y: 32, bg: '#fffcea', sh: '117,102,3', dy: 60, href: 'brand.html' }, // Figma 2679:6458 바나나맛우유 제품컷 (2026-12-04 · 이전 Mini 팩)
    { name: '옛날초코', desc: '추억의 진한 초코 우유', img: 'royal-choco.png', w: 256, h: 266, y: 68, bg: '#ffecea', sh: '117,14,3', dy: 60 },
    { name: '초코우유', desc: '설탕을 뺀 담백한 초코우유', img: 'choco-milk.png', w: 79, h: 155, y: 16, bg: '#fff2ea', sh: '93,42,16', dy: 59.5 },
    { name: '메로나', desc: '메론맛 아이스바의 대표 브랜드', img: 'melona.png', w: 276.547, h: 287.609, y: 50, bg: '#fafbeb', sh: '0,119,21', dy: 39.43, href: 'merona.html' },
    { name: '투게더', desc: '정통 아이스크림의 시작', img: 'together.png', w: 170, h: 222, y: 0, bg: '#fff7ea', sh: '117,75,3', dy: 60 },
    { name: '붕어싸만코', desc: '붕어 모양의 팥 아이스크림', img: 'samanco.png', w: 151, h: 95, y: 66, bg: '#ffeaec', sh: '117,3,14', dy: 49.5 },
    { name: '비비빅', desc: '통팥 아이스크림의 대표 브랜드', img: 'bbbig.png', w: 236, h: 308, y: 36, bg: '#ffefea', sh: '74,31,17', dy: 30 },
    { name: '요플레 오리지널', desc: '43년 전통의 대한민국 대표 발효유', img: 'yoplait.png', w: 120, h: 127, y: 78, bg: '#ffeaea', sh: '117,7,3', dy: 49.5 },
    // 끌레도르 페이지에서는 자기 자신 대신 바나나맛우유 Mini 카드 (Figma 2679:6493 · 2026-12-04)
    { name: '바나나맛우유', desc: '가공유를 대표하는 국민 음료', img: 'banana-mini.png', w: 97, h: 126, y: 20, bg: '#fffcea', sh: '117,102,3', dy: 60, href: 'brand.html' },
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

  function carousel(wrap) {
    const track = $('[data-track]', wrap);
    const items = Array.from(track.children);
    const dotsWrap = $('[data-dots]', wrap);
    const prev = $('[data-prev]', wrap);
    const next = $('[data-next]', wrap);
    let page = 0; let pages = 1; let inited = false;
    const n = items.length / 3;
    let setW = 0; let pageStep = 0; let loopStart = 0;
    const startIdx = () => +((isMobile() && wrap.dataset.startMo) || wrap.dataset.start || 0);
    const side = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const snapOf = (i) => items[i].offsetLeft - side();
    // 모바일(≤767px) 숫자형 페이지네이션 "1 / 10" — 바나나맛우유 페이지와 동일 (PC는 불릿, CSS로 전환)
    const frac = document.createElement('p');
    frac.className = 'cfrac';
    frac.setAttribute('aria-live', 'polite');
    frac.innerHTML = '<span class="cfrac__cur">1</span><span class="cfrac__sep">/</span><span class="cfrac__total">1</span>';
    dotsWrap.after(frac);
    const fracCur = $('.cfrac__cur', frac);
    const fracTotal = $('.cfrac__total', frac);
    function measure() {
      const step = items[1].offsetLeft - items[0].offsetLeft;
      const gap = step - items[0].offsetWidth;
      const perView = Math.max(1, Math.floor((track.clientWidth - side() * 2 + gap) / step));
      pageStep = perView * step;
      setW = items[n].offsetLeft - items[0].offsetLeft;
      loopStart = snapOf(n + startIdx());
      pages = Math.ceil(n / perView);
      const keep = inited ? (track.scrollLeft - loopStart) : 0;
      track.scrollLeft = loopStart + (inited ? keep : 0);
      if (!inited) { page = 0; inited = true; }
      dotsWrap.innerHTML = Array.from({ length: pages }, (_, i) => `<li><button type="button" class="cdot" aria-label="${i + 1}번째 슬라이드"></button></li>`).join('');
      $$('.cdot', dotsWrap).forEach((b, i) => b.addEventListener('click', () => go(i, true)));
      fracTotal.textContent = pages;
      frac.setAttribute('aria-label', `전체 ${pages}개 중 현재 위치`);
      normalize(); flowDots(track.scrollLeft);
    }
    function normalize() {
      if (!setW) return;
      const x = track.scrollLeft;
      let d = 0;
      if (x < loopStart - setW / 2) d = setW; else if (x > loopStart + setW / 2) d = -setW;
      if (!d) return;
      const prevSnap = track.style.scrollSnapType;
      track.style.scrollSnapType = 'none';
      track.scrollLeft = x + d;
      requestAnimationFrame(() => { track.style.scrollSnapType = prevSnap; });
    }
    function go(i, fromDot) {
      const idx = ((i % pages) + pages) % pages;
      const base = loopStart + idx * pageStep;
      let target = base + Math.round((track.scrollLeft - base) / setW) * setW;
      if (!fromDot) {
        const cur = track.scrollLeft;
        const kk = i > page ? Math.ceil((cur + 4 - base) / setW) : Math.floor((cur - 4 - base) / setW);
        target = base + kk * setW;
      }
      page = idx;
      track.scrollTo({ left: target, behavior: mqReduce.matches ? 'auto' : 'smooth' });
      flowDots(track.scrollLeft);
    }
    // 인디케이터: 흐름 진행률만큼 활성 바가 채워진 뒤 다음 점으로
    function flowDots(x) {
      if (!setW) return;
      const rel = (((x - loopStart) % setW) + setW) % setW;
      const idx = Math.min(pages - 1, Math.floor((rel + 2) / pageStep));
      const segLen = idx === pages - 1 ? setW - idx * pageStep : pageStep;
      const prog = Math.max(0, Math.min(1, (rel - idx * pageStep) / segLen));
      page = idx;
      if (fracCur.textContent !== String(idx + 1)) fracCur.textContent = idx + 1;
      const ds = $$('.cdot', dotsWrap);
      if (!ds[idx] || !ds[idx].classList.contains('is-active')) ds.forEach((d, i) => { d.classList.toggle('is-active', i === idx); d.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
      if (ds[idx]) ds[idx].style.setProperty('--p', (prog * 100).toFixed(1) + '%');
    }
    prev.addEventListener('click', () => go(page - 1));
    next.addEventListener('click', () => go(page + 1));
    let st;
    track.addEventListener('scroll', () => {
      flowDots(track.scrollLeft);
      clearTimeout(st); st = setTimeout(() => { if (!down) normalize(); }, 120);
    }, { passive: true });
    // PC 드래그 (마우스)
    let down = false; let sx = 0; let sl = 0; let moved = false;
    // 자동 흐름 캐러셀 드래그 (2026-12-04): 누르는 즉시 흐름 정지 → 포인터를 그대로 따라 이동(루프 경계에서도 같은 내용 위치로 순환)
    //  → 놓으면 스냅/페이지 복귀 없이 '놓은 위치'를 흐름의 새 시작점으로 동기화해 그 자리에서 이어서 흐름 (flow:release)
    const isFlow = wrap.hasAttribute('data-autoflow'); // 이 페이지 캐러셀은 항상 무한 루프(복제 3세트)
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
      flowDots(track.scrollLeft); go(page);
    });
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener('dragstart', (e) => e.preventDefault());
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(page + 1);
      if (e.key === 'ArrowLeft') go(page - 1);
    });
    // 자동 흐름: 오른쪽 → 왼쪽(PC 48px/s · Mobile 32px/s) · Hover·키보드 포커스 정지 · 조작 후 2.5s(터치 3s) 뒤 재개 · 화면 밖·모션 줄이기 정지
    let hover = false; let focusIn = false; let visible = false; let hold = 0;
    let fRaf = 0; let lastT = 0; let fx = 0;
    const canFlow = () => setW && visible && !hover && !focusIn && !down && !document.hidden && !mqReduce.matches && performance.now() >= hold;
    function flowTick(t) {
      fRaf = 0;
      if (!canFlow()) { lastT = 0; return; }
      if (!lastT || Math.abs(track.scrollLeft - fx) > 2) fx = track.scrollLeft;
      const dt = lastT ? Math.min(64, t - lastT) : 0; lastT = t;
      track.style.scrollSnapType = 'none';
      if (dt === 0) rampT0 = t; // 정지 → 재개(첫 프레임): 속도 램프 시작
      const rp = rampT0 ? Math.min(1, (t - rampT0) / RAMP) : 1; if (rp >= 1) rampT0 = 0;
      fx += ((isMobile() ? 32 : 48) * (1 - Math.pow(1 - rp, 3)) * dt) / 1000; // 드래그 후 재개 시 속도 램프(ease-out)
      if (fx > loopStart + setW) fx -= setW;
      track.scrollLeft = fx;
      flowDots(fx);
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
    wrap.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; focusIn = false; kick(); } });
    wrap.addEventListener('focusin', (e) => { focusIn = e.target.matches(':focus-visible'); });
    wrap.addEventListener('focusout', () => { focusIn = false; kick(); });
    [prev, next].forEach((b) => b.addEventListener('click', () => pause(2500)));
    dotsWrap.addEventListener('click', () => pause(2500));
    track.addEventListener('touchstart', () => { hold = Infinity; track.style.scrollSnapType = ''; }, { passive: true });
    track.addEventListener('touchend', () => pause(3000), { passive: true });
    window.addEventListener('pointerup', () => { if (!hover) kick(); });
    document.addEventListener('visibilitychange', kick);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(wrap);

    window.addEventListener('resize', measure);
    mqMobile.addEventListener('change', () => { inited = false; measure(); });
    measure();
    window.addEventListener('load', measure);
  }
  $$('[data-carousel]').forEach(carousel);

  /* ================= FAQ: 아코디언 (하나만 열림, 기본 모두 닫힘) — 답변: Figma 1902:1172 ================= */
  const FAQ = [
    { q: '끌레도르는 언제 출시되었나요?', best: true,
      a: '끌레도르는 2005년 출시 이후 풍부한 맛으로 사랑받아온 빙그레의 프리미엄 아이스크림 브랜드입니다.<br>현재 필름 바, 미니컵, 파르페, 더단백 바, 4가지 라인업으로 만나보실 수 있습니다.' },
    { q: '더단백 바는 어떤 제품인가요?', best: true,
      a: '끌레도르 더단백 바는 프리미엄 아이스크림 브랜드 끌레도르와 단백질 전문 브랜드 더:단백이 만나 탄생한 제품입니다.<br>1개당 단백질 8g을 함유하고 있으며, 초코와 카라멜 두 가지 맛으로 즐길 수 있습니다.' },
    { q: '끌레도르 1개 칼로리는 얼마인가요?',
      a: '끌레도르의 칼로리는 제품의 종류와 용량에 따라 다릅니다. 베리믹스 바(90ml)는 215kcal이며, 더단백 바 초코는 125kcal,<br>카라멜은 115kcal입니다. 제품별 자세한 내용은 영양정보에서 확인하실 수 있습니다.' },
    { q: '끌레도르는 어떤 라인업이 있나요?',
      a: '끌레도르는 진한 풍미의 필름 바, 간편하게 즐기는 미니컵, 다양한 맛과 식감이 어우러진 파르페, 단백질을 함유한<br>더단백 바까지 총 4가지 라인업으로 만나보실 수 있습니다.' },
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
    $$('[data-reveal]:not(.is-in), .feat:not(.is-in)').forEach((el) => { if (el.getBoundingClientRect().top < limit) el.classList.add('is-in'); });
    waves.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight * 0.88) el.classList.add('is-revealed'); });
    if (band && !band.classList.contains('is-in') && band.getBoundingClientRect().top < window.innerHeight * 0.75) band.classList.add('is-in');
  }

  /* ================= Scroll loop ================= */
  let ticking = false;
  let sweepT;
  function onScroll() {
    clearTimeout(sweepT); sweepT = setTimeout(sweepReveal, 120);
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { spy(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
