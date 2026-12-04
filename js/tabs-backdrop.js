/* =========================================================
   고정 탭 배경 (브랜드 상세 공통 · 2026-12-04)
   - 고정 탭(.btabs)은 투명한 여백(위·아래)으로 뒤의 섹션 제목 등이 잘린 채 비쳐 보였음
     → 탭이 고정(.is-stuck)됐을 때만 탭 영역 전체에 '바로 아래 섹션의 배경색'을 깔아 가림 (CSS: .btabs::before)
   - 색은 탭 영역 바로 아래 지점의 섹션(section·footer) 배경색을 읽어 --tabs-bg로 지정
     (카드 등 섹션 안 요소 색이 아닌 섹션 자체 색 사용 · 투명이면 상위로 올라가 body 색)
   ========================================================= */
(() => {
  const nav = document.querySelector('.btabs');
  if (!nav) return;
  const isClear = (c) => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
  const bgOf = (el) => {
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (!isClear(c)) return c;
    }
    return getComputedStyle(document.body).backgroundColor;
  };
  const bar = nav.querySelector('.btabs__bar');
  const hscroll = nav.querySelector('[data-btabs-scroll]');
  let raf = 0; let last = '';
  const update = () => {
    raf = 0;
    if (!nav.classList.contains('is-stuck')) return;
    // 섹션 경계 물결(.wave)이 탭 영역과 겹치면 아래 색이 위치마다 달라 단색 배경이 '면'으로 보임 → 그동안은 배경 숨김
    //  (물결 구간에는 섹션 제목이 없어 가릴 필요 없음 · 2026-12-04)
    const nr = nav.getBoundingClientRect();
    const overWave = [...document.querySelectorAll('.wave')].some((w) => {
      const r = w.getBoundingClientRect();
      return r.height > 0 && r.bottom > nr.top && r.top < nr.bottom + 10;
    });
    nav.classList.toggle('is-over-wave', overWave);
    // 탭 바 위치·크기 → 배경 판 구멍 (바 뒤 콘텐츠가 비쳐 바의 블러·투명도가 보이도록 · 2026-12-04)
    if (bar) {
      const br = bar.getBoundingClientRect();
      const ins = 1; // 바 가장자리 안쪽 1px (경계에 선명한 콘텐츠가 새지 않도록)
      const h = Math.max(0, br.height - ins * 2);
      nav.style.setProperty('--hx', `${(br.left - nr.left + ins).toFixed(1)}px`);
      nav.style.setProperty('--hy', `${(br.top - nr.top + ins).toFixed(1)}px`);
      nav.style.setProperty('--hw', `${Math.max(0, br.width - ins * 2).toFixed(1)}px`);
      nav.style.setProperty('--hh', `${h.toFixed(1)}px`);
      nav.style.setProperty('--hr', `${(h / 2).toFixed(1)}px`);
    }
    const y = Math.min(window.innerHeight - 1, Math.max(0, nav.getBoundingClientRect().bottom + 1));
    const hit = document.elementsFromPoint(2, y).find((e) => !e.closest('.btabs, .header'));
    if (!hit) return;
    const sec = hit.closest('section, footer, .bsec') || hit;
    const c = bgOf(sec);
    if (c !== last) { last = c; nav.style.setProperty('--tabs-bg', c); }
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  if (hscroll) hscroll.addEventListener('scroll', req, { passive: true }); // 모바일 탭 가로 스크롤 시 구멍 위치 갱신
  // is-stuck은 각 페이지 스크립트(spy)가 토글 → 클래스 변화 시에도 즉시 갱신
  new MutationObserver(req).observe(nav, { attributes: true, attributeFilter: ['class'] });
  // 헤더 표시/숨김에 따라 탭 위치(top)가 0.4s 동안 이동 → 이동 중에도 매 프레임 갱신 (스크롤이 멈춘 상태에서 판정이 어긋나던 문제)
  let moving = false;
  const loop = () => { update(); if (moving) requestAnimationFrame(loop); };
  nav.addEventListener('transitionrun', (e) => { if (e.target === nav && e.propertyName === 'top' && !moving) { moving = true; requestAnimationFrame(loop); } });
  const stop = (e) => { if (e.target === nav && e.propertyName === 'top') { moving = false; req(); } };
  nav.addEventListener('transitionend', stop);
  nav.addEventListener('transitioncancel', stop);
  req();
})();
