/* 데모 데이터 · 바이어·제조사·담당자는 모두 가명, 주소는 .example
   환율: 2026-12-08 하나은행 고시 (잡포스트 보도). 화면에서 실시간 값으로 갱신 */
const FX = { USD:1313.90, CNY:197.08, src:'12/08 하나은행 고시', live:false };
const usdKrw = () => FX.USD;
const EN_ORG = 'Cheonil International Logistics Co., Ltd.';
const EN_FOOT = 'Cheonil International Logistics · Bonded cold storage, Pyeongtaek Port, Korea';

const STEPS = ['링크드인 발행','바이어 발굴','DM·아웃리치','인바운드·제조사 매칭','견적·선적'];

const ROWS = [
  { id:'us', name:'미국 · 아시안 그로서리', sub:'Houston · LA · New Jersey 수입·도매사', meta:'ICP 46곳 · 연결 31 · 대화 중 6' },
  { id:'gcc', name:'중동 · 할랄 냉동 유통', sub:'Dubai · Riyadh 식품 수입사', meta:'ICP 22곳 · 연결 12 · 대화 중 2' },
  { id:'sea', name:'동남아 · 대형마트 바이어', sub:'호치민 · 마닐라 · 평택 직항', meta:'ICP 18곳 · 연결 15 · 대화 중 3' },
  { id:'kr', name:'국내 제조사 네트워크', sub:'수출 가능 냉동·소스 제조사', meta:'38곳 · 천일 창고 이용 12곳' },
];

/* ---------- 문서 ---------- */
const POST_US = {
  hook:'Your K-food reefer is probably shipping half empty.',
  body:[
    'Your K-food reefer is probably shipping half empty.',
    'Most Korean frozen makers sell to US importers in 2–8 pallet lots. A 40ft reefer holds 20. So either the buyer waits until one brand fills a box, or pays for empty, refrigerated air across the Pacific.',
    'We run the cold store next to Pyeongtaek Port. Every week we consolidate frozen kimbap, mandu, tteokbokki and sauces from different Korean makers into one reefer, one set of docs, one arrival.',
    'One PO per brand. One container for you.',
    'If you buy Korean frozen for US retail, what is the smallest order you can get today?',
  ],
  tags:['KFood','ColdChain','AsianGrocery','Sourcing','Korea'],
  slides:[
    { h:'Your K-food reefer is\nshipping half empty.' },
    { h:'Korean frozen makers sell\nin 2–8 pallet lots', big:'20', bigsub:'pallets fit in one 40ft reefer' },
    { h:'What buyers do today', b:['Wait until one brand fills a container','Or pay for empty, refrigerated space','Or skip the brand altogether'] },
    { h:'Consolidate in Korea,\nnot in Houston', b:['Pyeongtaek bonded cold store, −25°C','Kimbap + mandu + tteokbokki + sauces','One reefer · one set of docs · one arrival'] },
    { h:'Send us your wish list.\nWe will find the makers.', b:['Weekly US cutoff: Thursday 17:00 KST'] },
  ],
};
const POST_GCC = { hook:'Halal-certified Korean frozen: who is actually certified?', slides:[
  { h:'Halal-certified\nKorean frozen food' }, { h:'Middle East K-food imports', big:'+25%', bigsub:'H1 2026, year on year' }, { h:'We keep the list\nof certified makers' } ] };

const RFQ = (maker, item, plt, note) => ({ title:'견적 요청서', ref:`RFQ-26-1208 · ${maker}`, blocks:[
  {t:'h1',v:'수출 견적 요청서'},
  {t:'kv',v:[['수신',`${maker} 해외영업 담당자님`],['바이어','Sunrise Asian Foods (미국 휴스턴, 아시안 그로서리 수입·도매)'],['품목',item],['수량',`${plt} 파렛트 (첫 주문), 이후 월 1회 희망`],['조건','천일 평택 보세 냉동창고 입고 기준 (EXW 평택), 영하 18℃ 이하'],['회신 기한','12/10(목) 12:00 — 휴스턴 바이어 회신이 목요일 저녁']]},
  {t:'h2',v:'회신 부탁드리는 것'},
  {t:'table',head:['#','항목','비고'],w:[.06,.44,.5],rows:[['1','박스당 단가 (USD 또는 원)','EXW 평택 입고 기준'],['2','박스 규격·중량, 파렛트당 박스 수','적재 계획용'],['3','FDA 시설등록번호','Prior Notice 작성용'],['4','영문 라벨 사진','영양성분표·알레르기 표시 확인'],['5','첫 주문 가능 입고일','12/17 혼재 선적 목표']]},
  {t:'note',v:note},
  {t:'sign',v:'(주)천일국제물류 수출영업팀 한지후 (가명)'} ]});

