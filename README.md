# 빙그레 2027 제품소개 · 주력 브랜드 페이지 퍼블리싱

Figma `desktop_01_제품소개`(1920) / `mobile_01_제품소개`(390)와, Figma에 배치한 최종 인터랙션 가이드를 기준으로 작업했습니다.

## 실행
```bash
cd ~/Desktop/Binggrae_Publishing
python3 -m http.server 5173 --bind 127.0.0.1
# → http://127.0.0.1:5173/            제품소개
# → http://127.0.0.1:5173/brand.html  주력 브랜드(바나나맛우유)
```

## 구조
```
index.html            시맨틱 마크업 (header / nav / main > section / footer)
css/tokens.css        디자인 토큰(컬러·폰트·여백·라운드·그림자·모션) — CSS Variables
css/base.css          리셋, 컨테이너, 스크롤 등장(data-reveal), reduced-motion 대응
css/layout.css        GNB(메가메뉴)·PC 사이트맵·모바일 메뉴·푸터·Top 버튼 — 기존 bing.co.kr 구조 기준
css/components.css    재사용 컴포넌트: 섹션헤더, 태그, CTA, 수치카드, 탭, 검색, 브랜드카드, 더보기
css/product.css       제품소개 페이지 섹션 (Hero / Icons / Marquee / All Brands) + 모바일
brand.html            주력 브랜드 페이지 (desktop_02_주력브랜드 971:9815 / mobile 1026:22, INTERACTION_SPEC.md 기준)
css/brand.css         주력 브랜드 섹션 스타일 (PC 1200 · 1024~1279 축소 · Mobile 390)
js/layout.js          서브 페이지 공통: GNB 메가메뉴·사이트맵·모바일 메뉴·스크롤 등장·Top 버튼
js/brand.js           주력 브랜드 인터랙션: 고정 탭(scroll-spy) / 스토리 모션 / 타임라인 / 영양정보 맛 전환 / 캐러셀 / 레시피 더보기 / FAQ
assets/brand/         주력 브랜드 Figma 원본 에셋 (pc / mo, hero-wide.jpg = 히어로 원본 사진)
js/data.js            전체 브랜드 카드 데이터 (탭·검색·더보기가 이 데이터를 렌더)
js/main.js            인터랙션 (모듈 단위 주석)
assets/               Figma 원본 에셋 (photo: 원본 사진 JPG — 셰이프는 HTML 인라인 SVG clipPath, sticker: 다이컷 스티커 SVG, product, icon, img)
assets/layout/        GNB·푸터 이미지 (현행 bing.co.kr 에셋)
tools/                Figma SVG 내보내기 정리용 스크립트(상위 프레임 배경 제거 / 내장 PNG→JPEG / 사진 셰이프를 clipPath+이미지로 분리 / 흰 배경 제품 이미지 누끼 처리)
```

## 브레이크포인트
- PC: 1024px 이상 (1920 Figma 기준, 콘텐츠 1200px 중앙 정렬, 1024~1239px은 대표 브랜드 영역 0.8배 축소)
- Mobile: 1023px 이하 (390 Figma 기준, 좌우 20px, 콘텐츠 350px 유동, 비주얼 콜라주는 화면폭/390 비율로 확대·축소)

## 새 페이지 추가 시
`tokens.css / base.css / layout.css / components.css` + `js/layout.js`를 공통으로 불러오고, 페이지 전용 스타일·스크립트만 별도 파일로 추가하면 됩니다. (`index.html`은 기존 `js/main.js`에 헤더 모듈이 포함되어 있음)
