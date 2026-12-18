/* =====================================================================
   FIGURINES : petits personnages « jouet en vinyle » pour les participants.
   Chaque viewer a SA figurine (toujours la même grâce à son pseudo/id) :
   grosse tête avec sa photo de profil TikTok, tenue années 80, socle.
   Utilisation : FIGURINE.svg({seed:'pseudo', avatar:url|null, mode:'malibu'|'gang', color:'#ff2fb3'})
   ===================================================================== */
(function(){
const hash=s=>{ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
const rng=seed=>{ let a=hash(seed); return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; };
const pick=(r,a)=>a[r()*a.length|0];
const SKIN=['#ffdcb5','#f3c193','#e0a473','#c68652','#9c6237','#6e4426'];
const HAIR=['#1b1210','#3b2417','#6b3b1f','#c98d3a','#f2d16b','#ff2fb3','#1ff4ff','#e8e8e8'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// tenues : [nom, couleur haut, couleur bas, motif]
const OUTFITS={
  malibu:[
    ['chemise hawaïenne','#ff8a3d','#f5f0e6','fleurs'],
    ['chemise hawaïenne','#1ff4ff','#ffffff','fleurs'],
    ['costume pastel','#ffb3d9','#ffb3d9','veste'],
    ['costume pastel','#9ee8ff','#9ee8ff','veste'],
    ['robe à paillettes','#ff2fb3','#ff2fb3','paillettes'],
    ['robe à paillettes','#ffd23f','#ffd23f','paillettes'],
    ['blouson néon','#b388ff','#2b2b3a','zip'],
    ['débardeur rayé','#27e08a','#1d3b8a','rayures'],
  ],
  gang:[
    ['blouson cuir','#1d1d26','#2b2b3a','zip'],
    ['blouson cuir','#4a2a1a','#1d1d26','zip'],
    ['costume sombre','#2b2b3a','#2b2b3a','veste'],
    ['chemise hawaïenne','#ff2fb3','#1d1d26','fleurs'],
    ['débardeur','#f5f0e6','#3a5a8a','uni'],
    ['veste néon','#1ff4ff','#1d1d26','veste'],
  ]
};
const shade=(hex,k)=>{ const n=parseInt(hex.slice(1),16); const f=v=>Math.max(0,Math.min(255,Math.round(v*k)));
  return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join(''); };

function motif(id,kind,col){
  if(kind==='fleurs') return `<pattern id="${id}m" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="${col}"/>
    <g fill="#fff" opacity=".85"><circle cx="6" cy="6" r="2.6"/><circle cx="10" cy="6" r="2.6"/><circle cx="8" cy="2.6" r="2.6"/><circle cx="8" cy="9.4" r="2.6"/></g><circle cx="8" cy="6" r="1.8" fill="#ffd23f"/>
    <path d="M15 15q4-4 6 2q-4 2-6-2z" fill="#1a7a4a" opacity=".8"/></pattern>`;
  if(kind==='paillettes') return `<pattern id="${id}m" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${col}"/><circle cx="2" cy="2" r="1.4" fill="#fff" opacity=".7"/><circle cx="6" cy="6" r="1.2" fill="${shade(col,.7)}"/></pattern>`;
  if(kind==='rayures') return `<pattern id="${id}m" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${col}"/><rect width="10" height="4" fill="#fff" opacity=".85"/></pattern>`;
  return '';
}

/* Figurine d'un participant. viewBox 120 x 250 (le socle est en bas). */
function svg(o){
  o=o||{}; const seed=o.seed||'x', r=rng(seed+'|fig'), mode=o.mode==='gang'?'gang':'malibu';
  const id='f'+(hash(seed+mode)%1e9)+'_'+(Math.random()*1e6|0);
  const fem=o.fem===true?true:o.fem===false?false:null; // forcer fille / garçon (sinon au hasard)
  const outs=fem===null?OUTFITS[mode]:OUTFITS[mode].filter(x=>(x[3]==='paillettes')===fem);
  const skin=pick(r,SKIN), hair=pick(r,HAIR), out=pick(r,outs.length?outs:OUTFITS[mode]);
  const [, top, bottom, kind]=out; const dress=kind==='paillettes';
  const glasses=r()<.55, chain=mode==='gang'?r()<.8:r()<.3, hat=r()<(mode==='gang'?.35:.25);
  const base=o.color||'#ff2fb3';
  const topFill=motif(id,kind,top)?`url(#${id}m)`:top;
  const h=[];
  h.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 250" class="fig">`);
  h.push(`<defs>${motif(id,kind,top)}
    <clipPath id="${id}c"><circle cx="60" cy="62" r="38"/></clipPath>
    <radialGradient id="${id}s" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
    <linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="${shade(base,.55)}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${shade(base,.45)}"/></linearGradient></defs>`);
  // socle
  h.push(`<ellipse cx="60" cy="238" rx="52" ry="11" fill="#000" opacity=".35"/>
    <path d="M10 222v10a50 11 0 0 0 100 0v-10z" fill="url(#${id}b)"/>
    <ellipse cx="60" cy="222" rx="50" ry="11" fill="${shade(base,1.15)}"/><ellipse cx="60" cy="222" rx="42" ry="8" fill="#fff" opacity=".18"/>`);
  // jambes + chaussures
  if(dress){ h.push(`<rect x="44" y="180" width="10" height="38" rx="5" fill="${skin}"/><rect x="66" y="180" width="10" height="38" rx="5" fill="${skin}"/>
    <path d="M40 222q0-8 10-8h6v8z" fill="${shade(top,.6)}"/><path d="M80 222q0-8-10-8h-6v8z" fill="${shade(top,.6)}"/>`); }
  else { h.push(`<rect x="40" y="168" width="18" height="50" rx="7" fill="${bottom}"/><rect x="62" y="168" width="18" height="50" rx="7" fill="${bottom}"/>
    <rect x="58" y="168" width="4" height="22" fill="${shade(bottom,.75)}"/>
    <ellipse cx="47" cy="219" rx="12" ry="6" fill="${mode==='gang'?'#111':'#fff'}"/><ellipse cx="73" cy="219" rx="12" ry="6" fill="${mode==='gang'?'#111':'#fff'}"/>`); }
  // bras (derrière le buste)
  const sl=kind==='uni'||dress?skin:top;
  h.push(`<rect x="22" y="110" width="16" height="56" rx="8" fill="${sl}" transform="rotate(10 30 112)"/><rect x="82" y="110" width="16" height="56" rx="8" fill="${sl}" transform="rotate(-10 90 112)"/>
    <circle cx="25" cy="166" r="8" fill="${skin}"/><circle cx="95" cy="166" r="8" fill="${skin}"/>`);
  // buste
  if(dress) h.push(`<path d="M40 104h40l14 82q-34 10-68 0z" fill="${topFill}"/><path d="M40 104h40l14 82q-34 10-68 0z" fill="url(#${id}s)" opacity=".6"/>`);
  else h.push(`<rect x="34" y="100" width="52" height="76" rx="18" fill="${topFill}"/><rect x="34" y="100" width="52" height="76" rx="18" fill="url(#${id}s)" opacity=".6"/>`);
  if(kind==='veste') h.push(`<path d="M52 100l8 34 8-34z" fill="#fff"/><path d="M56 104l4 22 4-22z" fill="${mode==='gang'?'#ff2fb3':'#1ff4ff'}"/>
    <path d="M44 100l14 40-6 2-14-30z" fill="${shade(top,.82)}"/><path d="M76 100l-14 40 6 2 14-30z" fill="${shade(top,.82)}"/>`);
  if(kind==='zip') h.push(`<rect x="58.5" y="104" width="3" height="70" fill="#d8d8d8"/><path d="M40 100q20 14 40 0" stroke="${shade(top,.6)}" stroke-width="6" fill="none"/>`);
  if(kind==='uni') h.push(`<path d="M34 112q0-12 10-12h4v20zM86 112q0-12-10-12h-4v20z" fill="${skin}"/>`);
  if(chain) h.push(`<path d="M46 102q14 22 28 0" stroke="#ffd23f" stroke-width="3.5" fill="none" stroke-dasharray="3 2"/><circle cx="60" cy="122" r="4" fill="#ffd23f"/>`);
  // cou + tête
  h.push(`<rect x="52" y="92" width="16" height="14" rx="5" fill="${shade(skin,.9)}"/>`);
  {
    // visage dessiné
    let hs=r()*3|0; if(fem===true) hs=1; else if(fem===false&&hs===1) hs=0;
    h.push(`<circle cx="60" cy="62" r="38" fill="${skin}"/>`);
    if(hs===0) h.push(`<path d="M22 60q0-40 38-40t38 40q-8-18-38-20q-30 2-38 20z" fill="${hair}"/>`);
    if(hs===1) h.push(`<path d="M22 66q-4-46 38-46t38 46q-2-10-6-14q-10-8-32-8t-32 8q-4 4-6 14z" fill="${hair}"/><path d="M22 60q-6 30 6 44l6-30zM98 60q6 30-6 44l-6-30z" fill="${hair}"/>`);
    if(hs===2) h.push(`<path d="M24 50q4-28 36-30q32 2 36 30q-14-14-36-14t-36 14z" fill="${hair}"/>`);
    h.push(`<circle cx="46" cy="66" r="5" fill="#1a1a1a"/><circle cx="74" cy="66" r="5" fill="#1a1a1a"/><circle cx="47.5" cy="64.5" r="1.6" fill="#fff"/><circle cx="75.5" cy="64.5" r="1.6" fill="#fff"/>
      <circle cx="40" cy="78" r="5" fill="#ff6f91" opacity=".35"/><circle cx="80" cy="78" r="5" fill="#ff6f91" opacity=".35"/>
      <path d="M52 82q8 7 16 0" stroke="#5a2e1a" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    if(glasses) h.push(`<rect x="34" y="58" width="22" height="13" rx="5" fill="#111"/><rect x="64" y="58" width="22" height="13" rx="5" fill="#111"/><rect x="55" y="61" width="10" height="3" fill="#111"/>
      <rect x="37" y="60" width="8" height="3" rx="1.5" fill="${mode==='gang'?'#ffd23f':'#1ff4ff'}" opacity=".8"/><rect x="67" y="60" width="8" height="3" rx="1.5" fill="${mode==='gang'?'#ffd23f':'#1ff4ff'}" opacity=".8"/>`);
    h.push(`<circle cx="60" cy="62" r="38" fill="url(#${id}s)"/>`);
  }
  // photo de profil par-dessus (si elle ne charge pas, le visage dessiné reste)
  if(o.avatar) h.push(`<g><circle cx="60" cy="62" r="40" fill="${hair}"/><image href="${esc(o.avatar)}" x="22" y="24" width="76" height="76" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}c)" onerror="this.parentNode.remove()"/>
      <circle cx="60" cy="62" r="38" fill="none" stroke="#fff" stroke-width="4"/></g>`);
  // reflet « vinyle » sur la tête
  h.push(`<ellipse cx="44" cy="34" rx="12" ry="6" fill="#fff" opacity=".35" transform="rotate(-30 44 34)"/>`);
  if(hat){ const hc=mode==='gang'?'#111':pick(r,['#fff','#ffd23f','#ff2fb3']);
    h.push(mode==='gang'?`<path d="M26 36q4-22 34-22t34 22z" fill="${hc}"/><path d="M60 36h46q2 6-6 6H60z" fill="${hc}"/><rect x="26" y="32" width="68" height="5" fill="#ff2fb3"/>`
      :`<ellipse cx="60" cy="30" rx="50" ry="9" fill="${hc}"/><path d="M34 30q2-22 26-22t26 22z" fill="${hc}"/><rect x="34" y="24" width="52" height="6" fill="${mode==='gang'?'#ff2fb3':'#1ff4ff'}"/>`); }
  h.push('</svg>');
  return h.join('');
}

/* Le videur en figurine (viewBox 230 x 420). La photo du « videur » remplaçant va sur la tête (#bossFace). */
function videur(mode){
  const gang=mode==='gang', jk=gang?'#1d1d26':'#ff2fb3', tie=gang?'#ff2fb3':'#1ff4ff', skin='#8a5a3c';
  return `<defs><radialGradient id="vds" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>
    <linearGradient id="vdb" x1="0" x2="1"><stop offset="0" stop-color="#5a4210"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#5a4210"/></linearGradient></defs>
  <ellipse cx="115" cy="404" rx="104" ry="15" fill="#000" opacity=".4"/>
  <path d="M15 382v16a100 15 0 0 0 200 0v-16z" fill="url(#vdb)"/><ellipse cx="115" cy="382" rx="100" ry="15" fill="#ffe27a"/>
  <text x="115" y="404" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#3a2a05">${gang?'LE CHEF':'SÉCURITÉ'}</text>
  <rect x="62" y="290" width="44" height="90" rx="14" fill="#15151c"/><rect x="124" y="290" width="44" height="90" rx="14" fill="#15151c"/>
  <ellipse cx="84" cy="380" rx="28" ry="11" fill="#050505"/><ellipse cx="146" cy="380" rx="28" ry="11" fill="#050505"/>
  <rect class="jk" x="8" y="128" width="46" height="150" rx="23" fill="${jk}" transform="rotate(8 31 130)"/><rect class="jk" x="176" y="128" width="46" height="150" rx="23" fill="${jk}" transform="rotate(-8 199 130)"/>
  <circle cx="22" cy="280" r="20" fill="${skin}"/><circle cx="208" cy="280" r="20" fill="${skin}"/>
  <rect class="jk" x="36" y="112" width="158" height="190" rx="50" fill="${jk}"/><rect x="36" y="112" width="158" height="190" rx="50" fill="url(#vds)"/>
  <path d="M92 112l23 86 23-86z" fill="#fff"/><path d="M106 118l9 66 9-66z" fill="${tie}"/>
  <path d="M60 116l46 96-12 6-40-74zM170 116l-46 96 12 6 40-74z" fill="#0004"/>
  <circle cx="115" cy="226" r="4" fill="#ffd23f"/><circle cx="115" cy="252" r="4" fill="#ffd23f"/>
  <rect x="146" y="150" width="30" height="20" rx="4" fill="#ffd23f"/><text x="161" y="164" text-anchor="middle" font-family="Arial" font-weight="700" font-size="10" fill="#111">STAFF</text>
  <path d="M164 70q26 6 22 40" stroke="#111" stroke-width="4" fill="none"/><circle cx="168" cy="68" r="7" fill="#111"/>
  <rect x="98" y="96" width="34" height="22" rx="8" fill="#7a4e33"/>
  <circle cx="115" cy="57" r="53" fill="${skin}"/>
  <path d="M64 44q2-40 51-42q49 2 51 42q-20-18-51-18t-51 18z" fill="#1a1210"/>
  <rect x="68" y="48" width="42" height="24" rx="9" fill="#0b0b0f"/><rect x="120" y="48" width="42" height="24" rx="9" fill="#0b0b0f"/><rect x="108" y="54" width="14" height="5" fill="#0b0b0f"/>
  <rect x="74" y="52" width="16" height="5" rx="2.5" fill="${tie}" opacity=".8"/><rect x="126" y="52" width="16" height="5" rx="2.5" fill="${tie}" opacity=".8"/>
  <path d="M98 92q17 8 34 0" stroke="#3b2417" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M100 82q15 4 30 0" stroke="#3b2417" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
  <circle cx="115" cy="57" r="53" fill="url(#vds)"/><ellipse cx="88" cy="22" rx="16" ry="7" fill="#fff" opacity=".3" transform="rotate(-28 88 22)"/>`;
}


/* Personnage « réaliste » (proportions adultes, ombrages) pour les personnages Deepman / Deepgirl.
   viewBox 120 x 250, pieds en bas. o = {seed, fem:true|false, mode} */
function perso(o){
  o=o||{}; const seed=o.seed||'x', r=rng(seed+'|perso'), fem=!!o.fem, gang=o.mode==='gang';
  const id='q'+(hash(seed)%1e9)+'_'+(Math.random()*1e6|0);
  const skin=pick(r,SKIN), sk2=shade(skin,.78), hair=pick(r,['#1b1210','#2e1a10','#5a3216','#8a5a2b','#c98d3a','#e6c36b','#3b2417']);
  const lips=fem?pick(r,['#c2185b','#d81b60','#b03a48','#e0566e']):shade(skin,.7);
  const shades=r()<(gang?.6:.4), chain=r()<(gang?.8:.3);
  const MEN=gang?[['#1d1d26','#2b2b3a','cuir'],['#3e2a1e','#1d1d26','cuir'],['#26262e','#26262e','costume'],['#f5f0e6','#3a5a8a','debardeur'],['#7a1f2b','#15151c','chemise']]
              :[['#ffb3d9','#ffb3d9','costume'],['#9ee8ff','#9ee8ff','costume'],['#f5f0e6','#f5f0e6','costume'],['#ff8a3d','#f5f0e6','chemise'],['#1ff4ff','#ffffff','chemise'],['#b388ff','#2b2b3a','chemise']];
  const WOM=gang?[['#15151c','cuir'],['#7a1f2b','robe'],['#1d1d26','robe']]:[['#ff2fb3','robe'],['#ffd23f','robe'],['#d32f2f','robe'],['#7c4dff','combi'],['#1ff4ff','robe']];
  const h=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 250" class="fig perso">`,
  `<defs><linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
   <radialGradient id="${id}f" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${shade(skin,1.08)}"/><stop offset=".7" stop-color="${skin}"/><stop offset="1" stop-color="${sk2}"/></radialGradient></defs>`,
  `<ellipse cx="60" cy="244" rx="30" ry="5" fill="#000" opacity=".45"/>`];
  const L=`url(#${id}l)`;
  if(fem && !(gang&&r()<.3)){ // cheveux longs derrière
    h.push(`<path d="M41 34q-4 34 2 62q17 8 34 0q6-28 2-62z" fill="${hair}"/>`); }
  if(fem){
    const [col,kind]=pick(r,WOM);
    // jambes + talons
    h.push(`<path d="M50 160l-2 74h7l3-74zM66 160l2 74h-7l-3-74z" fill="${kind==='combi'?col:skin}"/><path d="M50 160l-2 74h7l3-74zM66 160l2 74h-7l-3-74z" fill="${L}"/>`);
    h.push(`<path d="M45 234h12l1 6h-14zM60 234h12l2 6h-14z" fill="${pick(r,['#111','#c9a227','#ff2fb3','#fff'])}"/>`);
    // bras
    h.push(`<path d="M42 70q-8 4-9 30l-2 34q3 4 6 0l4-32 5-22z" fill="${skin}"/><path d="M78 70q8 4 9 30l2 34q-3 4-6 0l-4-32-5-22z" fill="${skin}"/>`);
    // robe / tenue
    if(kind==='cuir') h.push(`<path d="M44 68q16-6 32 0l2 56H42z" fill="${col}"/><path d="M42 122h36l4 42H38z" fill="#2b2b3a"/><path d="M42 68l-8 6-2 40 8 2zM78 68l8 6 2 40-8 2z" fill="${col}"/>`);
    else if(kind==='combi') h.push(`<path d="M44 68q16-6 32 0l3 60-4 34H45l-4-34z" fill="${col}"/><rect x="42" y="118" width="36" height="5" fill="#ffd23f"/>`);
    else h.push(`<path d="M45 66q15-4 30 0l3 50 10 48q-28 8-56 0l10-48z" fill="${col}"/>`);
    h.push(`<path d="M45 66q15-4 30 0l3 50 10 48q-28 8-56 0l10-48z" fill="${L}" opacity="${kind==='robe'?1:.6}"/>`);
    if(kind==='robe') for(let i=0;i<14;i++) h.push(`<circle cx="${42+r()*36|0}" cy="${70+r()*90|0}" r="1.1" fill="#fff" opacity=".7"/>`);
  } else {
    const [top,bot,kind]=pick(r,MEN);
    // jambes + chaussures
    h.push(`<path d="M44 128l1 106h13l2-90 2 90h13l1-106z" fill="${bot}"/><path d="M44 128l1 106h13l2-90 2 90h13l1-106z" fill="${L}"/>`);
    h.push(`<path d="M43 233h16v7H40q0-6 3-7zM61 233h16q3 1 3 7H61z" fill="${kind==='costume'&&top==='#f5f0e6'?'#f5f0e6':'#1a1a1a'}"/>`);
    // bras (manches)
    const sl=kind==='debardeur'?skin:top;
    h.push(`<path d="M38 66q-8 4-9 30l-2 36q4 5 8 0l3-34 6-24z" fill="${sl}"/><path d="M82 66q8 4 9 30l2 36q-4 5-8 0l-3-34-6-24z" fill="${sl}"/>`);
    h.push(`<circle cx="31" cy="135" r="5" fill="${skin}"/><circle cx="89" cy="135" r="5" fill="${skin}"/>`);
    // torse
    h.push(`<path d="M40 64q20-8 40 0l-2 66H42z" fill="${top}"/>`);
    if(kind==='costume') h.push(`<path d="M54 62l6 30 6-30z" fill="${gang?'#fff':pick(r,['#fff','#1ff4ff','#111'])}"/><path d="M50 62l10 40-6 2-8-38zM70 62l-10 40 6 2 8-38z" fill="${shade(top,.82)}"/>`);
    if(kind==='chemise') for(let i=0;i<10;i++) h.push(`<circle cx="${44+r()*32|0}" cy="${70+r()*56|0}" r="2.4" fill="#fff" opacity=".55"/>`);
    if(kind==='cuir') h.push(`<path d="M60 62v68" stroke="#888" stroke-width="1.5"/><path d="M50 62l8 18-4 2zM70 62l-8 18 4 2z" fill="${shade(top,1.4)}"/>`);
    if(kind==='debardeur') h.push(`<path d="M50 62q10 10 20 0" fill="${skin}"/>`);
    h.push(`<path d="M40 64q20-8 40 0l-2 66H42z" fill="${L}"/><rect x="42" y="124" width="36" height="5" fill="#111" opacity=".7"/>`);
  }
  // cou + tête
  h.push(`<path d="M54 50h12v14q-6 4-12 0z" fill="${sk2}"/>`);
  h.push(`<ellipse cx="60" cy="38" rx="13.5" ry="16.5" fill="url(#${id}f)"/>`);
  h.push(`<ellipse cx="46.5" cy="40" rx="2.2" ry="3.6" fill="${sk2}"/><ellipse cx="73.5" cy="40" rx="2.2" ry="3.6" fill="${sk2}"/>`);
  if(shades) h.push(`<path d="M48 34h10l-1 6q-4 2-8 0zM62 34h10l-1 6q-4 2-8 0z" fill="#0b0b0f"/><path d="M58 35h4" stroke="#0b0b0f" stroke-width="1.5"/>`);
  else h.push(`<path d="M49 32q4-2 8 0M63 32q4-2 8 0" stroke="${shade(hair,.8)}" stroke-width="1.4" fill="none"/><ellipse cx="53.5" cy="37" rx="2.4" ry="1.5" fill="#fff"/><ellipse cx="66.5" cy="37" rx="2.4" ry="1.5" fill="#fff"/><circle cx="53.6" cy="37" r="1.2" fill="#2a1a10"/><circle cx="66.6" cy="37" r="1.2" fill="#2a1a10"/>`);
  h.push(`<path d="M60 38q-1 6-2 8q2 1 4 0" stroke="${sk2}" stroke-width="1.1" fill="none"/>`);
  h.push(fem?`<path d="M55.5 49q4.5-2 9 0q-4.5 3.5-9 0z" fill="${lips}"/>`:`<path d="M56 49.5q4 1.5 8 0" stroke="${lips}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
  if(!fem&&r()<.4) h.push(`<path d="M50 44q10 16 20 0q-2 12-10 12t-10-12z" fill="${hair}" opacity=".75"/>`);
  // cheveux devant
  h.push(fem?`<path d="M46 40q-2-20 14-22q16 2 14 22q-4-12-14-14q-8 2-14 14z" fill="${hair}"/>`
            :pick(r,[`<path d="M46.5 34q0-14 13.5-14t13.5 14q-4-8-13.5-8t-13.5 8z" fill="${hair}"/>`,`<path d="M46 36q-2-18 14-18q16 0 14 18q-2-6-6-8q-8 4-16 0q-4 2-6 8z" fill="${hair}"/>`,`<path d="M47 30q2-10 13-10t13 10z" fill="${hair}"/>`]));
  if(chain) h.push(`<path d="M52 62q8 10 16 0" stroke="#ffd23f" stroke-width="1.8" fill="none"/>`);
  if(fem) h.push(`<circle cx="46.5" cy="46" r="2" fill="none" stroke="#ffd23f" stroke-width="1"/><circle cx="73.5" cy="46" r="2" fill="none" stroke="#ffd23f" stroke-width="1"/>`);
  h.push('</svg>'); return h.join('');
}

window.FIGURINE={svg,videur,perso,hash};
})();