const EN_NAME = { '해담푸드':'Haedam Foods', '미소담':'Misodam', '한결식품':'Hangyul Foods' };
const fxEn = () => `USD 1 = KRW ${FX.USD.toFixed(2)} (${FX.live?'live mid-market':'Hana Bank, 8 Dec 2026'})`;
const PLAN = [
  ['해담푸드','Frozen kimbap (bulgogi, tuna)', 8, 960, 7.8],
  ['미소담','Frozen mandu (pork & leek)', 7, 840, 7.1],
  ['한결식품','Frozen tteokbokki kit', 5, 600, 6.0],
];
function pfLines(){
  const plt = PLAN.reduce((a,p)=>a+p[2],0);
  return [
    ['Pyeongtaek bonded cold storage (avg 7 days)','pallet-day',plt*7,0.95],
    ['Receiving, labelling check, stretch wrap','pallet',plt,6.5],
    ['Export customs clearance & health / origin certificates','set',1,95],
    ['Pyeongtaek → Busan reefer trucking','pallet',plt,29],
    ['Ocean freight Busan → Houston, 40ft reefer (consolidated)','container',1,7150],
    ['Korea THC, seal, B/L, docs','container',1,385],
    ['FDA Prior Notice filing (3 shippers)','set',1,120],
  ];
}
const pfTotal = () => pfLines().reduce((a,l)=>a+l[2]*l[3],0);
function proforma(){
  const r = usdKrw();
  const plt = PLAN.reduce((a,p)=>a+p[2],0);
  const lines = pfLines();
  const tot = lines.reduce((a,l)=>a+l[2]*l[3],0);
  return { title:'Mixed reefer landed logistics', org:EN_ORG, foot:EN_FOOT, ref:'PF-26-1208-SUN · 8 Dec 2026', blocks:[
    {t:'h1',v:'Mixed Reefer Plan & Logistics Quote'},
    {t:'kv',v:[['To','Daniel Cho, Purchasing Manager, Sunrise Asian Foods (Houston, TX)'],['Route','Pyeongtaek cold store → Busan → Houston (CY), −18°C'],['Container','1 × 40ft reefer, 20 pallets, 3 Korean makers'],['Cutoff / ETD','Cargo in Pyeongtaek by 17 Dec · ETD Busan 21 Dec (est.)'],['FX used',fxEn()]]},
    {t:'h2',v:'1. Load plan'},
    {t:'table',head:['Korean maker','Product','Pallets','Cartons','Gross t'],w:[.18,.42,.12,.14,.14],num:[2,3,4],rows:PLAN.map(p=>[EN_NAME[p[0]],p[1],p[2],p[3],p[4].toFixed(1)]).concat([Object.assign(['Total','',plt,PLAN.reduce((a,p)=>a+p[3],0),PLAN.reduce((a,p)=>a+p[4],0).toFixed(1)],{_c:'tot'})])},
    {t:'h2',v:'2. Logistics cost to Houston CY'},
    {t:'table',head:['Item','Unit','Qty','Rate USD','Amount USD'],w:[.46,.14,.1,.14,.16],num:[2,3,4],rows:lines.map(l=>[l[0],l[1],l[2],l[3].toFixed(2),(l[2]*l[3]).toLocaleString('en-US',{maximumFractionDigits:0})]).concat([Object.assign(['Total','','','','$'+Math.round(tot).toLocaleString('en-US')],{_c:'tot'}),['Per pallet','','','','$'+Math.round(tot/plt).toLocaleString('en-US')],['Per carton (avg)','','','','$'+(tot/2400).toFixed(2)]])},
    {t:'note',v:'Product prices: quotations requested from the three makers today, due Thu 10 Dec 12:00 KST. We will send one combined proforma (product + logistics) the same day. US customs brokerage and inland delivery not included.'},
    {t:'sign',v:'Jihoo Han, Export Sales · Cheonil International Logistics (pseudonym in demo)'} ]};
}
function loadPlanXlsx(){
  const r = usdKrw();
  return { sheets:[
    { name:'Load plan', w:[12,32,9,9,9,18], head:['Maker','Product','Pallets','Cartons','Gross t','RFQ status'], rows:PLAN.map(p=>[p[0],p[1],p[2],p[3],p[4],'요청 12/08 · 회신 12/10']) },
    { name:'단독 vs 혼재', w:[38,16,16], head:['구분','파렛트당 USD','파렛트당 원'], rows:[
      ['제조사별 단독 20ft 리퍼 (3대)', Math.round((3*4650+3*310)/20), Math.round((3*4650+3*310)/20*r)],
      ['천일 평택 혼재 40ft 리퍼 1대', Math.round(pfTotal()/20), Math.round(pfTotal()/20*r)],
      ['차이', Math.round((3*4650+3*310-pfTotal())/20), Math.round((3*4650+3*310-pfTotal())/20*r)] ] },
    { name:'환율', w:[10,12,22], head:['통화','원','기준'], rows:[['USD',+FX.USD.toFixed(2),FX.src],['CNY',+FX.CNY.toFixed(2),FX.src]] } ] };
}

