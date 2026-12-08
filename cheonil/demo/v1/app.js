/* 화면·상태·동작 */
const state = { view:'brief', dec:{}, files:{}, log:[], drawer:null, tab:'overview', running:null, seg:null, fxLive:false };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const won = n => Math.round(n).toLocaleString('ko-KR');
const usd = n => '$' + Math.round(n).toLocaleString('en-US');

const ICON = {
  brief:'<path d="M4 5h16M4 12h16M4 19h10"/>',
  leads:'<path d="M3 6h18M6 12h12M9 18h6"/>',
  seg:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  pdf:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>',
  xlsx:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  dl:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  in:'<path d="M4 4h16v16H4z"/><path d="M8 10v6M8 7v.01M12 16v-4a2 2 0 0 1 4 0v4"/>',
};
const ic = (k, s=14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

const VIEWS = [['brief','아침 보고','brief'],['leads','수출 리드','leads'],['seg','세그먼트·발행','seg']];

function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(()=>el.classList.remove('on'), 2600); }
function addLog(lead, t){ state.log.unshift({ at: nowStr(), lead, t }); }
let CLK = 31; function nowStr(){ CLK = Math.min(CLK+1, 59); return `12/08 07:${String(CLK).padStart(2,'0')}`; }

/* ---------- 카드 ---------- */
function docChip(d, actId, i){
  const done = state.dec[actId]==='done';
  return `<button class="doc ${d.internal?'int':''}" data-action="docOpen" data-arg="${actId}|${i}">${ic(d.kind==='xlsx'?'xlsx':'pdf',13)}<span class="fn">${esc(d.file)}</span>${d.internal?'<em>내부</em>':''}${done?'<b>✓</b>':''}</button>`;
}
function actCard(a){
  const st = state.dec[a.id];
  const running = state.running===a.id;
  return `<div class="dcard ${st==='done'?'done':''}" id="card-${a.id}">
    <div class="dh"><span class="tag ${a.tagc||''}">${a.tag}</span><b>${a.title}</b><span class="sp"></span>${a.value?`<span class="val">${a.value}</span>`:''}</div>
    <div class="did">${a.did.map(x=>`<div>${x}</div>`).join('')}</div>
    <div class="docs">${a.docs.map((d,i)=>docChip(d,a.id,i)).join('')}</div>
    ${a.mails && a.mails.length ? `<div class="mails">${a.mails.map((m,i)=>`<button class="ml ${st==='done'?'sent':''}" data-action="mailOpen" data-arg="${a.id}|${i}">${ic(a.chan==='in'?'in':'mail',13)}<span class="to">${esc(m.to)}</span><span class="sj">${esc(m.subj)}</span>${m.attach&&m.attach.length?`<span class="at">첨부 ${m.attach.length}</span>`:''}${st==='done'?'<b>발송됨</b>':''}</button>`).join('')}</div>`:''}
    <div class="df">
      ${st==='done'
        ? `<div class="after">${(a.after||[]).map(x=>`<span>✓ ${x}</span>`).join('')}</div><button class="btn ghost sm" data-action="decUndo" data-arg="${a.id}">되돌리기</button>`
        : `<div class="prog" id="prog-${a.id}">${running?'':''}</div><button class="btn pri" data-action="decGo" data-arg="${a.id}" ${state.running?'disabled':''}>${running?'처리 중…':(a.go||'승인하고 발송')}</button>`}
    </div>
  </div>`;
}

