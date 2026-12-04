/* =========================================================
   Mobile Preview Service Worker (PT 시연 안정성 전용)
   - mobile-preview.html 이 등록. 기존 페이지 소스는 수정하지 않음.
   - iframe(목업 안) 에서 열린 문서에만 동작. 일반 창(PC 시연)은 그대로 통과.
     1) 외부 웹폰트 CSS(jsDelivr Pretendard, Google Fonts) → 로컬 사본으로 대체
        (네트워크 끊김·지연에도 렌더 차단 없이 시연 가능)
     2) iframe HTML 에 스크롤바 숨김 스타일을 <head> 맨 앞에 삽입
        (스크롤 기능은 유지, 첫 페인트부터 적용 → 화면 떨림·폭 변화 없음)
   ========================================================= */
const VERSION = 'mp-sw-20261203b';
const BASE = new URL('./', self.location).href;

const FONT_MAP = [
  { test: (u) => u.hostname === 'cdn.jsdelivr.net' && u.pathname.includes('/pretendard'), local: 'assets/preview-offline/pretendard.css' },
  { test: (u) => u.hostname === 'fonts.googleapis.com' && u.pathname.startsWith('/css'), local: 'assets/preview-offline/google-fonts.css' },
];

const INJECT = '<style id="mp-inject">html,body,*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}</style>';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// 목업 iframe 으로 열린 문서의 clientId (일반 창 요청은 여기 없으므로 respondWith 자체를 하지 않음 = 기존 동작 그대로)
const nestedClients = new Set();

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 1) 외부 폰트 CSS → 로컬 (목업 iframe 에서 요청한 것만)
  const hit = FONT_MAP.find((m) => m.test(url));
  if (hit) {
    if (!nestedClients.has(event.clientId)) return;
    event.respondWith((async () => {
      const r = await fetch(new URL(hit.local, BASE), { cache: 'no-cache' }).catch(() => null);
      return r && r.ok ? r : fetch(req);
    })());
    return;
  }

  // 2) 목업 iframe 안의 HTML 문서 → 스크롤바 숨김 스타일 삽입
  if (req.mode === 'navigate' && req.destination === 'iframe' && url.origin === self.location.origin) {
    if (event.resultingClientId) nestedClients.add(event.resultingClientId);
    event.respondWith((async () => {
      // HTML 은 항상 서버에 재확인 (수정 사항이 캐시 때문에 늦게 보이지 않도록)
      const res = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(req));
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !type.includes('text/html')) return res;
      const html = await res.text();
      const out = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + INJECT) : INJECT + html;
      const headers = new Headers(res.headers);
      headers.delete('content-length');
      return new Response(out, { status: res.status, statusText: res.statusText, headers });
    })());
  }
});
