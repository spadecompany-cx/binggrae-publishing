# 빙그레 퍼블리싱 — UI/UX Design & Publishing Rules

## 기본 작업 원칙
- 모든 작업 설명과 답변은 한국어로 작성한다.
- 기존 디자인과 인터랙션은 그대로 유지하고, **요청한 수정사항만** 반영한다.
- 전체 소스를 재작성하거나, 요청하지 않은 디자인·레이아웃·영역을 임의로 변경하지 않는다.
- 기존 디자인 시스템과 프로젝트 구조를 우선적으로 유지한다.
- 수정 전 영향받는 영역과 작업 방향을 설명한다.
- 상태 확인이나 질문만 받은 경우에는 파일을 수정하지 않는다.
- "이전으로 돌려줘"는 직전 변경만 되돌린다. 범위가 애매하면 어디까지 되돌렸는지 명확히 보고한다.

## 디자인
- 기존 컬러, 타이포그래피, 그리드, 여백 체계를 유지한다.
- 이미지의 원본 비율을 유지한다.
- 브랜드 로고와 제품 패키지의 왜곡을 방지한다.
- 불필요한 장식 및 과도한 모션을 지양한다.
- Figma 파일: `ZGiQB42jGghefH8ipkL0jj`
- 브랜드 레드: `#E61F19`, CTA: `#e51f19`
- 바나나맛우유 그린 CTA: `#1f6b3a`
- 컬러는 하드코딩하지 말고 `tokens.css`·페이지별 CSS 변수를 우선 사용한다.

## 인터랙션
- 세련되고 자연스러운 마이크로 인터랙션을 지향한다.
- 등장 효과, 스크롤 모션, 호버 효과의 일관성을 유지한다.
- 모션 속도와 Easing을 고려한다.
- 레이아웃 밀림과 화면 깜빡임을 방지한다.
- 모바일 터치 환경과 접근성을 고려한다.
- `prefers-reduced-motion` 대응을 유지한다.

## 구조
- 정적 HTML/CSS/JS(바닐라)로 만들고, 빌드 과정은 없다.
- 로컬 서버: `python3 -m http.server 5173` → http://localhost:5173
- 페이지
  - `index.html`: 제품소개
  - `brand.html`: 바나나맛우유 (`css/brand.css`, `js/brand.js`)
  - `cledor.html`: 끌레도르 (`css/cledor.css`, `js/cledor.js`)
  - `yoplait-greek.html`: 요플레 그릭 (일반 브랜드 템플릿 재사용 — `css/cledor.css` + `css/yoplait.css`, `js/yoplait.js`)
- 공통 파일
  - `css/tokens.css`, `base.css`, `layout.css`, `components.css`, `product.css`
  - `js/layout.js`, `main.js`, `data.js`
- JS 헬퍼(`window.BG`): `$`, `$$`, `mqMobile`, `mqReduce`, `isMobile`, `revealObserver`
- 캐러셀은 자체 구현이다(Swiper 미사용). PC는 도트, ≤767px는 숫자형 "1 / N" 페이지네이션(`.cfrac`)을 쓴다.
- 브레이크포인트: 모바일 ≤767px

## 검증
- 수정 후 브라우저에서 실제 결과를 확인한다.
  - Chrome DevTools에서 `ignoreCache` 새로고침을 한다(CSS/JS 캐시 문제가 잦음).
- 데스크톱과 모바일 환경을 모두 검증한다.
  - 모바일은 375px 뷰포트로 emulate 해서 확인한다.
- 기존 기능에 영향을 주지 않는지 확인한다.
- 변경된 파일과 수정 내용을 정리해 보고한다.

## 안전
- 기존 파일 삭제 및 대규모 구조 변경은 승인 후 진행한다.
- 외부 라이브러리 추가 전 사용자에게 확인한다.
- 고객사 기밀정보와 인증정보를 외부로 전송하지 않는다.
