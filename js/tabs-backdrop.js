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
  let raf = 0; let last = '';
  const update = () => {
    raf = 0;
    if (!nav.classList.contains('is-stuck')) return;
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
  // is-stuck은 각 페이지 스크립트(spy)가 토글 → 클래스 변화 시에도 즉시 갱신
  new MutationObserver(req).observe(nav, { attributes: true, attributeFilter: ['class'] });
  req();
})();