/* ---------- 카드 ---------- */
/* due: 'red'|'amber'|'blue'|'none' */
const CARDS = [
  /* ===== 미국 ===== */
  { id:'u1', row:'us', col:0, due:'amber', when:'오늘 08:30 게시', title:'Post · Your K-food reefer is shipping half empty', go:'승인하고 게시', chan:'in',
    lead:'링크드인 · 회사 페이지 + 대표 계정', flow:['지난 4주 미국 반응 1위 주제: MOQ·빈 컨테이너','댓글 단 바이어 9명 중 4명이 같은 질문','오늘 글'],
    did:['미국 ICP 46곳 담당자들이 지난 30일 쓴 글·댓글 읽고 주제 선정','영어 본문 5문단 + 캐러셀 5장 PDF','첫 댓글: 목요일 혼재 마감 일정 (링크는 본문에 넣지 않음)','대표 계정 공유 문구 1줄'],
    steps:['회사 페이지 08:30 게시 + 캐러셀 첨부','대표 계정으로 공유','반응한 바이어는 바이어 발굴 리스트에 자동 추가'],
    docs:[ { file:'Carousel_MixedReefer_US.pdf', label:'캐러셀 5장 (영문)', kind:'pdf', spec:()=>({ slides:POST_US.slides, en:true }) },
           { file:'Post_US_1208.pdf', label:'게시글 본문 (영문)', kind:'pdf', spec:()=>({ title:'LinkedIn post', org:EN_ORG, foot:EN_FOOT, ref:'LinkedIn · 8 Dec 2026 08:30 KST', blocks:[{t:'h1',v:POST_US.hook},{t:'p',v:POST_US.body.slice(1).join('\n\n')},{t:'p',v:POST_US.tags.map(t=>'#'+t).join(' ')},{t:'h2',v:'First comment'},{t:'p',v:'This week\'s US cutoff: Thursday 17:00 KST at our Pyeongtaek cold store. DM me your wish list (products, pallets, port) and I will come back with makers and a landed cost.'}] }) } ],
    mails:[ { to:'Cheonil Intl Logistics (회사 페이지)', subj:'Your K-food reefer is probably shipping half empty. + 캐러셀 5장', attach:[0], body:POST_US.body.join('\n\n')+'\n\n'+POST_US.tags.map(t=>'#'+t).join(' ') } ],
    done:'08:30 게시 · 대표 계정 공유', result:'게시됨 · 반응 바이어 자동 추가 켜짐' },

  { id:'u2', row:'us', col:1, due:'none', when:'밤사이', title:'신규 바이어 14곳 · 구매 담당자 확인', go:'리스트 확정',
    lead:'Sales Navigator 저장 검색 3개', flow:['Houston·LA·NJ 식품 수입·도매','직함 Purchasing/Category/Import','최근 30일 K-food 언급'],
    did:['저장 검색 결과 61명 → 회사 기준 14곳으로 정리','회사마다 최근 신호 1줄 (신규 매장, K-food 행사, 채용 공고)','이미 연결된 31명과 중복 제거'],
    steps:['14곳 바이어 장부에 등록','연결 요청 메모 14건 작성 → DM 단계로'],
    docs:[ { file:'ICP_US_AsianGrocery_14.xlsx', label:'바이어 14곳', kind:'xlsx', internal:true, spec:()=>({ sheets:[{ name:'US buyers', w:[24,12,22,30,8], head:['Company (pseudonym)','City','Contact title','Signal (last 30 days)','Fit'], rows:[
      ['Golden Lotus Market','Houston','Category Manager, Frozen','Opened 3rd store, Katy TX',92],['Pacific Bay Foods','Los Angeles','Import Manager','Hiring "Korean frozen buyer"',90],['Han River Wholesale','Fort Lee NJ','Purchasing Director','Posted K-food sales +40%',88],
      ['Lone Star Asian Mart','Dallas','Owner','Asked about kimbap MOQ in comments',86],['Seoul Fresh Distributors','Atlanta','Buyer','Booth at Asian food expo',84],['Jade Garden Supply','San Jose','Procurement Lead','New frozen aisle',82],
      ['East West Grocers','Chicago','Category Manager','Expanding Korean section',80],['Kimchi Road Imports','Seattle','Founder','Looking for halal mandu',78],['Asia Mart Group','Houston','VP Purchasing','2 new stores 2027',77],
      ['Sakura & Seoul Foods','Las Vegas','Buyer','Korean BBQ chain supplier',75],['Bay Harvest Trading','Oakland','Import Manager','Posted reefer delay issue',74],['Northern Star Foods','Minneapolis','Owner','First K-food order 2026',72],
      ['Coastal Asian Imports','Miami','Purchasing','Hiring import coordinator',71],['Golden Gate Wholesale','San Francisco','Category Lead','Liked our post 12/01',70] ] }] }) } ],
    done:'14곳 장부 등록', result:'장부 등록 · 연결 메모 14건 대기' },

  { id:'u3', row:'us', col:2, due:'amber', when:'휴스턴 18:00 전', title:'DM 9통 · 어제 연결 수락한 바이어', go:'승인하고 발송', chan:'in',
    lead:'연결 수락 9명', flow:['수락 9명','각자 최근 글 1개 읽음','질문 1개로 끝나는 DM'],
    did:['회사·직함·최근 신호에 맞춘 영어 DM 9통','제품 소개 대신 질문 1개 (현재 최소 주문량, 리드타임)','미국 중부 시간 업무 시간에 도착하도록 예약'],
    steps:['DM 9통 순서대로 발송 (2분 간격)','답장 오면 아침 보고 인바운드 칸으로'],
    docs:[],
    mails:[
      { to:'Lisa Nguyen · Golden Lotus Market', addr:'linkedin', subj:'Congrats on the Katy store', body:'Hi Lisa, congrats on opening the Katy store. Quick question from the Korea side: when you add a new Korean frozen brand, what is the smallest first order they usually accept from you? We consolidate several Korean makers into one reefer at Pyeongtaek, so I am curious where the MOQ pain actually sits for buyers like you.\n\nJihoo' },
      { to:'Mark Lee · Lone Star Asian Mart', addr:'linkedin', subj:'Your kimbap MOQ question', body:'Hi Mark, saw your comment about kimbap MOQs. Most Korean makers want a full pallet per SKU. We can put 2–3 makers into one reefer for you out of Pyeongtaek. What volumes would you start with?' },
      { to:'외 7명', subj:'회사별로 다른 질문 1개', body:'회사·직함·최근 신호에 맞춘 DM 7통' } ],
    done:'DM 9통 발송', result:'발송 · 답장 감시 켜짐' },

  { id:'u4', row:'us', col:3, due:'red', when:'회신 기한 오늘 10:00 · 휴스턴 19:00', title:'Sunrise Asian Foods · 냉동 3종 혼재 문의', go:'견적 요청 + 바이어 회신', alt:'바이어에게만 회신',
    lead:'링크드인 DM 05:12 · Daniel Cho, Purchasing Manager', flow:['김밥·만두·떡볶이 20파렛트','제조사 단독 MOQ 각 1컨테이너','천일 창고 이용 제조사 3곳 매칭'],
    did:['DM 원문 요약: Houston 3개 매장, 냉동 K-food 3종, 첫 주문 20파렛트, 이후 월 1회','천일 창고 이용 제조사 중 FDA 등록·영문 라벨 있는 3곳 매칭 (해담푸드 김밥, 미소담 만두, 한결식품 떡볶이)','제조사별 한국어 견적 요청서 3장','40ft 리퍼 적재 계획 + 휴스턴까지 물류비 (영문, 오늘 고시 환율)','바이어 회신: 목요일에 제품가 합친 최종 견적 약속'],
    steps:['해담푸드·미소담·한결식품에 견적 요청서 메일','Daniel에게 적재 계획·물류비 영문 회신','목요일 12:00 제조사 회신 모아 통합 견적 자동 작성 예약'],
    docs:[
      { file:'Sunrise_MixedReefer_Plan_Quote.pdf', label:'적재 계획·물류 견적 (영문)', kind:'pdf', spec:proforma },
      { file:'적재계획_단독vs혼재_Sunrise.xlsx', label:'적재 계획·비교표', kind:'xlsx', internal:true, spec:loadPlanXlsx },
      { file:'견적요청서_해담푸드_김밥.pdf', label:'견적 요청서 · 해담푸드', kind:'pdf', spec:()=>RFQ('해담푸드','냉동김밥 (불고기·참치) 230g',8,'해담푸드는 11월 LA 혼재 선적 이력이 있어 서류 양식은 그대로 씁니다.') },
      { file:'견적요청서_미소담_만두.pdf', label:'견적 요청서 · 미소담', kind:'pdf', spec:()=>RFQ('미소담','냉동만두 (고기부추) 1kg',7,'미국 첫 수출입니다. 영문 라벨 검토는 천일이 함께 봅니다.') },
      { file:'견적요청서_한결식품_떡볶이.pdf', label:'견적 요청서 · 한결식품', kind:'pdf', spec:()=>RFQ('한결식품','냉동 떡볶이 밀키트 2인분',5,'두바이 건과 별도입니다. 같은 주에 평택 입고 가능하면 함께 맞춥니다.') } ],
    mails:[
      { to:'Daniel Cho · Sunrise Asian Foods', addr:'daniel@sunriseasian.example', subj:'Re: Korean frozen – 20 pallets mixed reefer to Houston', attach:[0], body:'Hi Daniel,\n\nThanks for the list. I have matched three Korean makers that already ship through our Pyeongtaek cold store and are FDA-registered: frozen kimbap, mandu and tteokbokki. All three fit in one 40ft reefer (20 pallets).\n\nAttached is the load plan and our logistics cost to Houston CY at today\'s rate. I have asked the makers for product prices today; you will get one combined proforma on Thursday, your Thursday evening.\n\nCutoff for the 21 Dec Busan sailing is 17 Dec.\n\nBest,\nJihoo Han\nCheonil International Logistics' },
      { to:'해담푸드 윤서아 과장', addr:'global@haedam.example', subj:'[견적 요청] 미국 휴스턴 바이어 · 냉동김밥 8파렛트', attach:[2], body:'과장님, 휴스턴 아시안 그로서리 바이어가 냉동김밥 8파렛트로 첫 주문 의사를 보냈습니다. 미소담 만두, 한결식품 떡볶이와 한 컨테이너로 묶어 12/21 부산 출항을 목표로 합니다.\n\n견적 요청서 첨부합니다. 목요일 12시까지 회신 부탁드립니다.\n\n한지후 드림' },
      { to:'미소담 정하람 차장', addr:'export@misodam.example', subj:'[견적 요청] 미국 휴스턴 바이어 · 냉동만두 7파렛트', attach:[3], body:'차장님, 미국 휴스턴 바이어 건입니다. 냉동만두 7파렛트, 견적 요청서 첨부합니다. 목요일 12시까지 회신 부탁드립니다.' },
      { to:'한결식품 김태린 대리', addr:'export@hangyul.example', subj:'[견적 요청] 미국 휴스턴 바이어 · 떡볶이 밀키트 5파렛트', attach:[4], body:'대리님, 미국 휴스턴 바이어 건으로 떡볶이 밀키트 5파렛트 견적 부탁드립니다. 요청서 첨부합니다.' } ],
    done:'제조사 3곳 견적 요청 · 바이어 회신', result:'요청 3건 · 회신 1건 · 목 12:00 통합 견적 예약', value:'첫 주문 20파렛트' },

  { id:'u5', row:'us', col:4, due:'blue', when:'12/11(금) 평택 입고 마감', title:'담솥 → Han River Wholesale · 12월 2차 선적 서류', go:'승인하고 실행',
    lead:'정기 거래 · 월 2회', flow:['NJ 바이어 PO 12/03','담솥 출고 12/10','평택 입고 12/11'],
    did:['바이어 PO와 담솥 출고 계획 대조, 수량 일치','Commercial invoice·Packing list 영문 작성','FDA Prior Notice 입력값 정리'],
    steps:['서류 3종 담솥·바이어에 발송','평택 입고 예약 12/11 09:00'],
    docs:[ { file:'CI_PL_Damsot_HanRiver_DEC2.pdf', label:'Invoice·Packing list', kind:'pdf', spec:()=>({ title:'Commercial Invoice', org:EN_ORG, foot:EN_FOOT, ref:'CI-26-1211-DS', blocks:[{t:'h1',v:'Commercial Invoice & Packing List'},{t:'kv',v:[['Shipper','Damsot Foods (pseudonym), Pyeongtaek, Korea'],['Consignee','Han River Wholesale (pseudonym), Fort Lee, NJ'],['Terms','CIF New York'],['Vessel','ETD Busan 15 Dec (est.)']]},{t:'table',head:['Description','HS','Cartons','Net kg','USD'],w:[.4,.14,.14,.14,.18],num:[2,3,4],rows:[['Frozen beef bone soup 600g','1602.50',720,4320,'15,120'],['Frozen kimchi stew 600g','2104.10',480,2880,'8,640'],Object.assign(['Total','',1200,7200,'23,760'],{_c:'tot'})]}] }) } ],
    done:'서류 3종 발송 · 입고 예약', result:'발송 · 12/11 09:00 입고 예약' },

  /* ===== 중동 ===== */
  { id:'g1', row:'gcc', col:0, due:'none', when:'12/10(목) 09:00 예약', title:'Post · Halal-certified Korean frozen: who is actually certified?', go:'승인하고 예약', chan:'in',
    lead:'링크드인 · 회사 페이지', flow:['Gulfood 2027 참가 바이어 22곳','할랄 인증 질문 반복','목요일 글'],
    did:['중동 상반기 K-food 수입 +25% 수치 출처 확인','할랄 인증 보유 국내 제조사 9곳 내부 명단과 대조','영어 본문 + 캐러셀 3장'],
    steps:['목요일 09:00 (두바이 04:00 → 업무 시작 전) 예약 게시'],
    docs:[ { file:'Carousel_Halal_GCC.pdf', label:'캐러셀 3장 (영문)', kind:'pdf', spec:()=>({ slides:POST_GCC.slides, en:true }) } ],
    done:'12/10 09:00 게시 예약', result:'예약됨' },
  { id:'g4', row:'gcc', col:3, due:'amber', when:'12/09(수) 두바이 업무 시작 전', title:'Al Noor Foodstuff · 할랄 떡볶이·만두 샘플 요청', go:'샘플 발송 준비',
    lead:'링크드인 DM · Omar Haddad, Import Manager', flow:['할랄 떡볶이·만두 샘플','인증서 사본 요청','국내 할랄 인증 제조사 2곳'],
    did:['할랄 인증 보유 제조사 중 두바이 수출 이력 있는 2곳 매칭 (한결식품, 온새미식품)','샘플 항공 냉동 발송 비용 계산','인증서 사본 영문 요청'],
    steps:['제조사 2곳에 샘플·인증서 요청','Omar에게 샘플 일정 회신'],
    docs:[ { file:'Sample_Plan_AlNoor.pdf', label:'샘플 발송 계획 (영문)', kind:'pdf', spec:()=>({ title:'Sample plan', org:EN_ORG, foot:EN_FOOT, ref:'SP-26-1208-AN', blocks:[{t:'h1',v:'Halal Frozen Samples to Dubai'},{t:'table',head:['Maker','Product','Halal body','Samples'],w:[.22,.34,.24,.2],rows:[['Hangyul Foods','Tteokbokki kit','KMF','6 packs'],['Onsaemi Foods','Rice cake','KMF','6 packs']]},{t:'kv',v:[['Mode','Air, frozen (dry ice), Incheon → DXB'],['Ready','15 Dec'],['Est. cost','USD 420 (paid by Cheonil, credited on first order)']]}] }) } ],
    mails:[ { to:'Omar Haddad · Al Noor Foodstuff', addr:'omar@alnoor.example', subj:'Halal samples – tteokbokki & rice cake, ready 15 Dec', attach:[0], body:'Dear Omar,\n\nTwo halal-certified Korean makers can send samples: tteokbokki kits and rice cakes. Certificates attached to the plan. Samples leave Incheon frozen on 15 Dec.\n\nBest regards,\nJihoo Han' } ],
    done:'샘플 요청·회신', result:'제조사 2곳 요청 · 바이어 회신' },

  /* ===== 동남아 ===== */
  { id:'s3', row:'sea', col:2, due:'none', when:'5일 무응답', title:'후속 DM 8통 · 호치민·마닐라 바이어', go:'승인하고 발송', chan:'in',
    lead:'1차 DM 12/03', flow:['열람 6 · 미열람 2','열람자는 평택 직항 일정으로','미열람은 짧게'],
    did:['평택→호치민 직항 주 1회 일정 넣어 다시 씀','미소담 첫 선적(12/11) 사례 1줄'],
    steps:['8통 발송','반응 없으면 30일 보류'], docs:[],
    mails:[ { to:'Tran Minh · Saigon Fresh Mart 외 7명', addr:'linkedin', subj:'Direct Pyeongtaek → Ho Chi Minh, weekly', body:'Hi Minh, a quick follow-up: we now ship frozen Korean food direct from Pyeongtaek to Ho Chi Minh every week. Our first mandu shipment leaves on 11 Dec. Happy to share the landed cost if useful.' } ],
    done:'후속 8통', result:'발송' },
  { id:'s5', row:'sea', col:4, due:'red', when:'12/11(금) 평택 출항', title:'미소담 첫 선적 · Saigon Co-op 납품', go:'승인하고 실행',
    lead:'40ft 리퍼 · 평택→호치민 직항', flow:['위생증명 발급 완료','원산지증명 12/09','선적요청서'],
    did:['위생증명·원산지증명·CI/PL 품목명 4장 대조, 일치','베트남 수입자 라벨 스티커 1,200장 출력 요청','선사 부킹 확정본 저장'],
    steps:['선적요청서 선사 발송','미소담에 출고 지시서','바이어에 선적 예정 통지 (영문)'],
    docs:[ { file:'선적요청서_미소담_HCM.pdf', label:'선적요청서', kind:'pdf', spec:()=>({ title:'선적요청서', ref:'SR-26-1211-MSD', blocks:[{t:'h1',v:'선적 요청서'},{t:'kv',v:[['화주','미소담 (가명)'],['수하인','Saigon Co-op (가명)'],['항로','평택 → 호치민 직항, 40ft 리퍼 −18℃'],['ETD','2026.12.11']]},{t:'table',head:['품목','HS','박스','중량(kg)'],w:[.46,.18,.18,.18],num:[2,3],rows:[['냉동만두 고기부추 1kg','1902.20',1800,18900]]}] }) } ],
    done:'선적요청·출고지시·통지', result:'3건 발송' },

  /* ===== 국내 제조사 ===== */
  { id:'k2', row:'kr', col:1, due:'none', when:'밤사이', title:'수출 가능 제조사 5곳 · FDA 등록 갱신', go:'네트워크 등록 제안 발송',
    lead:'FDA 시설등록 갱신 + 영문 라벨 보유', flow:['미국 바이어 수요: 김밥·만두·소스','공급 제조사 부족 품목: 소스','5곳'],
    did:['바이어 위시리스트에서 공급 부족 품목 계산 (소스·냉동 떡)','조건 맞는 제조사 5곳, 한국어 제안 메일'],
    steps:['5곳에 제안 메일','회신 오면 제조사 네트워크 등록'],
    docs:[ { file:'제조사후보_5곳_1208.xlsx', label:'제조사 후보 5곳', kind:'xlsx', internal:true, spec:()=>({ sheets:[{ name:'후보', w:[14,8,20,24], head:['회사 (가명)','지역','품목','근거'], rows:[['청우소스','이천','고추장 소스','FDA 갱신 11/28'],['온새미식품','용인','냉동 떡','할랄 인증'],['늘봄유업','진천','아이스크림','FDA 갱신'],['참김명가','서천','김자반','FDA 갱신'],['가온베이커리','화성','냉동 생지','수출바우처 선정']] }] }) } ],
    mails:[ { to:'청우소스 서준호 이사 외 4곳', addr:'', subj:'미국·중동 바이어가 찾는 품목에 귀사 제품이 있습니다', body:'이사님, 천일국제물류 한지후입니다. 저희 링크드인으로 들어오는 미국 아시안 그로서리 바이어들이 고추장 소스를 반복해서 찾는데, 지금 연결해 드릴 제조사가 부족합니다. 평택 창고 혼재로 1파렛트부터 내보낼 수 있습니다. 10분 통화 가능하실까요?' } ],
    done:'제안 5통', result:'발송' },
  { id:'k5', row:'kr', col:4, due:'none', when:'D-23 · 12/31', title:'12월 수출 리포트 · 인바운드 7 · 견적 4 · 선적 3', go:'승인하고 파일 만들기',
    lead:'대표 보고용', flow:['게시 18','인바운드 7','선적 3'],
    did:['12월 게시물 18개 반응·인바운드 집계','바이어→제조사 매칭 11건, 견적 4건, 선적 3건','다음 달 세그먼트별 글 주제 제안'],
    steps:['엑셀 리포트 생성','대표에게 메일'],
    docs:[ { file:'수출리포트_202612.xlsx', label:'12월 리포트', kind:'xlsx', internal:true, spec:()=>({ sheets:[{ name:'요약', w:[22,10,10,10], head:['지표','11월','12월(8일)','증감'], rows:[['게시물',16,6,''],['노출',18400,7900,''],['인바운드 문의',3,7,'+4'],['바이어-제조사 매칭',4,11,'+7'],['견적',2,4,'+2'],['선적 (TEU)',1,3,'+2']] }] }) } ],
    done:'리포트 생성', result:'파일 생성 · 메일 발송' },
];