/* ---------- 뷰: 아침 보고 ---------- */
function viewBrief(){
  const acts = DECISIONS;
  const left = acts.filter(a=>state.dec[a.id]!=='done').length;
  return `<div class="hero">
      <div class="hcol"><div class="hk">${BRIEF.date}</div><div class="hv">${left ? `승인 대기 ${left}건` : '오늘 승인 끝'}</div></div>
      ${BRIEF.kpis.map(k=>`<div class="hcol"><div class="hk">${k[0]}</div><div class="hv">${k[1]}<small>${k[2]||''}</small></div></div>`).join('')}
      <div class="hcol end"><button class="btn pri" data-action="decAll" ${state.running||!left?'disabled':''}>전부 승인하고 발송</button></div>
    </div>
    <div class="night">${BRIEF.night.map(n=>`<div><span>${n[0]}</span>${n[1]}</div>`).join('')}</div>
    <div class="grid2">${acts.map(actCard).join('')}</div>
    <div class="card tight"><div class="ch">오늘 기록</div>${state.log.length?`<table class="t log">${state.log.map(l=>`<tr><td class="mono">${l.at}</td><td>${l.lead}</td><td>${l.t}</td></tr>`).join('')}</table>`:'<div class="empty">아직 없음</div>'}</div>`;
}

