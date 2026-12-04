#!/bin/bash
# =========================================================
# 모바일 PT 시연용 크롬 실행 (Finder에서 더블클릭 또는 터미널에서 실행)
#  - 휴대폰(iPhone)으로 인식되는 별도 크롬 창으로 mobile-preview.html 을 엶
#  - 이 창에서 '공식 스토어 바로가기' 등 외부 사이트를 열면 모바일 페이지로 표시됨
#    (네이버 브랜드스토어는 데스크톱 브라우저로 접속하면 모바일 주소도 PC 페이지로 전환함)
#  - 사이트 자체는 화면 폭 기준 반응형이라 시연 화면에는 영향 없음
#  - 평소 쓰는 크롬과 분리된 프로필(~/Library/Caches/binggrae-mobile-demo-chrome)을 사용
# 사용: ./open-mobile-demo.command [페이지파일명]   예) ./open-mobile-demo.command merona.html
# =========================================================
PAGE="${1:-index.html}"
DIR="$(cd "$(dirname "$0")/.." && pwd)"
URL="http://localhost:5173/mobile-preview.html?page=${PAGE}&pt=1"

# 로컬 서버가 꺼져 있으면 켬
if ! curl -s -o /dev/null --max-time 2 "http://localhost:5173/"; then
  (cd "$DIR" && nohup python3 -m http.server 5173 --bind 127.0.0.1 >/dev/null 2>&1 &)
  sleep 1
fi

UA="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
open -na "Google Chrome" --args \
  --user-data-dir="$HOME/Library/Caches/binggrae-mobile-demo-chrome" \
  --user-agent="$UA" --no-first-run --no-default-browser-check \
  --new-window "$URL"
