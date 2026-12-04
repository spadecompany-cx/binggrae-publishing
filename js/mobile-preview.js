/* =========================================================
   Mobile Preview (PT 시연 전용) — mobile-preview.html 에서만 사용
   - ?page=파일명.html  : 목업 안에 띄울 페이지 (없으면 index.html)
   - ?pt=1              : 시연 모드 (컨트롤 숨김). H 키로 언제든 토글
   - iframe(웹 화면)은 항상 390×844 고정 (상태바 54px 은 그 위에 별도), 디바이스 전체를 transform: scale 로 맞춤
   ========================================================= */
(function () {
  'use strict';

  const PAGES = [
    { file: 'index.html', label: '제품소개 (메인)' },
    { file: 'brand.html', label: '바나나맛우유' },
    { file: 'merona.html', label: '메로나' },
    { file: 'cledor.html', label: '끌레도르' },
    { file: 'yoplait-greek.html', label: '요플레 그릭' },
  ];
  const DEFAULT_PAGE = 'index.html';
  const SELF = 'mobile-preview.html';

  const DEVICE_W = 390 + 4 * 2; // 베젤 4px (css --mp-bezel-w)
  const DEVICE_H = 54 + 844 + 4 * 2; // 상태바 + 웹 화면 + 베젤

  // iframe 문서에 넣는 프리뷰 전용 스타일 (스크롤바만 숨김, 스크롤 기능은 그대로)
  // Service Worker 가 HTML 에 먼저 넣고, 실패 시 아래 injectFallback 이 보충
  const INJECT_ID = 'mp-inject';
  const INJECT_CSS = 'html,body,*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}';

  const root = document.body;
  const device = document.querySelector('[data-device]');
  const frame = document.querySelector('[data-frame]');
  const select = document.querySelector('[data-page-select]');
  const btnBack = document.querySelector('[data-act="back"]');
  const btnReload = document.querySelector('[data-act="reload"]');
  const btnHide = document.querySelector('[data-act="hide"]');

  const baseDir = location.pathname.replace(/[^/]*$/, ''); // mobile-preview.html 이 있는 폴더
  const params = new URLSearchParams(location.search);

  /* ---------------- page 파라미터 검증 (같은 폴더의 .html 만 허용) ---------------- */
  function sanitizePage(v) {
    if (!v) return DEFAULT_PAGE;
    const s = String(v).trim().replace(/^\.?\//, '');
    const ok = /^[A-Za-z0-9_\-./]+\.html(?:[?#][^\s]*)?$/.test(s) && !s.includes('..') && !s.includes('//');
    if (!ok) return DEFAULT_PAGE;
    if (s.split(/[?#]/)[0].split('/').pop() === SELF) return DEFAULT_PAGE; // 자기 자신 중첩 방지
    return s;
  }

  /* ---------------- 시연 모드 ---------------- */
  const isOn = (v) => v !== null && v !== '0' && v !== 'false';
  function setPT(on, syncUrl) {
    root.classList.toggle('is-pt', on);
    btnHide.setAttribute('aria-pressed', String(on));
    if (syncUrl) {
      const p = new URLSearchParams(location.search);
      if (on) p.set('pt', '1'); else p.delete('pt');
      history.replaceState(history.state, '', `${location.pathname}?${p.toString()}`);
    }
  }
  setPT(isOn(params.get('pt')), false);
  btnHide.addEventListener('click', () => setPT(true, true));

  function onKey(e) {
    if (e.code !== 'KeyH' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    setPT(!root.classList.contains('is-pt'), true);
  }
  document.addEventListener('keydown', onKey);

  /* ---------------- 크기 맞춤: 레이아웃은 그대로, scale 만 ---------------- */
  function fit() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = Math.round(Math.min(Math.max(vh * 0.04, 20), 48)); // 상하 여유
    const s = Math.min(1, (vh - pad * 2) / DEVICE_H, (vw - pad * 2) / DEVICE_W);
    device.style.setProperty('--mp-scale', Math.max(0.2, s).toFixed(4));
  }
  fit();
  window.addEventListener('resize', fit);
  // 목업 프레임은 바로 표시 (iframe 이미지 로딩 완료를 기다리지 않음)
  requestAnimationFrame(() => root.classList.add('is-ready'));

  /* ---------------- 페이지 선택 ---------------- */
  PAGES.forEach((p) => {
    const o = document.createElement('option');
    o.value = p.file;
    o.textContent = p.label;
    select.appendChild(o);
  });
  function syncSelect(file) {
    const known = PAGES.some((p) => p.file === file);
    let extra = select.querySelector('option[data-extra]');
    if (!known) {
      if (!extra) { extra = document.createElement('option'); extra.dataset.extra = ''; select.appendChild(extra); }
      extra.value = file; extra.textContent = file;
    } else if (extra) {
      extra.remove();
    }
    select.value = file;
  }
  select.addEventListener('change', () => navigate(select.value));

  function frameWin() {
    try { return frame.contentWindow && frame.contentWindow.location.href ? frame.contentWindow : null; } catch (e) { return null; }
  }
  function navigate(page) {
    const w = frameWin();
    if (w) w.location.assign(page); else frame.src = page;
  }

  /* ---------------- 뒤로 가기 / 새로고침 ---------------- */
  // iframe 자체 기록이 있을 때만 뒤로 (없을 때 누르면 시연 페이지 밖으로 나가는 것 방지)
  let loads = 0; // Navigation API 미지원 브라우저용 보조값
  function canGoBack(w) {
    if (w && w.navigation && typeof w.navigation.canGoBack === 'boolean') return w.navigation.canGoBack;
    return loads > 1;
  }
  btnBack.addEventListener('click', () => {
    const w = frameWin();
    if (!w) { history.back(); return; } // 외부 도메인: 세션 기록으로 iframe 만 되돌림
    if (canGoBack(w)) w.history.back();
  });
  btnReload.addEventListener('click', () => {
    const w = frameWin();
    if (w) w.location.reload(); else frame.src = frame.src;
  });

  /* ---------------- iframe 로드마다: 스타일 보충 · URL/선택 동기화 ---------------- */
  function injectFallback(doc, win) {
    if (!doc || doc.getElementById(INJECT_ID)) return;
    const st = doc.createElement('style');
    st.id = INJECT_ID;
    st.textContent = INJECT_CSS;
    (doc.head || doc.documentElement).appendChild(st);
    try { win.dispatchEvent(new Event('resize')); } catch (e) { /* noop */ }
  }

  frame.addEventListener('load', () => {
    const w = frameWin();
    root.classList.add('is-ready');
    if (!w) { btnBack.disabled = false; return; } // 외부 도메인으로 나간 경우: 뒤로 가기만 허용

    const loc = w.location;
    let rel = loc.pathname.startsWith(baseDir) ? loc.pathname.slice(baseDir.length) : loc.pathname.replace(/^\//, '');
    if (!rel) rel = DEFAULT_PAGE;

    // 목업 안에서 프리뷰 페이지가 다시 열리면 메인으로 교체 (액자 속 액자 방지)
    if (rel.split('/').pop() === SELF) { loc.replace(DEFAULT_PAGE); return; }

    injectFallback(w.document, w);
    w.document.addEventListener('keydown', onKey);
    loads += 1;

    const page = rel + loc.search + loc.hash;
    syncSelect(rel);
    btnBack.disabled = !canGoBack(w);
    document.title = `${w.document.title || rel} — Mobile Preview`;

    const p = new URLSearchParams(location.search);
    p.set('page', page);
    history.replaceState(history.state, '', `${location.pathname}?${p.toString().replace(/%2F/g, '/')}`);

    // 같은 문서 내 해시 이동(메인 카테고리 탭 등)도 URL 에 반영
    w.addEventListener('hashchange', () => {
      const q = new URLSearchParams(location.search);
      q.set('page', rel + w.location.search + w.location.hash);
      history.replaceState(history.state, '', `${location.pathname}?${q.toString().replace(/%2F/g, '/')}`);
    });
  });

  /* ---------------- 시작: 오프라인 대체 SW 준비 후 첫 페이지 로드 ---------------- */
  const startPage = sanitizePage(params.get('page'));
  syncSelect(startPage.split(/[?#]/)[0]);
  let started = false;
  const start = () => { if (started) return; started = true; frame.src = startPage; };

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('mobile-preview-sw.js', { scope: './', updateViaCache: 'none' })
      .then(() => navigator.serviceWorker.ready)
      .then(start, start);
    setTimeout(start, 1500); // SW 가 늦거나 실패해도 시연은 진행
  } else {
    start();
  }
})();