/* ---------- 뷰: 수출 리드 ---------- */
const STAGES = ['신호','컨택','반응','미팅','견적','첫 선적','정기'];
function seg7(n){ return `<div class="seg7">${STAGES.map((s,i)=>`<i class="${i<n?'on':''} ${i===n-1?'cur':''}" title="${s}"></i>`).join('')}<span>${STAGES[n-1]}</span></div>`; }
function viewLeads(){
  const counts = STAGES.map((_,i)=>LEADS.filter(l=>l.stage===i+1).length);
  return `<div class="funnel">${STAGES.map((s,i)=>`<div><b>${counts[i]}</b><span>${s}</span></div>`).join('')}<div class="fx"><b>${LEADS.reduce((a,l)=>a+(l.stage>=5?l.teu:0),0).toFixed(1)}</b><span>견적 이상 월 물동량(TEU)</span></div></div>
  <div class="card tight np"><table class="t pipe">
    <thead><tr><th>회사·품목</th><th>목적지</th><th>단계</th><th>시스템이 해 둔 일</th><th class="n">예상 월 물량</th><th class="n">예상 월 매출</th><th>출처</th><th>담당</th></tr></thead>
    <tbody>${LEADS.map(l=>`<tr data-action="openLead" data-arg="${l.id}" class="${state.drawer===l.id?'sel':''}">
      <td><b>${l.co}</b><div class="sub">${l.item} · ${l.region}</div></td>
      <td>${l.dest}</td><td>${seg7(l.stage)}</td><td class="did1">${l.sys}</td>
      <td class="n">${l.vol}</td><td class="n">${won(l.rev)}만</td><td><span class="src ${l.srcc||''}">${l.src}</span></td><td>${l.owner}</td></tr>`).join('')}</tbody></table></div>`;
}
function renderDrawer(){
  const el = $('#drawer');
  if (!state.drawer){ el.classList.remove('on'); el.innerHTML=''; return; }
  const l = LEADS.find(x=>x.id===state.drawer);
  const act = DECISIONS.find(a=>a.lead===l.id);
  const files = (state.files[l.id]||[]);
  el.classList.add('on');
  el.innerHTML = `<div class="dwh"><div><b>${l.co}</b><div class="sub">${l.item} · ${l.region} → ${l.dest}</div></div><button class="ib" data-action="closeDrawer">${ic('x',16)}</button></div>
    <div class="dwb">
      ${seg7(l.stage)}
      <table class="kv">${l.kv.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>
      ${act ? actCard(act) : ''}
      <div class="ch">이 건 서류</div>
      <table class="t ledger">${(l.ledger||[]).concat(files.map(f=>[f.at,f.name,'발송'])).map(r=>`<tr><td class="mono">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('') || '<tr><td>없음</td></tr>'}</table>
      <div class="ch">기록</div>
      <table class="t log">${(l.hist||[]).map(h=>`<tr><td class="mono">${h[0]}</td><td>${h[1]}</td></tr>`).join('')}</table>
    </div>`;
}

/* ---------- 뷰: 세그먼트·발행 ---------- */
function viewSeg(){
  const cur = state.seg || SEGMENTS.find(s=>s.today).id;
  const s = SEGMENTS.find(x=>x.id===cur);
  return `<div class="segwrap">
    <div class="card tight np"><table class="t segt">
      <thead><tr><th>요일</th><th>세그먼트</th><th>오늘 글</th><th class="n">ICP</th><th class="n">발송</th><th class="n">노출</th><th class="n">반응</th><th class="n">미팅</th></tr></thead>
      <tbody>${SEGMENTS.map(x=>`<tr data-action="pickSeg" data-arg="${x.id}" class="${x.id===cur?'sel':''} ${x.today?'today':''}"><td>${x.day}</td><td><b>${x.name}</b><div class="sub">${x.who}</div></td><td>${x.post.hook}</td><td class="n">${x.icp}</td><td class="n">${x.sent}</td><td class="n">${x.views.toLocaleString()}</td><td class="n">${x.resp}</td><td class="n">${x.meet}</td></tr>`).join('')}
      <tr class="tot"><td></td><td>합계 (최근 4주)</td><td></td>${['icp','sent','views','resp','meet'].map(k=>`<td class="n">${SEGMENTS.reduce((a,x)=>a+x[k],0).toLocaleString()}</td>`).join('')}</tr></tbody></table>
      <table class="t"><thead><tr><th>게시일</th><th>세그먼트</th><th>글</th><th class="n">노출</th><th class="n">반응</th><th>이어진 일</th></tr></thead><tbody>${POSTLOG.map(r=>`<tr><td class="mono">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="n">${r[3].toLocaleString()}</td><td class="n">${r[4]}</td><td>${r[5]?`<b>${r[5]}</b>`:''}</td></tr>`).join('')}</tbody></table></div>
    <div class="post">
      <div class="li"><div class="lih"><div class="av">CI</div><div><b>${s.post.author}</b><div class="sub">${s.post.role} · 1일</div></div></div>
      <div class="lib">${s.post.body.map(p=>`<p>${p}</p>`).join('')}</div>
      <div class="car mini">${s.post.slides.slice(0,3).map((sl,i)=>`<div class="sl ${i===0?'first':''}"><div class="bar"></div><h3>${sl.h}</h3>${sl.big?`<div class="big">${sl.big}</div>`:''}</div>`).join('')}</div>
      <div class="lif">${s.post.tags.map(t=>`<span>#${t}</span>`).join(' ')}</div></div>
      <div class="card tight"><div class="ch">이 세그먼트 ICP</div><table class="kv">${s.icpRule.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table></div>
    </div>
  </div>`;
}

/* ---------- 셸 ---------- */
function render(){
  $('#nav').innerHTML = VIEWS.map(v=>`<button class="nv ${state.view===v[0]?'on':''}" data-action="go" data-arg="${v[0]}">${ic(v[2],16)}<span>${v[1]}</span>${v[0]==='brief'?`<em>${DECISIONS.filter(a=>state.dec[a.id]!=='done').length||''}</em>`:''}</button>`).join('');
  $('#fx').innerHTML = FX.map(f=>`<span><b>${f[0]}</b>${f[1].toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2})}</span>`).join('') + `<span class="fxs">${state.fxLive?'실시간':FX_SRC}</span>`;
  $('#main').innerHTML = state.view==='brief' ? viewBrief() : state.view==='leads' ? viewLeads() : viewSeg();
  renderDrawer();
}

/* ---------- 모달 ---------- */
function findAct(id){ return DECISIONS.find(a=>a.id===id); }
function openModal(html){ $('#modal').innerHTML = `<div class="mb" data-action="closeModal"></div><div class="mw">${html}</div>`; $('#modal').classList.add('on'); }
function docView(d){
  const spec = d.spec();
  if (d.kind==='xlsx') return sheetHtml(spec);
  if (spec.slides) return carouselHtml(spec);
  return paperHtml(spec);
}

/* ---------- 실행 ---------- */
async function decRun(id){
  const a = findAct(id); state.running = id; render();
  const prog = () => $('#prog-'+id);
  const made = [];
  for (const [i,d] of a.docs.entries()){
    if (prog()) prog().textContent = `${d.file} 작성 중`;
    const bytes = await makeBytes(d);
    made.push({ name:d.file, bytes, kind:d.kind, at:nowStr() });
  }
  for (const m of (a.mails||[])){ if (prog()) prog().textContent = `${m.to} ${a.chan==='in'?'게시':'발송'} 중`; await new Promise(r=>setTimeout(r,260)); }
  state.files[a.lead||a.id] = (state.files[a.lead||a.id]||[]).concat(made);
  state.dec[id] = 'done'; state.running = null;
  if (a.apply) a.apply();
  addLog(a.logName||a.title, `승인·${a.chan==='in'?'게시':'발송'}: ${a.docs.length}개 서류, ${(a.mails||[]).length}건`);
  render();
}
const ACTIONS = {
  go: v => { state.view = v; state.drawer = null; render(); },
  decGo: id => decRun(id),
  decAll: async () => { for (const a of DECISIONS) if (state.dec[a.id]!=='done') await decRun(a.id); toast('모두 승인·발송 완료'); },
  decUndo: id => { const a = findAct(id); delete state.dec[id]; if (a.undo) a.undo(); const k=a.lead||a.id; state.files[k]=(state.files[k]||[]).filter(f=>!a.docs.some(d=>d.file===f.name)); state.log = state.log.filter(l=>l.lead!==(a.logName||a.title)); toast('되돌림 · 이미 나간 메일은 회수되지 않음'); render(); },
  docOpen: arg => { const [id,i] = arg.split('|'); const d = findAct(id).docs[+i];
    openModal(`<div class="mh">${ic(d.kind==='xlsx'?'xlsx':'pdf',16)}<b>${esc(d.file)}</b>${d.internal?'<em class="int">내부</em>':''}<span class="sp"></span><button class="btn sm" data-action="docDownload" data-arg="${arg}">${ic('dl',13)} 파일 받기</button><button class="ib" data-action="closeModal">${ic('x',16)}</button></div><div class="docmodal">${docView(d)}</div>`); },
  docDownload: async arg => { const [id,i] = arg.split('|'); const d = findAct(id).docs[+i]; toast('만드는 중…'); const b = await makeBytes(d); download(d.file, b, d.kind); },
  mailOpen: arg => { const [id,i] = arg.split('|'); const a = findAct(id); const m = a.mails[+i];
    openModal(`<div class="mh">${ic(a.chan==='in'?'in':'mail',16)}<b>${esc(m.subj)}</b><span class="sp"></span><button class="ib" data-action="closeModal">${ic('x',16)}</button></div>
      <div class="mailv"><table class="kv"><tr><th>받는 사람</th><td>${esc(m.to)} &lt;${esc(m.addr||'')}&gt;</td></tr><tr><th>보내는 사람</th><td>${esc(m.from||'한지후 · 수출영업 (가명)')}</td></tr>${m.attach&&m.attach.length?`<tr><th>첨부</th><td>${m.attach.map(k=>esc(a.docs[k].file)).join(', ')}</td></tr>`:''}</table><div class="mbody">${esc(m.body).replace(/\n/g,'<br>')}</div></div>`); },
  closeModal: () => { $('#modal').classList.remove('on'); $('#modal').innerHTML=''; },
  openLead: id => { state.drawer = id; render(); },
  closeDrawer: () => { state.drawer = null; render(); },
  pickSeg: id => { state.seg = id; render(); },
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-action]'); if (!t) return;
  const f = ACTIONS[t.dataset.action]; if (f){ e.preventDefault(); f(t.dataset.arg); }
});
document.addEventListener('keydown', e => { if (e.key==='Escape'){ ACTIONS.closeModal(); ACTIONS.closeDrawer(); } });

async function loadLiveFx(){
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/KRW'); const j = await r.json();
    if (j && j.rates){ const k = c => 1/j.rates[c];
      FX[0][1] = k('USD'); FX[1][1] = k('CNY'); FX[2][1] = k('JPY')*100; FX[3][1] = k('VND')*1000; state.fxLive = true; render(); }
  } catch(e){}
}
