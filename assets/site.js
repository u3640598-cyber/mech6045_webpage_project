
/* ============ canvas helper ============ */
function setup(id){
  const cv = document.getElementById(id);
  if(!cv) return null;
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth || 800;
  // cache the design height once — reading the attribute later would return the scaled height
  if(!cv.dataset.h) cv.dataset.h = cv.getAttribute('height') || 300;
  const h = +cv.dataset.h;
  cv.width = w * dpr; cv.height = h * dpr;
  cv.style.height = h + 'px';
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  return {ctx, w, h};
}

function on(id, ev, fn){ const el=document.getElementById(id); if(el) el.addEventListener(ev, fn); }

/* ============ 1. memory wall ============ */
let wallRate = 2.5e7;
function drawWall(){
  if(!document.getElementById('cvWall')) return;
  const {ctx,w,h} = setup('cvWall');
  const padL=78, padR=20, padT=34, padB=46;
  const x0=padL, x1=w-padR, y0=padT, y1=h-padB;

  ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(x0,y1); ctx.lineTo(x1,y1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0,y1); ctx.stroke();

  const tMove = 50e-9;
  const tComp = 1/wallRate;
  const total = tMove + tComp;
  const fracMove = tMove/total;

  const barH = 44;
  const yA = y0+56;
  const fullW = x1-x0-10;

  ctx.fillStyle='#334155'; ctx.font='13px "Segoe UI",Arial,sans-serif';
  ctx.fillText('Time budget of one compute–transfer cycle', x0+6, yA-30);
  ctx.fillStyle='#1d6fa5'; ctx.font='600 13px "Segoe UI",Arial,sans-serif';
  ctx.fillText('compute (1 ps)', x0+6, yA-8);

  ctx.fillStyle='#2f97d4';
  ctx.fillRect(x0+6, yA, Math.max(3, fullW*(1-fracMove)), barH);
  ctx.fillStyle='#c2410c';
  ctx.fillRect(x0+6+fullW*(1-fracMove), yA, Math.max(3, fullW*fracMove), barH);

  ctx.fillStyle='#fff'; ctx.font='600 12.5px "Segoe UI",Arial,sans-serif';
  if (fracMove > 0.22) ctx.fillText('waiting for memory (50 ns)', x0+6+fullW*(1-fracMove)+10, yA+barH/2+5);

  // chip
  ctx.fillStyle='#fff7ed'; ctx.strokeStyle='#fdba74';
  ctx.beginPath(); ctx.roundRect(x1-206, y0+2, 200, 26, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#9a3412'; ctx.font='600 12.5px "Segoe UI",Arial,sans-serif';
  ctx.fillText('moving data ≈ 100× the energy', x1-196, y0+20);

  // footnotes
  ctx.fillStyle='#64748b'; ctx.font='13px "Segoe UI",Arial,sans-serif';
  ctx.fillText('transfer fraction ' + (fracMove*100).toFixed(0) + '%   |   CPU waits ≈ ' +
               Math.round(tMove/1e-12).toLocaleString() + ' compute operations', x0, y1-12);
}
on('rate','input', e=>{
  const n = +e.target.value;
  wallRate = Math.pow(10, 6 + n*0.04);
  document.getElementById('rateVal').textContent = wallRate.toExponential(1)+' /s';
  drawWall();
});

/* ============ 2. charge pump ============ */
function drawPump(){
  if(!document.getElementById('pumpFlow')) return;
  const vt = +document.getElementById('vtarget').value / 10;
  const VIN=0.7, ETA=0.85;
  const n = Math.max(0, Math.ceil((vt-VIN)/VIN));
  const eff = Math.pow(ETA,n)*100;

  document.getElementById('vVal').textContent = vt.toFixed(1)+' V';
  document.getElementById('nStage').textContent = n;
  document.getElementById('eff').innerHTML = eff.toFixed(0)+'<span class="u">%</span>';

  const box = document.getElementById('pumpFlow');
  box.innerHTML = '';
  const s0=document.createElement('span'); s0.className='s'; s0.textContent='logic 0.7 V'; box.appendChild(s0);
  for(let i=0;i<n;i++){
    const a=document.createElement('span'); a.className='a'; a.textContent='→'; box.appendChild(a);
    const s=document.createElement('span'); s.className='s';
    s.textContent='×'+(i+1)+' ('+(VIN*(i+2)).toFixed(1)+' V)';
    box.appendChild(s);
  }
  const a2=document.createElement('span'); a2.className='a'; a2.textContent='→'; box.appendChild(a2);
  const s2=document.createElement('span'); s2.className='s'; s2.textContent='memory '+vt.toFixed(1)+' V'; box.appendChild(s2);

  document.getElementById('pumpCap').textContent = n===0
    ? 'No charge pump needed: the memory voltage already matches the logic voltage.'
    : n+' stages are required; only '+eff.toFixed(0)+'% of the energy reaches the load and the remaining '
      +(100-eff).toFixed(0)+'% becomes heat. Drag the slider to 0.7 V and the stage count drops to zero.';
}

on('vtarget','input', drawPump);

/* ============ 3. hysteresis ============ */
let mw = 0.75;
function drawHyst(){
  if(!document.getElementById('cvHyst')) return;
  const {ctx,w,h} = setup('cvHyst');
  const padL=68,padR=18,padT=24,padB=44;
  const x0=padL,x1=w-padR,y0=padT,y1=h-padB;
  const vmin=-1.5, vmax=1.5;
  const X = v => x0 + (v-vmin)/(vmax-vmin)*(x1-x0);
  const lmin=Math.log10(1e-6), lmax=Math.log10(1);
  const Y = i => y1 - (Math.log10(i)-lmin)/(lmax-lmin)*(y1-y0);

  ctx.strokeStyle='#eef2f7'; ctx.lineWidth=1;
  for(let v=-1.5;v<=1.5;v+=0.5){ ctx.beginPath(); ctx.moveTo(X(v),y0); ctx.lineTo(X(v),y1); ctx.stroke(); }
  for(let e=-6;e<=0;e++){ const y=Y(Math.pow(10,e)); ctx.beginPath(); ctx.moveTo(x0,y); ctx.lineTo(x1,y); ctx.stroke(); }

  ctx.strokeStyle='#94a3b8'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(x0,y1); ctx.lineTo(x1,y1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0,y1); ctx.stroke();

  const S=0.085;
  const vthLow = -mw/2 + 0.02, vthHigh = mw/2 + 0.02;
  const Id = (v,vth)=> 1e-6 + (1-1e-6)/(1+Math.exp(-(v-vth)/S));

  ctx.lineWidth=2.6;
  ctx.strokeStyle='#1d6fa5';
  ctx.beginPath();
  for(let v=vmin;v<=vmax;v+=0.005){
    const px=X(v), py=Y(Id(v,vthLow));
    v===vmin?ctx.moveTo(px,py):ctx.lineTo(px,py);
  }
  ctx.stroke();

  ctx.strokeStyle='#c2410c';
  ctx.beginPath();
  for(let v=vmax;v>=vmin;v-=0.005){
    const px=X(v), py=Y(Id(v,vthHigh));
    v===vmax?ctx.moveTo(px,py):ctx.lineTo(px,py);
  }
  ctx.stroke();

  const yMid = Y(1e-3);
  ctx.strokeStyle='#0f766e'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(X(vthLow),yMid); ctx.lineTo(X(vthHigh),yMid); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X(vthLow),yMid-6); ctx.lineTo(X(vthLow),yMid+6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X(vthHigh),yMid-6); ctx.lineTo(X(vthHigh),yMid+6); ctx.stroke();
  ctx.fillStyle='#0f766e'; ctx.font='600 13px "Segoe UI",Arial,sans-serif';
  ctx.fillText('memory window = '+mw.toFixed(2)+' V', X(vthLow), yMid-12);

  ctx.fillStyle='#64748b'; ctx.font='12.5px "Segoe UI",Arial,sans-serif';
  ctx.textAlign='center';
  for(const v of [-1,-0.5,0,0.5,1]) ctx.fillText(v, X(v), y1+18);
  ctx.fillText('gate voltage V_g (V)', (x0+x1)/2, y1+38);
  ctx.save(); ctx.translate(18,(y0+y1)/2); ctx.rotate(-Math.PI/2);
  ctx.fillText('drain current I_d (A, log scale)',0,0); ctx.restore();
  ctx.textAlign='left';
}
on('mw','input', e=>{
  mw = +e.target.value/100;
  document.getElementById('mwVal').textContent = mw.toFixed(2)+' V';
  drawHyst();
});

