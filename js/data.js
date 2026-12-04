/* 전체 브랜드 데이터
 * - Figma 시안에 실제 에셋이 있는 브랜드만 수록 (아이스크림 16 · 우유·음료 8 · 발효유 8 · 상온 제품군 8)
 * - iw/ih: PC 이미지 크기, mw/mh: Mobile 이미지 크기 (Figma 기준)
 * - hs: 활성 시 확대 배율(기본 1.05). 두유는 기본 184px → 활성 250px (Figma 1743:21420 / 1773:21698)
 * - glow: 카드 활성(Hover) 시 좌측 하단 블러 글로우 컬러 (Figma 1153:16111 시안)
 */
window.BRAND_DATA = {
  categories: {
    all: { label: '전체', total: 106 },
    ice: { label: '아이스크림', total: 44 },
    milk: { label: '우유·음료', total: 35 },
    yogurt: { label: '발효유', total: 17 },
    ambient: { label: '상온 제품군', total: 10 }
  },
  brands: [
    /* 아이스크림 (Figma 1773:22205 — 더보기 펼침 16개 순서·크기 / 활성 스타일은 1153:16111) */
    { id: 'melona', cat: 'ice', href: 'merona.html', name: '메로나', desc: '메론맛 아이스바의 대표 브랜드', counts: ['국내 3종', '해외 13종'], img: 'melona.png', iw: 238, ih: 248, mw: 140, mh: 146, glow: '#e9fcc4' },
    { id: 'together', cat: 'ice', name: '투게더', desc: '원유로 만든 정통 아이스크림', counts: ['2종'], img: 'together.png', iw: 208, ih: 216, mw: 123, mh: 127, glow: '#ffedc7' },
    { id: 'ssamanco', cat: 'ice', name: '붕어싸만코', desc: '붕어 모양의 팥 아이스크림', counts: ['국내 7종', '해외 7종'], img: 'ssamanco.png', iw: 238, ih: 248, mw: 140, mh: 146, glow: '#ffdec9' },
    { id: 'deepnlow', cat: 'ice', name: '딥앤로우', desc: '맛은 Deep! 당은 Low!', counts: ['국내 7종'], img: 'deepnlow.png', iw: 250, ih: 260, mw: 147, mh: 153, glow: '#efd3bf' },
    { id: 'yomamttae', cat: 'ice', name: '요맘때', desc: '신개념 프로즌 요거트', counts: ['13종'], img: 'yomamttae.png', iw: 147, ih: 164, mw: 87, mh: 97, glow: '#efe5ff' },
    { id: 'cledor', cat: 'ice', href: 'cledor.html', name: '끌레도르', desc: '진한 맛의 프리미엄 아이스크림', counts: ['12종'], img: 'cledor.png', iw: 272, ih: 282, mw: 160, mh: 166, glow: '#f6dcc2' },
    { id: 'ppangtoa', cat: 'ice', name: '빵또아', desc: '빵샌드형 아이스크림의 대표 브랜드', counts: ['5종'], img: 'ppangtoa.png', iw: 176, ih: 182, mw: 104, mh: 107, fit: 'contain', glow: '#f8f0ca' },
    { id: 'bibibig', cat: 'ice', name: '비비빅', desc: '통팥 아이스바의 대표 브랜드', counts: ['국내 3종', '해외 2종'], img: 'bibibig.png', iw: 256, ih: 266, mw: 151, mh: 157, glow: '#f5d6c0' },
    { id: 'cleanlabel', cat: 'ice', name: '클린라벨', desc: '좋은 아이스크림을 고르는 기준, 클린라벨', counts: ['2종'], img: 'cleanlabel.png', iw: 168, ih: 174, mw: 99, mh: 102, glow: '#e6d6cc' },
    { id: 'nugabar', cat: 'ice', name: '누가바', desc: '누가 볼까 몰래 먹는 누가바', counts: ['4종'], img: 'nugabar.png', iw: 263, ih: 272, mw: 155, mh: 160, glow: '#fde1b9' },
    { id: 'bravo', cat: 'ice', name: '부라보', desc: '대한민국 최초 콘 아이스크림', counts: ['5종'], img: 'bravo.png', iw: 243, ih: 252, mw: 143, mh: 148, glow: '#daeeff' },
    { id: 'taombar', cat: 'ice', name: '따옴바', desc: '자연에서 갓 따온', counts: ['3종'], img: 'taombar.png', iw: 238, ih: 248, mw: 140, mh: 146, glow: '#f7f2d3' },
    { id: 'ssangssang', cat: 'ice', name: '쌍쌍바', desc: '우정도 사랑도 정답게 나눠요', counts: ['2종'], img: 'ssangssang.png', iw: 172, ih: 192, mw: 101, mh: 113, fit: 'contain', glow: '#ebcfc5' },
    { id: 'babamba', cat: 'ice', name: '바밤바', desc: '밤 맛 디저트의 대명사', counts: ['3종'], img: 'babamba.png', iw: 235, ih: 244, mw: 138, mh: 144, glow: '#ecddca' },
    { id: 'maru', cat: 'ice', name: '마루', desc: '맛의 꼭대기, 마루', counts: ['11종'], img: 'maru.png', iw: 272, ih: 282, mw: 160, mh: 166, glow: '#ebd8c9' },
    { id: 'polapo', cat: 'ice', name: '폴라포', desc: '폴라~ 맛있는 폴라포', counts: ['5종'], img: 'polapo.png', iw: 239, ih: 248, mw: 141, mh: 146, glow: '#dccbdd' },
    /* 우유·음료 (Figma 1773:21698) — 238px 정사각 영역에 contain */
    { id: 'milk-banana', cat: 'milk', href: 'brand.html', name: '바나나맛우유', desc: '대한민국을 대표하는 No.1 가공우유', counts: ['5종'], img: 'milk-banana.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#fbf3c7' },
    { id: 'milk-banana-mini', cat: 'milk', name: '바나나맛우유 MiNi', desc: '대한민국을 대표하는 No.1 가공우유', counts: ['2종'], img: 'milk-banana-mini.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#fbf3c7' },
    { id: 'milk-royal-choco', cat: 'milk', name: '왕실초코', desc: '유제품 명가, 빙그레의 정수가 담긴 초코 드링크', counts: ['1종'], img: 'milk-royal-choco.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#ffd7cd' },
    { id: 'milk-no-sugar', cat: 'milk', name: '설탕이 들어가지 않은 우유', desc: '더 이상 건강을 위해 맛을 포기하지 마세요!', counts: ['2종'], img: 'milk-no-sugar.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#efdecf' },
    { id: 'milk-time', cat: 'milk', name: '타임가공유', desc: '캐릭터와 함께 즐기는 맛있는 가공유', counts: ['2종'], img: 'milk-time.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#f6e4cf' },
    { id: 'milk-binggrae', cat: 'milk', name: '빙그레우유', desc: '100% 국산 1A등급 원유', counts: ['1종'], img: 'milk-binggrae.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#d3e7fa' },
    { id: 'milk-goodmorning', cat: 'milk', name: '굿모닝우유', desc: '신선한 목장의 아침을 담은 우유', counts: ['1종'], img: 'milk-goodmorning.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#d2effe' },
    { id: 'milk-soy', cat: 'milk', name: '빙그레 두유', desc: '건강한 하루의 시작, 맛있는 빙그레 두유', counts: ['2종'], img: 'milk-soy.png', iw: 184, ih: 184, mw: 108, mh: 108, fit: 'cover', hs: 1.3587, glow: '#e5f1cd' },
    /* 발효유 (Figma 기본 1773:21867 · 활성 1773:22036) — 활성 크기/기본 크기 = hs */
    { id: 'yogurt-original', cat: 'yogurt', name: '요플레 오리지널', desc: '43년 전통의 대한민국 대표 발효유', counts: ['7종'], img: 'yogurt-original.png', iw: 230, ih: 230, mw: 135, mh: 135, fit: 'contain', hs: 1.087, glow: '#ffe0e0' },
    { id: 'yogurt-drcapsule', cat: 'yogurt', name: '닥터캡슐', desc: '과학적으로 입증된 캡슐 사이언스 발효유', counts: ['4종'], img: 'yogurt-drcapsule.png', iw: 226, ih: 226, mw: 133, mh: 133, fit: 'contain', hs: 1.1062, glow: '#fadde2' },
    { id: 'yogurt-greek', cat: 'yogurt', href: 'yoplait-greek.html', name: '요플레 그릭', desc: '그릭요거트도 역시 요플레!', counts: ['5종'], img: 'yogurt-greek.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#e4f1d3' },
    { id: 'yogurt-classic', cat: 'yogurt', name: '요플레 클래식', desc: '전통 홈메이드 스타일 요거트', counts: ['1종'], img: 'yogurt-classic.png', iw: 216, ih: 216, mw: 127, mh: 127, fit: 'contain', hs: 1.0787, glow: '#dcf8fd' },
    { id: 'yogurt-plain', cat: 'yogurt', name: '요플레 플레인', desc: '본연의 맛에 충실한 부드러운 요플레', counts: ['2종'], img: 'yogurt-plain.png', iw: 246, ih: 246, mw: 145, mh: 145, fit: 'contain', hs: 1.0691, glow: '#d5f9f3' },
    { id: 'yogurt-only', cat: 'yogurt', name: '요플레 떠먹는 Only', desc: '최소한의 원료로만 만든 떠먹는 플레인 요거트', counts: ['1종'], img: 'yogurt-only.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#d8e9fa' },
    { id: 'yogurt-plain-white', cat: 'yogurt', name: '요플레 플레인 화이트', desc: '설탕무첨가 리얼 플레인 요거트', counts: ['1종'], img: 'yogurt-plain-white.png', iw: 238, ih: 238, mw: 140, mh: 140, fit: 'contain', glow: '#dbe5fd' },
    { id: 'yogurt-light', cat: 'yogurt', name: '요플레 라이트', desc: '당을 50% 줄여 더욱 건강한 요플레 라이트', counts: ['2종'], img: 'yogurt-light.png', iw: 208, ih: 208, mw: 123, mh: 123, fit: 'contain', hs: 1.0817, glow: '#fddcd3' },
    /* 상온 제품군 (Figma 기본 2084:2237 · 활성 2100:382) */
    { id: 'ambient-kkotgerang', cat: 'ambient', name: '꽃게랑', desc: '소금에 구운 바삭한 스낵', counts: ['6종'], img: 'ambient-kkotgerang.png', iw: 129, ih: 168, mw: 76, mh: 99, glow: '#ffe2d4' },
    { id: 'ambient-yachetime', cat: 'ambient', name: '야채타임', desc: '케찹과 함께 즐기는 딥 스낵', counts: ['1종'], img: 'ambient-yachetime.png', iw: 236, ih: 244, mw: 139, mh: 144, glow: '#dff3d8' },
    { id: 'ambient-jackyjacky', cat: 'ambient', name: '쟈키쟈키', desc: '숯불갈비 BBQ 맛 대표스낵', counts: ['1종'], img: 'ambient-jackyjacky.png', iw: 233, ih: 241, mw: 137, mh: 142, glow: '#fff1c7' },
    { id: 'ambient-smokybacon', cat: 'ambient', name: '스모키베이컨칩', desc: '담백하고 고소한 스낵', counts: ['1종'], img: 'ambient-smokybacon.png', iw: 238, ih: 247, mw: 140, mh: 145, glow: '#ffdcd6' },
    { id: 'ambient-samgyeopsal', cat: 'ambient', name: '오리지널 삼겹살칩', desc: '고소한 삼겹살 맛을 담은 바삭한 스낵', counts: ['1종'], img: 'ambient-samgyeopsal.png', iw: 247, ih: 256, mw: 145, mh: 151, glow: '#ffe7d3' },
    { id: 'ambient-pororo-biscuit', cat: 'ambient', name: '뽀로로와 친구들 비스킷', desc: '캐릭터 모양의 건강한 비스킷', counts: ['2종'], img: 'ambient-pororo-biscuit.png', iw: 226, ih: 234, mw: 133, mh: 138, glow: '#dbeefe' },
    { id: 'ambient-konjac', cat: 'ambient', name: '11칼로리 곤약젤리', desc: '가볍고 맛있는 11칼로리', counts: ['3종'], img: 'ambient-konjac.png', iw: 251, ih: 260, mw: 148, mh: 153, glow: '#fde0ea' },
    { id: 'ambient-thedanbaek', cat: 'ambient', name: '더:단백', desc: '맛, 기능, 신뢰를 기반으로 한 단백질 전문 브랜드', counts: ['23종'], img: 'ambient-thedanbaek.png', iw: 181, ih: 188, mw: 106, mh: 111, glow: '#ece2f6' }
  ]
};
