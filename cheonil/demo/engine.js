/* 문서 엔진: 캔버스에 A4를 그려 JPEG → pdf-lib로 PDF, SheetJS로 xlsx */
const LIB = {};
function needLib(name){
  if (LIB[name]) return LIB[name];
  const local = { pdf:'vendor/pdf-lib.min.js', xlsx:'vendor/xlsx.full.min.js' }[name];
  const cdn = { pdf:'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',
                xlsx:'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js' }[name];
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  LIB[name] = load(local).catch(() => load(cdn));
  return LIB[name];
}
const MIME = { pdf:'application/pdf', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
const FONT = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","NanumGothic",sans-serif';

/* 종이 모델: blocks = [{t:'h1'|'h2'|'p'|'kv'|'table'|'note'|'sign'|'gap', ...}] */
function paperHtml(doc){
  const b = doc.blocks.map(x => {
    if (x.t==='h1') return `<h1>${x.v}</h1>`;
    if (x.t==='h2') return `<h2>${x.v}</h2>`;
    if (x.t==='p') return `<p>${x.v}</p>`;
    if (x.t==='note') return `<div class="pnote">${x.v}</div>`;
    if (x.t==='gap') return `<div style="height:${x.v||8}px"></div>`;
    if (x.t==='kv') return `<table class="pkv">${x.v.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>`;
    if (x.t==='table') return `<table class="ptb"><thead><tr>${x.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${x.rows.map(r=>`<tr class="${r._c||''}">${r.map((c,i)=>`<td class="${(x.num||[]).includes(i)?'n':''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (x.t==='sign') return `<div class="psign">${x.v}</div>`;
    return '';
  }).join('');
  return `<div class="paper"><div class="phead"><span>${doc.org||'(주)천일국제물류'}</span><span>${doc.ref||''}</span></div>${b}<div class="pfoot">${doc.foot||'경기도 평택시 포승읍 · 평택항 보세창고 · 냉동·냉장·상온'}</div></div>`;
}

/* 캔버스 렌더: 1240×1754 (A4 150dpi) */
function wrapLines(ctx, text, maxW){
  const out = []; String(text).split('\n').forEach(par => {
    let line = '';
    for (const ch of par.replace(/<[^>]+>/g,'')) {
      const t = line + ch;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = ch; } else line = t;
    }
    out.push(line);
  });
  return out;
}
async function pdfBytes(doc){
  await needLib('pdf');
  try { await document.fonts.load(`16px ${FONT}`); } catch(e){}
  const W=1240,H=1754,M=96, pages=[];
  let cv, ctx, y;
  const strip = s => String(s).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
  const newPage = () => {
    cv = document.createElement('canvas'); cv.width=W; cv.height=H; ctx = cv.getContext('2d');
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#0b3d5c'; ctx.fillRect(0,0,W,10);
    ctx.font=`600 20px ${FONT}`; ctx.fillStyle='#0b3d5c'; ctx.textBaseline='top';
    ctx.fillText(doc.org||'(주)천일국제물류', M, 40);
    ctx.textAlign='right'; ctx.fillStyle='#667'; ctx.font=`400 18px ${FONT}`; ctx.fillText(doc.ref||'', W-M, 42); ctx.textAlign='left';
    ctx.strokeStyle='#d7dde3'; ctx.beginPath(); ctx.moveTo(M,78); ctx.lineTo(W-M,78); ctx.stroke();
    y = 110; pages.push(cv);
  };
  const ensure = h => { if (y + h > H - 110) newPage(); };
  newPage();
  for (const x of doc.blocks){
    if (x.t==='h1'){ ctx.font=`700 40px ${FONT}`; ctx.fillStyle='#0d1b2a'; for (const l of wrapLines(ctx, strip(x.v), W-2*M)){ ensure(54); ctx.fillText(l,M,y); y+=54; } y+=10; }
    else if (x.t==='h2'){ ensure(60); y+=14; ctx.font=`700 26px ${FONT}`; ctx.fillStyle='#0b3d5c'; ctx.fillText(strip(x.v),M,y); y+=40; }
    else if (x.t==='p' || x.t==='note' || x.t==='sign'){
      ctx.font=`${x.t==='note'?400:400} ${x.t==='note'?19:22}px ${FONT}`; ctx.fillStyle= x.t==='note' ? '#556' : '#1b2430';
      const lines = wrapLines(ctx, strip(x.v), W-2*M - (x.t==='note'?24:0));
      if (x.t==='note'){ ensure(lines.length*30+20); ctx.fillStyle='#f3f6f9'; ctx.fillRect(M,y-6,W-2*M,lines.length*30+16); ctx.fillStyle='#556'; }
      for (const l of lines){ ensure(34); ctx.fillText(l, M + (x.t==='note'?12:0), y); y += x.t==='note'?30:34; }
      y += 12;
    }
    else if (x.t==='gap'){ y += (x.v||8)*1.6; }
    else if (x.t==='kv'){
      ctx.font=`400 21px ${FONT}`;
      for (const r of x.v){
        const lines = wrapLines(ctx, strip(r[1]), W-2*M-260);
        const h = Math.max(1,lines.length)*30+14; ensure(h);
        ctx.fillStyle='#f3f6f9'; ctx.fillRect(M,y,240,h);
        ctx.fillStyle='#445'; ctx.font=`600 20px ${FONT}`; ctx.fillText(strip(r[0]),M+14,y+10);
        ctx.fillStyle='#1b2430'; ctx.font=`400 21px ${FONT}`; lines.forEach((l,i)=>ctx.fillText(l,M+260,y+10+i*30));
        ctx.strokeStyle='#e1e6eb'; ctx.beginPath(); ctx.moveTo(M,y+h); ctx.lineTo(W-M,y+h); ctx.stroke();
        y += h;
      }
      y += 16;
    }
    else if (x.t==='table'){
      const n = x.head.length, tw = W-2*M;
      const ws = x.w ? x.w.map(f=>f*tw) : Array(n).fill(tw/n);
      const row = (cells, head, cls) => {
        ctx.font = `${head||cls==='tot'?700:400} ${head?18:19}px ${FONT}`;
        const wrapped = cells.map((c,i)=>wrapLines(ctx, strip(c), ws[i]-16));
        const h = Math.max(...wrapped.map(w=>w.length))*26+14;
        ensure(h);
        if (head){ ctx.fillStyle='#0b3d5c'; ctx.fillRect(M,y,tw,h); }
        else if (cls==='tot'){ ctx.fillStyle='#eaf2f8'; ctx.fillRect(M,y,tw,h); }
        else if (cls==='hl'){ ctx.fillStyle='#fff6d6'; ctx.fillRect(M,y,tw,h); }
        let cx = M;
        wrapped.forEach((ls,i)=>{
          ctx.fillStyle = head ? '#fff' : (cls==='bad' ? '#b42318' : '#1b2430');
          const num = (x.num||[]).includes(i) && !head;
          ls.forEach((l,j)=>{ if(num){ ctx.textAlign='right'; ctx.fillText(l,cx+ws[i]-8,y+8+j*26); ctx.textAlign='left'; } else ctx.fillText(l,cx+8,y+8+j*26); });
          cx += ws[i];
        });
        ctx.strokeStyle='#dfe4ea'; ctx.beginPath(); ctx.moveTo(M,y+h); ctx.lineTo(M+tw,y+h); ctx.stroke();
        y += h;
      };
      row(x.head, true);
      x.rows.forEach(r => row(r, false, r._c));
      y += 18;
    }
  }
  const { PDFDocument } = window.PDFLib;
  const pdf = await PDFDocument.create();
  pdf.setTitle(doc.title||'document'); pdf.setCreator('Cheonil export desk (demo)');
  for (const [i,c] of pages.entries()){
    const ctx2 = c.getContext('2d'); ctx2.font=`400 16px ${FONT}`; ctx2.fillStyle='#889';
    ctx2.textAlign='center'; ctx2.fillText(`${doc.foot||'(주)천일국제물류 · 평택항 보세창고'}   ${i+1} / ${pages.length}`, W/2, H-60); ctx2.textAlign='left';
    const jpg = await pdf.embedJpg(c.toDataURL('image/jpeg',0.9));
    const p = pdf.addPage([595.28,841.89]); p.drawImage(jpg,{x:0,y:0,width:595.28,height:841.89});
  }
  return pdf.save();
}

/* 캐러셀(링크드인 문서 게시물): 1080×1350 슬라이드 */
async function carouselBytes(doc){
  await needLib('pdf');
  try { await document.fonts.load(`16px ${FONT}`); } catch(e){}
  const W=1080,H=1350; const { PDFDocument } = window.PDFLib; const pdf = await PDFDocument.create();
  for (const [i,s] of doc.slides.entries()){
    const c = document.createElement('canvas'); c.width=W; c.height=H; const g = c.getContext('2d');
    g.fillStyle = i===0 ? '#0b3d5c' : '#f5f8fb'; g.fillRect(0,0,W,H);
    g.fillStyle = i===0 ? '#5ec2e8' : '#0b3d5c'; g.fillRect(80,110,90,10);
    g.textBaseline='top';
    g.fillStyle = i===0 ? '#fff' : '#0d1b2a'; g.font=`800 ${i===0?78:62}px ${FONT}`;
    let y=160; for (const l of wrapLines(g, s.h, W-160)){ g.fillText(l,80,y); y+= i===0?100:80; }
    y += 30; g.font=`500 38px ${FONT}`; g.fillStyle = i===0 ? '#cfe6f3' : '#2b3a4a';
    for (const para of (s.b||[])){ for (const l of wrapLines(g, para, W-160)){ g.fillText(l,80,y); y+=56; } y+=24; }
    if (s.big){ g.font=`800 150px ${FONT}`; g.fillStyle='#1589c4'; g.fillText(s.big,80,H-470); g.font=`500 34px ${FONT}`; g.fillStyle='#556'; g.fillText(s.bigsub||'',80,H-290); }
    g.font=`600 28px ${FONT}`; g.fillStyle = i===0 ? '#9cc7dd' : '#7a8794';
    g.fillText(doc.en?'Cheonil International Logistics · Pyeongtaek cold chain':'천일국제물류 · 평택항 콜드체인', 80, H-110);
    g.textAlign='right'; g.fillText(`${i+1}/${doc.slides.length}`, W-80, H-110); g.textAlign='left';
    const jpg = await pdf.embedJpg(c.toDataURL('image/jpeg',0.9));
    const p = pdf.addPage([540,675]); p.drawImage(jpg,{x:0,y:0,width:540,height:675});
  }
  return pdf.save();
}

async function xlsxBytes(doc){
  await needLib('xlsx');
  const wb = XLSX.utils.book_new();
  for (const sh of doc.sheets){
    const ws = XLSX.utils.aoa_to_sheet([sh.head].concat(sh.rows));
    ws['!cols'] = (sh.w||sh.head.map(()=>16)).map(w=>({wch:w}));
    XLSX.utils.book_append_sheet(wb, ws, sh.name.slice(0,31));
  }
  return XLSX.write(wb, { type:'array', bookType:'xlsx' });
}
function sheetHtml(doc){
  return doc.sheets.map(sh => `<div class="sheet"><div class="sname">${sh.name}</div><table class="xt"><thead><tr><th class="rn"></th>${sh.head.map((h,i)=>`<th>${String.fromCharCode(65+i)}</th>`).join('')}</tr><tr><td class="rn">1</td>${sh.head.map(h=>`<td class="hd">${h}</td>`).join('')}</tr></thead><tbody>${sh.rows.map((r,j)=>`<tr><td class="rn">${j+2}</td>${r.map(c=>`<td class="${typeof c==='number'?'n':''}">${typeof c==='number'?c.toLocaleString('ko-KR'):c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
}
function carouselHtml(doc){
  return `<div class="car">${doc.slides.map((s,i)=>`<div class="sl ${i===0?'first':''}"><div class="bar"></div><h3>${s.h}</h3>${(s.b||[]).map(p=>`<p>${p}</p>`).join('')}${s.big?`<div class="big">${s.big}</div><div class="bigsub">${s.bigsub||''}</div>`:''}<div class="sf"><span>${doc.en?'Cheonil International Logistics':'천일국제물류 · 평택항 콜드체인'}</span><span>${i+1}/${doc.slides.length}</span></div></div>`).join('')}</div>`;
}
async function makeBytes(d){
  const spec = d.spec();
  if (d.kind==='xlsx') return new Uint8Array(await xlsxBytes(spec));
  if (spec.slides) return await carouselBytes(spec);
  return await pdfBytes(spec);
}
function b64(bytes){ let s=''; const a=new Uint8Array(bytes); for (let i=0;i<a.length;i+=0x8000) s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000)); return btoa(s); }
function download(name, bytes, kind){
  const url = URL.createObjectURL(new Blob([bytes],{type:MIME[kind]}));
  const a = document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 4000);
}