/* ============ 4. field concentration ============ */
const LMIN=0.6, LMAX=200;
function fieldOf(L){ return 1e5*(1+26/L); }
let gL = 1.0;
function supDigit(n){ const m={'4':'⁴','5':'⁵','6':'⁶','7':'⁷'}; return m[n]||''; }

function drawField(){
  if(!document.getElementById('cvField')) return;
  const {ctx,w,h} = setup('cvField');
  const padL=86,padR=20,padT=26,padB=52;
  const x0=padL,x1=w-padR,y0=padT,y1=h-padB;
  const lx = L => x0 + (Math.log10(L)-Math.log10(LMIN))/(Math.log10(LMAX)-Math.log10(LMIN))*(x1-x0);
  const ly = E => y1 - (Math.log10(E)-4)/(7-4)*(y1-y0);

  ctx.strokeStyle='#eef2f7';
  for(let e=4;e<=7;e++){ const y=ly(Math.pow(10,e)); ctx.beginPath(); ctx.moveTo(x0,y); ctx.lineTo(x1,y); ctx.stroke(); }
  for(const L of [1,10,100]){ const x=lx(L); ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x,y1); ctx.stroke(); }

  const yc = ly(5e5);
  ctx.strokeStyle='#b45309'; ctx.lineWidth=2.2; ctx.setLineDash([9,5]);
  ctx.beginPath(); ctx.moveTo(x0,yc); ctx.lineTo(x1,yc); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='#b45309'; ctx.font='600 12.5px "Segoe UI",Arial,sans-serif';
  ctx.fillText('CIPS coercive field 5×10⁵ V/cm', x0+8, yc-8);

  ctx.strokeStyle='#d92d20'; ctx.lineWidth=3;
  ctx.beginPath();
  for(let i=0;i<=240;i++){
    const L = Math.pow(10, Math.log10(LMIN)+i/240*(Math.log10(LMAX)-Math.log10(LMIN)));
    const px=lx(L), py=ly(Math.min(fieldOf(L), 9e6));
    i?ctx.lineTo(px,py):ctx.moveTo(px,py);
  }
  ctx.stroke();

  const E = fieldOf(gL);
  const mx=lx(gL), my=ly(Math.min(E,9e6));
  ctx.strokeStyle='#334155'; ctx.setLineDash([4,4]); ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.moveTo(mx,y1); ctx.lineTo(mx,my); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='#d92d20';
  ctx.beginPath(); ctx.arc(mx,my,6,0,7); ctx.fill();

  const ok = E > 5e5;
  ctx.fillStyle = ok? '#0f766e':'#64748b';
  ctx.font='600 13.5px "Segoe UI",Arial,sans-serif';
  ctx.fillText((ok?'✓ ':'✗ ')+'L = '+gL.toFixed(gL<10?1:0)+' nm → peak '+E.toExponential(1)+' V/cm',
               Math.min(mx+12, x1-320), Math.max(my-14, y0+16));

  ctx.fillStyle='#64748b'; ctx.font='12.5px "Segoe UI",Arial,sans-serif';
  for(let e=4;e<=7;e++){ ctx.textAlign='right'; ctx.fillText('10'+supDigit(String(e)), x0-8, ly(Math.pow(10,e))+4); }
  ctx.textAlign='center';
  for(const L of [1,10,100]) ctx.fillText(L, lx(L), y1+18);
  ctx.fillText('gate length L (nm, log scale)', (x0+x1)/2, y1+40);
  ctx.save(); ctx.translate(20,(y0+y1)/2); ctx.rotate(-Math.PI/2);
  ctx.fillText('peak electric field (V/cm)',0,0); ctx.restore();
  ctx.textAlign='left';
}

