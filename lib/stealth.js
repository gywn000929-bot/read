/* 몰래 읽기 — 두 서재(영어 원서·한국 문학)가 함께 쓴다.
   뒤에서 누가 다가오면 정해 둔 키(처음엔 ` — 숫자 1 왼쪽) 한 번, 또는 Esc 두 번이면
   화면이 통째로 업무 화면(엑셀·메일·보고서 중 고른 것)으로 바뀌고 탭 이름·아이콘도 같이 바뀐다.
   같은 키를 한 번 더 누르면 읽던 자리 그대로 돌아온다.
   본문은 건드리지 않고 위에 덮기만 하므로 스크롤·쪽 위치가 흐트러지지 않는다. */
(function(){
  'use strict';
  const KEY='stealth.v1';
  const DEF_KEY={code:'Backquote',ctrl:false,alt:false,shift:false,meta:false,label:'`'};
  const opt=Object.assign({title:false, blur:false, auto:false, work:false, skin:'sheet', key:DEF_KEY}, (()=>{
    try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(_){ return {}; } })());
  const saveOpt=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(opt)); }catch(_){} };
  const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

  /* 어느 회사 로고도 아닌, 그냥 표·봉투·문서 모양 아이콘 */
  const svg=s=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'+s+'</svg>');
  const SKINS={
    sheet:{name:'엑셀', title:'4분기_실적집계_최종(2).xlsx', color:'#1e7a46',
      icon:svg('<rect x="3" y="3" width="26" height="26" rx="4" fill="#1e7a46"/><path d="M8 11h16M8 16h16M8 21h16M14 8v16" stroke="#fff" stroke-width="2"/>')},
    mail:{name:'메일', title:'받은편지함 (23) - 메일', color:'#1f5fbf',
      icon:svg('<rect x="3" y="6" width="26" height="20" rx="3" fill="#1f5fbf"/><path d="M5 9l11 8 11-8" fill="none" stroke="#fff" stroke-width="2"/>')},
    doc:{name:'보고서', title:'주간업무보고_1212.docx', color:'#2b5aa8',
      icon:svg('<rect x="6" y="3" width="20" height="26" rx="3" fill="#2b5aa8"/><path d="M10 10h12M10 15h12M10 20h8" stroke="#fff" stroke-width="2"/>')}
  };
  const skin=()=>SKINS[opt.skin]||SKINS.sheet;

  /* ---------- 탭 이름·아이콘 ---------- */
  let realTitle=document.title, realIcons=null, active=false, guarding=false;
  const isFake=t=>Object.values(SKINS).some(s=>s.title===t);
  function iconLinks(){ return Array.from(document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]')); }
  function disguiseTab(on){
    guarding=true;
    if(on){
      if(!isFake(document.title)) realTitle=document.title;
      document.title=skin().title;
      if(!realIcons) realIcons=iconLinks().map(l=>[l,l.getAttribute('href')]);
      if(!realIcons.length){ const l=document.createElement('link'); l.rel='icon';
        document.head.appendChild(l); realIcons=[[l,null]]; }
      realIcons.forEach(([l])=>l.setAttribute('href',skin().icon));
    }else{
      document.title=realTitle;
      if(realIcons){ realIcons.forEach(([l,h])=>{ if(h==null) l.remove(); else l.setAttribute('href',h); }); realIcons=null; }
    }
    guarding=false;
  }
  const tabShouldHide=()=>active||opt.title;
  /* 앱이 나중에 제목을 바꿔도 위장이 풀리지 않게 지킨다 */
  const tEl=document.querySelector('title');
  if(tEl) new MutationObserver(()=>{
    if(guarding) return;
    if(!isFake(document.title)){ realTitle=document.title; if(tabShouldHide()) disguiseTab(true); }
  }).observe(tEl,{childList:true,characterData:true,subtree:true});

  /* ---------- 공통 모양 ---------- */
  const CSS=`
#stl-ov{position:fixed;inset:0;z-index:2147483646;display:none;flex-direction:column;background:#fff;color:#222;
  font:12px/1.25 "Segoe UI","Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",Roboto,sans-serif;
  -webkit-user-select:none;user-select:none;cursor:default;--sk:#1e7a46}
#stl-ov.on{display:flex}
#stl-ov *{box-sizing:border-box}
#stl-ov h1,#stl-ov h2,#stl-ov h3{font-family:inherit;letter-spacing:normal}
#stl-ov .tb{height:32px;background:var(--sk);color:#fff;display:flex;align-items:center;gap:12px;padding:0 10px;flex:none}
#stl-ov .tb .ic{width:18px;height:18px;border-radius:3px;background:#fff3;display:grid;place-items:center;font-weight:700}
#stl-ov .tb .nm{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov .tb .wb{display:flex;gap:18px;opacity:.9}
#stl-ov .rb{height:30px;background:#f3f3f3;border-bottom:1px solid #d6d6d6;display:flex;align-items:flex-end;gap:2px;padding:0 8px;flex:none;overflow:hidden}
#stl-ov .rb span{padding:6px 11px;white-space:nowrap;color:#333}
#stl-ov .rb span.on{background:#fff;border:1px solid #d6d6d6;border-bottom-color:#fff;color:var(--sk);font-weight:600;margin-bottom:-1px}
#stl-ov .tools{height:62px;background:#fff;border-bottom:1px solid #d6d6d6;display:flex;align-items:center;gap:6px;padding:0 10px;flex:none;overflow:hidden}
#stl-ov .tools .g{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:0 10px;border-right:1px solid #e3e3e3;height:48px;color:#444;white-space:nowrap}
#stl-ov .tools .g b{font-size:16px;font-weight:400;color:var(--sk)}
#stl-ov .tools .g small{font-size:10.5px;color:#666}
#stl-ov .st{height:26px;display:flex;align-items:center;border-top:1px solid #d6d6d6;background:#f3f3f3;flex:none;font-size:11.5px;color:#555}
#stl-ov .st .back{margin-left:auto;padding:0 12px;white-space:nowrap;height:100%;display:flex;align-items:center}
#stl-ov .st .zm{padding:0 12px}
/* 엑셀 */
#stl-ov .fx{height:26px;display:flex;align-items:center;border-bottom:1px solid #d6d6d6;flex:none}
#stl-ov .fx .nb{width:86px;height:100%;border-right:1px solid #d6d6d6;display:flex;align-items:center;padding:0 7px}
#stl-ov .fx .fi{width:40px;text-align:center;color:#888;font-style:italic;border-right:1px solid #d6d6d6}
#stl-ov .fx .fv{flex:1;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov .gw{flex:1;overflow:auto;background:#fff}
#stl-ov table.grid{border-collapse:collapse;table-layout:fixed}
#stl-ov .grid th,#stl-ov .grid td{border:1px solid #e1e1e1;height:21px;padding:0 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov .grid th{background:#f3f3f3;color:#555;font-weight:400;text-align:center;position:sticky;top:0;z-index:1}
#stl-ov .grid th.rh{position:sticky;left:0;z-index:1;width:38px}
#stl-ov .grid thead th.rh{z-index:2}
#stl-ov .grid th.hl{background:#d3e9dc;color:#1e7a46}
#stl-ov .grid td.n{text-align:right;font-variant-numeric:tabular-nums}
#stl-ov .grid td.b{font-weight:600}
#stl-ov .grid td.neg{color:#c0392b}
#stl-ov .grid td.hd{background:#1e7a46;color:#fff;font-weight:600;text-align:center}
#stl-ov .grid td.ttl{font-size:15px;font-weight:700;overflow:visible}
#stl-ov .grid td.sub{color:#777;overflow:visible}
#stl-ov .grid td.dp{font-weight:600}
#stl-ov .grid td.tot{background:#eef6f1;font-weight:700}
#stl-ov .grid td.memo{color:#a35a00}
#stl-ov .grid td.sel{outline:2px solid #1e7a46;outline-offset:-2px}
#stl-ov .sh{display:flex;height:100%}
#stl-ov .sh span{padding:0 14px;display:flex;align-items:center;border-right:1px solid #d6d6d6;color:#444}
#stl-ov .sh span.on{background:#fff;color:#1e7a46;font-weight:600;border-bottom:2px solid #1e7a46}
/* 메일 */
#stl-ov .mw{flex:1;display:flex;min-height:0}
#stl-ov .mf{width:190px;border-right:1px solid #e1e1e1;padding:10px 0;background:#fafafa;flex:none;overflow:auto}
#stl-ov .mf .new{margin:0 12px 12px;padding:8px;border-radius:6px;background:var(--sk);color:#fff;text-align:center;font-weight:600}
#stl-ov .mf div.f{padding:7px 18px;display:flex;justify-content:space-between;color:#333}
#stl-ov .mf div.f.on{background:#e3ecfa;color:var(--sk);font-weight:600;border-left:3px solid var(--sk);padding-left:15px}
#stl-ov .mf div.f b{font-weight:600;color:var(--sk)}
#stl-ov .ml{width:360px;border-right:1px solid #e1e1e1;overflow:auto;flex:none}
#stl-ov .ml .srch{margin:8px 10px;padding:6px 9px;border:1px solid #ddd;border-radius:5px;color:#999}
#stl-ov .ml .it{padding:9px 12px;border-bottom:1px solid #f0f0f0;display:grid;grid-template-columns:1fr auto;gap:2px 8px}
#stl-ov .ml .it.unread .fr,#stl-ov .ml .it.unread .sj{font-weight:700}
#stl-ov .ml .it.unread{border-left:3px solid var(--sk);padding-left:9px}
#stl-ov .ml .it.on{background:#dfe9f8}
#stl-ov .ml .fr{font-size:13px}
#stl-ov .ml .tm{font-size:11px;color:#888}
#stl-ov .ml .sj{grid-column:1/3;color:#222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov .ml .pv{grid-column:1/3;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov .mr{flex:1;overflow:auto;padding:22px 28px;min-width:0}
#stl-ov .mr h2{font-size:18px;font-weight:600;margin:0 0 14px}
#stl-ov .mr .hdr{display:flex;gap:10px;align-items:center;margin-bottom:18px;color:#555}
#stl-ov .mr .av{width:36px;height:36px;border-radius:50%;background:var(--sk);color:#fff;display:grid;place-items:center;font-weight:700}
#stl-ov .mr .bd{font-size:13.5px;line-height:1.7;white-space:pre-wrap;color:#222}
/* 보고서 */
#stl-ov .dw{flex:1;overflow:auto;background:#e9e9e9;padding:24px 0}
#stl-ov .pg{width:min(794px,calc(100% - 32px));margin:0 auto;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18);
  padding:64px 72px;min-height:1000px;font:14px/1.75 "Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",sans-serif;color:#111;
  outline:none;-webkit-user-select:text;user-select:text;cursor:text}
#stl-ov .pg h1{font-size:22px;text-align:center;margin:0 0 6px;letter-spacing:2px}
#stl-ov .pg .meta{text-align:right;color:#555;font-size:12.5px;margin-bottom:26px}
#stl-ov .pg h3{font-size:15px;margin:22px 0 8px}
#stl-ov .pg table{width:100%;border-collapse:collapse;margin:8px 0;font-size:13px}
#stl-ov .pg td,#stl-ov .pg th{border:1px solid #999;padding:5px 8px}
#stl-ov .pg th{background:#eef2f9}
#stl-ov .pg ul{margin:4px 0;padding-left:22px}
@media (max-width:640px){ #stl-ov .tools,#stl-ov .tb .wb,#stl-ov .mf{display:none} #stl-ov .ml{width:100%} #stl-ov .mr{display:none}
  #stl-ov .pg{padding:28px 20px} }
/* 창 밖에 마우스가 있으면 글을 흐린다 — 어깨 너머로는 무늬만 보인다 */
html.stl-blur.stl-away main,html.stl-blur.stl-away aside,html.stl-blur.stl-away #pop{filter:blur(7px);transition:filter .12s}
html.stl-blur main,html.stl-blur aside{transition:filter .25s}
html.stl-on,html.stl-on body{overflow:hidden!important}
/* 업무 문서풍 — 숨기기 전에도 멀리서는 회색 업무 문서처럼. 테마 변수를 통째로 덮는다. */
html.stl-work,html.stl-work[data-theme]{
  --bg:#ffffff!important;--surface:#ffffff!important;--ink:#3a3a3a!important;--sub:#707070!important;--faint:#9a9a9a!important;
  --line:#dcdcdc!important;--line2:#eeeeee!important;--accent:#555555!important;--accent-soft:#efefef!important;
  --mark:#f1f1f1!important;--on-accent:#fff!important;
  --reading-font:"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo","Segoe UI",sans-serif!important;
  --fs:14.5px!important;--lh:1.65!important}
html.stl-work body,html.stl-work .body,html.stl-work h1,html.stl-work h2,html.stl-work h3,html.stl-work .chaphead *{
  font-family:"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo","Segoe UI",sans-serif!important;letter-spacing:0!important}
html.stl-work .chaphead h1{font-size:17px!important;font-weight:700!important}
html.stl-work .chaphead .kicker,html.stl-work .masthead .kicker{display:none!important}
html.stl-work .body p.drop:first-letter{font-size:1em!important;float:none!important;padding:0!important;line-height:inherit!important;font-weight:inherit!important;color:inherit!important}
html.stl-work img,html.stl-work .cover{filter:grayscale(1) opacity(.55)}
html.stl-work *{box-shadow:none!important}
/* 설정 칸 */
.stl-sec{margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#ddd)}
.stl-sec .stl-h{font-size:12px;font-weight:700;margin-bottom:6px}
.stl-sec .stl-k{display:inline-block;min-width:20px;padding:1px 6px;border:1px solid var(--line,#ccc);border-bottom-width:2px;
  border-radius:5px;font:600 11px/1.4 ui-monospace,Menlo,Consolas,monospace;text-align:center}
.stl-sec .stl-d{font-size:11.5px;color:var(--faint,#888);line-height:1.5;margin-bottom:8px}
.stl-sec .stl-row{display:flex;align-items:center;gap:6px;margin:6px 0;font-size:12.5px}
.stl-sec .stl-row .lb{width:62px;flex:none;color:var(--faint,#888);font-size:12px}
.stl-sec .stl-seg{display:flex;gap:4px;flex:1}
.stl-sec .stl-seg button,.stl-sec .stl-kb{flex:1;padding:6px 4px;border-radius:8px;border:1px solid var(--line,#ccc);
  background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}
.stl-sec .stl-seg button.on{background:var(--accent,#333);color:var(--on-accent,#fff);border-color:var(--accent,#333)}
.stl-sec .stl-kb.wait{border-color:var(--accent,#333);color:var(--accent,#333);font-weight:600}
.stl-sec label{display:flex;align-items:flex-start;gap:8px;font-size:12.5px;padding:5px 0;cursor:pointer;line-height:1.35}
.stl-sec label input{margin-top:2px;accent-color:var(--accent,#1e7a46)}
.stl-sec label small{display:block;color:var(--faint,#888);font-size:11px}
.stl-sec .stl-go{width:100%;margin-top:6px;padding:8px;border-radius:9px;border:1px solid var(--line,#ccc);
  background:transparent;color:inherit;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.stl-sec .stl-go:hover{background:var(--accent-soft,#eef6f1)}
`;
  let styled=false;
  function ensureStyle(){ if(styled) return; styled=true;
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st); }

  const chrome=(s,tabs,tools)=>`
    <div class="tb"><span class="ic">${s==='sheet'?'▦':s==='mail'?'✉':'W'}</span><span>${s==='mail'?'':'자동 저장 ● 켬'}</span>
      <span class="nm">${esc(SKINS[s].title)}${s==='mail'?'':' - 저장됨'}</span><span class="wb"><span>—</span><span>☐</span><span>✕</span></span></div>
    <div class="rb">${tabs.map((t,i)=>`<span class="${i===1?'on':''}">${t}</span>`).join('')}</div>
    <div class="tools">${tools.map(([b,x])=>`<div class="g"><b>${b}</b><small>${x}</small></div>`).join('')}</div>`;

  /* ---------- 엑셀 ---------- */
  const COLS=['A','B','C','D','E','F','G','H','I','J','K','L','M','N'];
  const ROWS=42;
  /* 늘 같은 숫자가 나오게 — 다시 열 때마다 숫자가 바뀌면 그게 더 수상하다 */
  let seed=0; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const fmt=n=>Math.round(n).toLocaleString('ko-KR');
  function buildData(){
    seed=20261210;
    const depts=['영업1팀','영업2팀','마케팅팀','전략기획팀','구매팀','물류팀','재무팀','인사팀','IT지원팀','품질관리팀','CS팀','해외사업팀'];
    const items=['매출','원가','판관비','영업이익'];
    const d={};
    const put=(c,r,v,f,cls)=>{ d[c+r]={v:String(v),f:f||null,cls:cls||''}; };
    put('A',1,'2026년 4분기 부서별 실적 집계 (단위: 천원)','','ttl');
    put('A',2,'작성: 경영지원본부 · 기준일 2026-12-09','','sub');
    ['부서','구분','10월','11월','12월(E)','4분기 계','3분기 계','전분기比','목표','달성률','비고'].forEach((h,i)=>put(COLS[i],4,h,'','hd'));
    let r=5; const sumRows={매출:[],원가:[],판관비:[],영업이익:[]};
    depts.forEach(dep=>{
      const base=8e5+rnd()*2.4e6, vals={};
      items.forEach((it,ii)=>{
        let m;
        if(it==='매출') m=[base*(.9+rnd()*.2),base*(.92+rnd()*.2),base*(.95+rnd()*.25)];
        else if(it==='원가') m=vals['매출'].map(x=>x*(.52+rnd()*.12));
        else if(it==='판관비') m=vals['매출'].map(x=>x*(.14+rnd()*.08));
        else m=vals['매출'].map((x,k)=>x-vals['원가'][k]-vals['판관비'][k]);
        vals[it]=m;
        const q=m[0]+m[1]+m[2], prev=q*(.85+rnd()*.3), goal=q*(.9+rnd()*.22);
        put('A',r, ii===0?dep:'','', ii===0?'dp':'');
        put('B',r,it);
        put('C',r,fmt(m[0]),'','n'); put('D',r,fmt(m[1]),'','n'); put('E',r,fmt(m[2]),'','n');
        put('F',r,fmt(q),`=SUM(C${r}:E${r})`,'n b');
        put('G',r,fmt(prev),'','n');
        const g=(q/prev-1)*100;
        put('H',r,(g>=0?'+':'')+g.toFixed(1)+'%',`=F${r}/G${r}-1`,'n '+(g<0?'neg':''));
        put('I',r,fmt(goal),'','n');
        const a=q/goal*100;
        put('J',r,a.toFixed(1)+'%',`=F${r}/I${r}`,'n '+(a<95?'neg':''));
        if(it==='영업이익'&&a<92) put('K',r,'원인분석 필요','','memo');
        if(it==='매출'&&a>110) put('K',r,'목표 상향 검토','','memo');
        sumRows[it].push(r); r++;
      });
    });
    r++;
    items.forEach((it,ii)=>{
      put('A',r, ii===0?'합계':'','','dp tot');
      put('B',r,it,'','tot');
      ['C','D','E','F','G','I'].forEach(c=>{
        let s=0; sumRows[it].forEach(x=>{ s+=+d[c+x].v.replace(/,/g,''); });
        put(c,r,fmt(s),`=SUMIF($B$5:$B$${r-2},"${it}",${c}$5:${c}$${r-2})`,'n tot');
      });
      r++;
    });
    return d;
  }
  let DATA=null, sel={c:1,r:5}, editBuf=null;
  function sheetHTML(){
    DATA=DATA||buildData();
    let h='<table class="grid"><colgroup><col style="width:38px">'+COLS.map((c,i)=>
      `<col style="width:${i===0?110:i===1?72:i===10?120:92}px">`).join('')+'</colgroup>';
    h+='<thead><tr><th class="rh"></th>'+COLS.map((c,i)=>`<th data-ch="${i}">${c}</th>`).join('')+'</tr></thead><tbody>';
    for(let r=1;r<=ROWS;r++){
      h+=`<tr><th class="rh" data-rh="${r}">${r}</th>`;
      COLS.forEach((c,i)=>{ const x=DATA[c+r];
        h+=`<td data-c="${i}" data-r="${r}" class="${x?x.cls:''}">${x?esc(x.v):''}</td>`; });
      h+='</tr>';
    }
    return chrome('sheet',['파일','홈','삽입','페이지 레이아웃','수식','데이터','검토','보기','도움말'],
        [['📋','붙여넣기'],['𝐁','글꼴'],['≡','맞춤'],['%','표시 형식'],['▦','조건부 서식'],['⊞','표 서식'],['Σ','자동 합계'],['⇅','정렬 및 필터'],['🔍','찾기 및 선택']])+
      `<div class="fx"><div class="nb" id="stl-nb">B5</div><div class="fi">fx</div><div class="fv" id="stl-fv"></div></div>
      <div class="gw" id="stl-gw">${h}</tbody></table></div>
      <div class="st"><div class="sh"><span class="on">부서별</span><span>월별 추이</span><span>원본데이터</span><span>+</span></div>
        <span class="back" id="stl-sum">준비</span><span class="zm">100%</span></div>`;
  }
  const cellEl=()=>ov.querySelector(`td[data-c="${sel.c}"][data-r="${sel.r}"]`);
  function paintSel(){
    if(opt.skin!=='sheet') return;
    ov.querySelectorAll('td.sel,th.hl').forEach(e=>e.classList.remove('sel','hl'));
    const td=cellEl(); if(!td) return;
    td.classList.add('sel');
    const ch=ov.querySelector(`th[data-ch="${sel.c}"]`), rh=ov.querySelector(`th[data-rh="${sel.r}"]`);
    ch&&ch.classList.add('hl'); rh&&rh.classList.add('hl');
    const ref=COLS[sel.c]+sel.r, x=DATA[ref];
    ov.querySelector('#stl-nb').textContent=ref;
    ov.querySelector('#stl-fv').textContent= editBuf!=null? editBuf : x? (x.f||x.v) : '';
    const n=x&&parseFloat(x.v.replace(/[,%+]/g,''));
    ov.querySelector('#stl-sum').textContent= (x&&/\bn\b/.test(x.cls)&&!isNaN(n))? `평균: ${x.v}   개수: 1   합계: ${x.v}` : '준비';
    td.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function commitEdit(){
    if(editBuf==null||!DATA) return;
    const ref=COLS[sel.c]+sel.r; const old=DATA[ref]||{cls:''};
    DATA[ref]={v:editBuf,f:null,cls:old.cls}; editBuf=null;
    const td=ov&&cellEl(); if(td) td.textContent=DATA[ref].v;
  }
  /* 진짜 엑셀처럼 칸을 옮기고 글자를 쳐 넣을 수 있다 */
  function sheetKey(e){
    const k=e.key;
    const mv=(dc,dr)=>{ commitEdit(); sel.c=Math.max(0,Math.min(COLS.length-1,sel.c+dc)); sel.r=Math.max(1,Math.min(ROWS,sel.r+dr)); paintSel(); };
    if(k==='ArrowUp') mv(0,-1); else if(k==='ArrowDown'||k==='Enter') mv(0,1);
    else if(k==='ArrowLeft') mv(-1,0); else if(k==='ArrowRight'||k==='Tab') mv(e.shiftKey?-1:1,0);
    else if(k==='Backspace'){ editBuf= editBuf!=null? editBuf.slice(0,-1) : ''; cellEl().textContent=editBuf; paintSel(); }
    else if(k==='Delete'){ editBuf=''; commitEdit(); paintSel(); }
    else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ editBuf=(editBuf||'')+k; cellEl().textContent=editBuf; paintSel(); }
    else return;
    e.preventDefault();
  }

  /* ---------- 메일 ---------- */
  const MAILS=[
    ['박지훈 과장','[결재요청] 12월 법인카드 사용내역 정산','09:42',1,'안녕하세요, 경영지원팀 박지훈입니다.\n\n12월 법인카드 사용내역 정산 건 결재 요청드립니다.\n첨부한 내역서 확인하시고 이상 없으시면 금일 중 승인 부탁드립니다.\n\n- 정산 기간: 2026.11.26 ~ 2026.12.09\n- 건수: 37건\n- 합계: 4,182,300원\n\n감사합니다.\n박지훈 드림'],
    ['이수민 대리','RE: 4분기 실적 집계표 최종본 공유','09:15',1,'팀장님 안녕하세요.\n\n말씀하신 대로 영업2팀 11월 수치 반영해서 최종본 다시 올렸습니다.\n전분기 대비 증감률 컬럼도 수식으로 바꿔 두었습니다.\n\n확인 부탁드립니다.\n이수민 드림'],
    ['전략기획팀','[공지] 2027년 사업계획 수립 일정 안내','어제',1,'각 부서장님께,\n\n2027년 사업계획 수립 일정을 아래와 같이 안내드립니다.\n\n1. 부서별 초안 제출: 12/16(수)\n2. 본부 검토 회의: 12/18(금) 14:00, 대회의실\n3. 최종 확정: 12/23(수)\n\n양식은 공유 폴더에 올려 두었습니다.\n\n전략기획팀 드림'],
    ['최현우 차장','주간 회의 안건 미리 공유드립니다','어제',0,'안녕하세요.\n\n금요일 주간 회의 안건입니다.\n- 협력사 단가 재협상 진행 현황\n- 물류센터 재고 실사 결과\n- 연말 휴가 일정 취합\n\n추가 안건 있으시면 목요일까지 회신 바랍니다.'],
    ['인사팀','[안내] 연말정산 간소화 자료 제출 기한','12월 8일',0,'임직원 여러분 안녕하세요.\n\n2026년 귀속 연말정산 간소화 자료는 1월 20일까지 제출해 주시기 바랍니다.\n자세한 내용은 사내 게시판을 참고해 주세요.\n\n인사팀 드림'],
    ['정다은 사원','회의실 예약 변경 건','12월 8일',0,'안녕하세요, 정다은입니다.\n\n목요일 오후 3시 소회의실 예약이 다른 일정과 겹쳐 4시로 변경했습니다.\n참석자분들께는 일정 변경 메일 보내 두었습니다.\n\n감사합니다.'],
    ['IT지원팀','[점검] 12/13(일) 그룹웨어 정기 점검','12월 7일',0,'12월 13일(일) 02:00~06:00 그룹웨어 정기 점검이 있습니다.\n점검 시간에는 메일·전자결재 접속이 제한됩니다.\n\nIT지원팀'],
    ['김태영 부장','RE: RE: 협력사 미팅 결과 보고','12월 5일',0,'수고 많았습니다.\n단가 조정 폭은 다음 주 중으로 한 번 더 정리해서 보고 바랍니다.'],
    ['구매팀','12월 발주 마감 일정 공유','12월 4일',0,'12월 발주 마감은 12월 18일입니다.\n이후 발주 건은 1월 처리되니 참고 바랍니다.']
  ];
  let mailSel=0;
  function mailHTML(){
    return chrome('mail',['파일','홈','보기','도움말'],
        [['✉','새 메일'],['🗑','삭제'],['↩','회신'],['↪','전체 회신'],['➜','전달'],['📁','이동'],['🏷','분류'],['⚑','플래그']])+
      `<div class="mw"><div class="mf"><div class="new">+ 새 메일</div>
        <div class="f on">받은편지함 <b>23</b></div><div class="f">보낸편지함</div><div class="f">임시보관함 <b>2</b></div>
        <div class="f">결재함 <b>3</b></div><div class="f">보관함</div><div class="f">지운편지함</div></div>
      <div class="ml"><div class="srch">🔍 메일 검색</div>${MAILS.map((m,i)=>
        `<div class="it ${m[3]?'unread':''}" data-m="${i}"><span class="fr">${esc(m[0])}</span><span class="tm">${esc(m[2])}</span>
          <span class="sj">${esc(m[1])}</span><span class="pv">${esc(m[4].split('\n').filter(Boolean)[1]||'')}</span></div>`).join('')}</div>
      <div class="mr" id="stl-mr"></div></div>
      <div class="st"><span style="padding:0 12px">항목: 128 &nbsp; 읽지 않음: 23</span><span class="back">연결됨</span></div>`;
  }
  function paintMail(){
    ov.querySelectorAll('.ml .it').forEach(e=>e.classList.toggle('on',+e.dataset.m===mailSel));
    const m=MAILS[mailSel];
    ov.querySelector('#stl-mr').innerHTML=`<h2>${esc(m[1])}</h2><div class="hdr"><span class="av">${esc(m[0][0])}</span>
      <div><b>${esc(m[0])}</b><br><small>받는 사람: 나 · ${esc(m[2])}</small></div></div><div class="bd">${esc(m[4])}</div>`;
    const it=ov.querySelector(`.ml .it[data-m="${mailSel}"]`); if(it){ it.classList.remove('unread'); it.scrollIntoView({block:'nearest'}); }
  }
  function mailKey(e){
    if(e.key==='ArrowDown'||e.key==='j') mailSel=Math.min(MAILS.length-1,mailSel+1);
    else if(e.key==='ArrowUp'||e.key==='k') mailSel=Math.max(0,mailSel-1);
    else return;
    e.preventDefault(); paintMail();
  }

  /* ---------- 보고서 ---------- */
  function docHTML(){
    return chrome('doc',['파일','홈','삽입','디자인','레이아웃','참조','검토','보기'],
        [['📋','붙여넣기'],['가','글꼴'],['≡','단락'],['¶','스타일'],['🔍','찾기'],['A','받아쓰기'],['✎','편집기']])+
      `<div class="dw"><div class="pg" contenteditable="true" spellcheck="false" id="stl-pg">
        <h1>주 간 업 무 보 고</h1>
        <div class="meta">보고 기간: 2026. 12. 07 ~ 12. 11 &nbsp;|&nbsp; 작성: 경영지원본부</div>
        <h3>1. 금주 주요 실적</h3>
        <table><tr><th style="width:22%">구분</th><th>내용</th><th style="width:14%">진행률</th></tr>
          <tr><td>실적 집계</td><td>4분기 부서별 실적 집계표 최종본 작성 및 공유</td><td>100%</td></tr>
          <tr><td>예산 관리</td><td>12월 법인카드 정산 및 부서별 예산 집행률 점검</td><td>90%</td></tr>
          <tr><td>사업 계획</td><td>2027년 사업계획 부서 초안 작성 (매출·인원 계획)</td><td>60%</td></tr>
          <tr><td>협력사</td><td>주요 협력사 3곳 단가 재협상 1차 미팅 완료</td><td>40%</td></tr></table>
        <h3>2. 차주 업무 계획</h3>
        <ul><li>2027년 사업계획 초안 제출 (12/16)</li><li>본부 검토 회의 자료 준비 (12/18)</li>
          <li>협력사 단가 조정안 정리 및 보고</li><li>연말 재고 실사 결과 반영</li></ul>
        <h3>3. 이슈 및 건의 사항</h3>
        <ul><li>영업2팀 11월 매출 수치 정정으로 집계표 재배포 — 완료</li>
          <li>물류센터 재고 차이(약 0.8%) 원인 확인 중, 차주 중 결과 공유 예정</li></ul>
        <p style="margin-top:28px;color:#555">※ 세부 자료는 공유 폴더 「2026_4Q_실적」 참조</p>
      </div></div>
      <div class="st"><span style="padding:0 12px">1/2페이지 &nbsp; 단어 182개 &nbsp; 한국어</span><span class="back">입력</span><span class="zm">100%</span></div>`;
  }

  /* ---------- 덮개 ---------- */
  let ov=null, painted=null;
  function ensureOverlay(){
    ensureStyle();
    if(!ov){
      ov=document.createElement('div'); ov.id='stl-ov'; ov.setAttribute('aria-hidden','true');
      document.body.appendChild(ov);
      ov.addEventListener('mousedown',e=>{
        if(opt.skin==='sheet'){ const td=e.target.closest('td[data-c]'); if(!td) return;
          commitEdit(); sel={c:+td.dataset.c,r:+td.dataset.r}; paintSel(); }
        if(opt.skin==='mail'){ const it=e.target.closest('.it[data-m]'); if(it){ mailSel=+it.dataset.m; paintMail(); } }
      });
      /* 폰처럼 키보드가 없는 곳에서는 맨 아래 상태 표시줄 오른쪽 글자를 두 번 누르면 돌아온다 */
      ov.addEventListener('dblclick',e=>{ if(e.target.closest('.st .back')) hide(false); });
    }
    if(painted!==opt.skin){
      painted=opt.skin;
      ov.style.setProperty('--sk',skin().color);
      ov.innerHTML= opt.skin==='mail'? mailHTML() : opt.skin==='doc'? docHTML() : sheetHTML();
      if(opt.skin==='sheet') paintSel();
      if(opt.skin==='mail') paintMail();
    }
    return ov;
  }

  /* ---------- 숨기기 / 돌아오기 ---------- */
  function hide(on){
    on = on===undefined? !active : !!on;
    if(on===active) return;
    active=on;
    ensureOverlay();
    ov.classList.toggle('on',on);
    document.documentElement.classList.toggle('stl-on',on);
    if(on){
      /* 소리부터 끈다 — 화면은 바뀌었는데 영어 낭독이 계속 나오면 끝이다 */
      try{ if(typeof window.stopTTS==='function') window.stopTTS(); }catch(_){}
      try{ window.speechSynthesis&&speechSynthesis.cancel(); }catch(_){}
      document.querySelectorAll('audio,video').forEach(m=>{ try{ m.pause(); }catch(_){} });
      if(document.fullscreenElement){ try{ document.exitFullscreen(); }catch(_){} }
      if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
      const sm=document.getElementById('setmenu'); if(sm) sm.classList.remove('show');
      disguiseTab(true);
      if(opt.skin==='doc'){ const pg=ov.querySelector('#stl-pg');
        /* 커서를 글 맨 끝에 — 치는 글자가 제목 앞에 붙으면 티가 난다 */
        if(pg) setTimeout(()=>{ pg.focus({preventScroll:true});
          const r=document.createRange(); r.selectNodeContents(pg); r.collapse(false);
          const sl=getSelection(); sl.removeAllRanges(); sl.addRange(r); },0); }
    }else{
      commitEdit();
      if(ov.contains(document.activeElement)) document.activeElement.blur();
      if(!opt.title) disguiseTab(false);
    }
  }
  window.Stealth={hide:()=>hide(true), show:()=>hide(false), toggle:()=>hide(), get active(){ return active; }};

  /* ---------- 키 ---------- */
  const typingInApp=()=>{ const a=document.activeElement; if(!a||(ov&&ov.contains(a))) return false;
    return /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable; };
  const matchKey=(e,k)=>e.code===k.code&&e.ctrlKey===!!k.ctrl&&e.altKey===!!k.alt&&e.shiftKey===!!k.shift&&e.metaKey===!!k.meta;
  /* 단축키를 바꾸는 중이면 다음 키 하나를 가로챈다 */
  let capture=null;
  function keyLabel(e){
    const base= e.code==='Backquote'?'`' : e.code==='Space'?'Space' : /^Key[A-Z]$/.test(e.code)? e.code.slice(3)
      : /^Digit\d$/.test(e.code)? e.code.slice(5) : e.code.replace(/^Numpad/,'Num ');
    return [e.ctrlKey&&'Ctrl',e.altKey&&'Alt',e.shiftKey&&'Shift',e.metaKey&&'⌘',base].filter(Boolean).join('+');
  }
  let lastEsc=0;
  document.addEventListener('keydown',e=>{
    if(capture){
      e.preventDefault(); e.stopImmediatePropagation();
      if(/^(Shift|Control|Alt|Meta)/.test(e.code)) return;      // 조합키만 눌린 상태는 기다린다
      if(e.key==='Escape'){ capture(null); return; }
      capture({code:e.code,ctrl:e.ctrlKey,alt:e.altKey,shift:e.shiftKey,meta:e.metaKey,label:keyLabel(e)});
      return;
    }
    const k=opt.key||DEF_KEY;
    const plain=!k.ctrl&&!k.alt&&!k.meta;
    /* 글자 하나짜리 키는 앱의 검색 칸에 치는 중이면 넘긴다 — 검색하다 엑셀이 뜨면 곤란하다 */
    const isBoss = matchKey(e,k) && !(plain && !active && typingInApp());
    let dblEsc=false;
    if(e.key==='Escape'){ const t=Date.now(); dblEsc = t-lastEsc<450; lastEsc=dblEsc?0:t; }
    if(isBoss||dblEsc){ e.preventDefault(); e.stopImmediatePropagation(); hide(); return; }
    if(active){
      e.stopImmediatePropagation();
      if(e.key==='Escape') return;
      if(opt.skin==='sheet') sheetKey(e); else if(opt.skin==='mail') mailKey(e);
      /* 보고서는 진짜 입력 칸이라 브라우저가 알아서 쓴다 */
    }
  },true);
  /* 가려진 동안 뒤에 있는 책이 휠·터치를 받지 않게 */
  ['wheel','touchmove'].forEach(t=>document.addEventListener(t,e=>{ if(active&&!ov.contains(e.target)) e.preventDefault(); },{capture:true,passive:false}));

  /* 다른 창으로 넘어가면 자동으로 숨긴다 (Alt+Tab 미리보기에도 업무 화면만 보인다) */
  const autoHide=()=>{ if(opt.auto&&!capture) hide(true); };
  window.addEventListener('blur',autoHide);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) autoHide(); });

  /* 마우스가 창 밖이면 흐리게 */
  const root=document.documentElement;
  document.addEventListener('mouseleave',()=>root.classList.add('stl-away'));
  document.addEventListener('mouseenter',()=>root.classList.remove('stl-away'));
  window.addEventListener('blur',()=>root.classList.add('stl-away'));
  window.addEventListener('focus',()=>root.classList.remove('stl-away'));
  document.addEventListener('mousemove',()=>root.classList.remove('stl-away'),{passive:true});

  function applyOpts(){
    ensureStyle();
    root.classList.toggle('stl-blur',!!opt.blur);
    const wasWork=root.classList.contains('stl-work');
    root.classList.toggle('stl-work',!!opt.work);
    /* 글자 크기·글꼴이 바뀌면 쪽 나눔을 다시 해야 한다 — 두 서재 모두 resize 때 다시 잰다 */
    if(wasWork!==!!opt.work) requestAnimationFrame(()=>{
      dispatchEvent(new Event('resize'));
      try{ if(typeof window.pgRelayout==='function') window.pgRelayout(); }catch(_){}
    });
    if(!active) disguiseTab(!!opt.title); else disguiseTab(true);
  }

  /* ---------- 설정 메뉴에 칸 하나 ---------- */
  function mountSettings(){
    const menu=document.getElementById('setmenu');
    if(!menu||menu.querySelector('.stl-sec')) return;
    ensureStyle();
    const sec=document.createElement('div'); sec.className='stl-sec';
    const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    const paint=()=>{
      const kl=esc((opt.key||DEF_KEY).label);
      sec.innerHTML=`
      <div class="stl-h">🕶️ 몰래 읽기</div>
      <div class="stl-d">${fine
        ? `<span class="stl-k">${kl}</span> 또는 <span class="stl-k">Esc</span><span class="stl-k">Esc</span> — 바로 업무 화면. 같은 키로 돌아옵니다. 소리도 같이 꺼집니다.`
        : '아래 단추로 업무 화면을 띄우고, 맨 아래 상태 표시줄 오른쪽 글자(준비·연결됨·입력)를 두 번 누르면 돌아옵니다.'}</div>
      <div class="stl-row"><span class="lb">위장 화면</span><div class="stl-seg">${Object.entries(SKINS).map(([k,s])=>
        `<button type="button" data-skin="${k}" class="${opt.skin===k?'on':''}">${s.name}</button>`).join('')}</div></div>
      ${fine?`<div class="stl-row"><span class="lb">숨기는 키</span><button type="button" class="stl-kb">${kl} · 바꾸기</button></div>`:''}
      <label><input type="checkbox" data-o="work"><span>업무 문서풍 보기<small>숨기기 전에도 멀리서는 회색 맑은 고딕 업무 문서처럼 보입니다</small></span></label>
      <label><input type="checkbox" data-o="title"><span>탭 이름 늘 위장<small>탭에 '${esc(skin().title)}' 만 보입니다</small></span></label>
      <label><input type="checkbox" data-o="auto"><span>다른 창으로 가면 자동으로 숨김<small>Alt+Tab·작업 표시줄 미리보기에도 업무 화면만 보입니다</small></span></label>
      <label><input type="checkbox" data-o="blur"><span>마우스가 창 밖이면 글 흐리게<small>손을 떼고 기대 앉으면 어깨 너머로는 무늬만 보입니다</small></span></label>
      <button type="button" class="stl-go">지금 숨기기</button>`;
      sec.querySelectorAll('input[data-o]').forEach(cb=>{
        cb.checked=!!opt[cb.dataset.o];
        cb.addEventListener('change',()=>{ opt[cb.dataset.o]=cb.checked; saveOpt(); applyOpts(); });
      });
      sec.querySelectorAll('[data-skin]').forEach(b=>b.addEventListener('click',()=>{
        opt.skin=b.dataset.skin; saveOpt(); applyOpts(); paint(); }));
      const kb=sec.querySelector('.stl-kb');
      if(kb) kb.addEventListener('click',()=>{
        kb.classList.add('wait'); kb.textContent='누를 키를 입력… (Esc 취소)';
        capture=k=>{ capture=null;
          if(k){ if(k.code==='Escape'||k.code==='Enter'||k.code==='Tab') k=null; }
          if(k){ opt.key=k; saveOpt(); }
          paint(); };
      });
      sec.querySelector('.stl-go').addEventListener('click',()=>{ menu.classList.remove('show'); hide(true); });
    };
    paint();
    /* 설정 메뉴는 바깥을 누르면 닫히므로, 안에서 누른 것은 밖으로 새지 않게 */
    sec.addEventListener('click',e=>e.stopPropagation());
    menu.appendChild(sec);
  }

  function boot(){ applyOpts(); mountSettings(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
