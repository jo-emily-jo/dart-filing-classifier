const S = { tab:'approve', sel:'u4', done:{}, running:null, q:'', log:[], auto:AUTO.map(a=>a[2]) };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I = {
  flow:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><path d="M10 6.5h4a2 2 0 0 1 2 2V14"/>',
  net:'<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="17" r="2.5"/><path d="M12 7.5v4M10 13l-3.5 2M14 13l3.5 2"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  ok:'<circle cx="12" cy="12" r="10" fill="#1f9d6b" stroke="none"/><path d="m7.5 12.5 3 3 6-6" stroke="#fff"/>',
  robot:'<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  dl:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
  history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  in:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
};
const ic = (k,s=14,sw=1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
const C = id => CARDS.find(c=>c.id===id);
const pending = () => CARDS.filter(c=>!S.done[c.id]);
let CLK = 33; const now = () => { CLK = Math.min(CLK+1,59); return `07:${String(CLK).padStart(2,'0')}`; };

function toast(t, undoId){
  const el = $('#toast'); el.innerHTML = `<span>${esc(t)}</span>${undoId?`<button data-a="undo" data-v="${undoId}">되돌리기</button>`:''}`;
  el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(()=>el.classList.remove('on'), 4200);
}

function rail(){
  $('#rail').innerHTML = `<div class="logo">CI</div>
    <button class="ri on" title="업무 흐름">${ic('flow',19)}</button>
    <button class="ri" title="바이어·제조사">${ic('net',19)}</button>
    <div class="gap"></div><button class="ri">${ic('bell',19)}</button><button class="ri">${ic('gear',19)}</button>`;
}
function fx(){ $('#fx').innerHTML = `USD ${FX.USD.toLocaleString('ko-KR',{maximumFractionDigits:1})} · CNY ${FX.CNY.toFixed(2)} ${FX.live?'<i>●</i>':''}`; }

function hero(){
  const doneCount = DONE.length + Object.keys(S.done).length;
  return `<section class="hero"><div class="hd">${ic('history',14)}12월 8일 화요일 아침 보고 · 07:30 <span style="margin-left:auto">휴스턴 17:30 · 두바이 02:30 · 호치민 05:30</span></div>
    <div class="tiles">
      <button class="tile ${S.tab==='done'?'on':''}" data-a="tab" data-v="done"><span>마무리된 일 · 검수</span><b>${doneCount}건</b></button>
      <button class="tile ${S.tab==='approve'?'on':''}" data-a="tab" data-v="approve"><span>승인 요청</span><b>${pending().length}건</b></button>
    </div></section>`;
}

function card(c){
  const d = S.done[c.id];
  const hit = S.q && !(c.title+c.lead+(c.did||[]).join()+(c.mails||[]).map(m=>m.to).join()).toLowerCase().includes(S.q.toLowerCase());
  if (d) return `<button class="card done" data-a="sel" data-v="${c.id}" style="${hit?'opacity:.3':''}"><div class="w">${ic('ok',13,2.4)} ${d.at}</div><div class="t">${esc(c.title)}</div><div class="r">${esc(c.result)}</div></button>`;
  return `<button class="card ${c.due} ${S.sel===c.id?'sel':''}" data-a="sel" data-v="${c.id}" style="${hit?'opacity:.3':''}"><div class="w">${ic('clock',12)} ${esc(c.when)}</div><div class="t">${esc(c.title)}</div><div class="go">${ic('bolt',12)} ${esc(c.go)}</div></button>`;
}

function detail(c){
  const d = S.done[c.id];
  const run = S.running===c.id;
  return `<div class="detail ${c.due}">
    <div class="dm"><span class="st">${STEPS[c.col]}</span><span class="due">${ic('clock',12)} ${esc(c.when)}</span><span>${esc(c.lead)}</span></div>
    <h3>${esc(c.title)}</h3>
    <div class="flow">${c.flow.map((f,i)=>`${i?'<i>→</i>':''}<span>${esc(f)}</span>`).join('')}</div>
    <div class="dg">
      <div class="box"><div class="bt">해 둔 일</div>${c.did.map(x=>`<div class="chk">${ic('ok',17,2.4)}<span>${esc(x)}</span></div>`).join('')}</div>
      <div class="box"><div class="bt">누르면 실행</div>${c.steps.map((x,i)=>`<div class="num"><b>${i+1}</b><span>${esc(x)}</span></div>`).join('')}</div>
    </div>
    ${c.docs.length?`<div class="docs">${c.docs.map((x,i)=>`<button class="doc" data-a="doc" data-v="${c.id}|${i}"><span class="k ${x.kind}">${x.kind.toUpperCase()}</span><span><span class="l">${esc(x.label)}</span>${x.internal?'<span class="in">내부</span>':''}<div class="f">${esc(x.file)}</div></span></button>`).join('')}</div>`:''}
    ${c.mails&&c.mails.length?`<div class="mails">${c.mails.map((m,i)=>`<button class="mail ${d?'sent':''}" data-a="mail" data-v="${c.id}|${i}">${ic(m.addr==='linkedin'||c.chan==='in'?'in':'mail',14)}<b>${esc(m.to)}</b><span class="s">${esc(m.subj)}</span>${m.attach&&m.attach.length?`<span class="a">첨부 ${m.attach.map(k=>esc(c.docs[k].label)).join(', ')}</span>`:''}</button>`).join('')}</div>`:''}
    ${d ? `<div class="donebar">${ic('ok',16,2.4)} ${d.at} · ${esc(c.done)} · ${esc(c.result)}<button class="u" data-a="undo" data-v="${c.id}">되돌리기</button></div>`
        : `<div class="df"><span class="lk">${STEPS[c.col]} 전체 ${ic('arrow',13)}</span>${c.value?`<span class="val">${esc(c.value)}</span>`:''}<span class="sp"></span><span class="prog" id="prog"></span>
            <button class="big" data-a="go" data-v="${c.id}" ${run?'disabled':''}>${ic('bolt',15)} ${run?'처리 중…':esc(c.go)}<span class="kb"><span>⌘</span><span>↵</span></span></button>${c.alt?`<button class="alt" data-a="go" data-v="${c.id}">${esc(c.alt)}</button>`:''}</div>`}
  </div>`;
}

function board(){
  return `<section class="board">
    <div class="bh"><div></div>${STEPS.map((s,i)=>`<div><small>${i+1}</small> ${s}</div>`).join('')}</div>
    ${ROWS.map(r=>{
      const cs = CARDS.filter(c=>c.row===r.id);
      const open = cs.find(c=>c.id===S.sel);
      const left = cs.filter(c=>!S.done[c.id]).length;
      const autoN = DONE.filter(x=>x[2]===({us:'미국',gcc:'중동',sea:'동남아',kr:'국내'})[r.id]).length;
      return `<div class="row"><div class="rh"><b>${r.name}</b><div class="s">${r.sub}</div><div class="m">${r.meta}</div>${left?`<span class="chip">정할 것 ${left}</span>`:''}</div>
        ${STEPS.map((_,ci)=>`<div class="cell">${cs.filter(c=>c.col===ci).map(card).join('')}${ci===0&&autoN?`<div class="auto">${ic('robot',12)} 자동 ${autoN}</div>`:''}</div>`).join('')}
        ${open?detail(open):''}</div>`;
    }).join('')}
  </section>`;
}

function doneView(){
  const mine = Object.entries(S.done).map(([id,d])=>[d.at, `${C(id).title} → ${C(id).done}`, ROWS.find(r=>r.id===C(id).row).name.split(' · ')[0], STEPS[C(id).col], '승인함']);
  const all = mine.reverse().concat(DONE);
  return `<div class="split"><section class="list">${all.map(x=>`<div class="li"><div class="tm">${x[0]}</div><div><div class="x">${esc(x[1])}</div><div class="y"><span>${x[2]}</span><span>${x[3]}</span>${x[4]?`<em>${x[4]}</em>`:''}</div></div></div>`).join('')}</section>
    <section class="auto2"><h4>${ic('bolt',15)} 자동 위임</h4>${AUTO.map((a,i)=>`<button class="tg ${S.auto[i]?'on':''}" data-a="auto" data-v="${i}"><span class="sw"></span><span><b>${a[0]}</b><small>${a[1]}</small></span></button>`).join('')}</section></div>`;
}

function render(){
  fx();
  $('#main').innerHTML = hero() + (S.tab==='approve' ? board() : doneView());
}

/* 문서 미리보기 */
function docView(x){ const s = x.spec(); return x.kind==='xlsx' ? sheetHtml(s) : s.slides ? carouselHtml(s) : paperHtml(s); }
function modal(h){ $('#modal').innerHTML = `<div class="mb" data-a="close"></div><div class="mw">${h}</div>`; $('#modal').classList.add('on'); }

async function run(id){
  const c = C(id); if (S.running) return;
  S.running = id; render();
  for (const x of c.docs){ const p = $('#prog'); if (p) p.textContent = `${x.file} 만드는 중`; await makeBytes(x); }
  for (const m of (c.mails||[])){ const p = $('#prog'); if (p) p.textContent = `${m.to} ${c.chan==='in'?'게시':'발송'} 중`; await new Promise(r=>setTimeout(r,280)); }
  S.done[id] = { at: now() }; S.running = null;
  const next = pending()[0]; S.sel = next ? next.id : id;
  render(); toast(`${c.title} · ${c.go}`, id);
}

const A = {
  tab: v => { S.tab = v; render(); },
  sel: v => { S.sel = S.sel===v ? null : v; render(); },
  go: v => run(v),
  undo: v => { delete S.done[v]; S.sel = v; $('#toast').classList.remove('on'); render(); },
  doc: v => { const [id,i] = v.split('|'); const x = C(id).docs[+i];
    modal(`<div class="mh"><span class="k ${x.kind}">${x.kind.toUpperCase()}</span><b>${esc(x.label)}</b><span style="color:var(--ink-3);font-size:12px">${esc(x.file)}</span><span class="sp"></span><button class="sbtn" data-a="dl" data-v="${v}">${ic('dl',13)} 파일 받기</button><button class="ib" data-a="close">${ic('x',17)}</button></div><div class="docmodal">${docView(x)}</div>`); },
  dl: async v => { const [id,i] = v.split('|'); const x = C(id).docs[+i]; toast('만드는 중…'); download(x.file, await makeBytes(x), x.kind); },
  mail: v => { const [id,i] = v.split('|'); const c = C(id), m = c.mails[+i]; const li = m.addr==='linkedin'||c.chan==='in';
    modal(`<div class="mh">${ic(li?'in':'mail',17)}<b>${esc(m.subj)}</b><span class="sp"></span><button class="ib" data-a="close">${ic('x',17)}</button></div>
    <div class="mailv"><table><tr><th>${li?'게시·발송':'받는 사람'}</th><td>${esc(m.to)}${m.addr&&m.addr!=='linkedin'?` &lt;${esc(m.addr)}&gt;`:''}</td></tr><tr><th>보내는 사람</th><td>${li?'Cheonil International Logistics · LinkedIn':'한지후 · 수출영업 (가명)'}</td></tr>${m.attach&&m.attach.length?`<tr><th>첨부</th><td>${m.attach.map(k=>esc(c.docs[k].file)).join(', ')}</td></tr>`:''}</table><div class="mbody">${esc(m.body)}</div></div>`); },
  close: () => { $('#modal').classList.remove('on'); $('#modal').innerHTML=''; },
  auto: v => { S.auto[+v] = !S.auto[+v]; render(); },
};
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; e.preventDefault(); A[t.dataset.a](t.dataset.v); });
document.addEventListener('keydown', e => {
  if (e.key==='Escape') A.close();
  if ((e.metaKey||e.ctrlKey) && e.key==='Enter' && S.sel && !S.done[S.sel] && S.tab==='approve'){ e.preventDefault(); run(S.sel); }
  if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); $('#q').focus(); }
});
document.addEventListener('input', e => { if (e.target.id==='q'){ S.q = e.target.value.trim(); render(); } });

async function liveFx(){
  try { const j = await (await fetch('https://open.er-api.com/v6/latest/KRW')).json();
    if (j && j.rates){ FX.USD = 1/j.rates.USD; FX.CNY = 1/j.rates.CNY; FX.src = '실시간'; FX.live = true; fx(); } } catch(e){}
}
rail(); render(); liveFx();