on('glen','input', e=>{
  const t = +e.target.value/100;
  gL = Math.pow(10, Math.log10(LMIN) + t*(Math.log10(LMAX)-Math.log10(LMIN)));
  document.getElementById('glenVal').textContent = (gL<10? gL.toFixed(1): Math.round(gL)) + ' nm';
  drawField();
});

/* ============ 5. uniformity ============ */
let uniMode = 1;
function drawUni(){
  if(!document.getElementById('cvUni')) return;
  const {ctx,w,h} = setup('cvUni');
  const padL=48,padR=18,padT=26,padB=52;
  const x0=padL,x1=w-padR,y0=padT,y1=h-padB;

  const mu = 0.6, sig = uniMode ? 0.03 : 0.12;
  const vmin=0.2, vmax=1.0;
  const X = v => x0 + (v-vmin)/(vmax-vmin)*(x1-x0);
  const g = v => Math.exp(-0.5*Math.pow((v-mu)/sig,2));
  const Y = y => y1 - y*(y1-y0);

  ctx.strokeStyle='#94a3b8'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(x0,y1); ctx.lineTo(x1,y1); ctx.stroke();
  ctx.font='12px "Segoe UI",Arial,sans-serif';
  for(let v=0.2;v<=1.001;v+=0.2){
    ctx.strokeStyle='#eef2f7'; ctx.beginPath(); ctx.moveTo(X(v),y0); ctx.lineTo(X(v),y1); ctx.stroke();
    ctx.fillStyle='#64748b'; ctx.textAlign='center';
    ctx.fillText(v.toFixed(1), X(v), y1+18);
  }
  ctx.fillText('threshold voltage V_th (V)', (x0+x1)/2, y1+40);

  ctx.beginPath(); ctx.moveTo(X(vmin), y1);
  for(let v=vmin;v<=vmax;v+=0.002){ ctx.lineTo(X(v), Y(g(v))); }
  ctx.lineTo(X(vmax), y1); ctx.closePath();
  ctx.fillStyle = uniMode ? 'rgba(15,118,110,.14)' : 'rgba(194,65,12,.12)';
  ctx.fill();
  ctx.strokeStyle = uniMode ? '#0f766e' : '#c2410c';
  ctx.lineWidth=2.8; ctx.beginPath();
  for(let v=vmin;v<=vmax;v+=0.002){ const px=X(v), py=Y(g(v)); v===vmin?ctx.moveTo(px,py):ctx.lineTo(px,py); }
  ctx.stroke();

  const rnd = mulberry(uniMode? 7:3);
  for(let i=0;i<26;i++){
    const v = mu + sig*gauss(rnd);
    ctx.fillStyle = uniMode ? 'rgba(15,118,110,.55)' : 'rgba(194,65,12,.45)';
    ctx.beginPath(); ctx.arc(X(v), y1-6-((i%3)*4), 2.6,0,7); ctx.fill();
  }

  ctx.fillStyle = uniMode ? '#0f766e' : '#c2410c';
  ctx.font='600 13.5px "Segoe UI",Arial,sans-serif';
  ctx.textAlign='left';
  ctx.fillText(uniMode? 'vdW oxide: device-to-device variation <5%' : 'conventional ultrathin ferroelectric: wider spread (schematic)', x0+6, y0-6);
}
function mulberry(a){ return function(){ a|=0;a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function gauss(r){ let u=0,v=0; while(!u)u=r(); while(!v)v=r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
on('uni','input', e=>{
  uniMode = +e.target.value;
  document.getElementById('uniVal').textContent = uniMode? 'vdW oxide':'conventional';
  drawUni();
});

/* ============ 6. comparison bars ============ */
function drawBar(){
  if(!document.getElementById('cvBar')) return;
  const {ctx,w,h} = setup('cvBar');
  const padL=190, padR=130, padT=42, padB=20;
  const x0=padL, x1=w-padR, y0=padT, y1=h-padB;

  const rows=[
    {name:'Operating voltage (V)',   vals:[0.6,0.8,5],      labels:['0.6 V','0.8 V','5 V']},
    {name:'Write speed (ns)',        vals:[1.6,20,1e6],     labels:['1.6 ns','20 ns','10⁶ ns']},
    {name:'Endurance (cycles)',      vals:[1e4,1.5e12,1e5], labels:['10⁴','1.5×10¹²','10⁵']},
    {name:'Device variation (%)',    vals:[20,5,20],        labels:['~20 %','<5 %','~20 %']}
  ];
  const colors=['#d92d20','#2f97d4','#94a3b8'];
  const names=['Route A','Route B','Commercial Flash'];
  const barH=13, gap=5, rowH=(y1-y0)/rows.length;

  names.forEach((t,i)=>{
    const lx = x0 + i*110;
    ctx.fillStyle=colors[i];
    ctx.beginPath(); ctx.roundRect(lx, 12, 13, 13, 3); ctx.fill();
    ctx.fillStyle='#334155';
    ctx.font='12.5px "Segoe UI",Arial,sans-serif';
    ctx.fillText(t, lx+18, 23);
  });

  rows.forEach((r,ri)=>{
    const baseY = y0 + ri*rowH + 14;
    ctx.fillStyle='#334155';
    ctx.font='600 13px "Segoe UI",Arial,sans-serif';
    ctx.textAlign='right';
    ctx.fillText(r.name, x0-14, baseY + barH + 2);
    ctx.textAlign='left';

    const logs = r.vals.map(v=>Math.log10(v));
    const lo = Math.min(...logs), hi = Math.max(...logs);
    const span = Math.max(0.25, hi-lo);

    r.vals.forEach((v,k)=>{
      const t = (Math.log10(v)-lo)/span;
      const wid = Math.max(8, 26 + t*(x1-x0-60));
      const yy = baseY + k*(barH+gap);
      ctx.fillStyle = colors[k];
      ctx.beginPath(); ctx.roundRect(x0, yy, wid, barH, 6); ctx.fill();
      ctx.fillStyle='#475569';
      ctx.font='12.5px "Segoe UI",Arial,sans-serif';
      ctx.fillText(r.labels[k], x0+wid+8, yy+barH-2);
    });
  });
  ctx.fillStyle='#94a3b8'; ctx.font='12px "Segoe UI",Arial,sans-serif';
  ctx.fillText('Bar length is drawn on a log scale: it shows orders of magnitude only. Energy and uniformity definitions differ between the two papers.', x0, h-3);
}

/* ============ 3b. layer explorer ============ */
const STACK=[
  {id:'cnt', name:'Nanogate', sub:'metallic single-walled carbon nanotube', mat:'m-SWCNT', th:'1 nm diameter',
   color:'#c2410c', depth:0, z:132, short:'CNT gate', jump:'field source', thin:true,
   role:'The gate electrode. Because it is only about one nanometre across, the field lines converge on its tip instead of spreading out over a plate.',
   why:'This is the whole trick. At −0.6 V the tip produces 2.7×10⁶ V/cm locally, far above the 5×10⁵ V/cm the ferroelectric needs. A planar gate under the same bias reaches only about 1×10⁵ V/cm, and nothing switches.'},
  {id:'cips', name:'Ferroelectric layer', sub:'CuInP₂S₆ — a two-dimensional van der Waals ferroelectric', mat:'CIPS', th:'14 nm',
   color:'#f3b0a0', depth:13, z:96, short:'CIPS', jump:'stores the bit',
   role:'The storage medium. Its spontaneous polarization points either up or down, and that direction is the bit.',
   why:'Switching the polarization shifts the channel threshold voltage, opening a 0.75 V memory window. Its coercive field, 5×10⁵ V/cm, is the bar the nanogate has to clear.'},
  {id:'gr', name:'Floating gate', sub:'multilayer graphene', mat:'graphene', th:'2 nm',
   color:'#9ed3a8', depth:5, z:62, short:'Graphene', jump:'kills the depolarization field',
   role:'A metal plane between the ferroelectric and the insulator. Electrically it floats — nothing is connected to it.',
   why:'It screens the polarization charge and suppresses the depolarization field that would otherwise erode the stored state. Remove it and the memory window shrinks and retention collapses.'},
  {id:'bn', name:'Dielectric barrier', sub:'hexagonal boron nitride', mat:'h-BN', th:'5 nm',
   color:'#a8cbe8', depth:8, z:30, short:'h-BN', jump:'blocks charge leakage',
   role:'A wide-bandgap insulator that stops charge from leaking between the floating gate and the channel.',
   why:'It also forms the MOS capacitance in series with the ferroelectric. That ratio, C_Fe/C_MOS, decides how much of the gate voltage lands on the ferroelectric — one of the two boosters behind the 125% voltage efficiency.'},
  {id:'mos2', name:'Semiconductor channel', sub:'molybdenum disulfide monolayer', mat:'MoS₂', th:'0.65 nm',
   color:'#f7cf9e', depth:3, z:0, short:'MoS₂', jump:'reads the bit out',
   role:'The read-out element. Its carrier density — and therefore the drain current — follows the threshold voltage set by the ferroelectric.',
   why:'The two states give an on/off ratio of 2×10⁶, so the stored bit is easy to read. Its dangling-bond-free surface is also why the stack can be built layer by layer without interface traps.'}
];
let activeLayer=null;

function buildStack(){
  const st=document.getElementById('stack'); if(!st) return;
  st.innerHTML='';
  STACK.forEach(L=>{
    const b=document.createElement('button');
    b.type='button'; b.className='layer'; b.dataset.id=L.id;
    b.style.transform='translateZ('+L.z+'px)';
    b.setAttribute('aria-label', L.name+', '+L.th);
    if(L.thin){
      b.innerHTML='<span class="rod"></span>'+
        '<span class="lbl" style="left:50%;bottom:-24px;transform:translateX(-50%);white-space:nowrap">'+L.short+' · '+L.th+'</span>';
    }else{
      b.innerHTML='<span class="face" style="background:'+L.color+';box-shadow:0 '+L.depth+'px 0 rgba(0,0,0,.18)"></span>'+
        '<span class="lbl">'+L.short+' · '+L.th+'</span>';
    }
    b.addEventListener('click', ()=>selectLayer(L.id));
    st.appendChild(b);
  });
}
function buildLegend(){
  const lg=document.getElementById('legend'); if(!lg) return;
  lg.innerHTML='';
  STACK.forEach(L=>{
    const b=document.createElement('button');
    b.type='button'; b.dataset.id=L.id;
    b.innerHTML='<span class="sw" style="background:'+L.color+'"></span><span>'+L.name+
      ' <span style="color:#94a3b8;font-size:12px">· '+L.th+'</span></span>';
    b.addEventListener('click', ()=>selectLayer(L.id));
    lg.appendChild(b);
  });
}
function renderDetail(id){
  const d=document.getElementById('detail'); if(!d) return;
  if(!id){
    d.innerHTML='<div class="tagline">the complete device</div>'+
      '<h4>MFMIS stack · about 23 nm tall</h4>'+
      '<div class="sub2">five layers, five jobs</div>'+
      '<div class="kv"><span>gate 1 nm</span><span>ferroelectric 14 nm</span><span>floating gate 2 nm</span>'+
      '<span>h-BN 5 nm</span><span>MoS₂ 0.65 nm</span></div>'+
      '<p>Click any layer in the picture — or in the list below — to pull it out of the stack and read what it does.</p>';
    return;
  }
  const L=STACK.find(x=>x.id===id);
  d.innerHTML='<div class="tagline">layer</div>'+
    '<h4>'+L.name+'</h4><div class="sub2">'+L.sub+'</div>'+
    '<div class="kv"><span>'+L.mat+'</span><span>'+L.th+'</span></div>'+
    '<p>'+L.role+'</p>'+
    '<div class="why"><b>Why it matters here: </b>'+L.why+'</div>';
}
const LIFT = 18;      // selected layer rises slightly
const GAP  = 96;      // layers above are pushed up by this much
function paintLayers(){
  const sel = activeLayer ? STACK.find(x=>x.id===activeLayer) : null;
  document.querySelectorAll('#stack .layer').forEach(el=>{
    const L=STACK.find(x=>x.id===el.dataset.id);
    const on = !!sel && L.id===sel.id;
    let z = L.z;
    if(sel){
      if(on) z = L.z + LIFT;               // selected layer stays put
      else if(L.z > sel.z) z = L.z + GAP;  // everything above it moves up
      // everything below: unchanged
    }
    el.classList.toggle('on', on);
    el.classList.toggle('dim', !!sel && !on);
    el.style.transform = 'translateZ('+z+'px)';
  });
  document.querySelectorAll('#legend button').forEach(b=>b.classList.toggle('active', b.dataset.id===activeLayer));

  const gn = document.getElementById('gapnote');
  if(gn){
    if(sel){
      const yc = 0.51*470 - 0.866*(sel.z + LIFT + GAP/2);
      gn.style.top = Math.max(10, Math.min(yc-20, 400)) + 'px';
      gn.querySelector('.pill').innerHTML =
        '<b>'+sel.short+' · '+sel.th+'</b><i>'+sel.jump+'</i>';
      gn.classList.add('show');
    }else{
      gn.classList.remove('show');
    }
  }
  renderDetail(activeLayer);
}
function selectLayer(id){ activeLayer = (activeLayer===id)? null : id; paintLayers(); }


/* ============ cross-section figures (Route A / Route B) ============ */
function initXSection(cfg){
  const root = document.getElementById(cfg.root);
  if(!root) return;
  const detail = document.getElementById(cfg.detail);
  const legend = document.getElementById(cfg.legend);
  const layers = [].slice.call(root.querySelectorAll('[data-layer]'));
  const map = {};
  cfg.items.forEach(o => map[o.id] = o);

  if(legend){
    legend.innerHTML = '';
    cfg.items.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.id = o.id;
      b.innerHTML = '<span class="sw" style="background:'+o.color+'"></span><span>'+o.name+
                    ' <span style="color:#94a3b8;font-size:12px">· '+o.th+'</span></span>'+
                    '<span style="margin-left:auto;color:#94a3b8;font-size:11.5px;font-weight:700">'+(i+1)+'</span>';
      b.addEventListener('click', () => pick(b.dataset.id));
      legend.appendChild(b);
    });
  }

  function render(id){
    if(!detail) return;
    const o = id ? map[id] : null;
    if(!o){ detail.innerHTML = cfg.overview; return; }
    detail.innerHTML = '<div class="tagline">layer</div>'+
      '<h4>'+o.name+'</h4><div class="sub2">'+o.sub+'</div>'+
      '<div class="kv"><span>'+o.mat+'</span><span>'+o.th+'</span></div>'+
      '<p>'+o.role+'</p>'+
      '<div class="why"><b>Why it matters here: </b>'+o.why+'</div>';
  }

  function apply(){
    const sel = root.dataset.sel || '';
    layers.forEach(el => {
      const on = el.dataset.layer === sel;
      el.classList.toggle('lx-on', on);
      el.classList.toggle('lx-dim', !!sel && !on);
    });
    if(legend) [].slice.call(legend.children).forEach(b => b.classList.toggle('active', b.dataset.id === sel));
    render(sel);
  }

  function pick(id){
    root.dataset.sel = (root.dataset.sel === id) ? '' : id;
    apply();
  }

  layers.forEach(el => el.addEventListener('click', () => pick(el.dataset.layer)));
  const rs = document.getElementById(cfg.reset);
  if(rs) rs.addEventListener('click', () => { root.dataset.sel=''; apply(); });
  apply();
}

/* ============ init ============ */
function all(){
  if(document.getElementById('cvWall')) drawWall();
  if(document.getElementById('pumpFlow')) drawPump();
  if(document.getElementById('cvHyst')) drawHyst();
  if(document.getElementById('cvField')) drawField();
  if(document.getElementById('cvUni')) drawUni();
  if(document.getElementById('cvBar')) drawBar();
}
function boot(){
  const rv=document.getElementById('rateVal'); if(rv) rv.textContent = wallRate.toExponential(1)+' /s';
  const uv=document.getElementById('uniVal'); if(uv) uv.textContent = 'vdW oxide';
  buildStack(); buildLegend(); paintLayers();
  on('resetStack','click', ()=>{ activeLayer=null; paintLayers(); });
  all();
}
window.addEventListener('load', boot);
window.addEventListener('resize', ()=>{ clearTimeout(window.__t); window.__t=setTimeout(all,150); });
