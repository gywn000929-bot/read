/* 몰래 읽기 — 두 서재(영어 원서·한국 문학)가 함께 쓴다.
   뒤에서 누가 다가오면 ` (숫자 1 왼쪽 키) 한 번, 또는 Esc 두 번이면
   화면이 통째로 업무용 스프레드시트로 바뀌고, 탭 이름·아이콘도 같이 바뀐다.
   같은 키를 한 번 더 누르면 읽던 자리 그대로 돌아온다.
   본문은 건드리지 않고 위에 덮기만 하므로 스크롤·쪽 위치가 흐트러지지 않는다. */
(function(){
  'use strict';
  const KEY='stealth.v1';
  const opt=Object.assign({title:false, blur:false, auto:false}, (()=>{
    try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(_){ return {}; } })());
  const saveOpt=()=>{ try{ localStorage.setItem(KEY, JSON.stringify(opt)); }catch(_){} };

  const FAKE_TITLE='4분기_실적집계_최종(2).xlsx';
  /* 초록 격자 시트 아이콘 — 어느 회사 로고도 아닌, 그냥 표 모양 */
  const FAKE_ICON='data:image/svg+xml,'+encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="4" fill="#1e7a46"/>'+
    '<path d="M8 11h16M8 16h16M8 21h16M14 8v16" stroke="#fff" stroke-width="2"/></svg>');

  /* ---------- 탭 이름·아이콘 ---------- */
  let realTitle=document.title, realIcons=null, active=false, guarding=false;
  function iconLinks(){ return Array.from(document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]')); }
  function disguiseTab(on){
    guarding=true;
    if(on){
      if(document.title!==FAKE_TITLE) realTitle=document.title;
      document.title=FAKE_TITLE;
      if(!realIcons) realIcons=iconLinks().map(l=>[l,l.getAttribute('href')]);
      realIcons.forEach(([l])=>l.setAttribute('href',FAKE_ICON));
      if(!realIcons.length){ const l=document.createElement('link'); l.rel='icon'; l.href=FAKE_ICON;
        document.head.appendChild(l); realIcons=[[l,null]]; }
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
    if(document.title!==FAKE_TITLE){ realTitle=document.title; if(tabShouldHide()) disguiseTab(true); }
  }).observe(tEl,{childList:true,characterData:true,subtree:true});

  /* ---------- 가짜 스프레드시트 ---------- */
  const COLS=['A','B','C','D','E','F','G','H','I','J','K','L','M','N'];
  const ROWS=42;
  /* 늘 같은 숫자가 나오게 — 다시 열 때마다 숫자가 바뀌면 그게 더 수상하다 */
  let seed=20261210; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const depts=['영업1팀','영업2팀','마케팅팀','전략기획팀','구매팀','물류팀','재무팀','인사팀','IT지원팀','품질관리팀','CS팀','해외사업팀'];
  const items=['매출','원가','판관비','영업이익'];
  const fmt=n=>Math.round(n).toLocaleString('ko-KR');
  function buildData(){
    seed=20261210;
    const d={};                              // 'B3' → {v, f}
    const put=(c,r,v,f,cls)=>{ d[c+r]={v:String(v),f:f||null,cls:cls||''}; };
    put('A',1,'2026년 4분기 부서별 실적 집계 (단위: 천원)','', 'ttl');
    put('A',2,'작성: 경영지원본부 · 기준일 2026-12-09','', 'sub');
    const head=['부서','구분','10월','11월','12월(E)','4분기 계','3분기 계','전분기比','목표','달성률','비고'];
    head.forEach((h,i)=>put(COLS[i],4,h,'','hd'));
    let r=5; const sumRows={매출:[],원가:[],판관비:[],영업이익:[]};
    depts.forEach(dep=>{
      const base=8e5+rnd()*2.4e6;
      const vals={};
      items.forEach((it,ii)=>{
        let m;
        if(it==='매출') m=[base*(.9+rnd()*.2),base*(.92+rnd()*.2),base*(.95+rnd()*.25)];
        else if(it==='원가') m=vals['매출'].map(x=>x*(.52+rnd()*.12));
        else if(it==='판관비') m=vals['매출'].map(x=>x*(.14+rnd()*.08));
        else m=vals['매출'].map((x,k)=>x-vals['원가'][k]-vals['판관비'][k]);
        vals[it]=m;
        const q=m[0]+m[1]+m[2], prev=q*(.85+rnd()*.3), goal=q*(.9+rnd()*.22);
        put('A',r, ii===0?dep:'', '', ii===0?'dp':'');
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
      put('A',r, ii===0?'합계':'', '', 'dp tot');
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

  const CSS=`
#stl-ov{position:fixed;inset:0;z-index:2147483646;display:none;flex-direction:column;background:#fff;color:#222;
  font:12px/1.2 "Segoe UI","Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",Roboto,sans-serif;
  -webkit-user-select:none;user-select:none;cursor:default}
#stl-ov.on{display:flex}
#stl-ov *{box-sizing:border-box}
#stl-ov .tb{height:32px;background:#1e7a46;color:#fff;display:flex;align-items:center;gap:12px;padding:0 10px;font-size:12px;flex:none}
#stl-ov .tb .ic{width:18px;height:18px;border-radius:3px;background:#fff2;display:grid;place-items:center;font-weight:700}
#stl-ov .tb .nm{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov .tb .wb{display:flex;gap:18px;opacity:.9}
#stl-ov .rb{height:30px;background:#f3f3f3;border-bottom:1px solid #d6d6d6;display:flex;align-items:flex-end;gap:2px;padding:0 8px;flex:none;overflow:hidden}
#stl-ov .rb span{padding:6px 11px;white-space:nowrap;color:#333}
#stl-ov .rb span.on{background:#fff;border:1px solid #d6d6d6;border-bottom-color:#fff;color:#1e7a46;font-weight:600;margin-bottom:-1px}
#stl-ov .tools{height:62px;background:#fff;border-bottom:1px solid #d6d6d6;display:flex;align-items:center;gap:6px;padding:0 10px;flex:none;overflow:hidden}
#stl-ov .tools .g{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:0 10px;border-right:1px solid #e3e3e3;height:48px;color:#444;white-space:nowrap}
#stl-ov .tools .g b{font-size:16px;font-weight:400;color:#1e7a46}
#stl-ov .tools .g small{font-size:10.5px;color:#666}
#stl-ov .fx{height:26px;display:flex;align-items:center;border-bottom:1px solid #d6d6d6;flex:none}
#stl-ov .fx .nb{width:86px;height:100%;border-right:1px solid #d6d6d6;display:flex;align-items:center;padding:0 7px}
#stl-ov .fx .fi{width:40px;text-align:center;color:#888;font-style:italic;border-right:1px solid #d6d6d6}
#stl-ov .fx .fv{flex:1;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov .gw{flex:1;overflow:auto;background:#fff}
#stl-ov table{border-collapse:collapse;table-layout:fixed}
#stl-ov th,#stl-ov td{border:1px solid #e1e1e1;height:21px;padding:0 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stl-ov th{background:#f3f3f3;color:#555;font-weight:400;text-align:center;position:sticky;top:0;z-index:1}
#stl-ov th.rh{position:sticky;left:0;z-index:1;width:38px}
#stl-ov thead th.rh{z-index:2}
#stl-ov th.hl{background:#d3e9dc;color:#1e7a46}
#stl-ov td.n{text-align:right;font-variant-numeric:tabular-nums}
#stl-ov td.b{font-weight:600}
#stl-ov td.neg{color:#c0392b}
#stl-ov td.hd{background:#1e7a46;color:#fff;font-weight:600;text-align:center}
#stl-ov td.ttl{font-size:15px;font-weight:700;overflow:visible}
#stl-ov td.sub{color:#777;overflow:visible}
#stl-ov td.dp{font-weight:600}
#stl-ov td.tot{background:#eef6f1;font-weight:700}
#stl-ov td.memo{color:#a35a00}
#stl-ov td.sel{outline:2px solid #1e7a46;outline-offset:-2px}
#stl-ov .st{height:26px;display:flex;align-items:center;border-top:1px solid #d6d6d6;background:#f3f3f3;flex:none;font-size:11.5px}
#stl-ov .st .sh{display:flex;height:100%}
#stl-ov .st .sh span{padding:0 14px;display:flex;align-items:center;border-right:1px solid #d6d6d6;color:#444}
#stl-ov .st .sh span.on{background:#fff;color:#1e7a46;font-weight:600;border-bottom:2px solid #1e7a46}
#stl-ov .st .rdy{margin-left:auto;padding:0 12px;color:#555;white-space:nowrap}
#stl-ov .st .zm{padding:0 12px;color:#555}
@media (max-width:640px){ #stl-ov .tools{display:none} #stl-ov .tb .wb{display:none} }
/* 창 밖에 마우스가 있으면 글을 흐린다 — 어깨 너머로는 무늬만 보인다 */
html.stl-blur.stl-away main,html.stl-blur.stl-away aside,html.stl-blur.stl-away #pop{filter:blur(7px);transition:filter .12s}
html.stl-blur main,html.stl-blur aside{transition:filter .25s}
html.stl-on,html.stl-on body{overflow:hidden!important}
/* 설정 칸 */
.stl-sec{margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#ddd)}
.stl-sec .stl-h{font-size:12px;font-weight:700;margin-bottom:6px;display:flex;align-items:center;gap:6px}
.stl-sec .stl-k{display:inline-block;min-width:20px;padding:1px 6px;border:1px solid var(--line,#ccc);border-bottom-width:2px;
  border-radius:5px;font:600 11px/1.4 ui-monospace,Menlo,Consolas,monospace;text-align:center}
.stl-sec .stl-d{font-size:11.5px;color:var(--faint,#888);line-height:1.5;margin-bottom:8px}
.stl-sec label{display:flex;align-items:flex-start;gap:8px;font-size:12.5px;padding:5px 0;cursor:pointer;line-height:1.35}
.stl-sec label input{margin-top:2px;accent-color:var(--accent,#1e7a46)}
.stl-sec label small{display:block;color:var(--faint,#888);font-size:11px}
.stl-sec .stl-go{width:100%;margin-top:6px;padding:8px;border-radius:9px;border:1px solid var(--line,#ccc);
  background:transparent;color:inherit;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.stl-sec .stl-go:hover{background:var(--accent-soft,#eef6f1)}
`;

  let ov=null;
  function ensureOverlay(){
    if(ov) return ov;
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    ov=document.createElement('div'); ov.id='stl-ov'; ov.setAttribute('aria-hidden','true');
    ov.innerHTML=`
      <div class="tb"><span class="ic">▦</span><span>자동 저장 ● 켬</span>
        <span class="nm">${FAKE_TITLE} - 저장됨</span><span class="wb"><span>—</span><span>☐</span><span>✕</span></span></div>
      <div class="rb">${['파일','홈','삽입','페이지 레이아웃','수식','데이터','검토','보기','도움말']
        .map((t,i)=>`<span class="${i===1?'on':''}">${t}</span>`).join('')}</div>
      <div class="tools">${[['📋','붙여넣기'],['𝐁','글꼴'],['≡','맞춤'],['%','표시 형식'],['▦','조건부 서식'],['⊞','표 서식'],['Σ','자동 합계'],['⇅','정렬 및 필터'],['🔍','찾기 및 선택']]
        .map(([b,s])=>`<div class="g"><b>${b}</b><small>${s}</small></div>`).join('')}</div>
      <div class="fx"><div class="nb" id="stl-nb">B5</div><div class="fi">fx</div><div class="fv" id="stl-fv"></div></div>
      <div class="gw" id="stl-gw"></div>
      <div class="st"><div class="sh"><span class="on">부서별</span><span>월별 추이</span><span>원본데이터</span><span>+</span></div>
        <span class="rdy" id="stl-sum">준비</span><span class="zm">100%</span></div>`;
    document.body.appendChild(ov);
    DATA=buildData();
    paintGrid();
    ov.addEventListener('mousedown',e=>{
      const td=e.target.closest('td[data-c]'); if(!td) return;
      commitEdit(); sel={c:+td.dataset.c,r:+td.dataset.r}; paintSel();
    });
    /* 폰처럼 키보드가 없는 곳에서는 아래 '준비' 글자를 두 번 누르면 돌아온다 */
    ov.querySelector('#stl-sum').addEventListener('dblclick',()=>hide(false));
    return ov;
  }
  function paintGrid(){
    let h='<table><colgroup><col style="width:38px">'+COLS.map((c,i)=>
      `<col style="width:${i===0?110:i===1?72:i===10?120:92}px">`).join('')+'</colgroup>';
    h+='<thead><tr><th class="rh"></th>'+COLS.map((c,i)=>`<th data-ch="${i}">${c}</th>`).join('')+'</tr></thead><tbody>';
    for(let r=1;r<=ROWS;r++){
      h+=`<tr><th class="rh" data-rh="${r}">${r}</th>`;
      COLS.forEach((c,i)=>{ const x=DATA[c+r];
        h+=`<td data-c="${i}" data-r="${r}" class="${x?x.cls:''}">${x?esc(x.v):''}</td>`; });
      h+='</tr>';
    }
    ov.querySelector('#stl-gw').innerHTML=h+'</tbody></table>';
    paintSel();
  }
  const esc=s=>s.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const cellEl=()=>ov.querySelector(`td[data-c="${sel.c}"][data-r="${sel.r}"]`);
  function paintSel(){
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
    if(editBuf==null) return;
    const ref=COLS[sel.c]+sel.r; const old=DATA[ref]||{cls:''};
    DATA[ref]={v:editBuf,f:null,cls:old.cls}; editBuf=null;
    const td=cellEl(); if(td) td.textContent=DATA[ref].v;
  }
  /* 숨긴 동안의 키 — 진짜 엑셀처럼 칸을 옮기고 글자를 쳐 넣을 수 있다 */
  function sheetKey(e){
    const k=e.key;
    const mv=(dc,dr)=>{ commitEdit(); sel.c=Math.max(0,Math.min(COLS.length-1,sel.c+dc)); sel.r=Math.max(1,Math.min(ROWS,sel.r+dr)); paintSel(); };
    if(k==='ArrowUp') mv(0,-1); else if(k==='ArrowDown'||k==='Enter') mv(0,1);
    else if(k==='ArrowLeft') mv(-1,0); else if(k==='ArrowRight'||k==='Tab') mv(e.shiftKey?-1:1,0);
    else if(k==='Backspace'){ if(editBuf!=null){ editBuf=editBuf.slice(0,-1); } else editBuf=''; const td=cellEl(); td.textContent=editBuf; paintSel(); }
    else if(k==='Delete'){ editBuf=''; commitEdit(); paintSel(); }
    else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ editBuf=(editBuf||'')+k; cellEl().textContent=editBuf; paintSel(); }
    else return;
    e.preventDefault();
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
      disguiseTab(true);
    }else{
      commitEdit();
      if(!opt.title) disguiseTab(false);
    }
  }
  window.Stealth={hide:()=>hide(true), show:()=>hide(false), toggle:()=>hide(), get active(){ return active; }};

  let lastEsc=0;
  document.addEventListener('keydown',e=>{
    /* ` 는 자판 배열과 상관없이 같은 자리(숫자 1 왼쪽)를 쓰도록 code 로 본다 */
    const isBoss = e.code==='Backquote' && !e.ctrlKey && !e.metaKey && !e.altKey;
    let dblEsc=false;
    if(e.key==='Escape'){ const t=Date.now(); dblEsc = t-lastEsc<450; lastEsc=dblEsc?0:t; }
    if(isBoss||dblEsc){ e.preventDefault(); e.stopImmediatePropagation(); hide(); return; }
    if(active){ e.stopImmediatePropagation(); if(e.key!=='Escape') sheetKey(e); }
  },true);
  /* 가려진 동안 뒤에 있는 책이 휠·클릭을 받지 않게 */
  ['wheel','touchmove'].forEach(t=>document.addEventListener(t,e=>{ if(active&&!ov.contains(e.target)) e.preventDefault(); },{capture:true,passive:false}));

  /* 다른 창으로 넘어가면 자동으로 숨긴다 (Alt+Tab 미리보기에도 엑셀만 보인다) */
  const autoHide=()=>{ if(opt.auto) hide(true); };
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
    root.classList.toggle('stl-blur',!!opt.blur);
    if(!active) disguiseTab(!!opt.title);
  }

  /* ---------- 설정 메뉴에 칸 하나 ---------- */
  function mountSettings(){
    const menu=document.getElementById('setmenu');
    if(!menu||menu.querySelector('.stl-sec')) return;
    ensureOverlay();                          // 스타일을 먼저 붙인다
    const sec=document.createElement('div'); sec.className='stl-sec';
    const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    sec.innerHTML=`
      <div class="stl-h">🕶️ 몰래 읽기</div>
      <div class="stl-d">${fine
        ? '<span class="stl-k">`</span> (숫자 1 왼쪽) 또는 <span class="stl-k">Esc</span><span class="stl-k">Esc</span> — 바로 엑셀 화면. 같은 키로 돌아옵니다. 소리도 같이 꺼집니다.'
        : '아래 단추로 엑셀 화면을 띄우고, 화면 맨 아래 <b>준비</b> 글자를 두 번 누르면 돌아옵니다.'}</div>
      <label><input type="checkbox" data-o="title"><span>탭 이름 늘 위장<small>탭에 '${FAKE_TITLE}' 과 표 아이콘만 보입니다</small></span></label>
      <label><input type="checkbox" data-o="auto"><span>다른 창으로 가면 자동으로 숨김<small>Alt+Tab·작업 표시줄 미리보기에도 엑셀만 보입니다</small></span></label>
      <label><input type="checkbox" data-o="blur"><span>마우스가 창 밖이면 글 흐리게<small>손을 떼고 기대 앉으면 어깨 너머로는 무늬만 보입니다</small></span></label>
      <button type="button" class="stl-go">지금 숨기기</button>`;
    sec.querySelectorAll('input[data-o]').forEach(cb=>{
      cb.checked=!!opt[cb.dataset.o];
      cb.addEventListener('change',()=>{ opt[cb.dataset.o]=cb.checked; saveOpt(); applyOpts(); });
    });
    sec.querySelector('.stl-go').addEventListener('click',e=>{ e.stopPropagation(); menu.classList.remove('show'); hide(true); });
    /* 설정 메뉴는 바깥을 누르면 닫히므로, 안에서 누른 것은 밖으로 새지 않게 */
    sec.addEventListener('click',e=>e.stopPropagation());
    menu.appendChild(sec);
  }

  function boot(){ applyOpts(); mountSettings(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