/* 마무리된 일 (자동) */
const DONE = [
  ['06:40','Han River Wholesale PO 12/03 → 담솥 출고 계획과 수량 대조, 일치','미국','견적·선적',''],
  ['06:10','연결 요청 수락 9명 → 각자 최근 글 읽고 DM 초안','미국','DM·아웃리치',''],
  ['05:12','Sunrise Asian Foods DM 수신 → 품목 3종 추출, 제조사 3곳 매칭','미국','인바운드',''],
  ['04:30','어제 게시물 반응 집계: 노출 1,240 · 댓글 바이어 4명 리스트 추가','미국','링크드인 발행','자동 위임'],
  ['03:05','미소담 위생증명·원산지증명·CI/PL 품목명 대조 → 일치','동남아','견적·선적',''],
  ['02:20','Gulfood 2027 참가 바이어 명단 22곳 → 기존 장부와 대조, 신규 7곳','중동','바이어 발굴',''],
  ['01:45','FDA 시설등록 갱신 국내 제조사 5곳 확인','국내','바이어 발굴',''],
  ['01:10','부산·평택 선사 리퍼 스케줄 갱신 (12월 4주)','공통','견적·선적','자동 위임'],
  ['00:30','하나은행 고시 환율 반영, 진행 중 견적 4건 USD 재계산','공통','견적·선적','자동 위임'],
  ['어제 21:00','Al Noor Foodstuff DM 수신 → 할랄 인증 제조사 2곳 매칭','중동','인바운드',''],
  ['어제 19:30','동남아 바이어 후속 대상 8명 정리 (5일 무응답)','동남아','DM·아웃리치',''],
];
const AUTO = [
  ['연결 수락한 바이어에게 첫 DM 바로 발송', '이번 달 41건 · 담당자 수정 0건', true],
  ['게시물에 반응한 바이어를 발굴 리스트에 추가', '사람 판단이 필요 없는 일', true],
  ['제조사 3곳 이상 견적 회신 오면 통합 견적 자동 작성', '최근 4주 6건 모두 수정 없이 승인', false],
  ['정기 거래 선적 서류는 승인 없이 발송', '최근 4주 9건 모두 수정 없이 승인', false],
];
