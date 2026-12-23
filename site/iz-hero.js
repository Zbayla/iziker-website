(()=>{
if(window.__izHero)return;window.__izHero=1;
const R=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=!!window.__FINE||matchMedia('(hover:hover) and (pointer:fine)').matches;
const SVG=`<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 617.9 440"><g class="tile" transform="translate(168.9,0)"><rect width="200" height="200" rx="46" fill="#D4AF37"/><path transform="translate(30.4,147.2)" d="M6.2 -55.8H33.6V0.0H6.2ZM132.2 -38.7 81.9 -17.1H132.9V0.0H44.4V-17.1L94.3 -38.7H44.4V-55.8H132.2Z" fill="#0B0B0B"/><rect x="35.0" y="52.7" width="55.1" height="30.6" rx="15.3" fill="#0B0B0B"/><circle class="knob" cx="74.8" cy="68.0" r="10.4" fill="#34C759"/></g><g transform="translate(-7.5,347.0)" fill="#F4F2EE"><path class="lt" d="M42.6 -103.0V-82.3H7.5V-103.0ZM8.5 -67.6H41.6V0.0H8.5Z"/><path class="lt" d="M162.0 -46.9 101.1 -20.7H162.8V0.0H55.7V-20.7L116.1 -46.9H55.7V-67.6H162.0Z"/><path class="lt" d="M211.0 -103.0V-82.3H175.9V-103.0ZM176.9 -67.6H210.0V0.0H176.9Z"/><path class="lt" d="M223.4 -95.2H256.5V0.0H223.4ZM340.4 -67.6 298.0 -38.2 345.1 0.0H303.1L257.0 -38.5L296.5 -67.6Z"/><path class="lt" d="M435.6 -24.2H468.2Q466.9 -16.2 460.2 -10.3Q453.6 -4.4 440.8 -1.1Q428.0 2.0 408.3 2.0Q387.5 2.0 372.3 -1.2Q357.2 -4.5 349.1 -12.4Q340.9 -20.2 340.9 -33.6Q340.9 -46.9 348.9 -54.8Q356.8 -62.7 371.9 -66.2Q386.9 -69.6 408.3 -69.6Q429.3 -69.6 442.7 -65.9Q456.0 -62.2 462.4 -53.8Q468.7 -45.5 468.5 -31.3H374.6Q375.3 -27.7 378.6 -24.7Q381.8 -21.6 388.6 -19.8Q395.5 -17.9 406.9 -17.9Q418.8 -17.9 426.4 -19.5Q434.1 -21.2 435.6 -24.2ZM406.9 -49.6Q392.3 -49.6 384.6 -46.5Q377.0 -43.3 375.6 -40.1H436.3Q435.3 -43.7 428.6 -46.7Q421.8 -49.6 406.9 -49.6Z"/><path class="lt" d="M476.7 -67.6H509.9V-44.1Q510.1 -44.8 510.4 -45.5Q512.2 -49.4 515.2 -53.6Q518.3 -57.8 522.7 -61.4Q527.1 -65.1 532.8 -67.4Q538.6 -69.6 545.5 -69.6V-42.0Q536.5 -42.0 529.0 -40.4Q521.6 -38.7 516.3 -36.5Q512.3 -34.7 509.9 -33.1V0.0H476.7Z"/></g></svg>`,SVGB=`<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 617.9 440"><g class="tile" transform="translate(168.9,0)"><rect width="200" height="200" rx="46" fill="#2A2A2E" stroke="rgba(244,242,238,.14)" stroke-width="1.5"/><path transform="translate(30.4,147.2)" d="M6.2 -55.8H33.6V0.0H6.2ZM132.2 -38.7 81.9 -17.1H132.9V0.0H44.4V-17.1L94.3 -38.7H44.4V-55.8H132.2Z" fill="#F4F2EE"/><rect x="35.0" y="52.7" width="55.1" height="30.6" rx="15.3" fill="#F4F2EE"/><circle cx="74.8" cy="68.0" r="10.4" fill="#D4AF37"/></g><g transform="translate(-7.5,347.0)" fill="#F4F2EE"><path class="lt" d="M42.6 -103.0V-82.3H7.5V-103.0ZM8.5 -67.6H41.6V0.0H8.5Z"/><path class="lt" d="M162.0 -46.9 101.1 -20.7H162.8V0.0H55.7V-20.7L116.1 -46.9H55.7V-67.6H162.0Z"/><path class="lt" d="M211.0 -103.0V-82.3H175.9V-103.0ZM176.9 -67.6H210.0V0.0H176.9Z"/><path class="lt" d="M223.4 -95.2H256.5V0.0H223.4ZM340.4 -67.6 298.0 -38.2 345.1 0.0H303.1L257.0 -38.5L296.5 -67.6Z"/><path class="lt" d="M435.6 -24.2H468.2Q466.9 -16.2 460.2 -10.3Q453.6 -4.4 440.8 -1.1Q428.0 2.0 408.3 2.0Q387.5 2.0 372.3 -1.2Q357.2 -4.5 349.1 -12.4Q340.9 -20.2 340.9 -33.6Q340.9 -46.9 348.9 -54.8Q356.8 -62.7 371.9 -66.2Q386.9 -69.6 408.3 -69.6Q429.3 -69.6 442.7 -65.9Q456.0 -62.2 462.4 -53.8Q468.7 -45.5 468.5 -31.3H374.6Q375.3 -27.7 378.6 -24.7Q381.8 -21.6 388.6 -19.8Q395.5 -17.9 406.9 -17.9Q418.8 -17.9 426.4 -19.5Q434.1 -21.2 435.6 -24.2ZM406.9 -49.6Q392.3 -49.6 384.6 -46.5Q377.0 -43.3 375.6 -40.1H436.3Q435.3 -43.7 428.6 -46.7Q421.8 -49.6 406.9 -49.6Z"/><path class="lt" d="M476.7 -67.6H509.9V-44.1Q510.1 -44.8 510.4 -45.5Q512.2 -49.4 515.2 -53.6Q518.3 -57.8 522.7 -61.4Q527.1 -65.1 532.8 -67.4Q538.6 -69.6 545.5 -69.6V-42.0Q536.5 -42.0 529.0 -40.4Q521.6 -38.7 516.3 -36.5Q512.3 -34.7 509.9 -33.1V0.0H476.7Z"/></g></svg>`;
const MASK=`url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-40 -40 617.9 440'%3E%3Crect x='168.9' y='0' width='200' height='200' rx='46'/%3E%3C/svg%3E") center/100% 100% no-repeat`;
const css=`
#iz-vortex{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;transition:opacity .6s}
main#main,footer{position:relative;z-index:1}
#iz-stage{position:relative;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:110px 20px 70px;text-align:center;overflow:hidden}
#iz-stage.cur,#iz-stage.cur *{cursor:none}
#iz-stage .izs-logo{position:relative;width:min(460px,70vw);aspect-ratio:617.9/440;perspective:1000px;outline:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#iz-stage .izs-in{position:absolute;inset:0;will-change:transform}
#iz-stage .izs-base,#iz-stage .izs-lit{position:absolute;inset:0}
#iz-stage svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#iz-stage .lt{transform-box:fill-box;transform-origin:50% 100%}
#iz-stage .izs-lit{-webkit-mask-image:var(--m,radial-gradient(circle 0 at 50% 50%,#000,transparent));mask-image:var(--m,radial-gradient(circle 0 at 50% 50%,#000,transparent))}
#iz-stage .izs-logo.full .izs-lit{-webkit-mask-image:none;mask-image:none}
#iz-stage .izs-glow{position:absolute;left:0;top:0;width:520px;aspect-ratio:1;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(circle,rgba(212,175,55,.30),rgba(212,175,55,.08) 38%,rgba(212,175,55,0) 68%);pointer-events:none;opacity:0;transition:opacity .5s;will-change:transform}
#iz-stage .izs-logo.on .izs-glow{opacity:1}
#iz-stage .izs-spec{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at var(--sx,50%) var(--sy,30%),rgba(255,252,240,.75),rgba(255,240,200,.18) 14%,transparent 30%);-webkit-mask:${MASK};mask:${MASK};mix-blend-mode:soft-light;opacity:0;transition:opacity .4s}
#iz-stage .izs-logo.on .izs-spec,#iz-stage .izs-logo.full .izs-spec{opacity:1}
#iz-stage .izs-shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,246,214,.55) 48%,rgba(255,255,255,.9) 50%,rgba(255,246,214,.5) 52%,transparent 62%);background-size:260% 100%;background-position:120% 0;-webkit-mask:${MASK};mask:${MASK};mix-blend-mode:overlay;opacity:0}
#iz-stage .izs-logo.shine .izs-shine{animation:izShine 1.2s cubic-bezier(.45,0,.2,1)}
@keyframes izShine{0%{opacity:1;background-position:120% 0}100%{opacity:1;background-position:-20% 0}}
#iz-stage .izs-burst{position:absolute;left:50%;top:22.5%;width:46%;aspect-ratio:1;margin:-23% 0 0 -23%;border-radius:50%;border:1px solid rgba(212,175,55,.9);box-shadow:0 0 40px rgba(212,175,55,.35),inset 0 0 30px rgba(212,175,55,.25);pointer-events:none;opacity:0;transform:scale(.6)}
#iz-stage .izs-logo.boom .izs-burst{animation:izBoom .95s cubic-bezier(.16,1,.3,1)}
#iz-stage .izs-logo.boom .izs-burst+.izs-burst{animation-delay:.12s}
@keyframes izBoom{0%{opacity:.95;transform:scale(.6)}100%{opacity:0;transform:scale(2.6)}}
#iz-stage .knob{transition:transform .65s cubic-bezier(.34,1.45,.64,1),fill .35s;transform-box:fill-box;transform-origin:center}
#iz-stage .izs-logo:not(.sw) .izs-lit .knob{transform:translateX(-24.5px);fill:#6b6b70}
#iz-stage .izs-cap{font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:rgba(244,242,238,.55);transition:opacity .5s}
#iz-stage .izs-tag{font-size:clamp(17px,1.6vw,21px);color:rgba(244,242,238,.82);max-width:30em;margin:0}
#iz-stage .izs-tag b{color:#D4AF37;font-weight:600}
#iz-stage .izs-cue{position:absolute;bottom:26px;left:50%;translate:-50% 0;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:rgba(244,242,238,.5);text-decoration:none}
#iz-stage .izs-cue i{width:1px;height:36px;background:rgba(244,242,238,.2);position:relative;overflow:hidden}
#iz-stage .izs-cue i::after{content:'';position:absolute;left:0;top:-36px;width:1px;height:36px;background:#D4AF37;animation:izDrip 2.4s cubic-bezier(.6,0,.4,1) 3}
@keyframes izDrip{to{top:36px}}
#iz-stage .izs-fx{opacity:0;transform:translateY(18px);filter:blur(6px);animation:izIn 1.3s cubic-bezier(.22,1,.36,1) forwards;animation-delay:var(--d,0s)}
@keyframes izIn{to{opacity:1;transform:none;filter:none}}
#izc{position:fixed;left:0;top:0;z-index:60;pointer-events:none;opacity:0;transition:opacity .3s}
#izc.show{opacity:1}
#izc .d{position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;background:#D4AF37;will-change:transform}
#izc .r{position:absolute;left:-22px;top:-22px;width:44px;height:44px;will-change:transform}
#izc .r .s{position:absolute;inset:0}#izc .r i{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(244,242,238,.55);transition:transform .5s cubic-bezier(.22,1,.36,1),border-color .4s,background-color .4s}
#izc.lens .r i{transform:scale(2.3);border-color:rgba(212,175,55,.85);background:rgba(212,175,55,.06)}
#izc .r b{position:absolute;left:50%;top:50%;translate:-50% -50%;font:600 9px/1 system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#D4AF37;opacity:0;transition:opacity .3s;white-space:nowrap}
#izc.lens .r b{opacity:1}
@media (prefers-reduced-motion:reduce){#iz-stage .izs-fx{animation:none;opacity:1;transform:none;filter:none}#iz-stage .izs-cue i::after{animation:none}#iz-stage .knob{transition:fill .2s}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const hero=document.getElementById('home-01');if(!hero)return;
const stage=document.createElement('section');stage.id='iz-stage';stage.setAttribute('aria-label','iziker');
stage.innerHTML=`<div class="izs-logo izs-fx" style="--d:.15s" tabindex="0" role="button" aria-pressed="false" aria-label="iziker logo, switch on"><div class="izs-in"><span class="izs-glow"></span><div class="izs-base">${SVGB}</div><div class="izs-lit">${SVG}</div><span class="izs-spec"></span><span class="izs-shine"></span><span class="izs-burst"></span><span class="izs-burst"></span></div></div>
<p class="izs-tag izs-fx" style="--d:.45s">Websites that move. <b>Bookings on autopilot.</b></p>
<span class="izs-cap izs-fx" style="--d:.65s">${fine?'Move over the logo':'Tap the logo'}</span>
<a class="izs-cue" href="#home-01"><i></i>Scroll</a>`;
hero.parentNode.insertBefore(stage,hero);
const L=stage.querySelector('.izs-logo'),IN=stage.querySelector('.izs-in'),LIT=stage.querySelector('.izs-lit'),GLOW=stage.querySelector('.izs-glow'),cap=stage.querySelector('.izs-cap');
const letters=[0,1,2,3,4,5].map(i=>[...stage.querySelectorAll('.izs-base .lt')][i]).map((b,i)=>({els:[b,stage.querySelectorAll('.izs-lit .lt')[i]],y:0,v:0,s:1,cx:0,cy:0}));

/* critically damped spring, per axis: k = stiffness per frame^2 */
const sp=(o,t,k,dt,z=1)=>{const c=2*Math.sqrt(k)*z;o.v+=((t-o.x)*k-o.v*c)*dt;o.x+=o.v*dt};
const S=n=>({x:n,v:0});
const mag={x:S(0),y:S(0)},tilt={x:S(0),y:S(0)},rad=S(0);
const ring={x:S(-100),y:S(-100)};
let hover=false,locked=false,inStage=false,px=-9999,py=-9999,lpx=0,lpy=0,speed=0,box=null,trail=[],lastT=0;
const shine=()=>{L.classList.remove('shine');void L.offsetWidth;L.classList.add('shine')};
const boom=()=>{L.classList.remove('boom');void L.offsetWidth;L.classList.add('boom');window.__izPulse&&window.__izPulse()};
function measure(){box=L.getBoundingClientRect();for(const l of letters){const r=l.els[0].getBoundingClientRect();l.cx=r.left+r.width/2-box.left;l.cy=r.top+r.height/2-box.top}}
function setLock(v){locked=v;L.classList.toggle('full',v);L.classList.toggle('sw',v||hover);L.setAttribute('aria-pressed',v);L.setAttribute('aria-label',v?'iziker logo, switched on':'iziker logo, switch on');cur&&cur.querySelector('b')&&(cur.querySelector('b').textContent=v?'on':'click');if(v){shine();boom()}}

let cur=null;
if(R){L.addEventListener('click',()=>{locked=!locked;L.classList.toggle('full',locked);L.classList.toggle('sw',locked);L.setAttribute('aria-pressed',locked)})}
else if(fine){
  cur=document.createElement('div');cur.id='izc';cur.setAttribute('aria-hidden','true');cur.innerHTML='<span class="r"><span class="s"><i></i></span><b>click</b></span><span class="d"></span>';document.body.appendChild(cur);
  const D=cur.querySelector('.d'),RG=cur.querySelector('.r'),RS=cur.querySelector('.s');
  stage.classList.add('cur');
  stage.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;inStage=true;cur.classList.add('show');ring.x.x=e.clientX;ring.y.x=e.clientY});
  stage.addEventListener('pointerleave',()=>{inStage=false;cur.classList.remove('show')});
  addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;D.style.transform=`translate(${px}px,${py}px)`},{passive:true});
  L.addEventListener('pointerenter',()=>{hover=true;measure();L.classList.add('on','sw');cur.classList.add('lens');shine();cap.style.opacity=0});
  L.addEventListener('pointerleave',()=>{hover=false;L.classList.remove('on');if(!locked)L.classList.remove('sw');cur.classList.remove('lens')});
  L.addEventListener('click',()=>setLock(!locked));
  L.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setLock(!locked)}});
  L.addEventListener('focus',()=>{if(!hover)L.classList.add('sw','full')});L.addEventListener('blur',()=>{if(!locked){L.classList.remove('full');if(!hover)L.classList.remove('sw')}});
  addEventListener('resize',()=>hover&&measure());addEventListener('scroll',()=>{if(hover)measure()},{passive:true});
  window.__izLogo=function(dt,t){
    /* cursor ring: separate X/Y springs, stretched by velocity */
    sp(ring.x,px,.16,dt);sp(ring.y,py,.16,dt);
    const vx=ring.x.v,vy=ring.y.v,vel=Math.hypot(vx,vy),st=Math.min(vel/60,.38),ang=Math.atan2(vy,vx)*57.3;
    RG.style.transform=`translate(${ring.x.x.toFixed(1)}px,${ring.y.x.toFixed(1)}px)`;RS.style.transform=`rotate(${ang.toFixed(1)}deg) scale(${(1+st).toFixed(3)},${(1-st*.55).toFixed(3)})`;
    if(!box)measure();
    const b=L.getBoundingClientRect();box=b;
    const lx=px-b.left,ly=py-b.top,nx=lx/b.width-.5,ny=ly/b.height-.5;
    /* speed for trail size */
    const dx=px-lpx,dy=py-lpy,d=Math.hypot(dx,dy);speed+=(d/dt-speed)*.25;lpx=px;lpy=py;
    /* magnetic + tilt toward cursor while hovering */
    sp(mag.x,hover?nx*22:0,.08,dt);sp(mag.y,hover?ny*18:0,.08,dt);
    sp(tilt.x,hover?-ny*16:0,.1,dt);sp(tilt.y,hover?nx*20:0,.1,dt);
    IN.style.transform=`translate3d(${mag.x.x.toFixed(2)}px,${mag.y.x.toFixed(2)}px,0) rotateX(${tilt.x.x.toFixed(2)}deg) rotateY(${tilt.y.x.toFixed(2)}deg)`;
    GLOW.style.transform=`translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;
    L.style.setProperty('--sx',(nx*100+50).toFixed(1)+'%');L.style.setProperty('--sy',(ny*100+50).toFixed(1)+'%');
    /* liquid trail reveal */
    sp(rad,hover?Math.max(b.width*.26,110):0,.12,dt);
    if(hover&&d>9){trail.push({x:lx,y:ly,r:Math.min(95,48+speed*.9),a:0});if(trail.length>12)trail.shift()}
    for(const p of trail)p.a+=dt/48;trail=trail.filter(p=>p.a<1.15);
    if(!locked){
      const g=[];if(rad.x>1)g.push(`radial-gradient(circle ${rad.x.toFixed(0)}px at ${lx.toFixed(0)}px ${ly.toFixed(0)}px,#000 40%,rgba(0,0,0,.5) 65%,transparent)`);
      for(const p of trail){const k=1-p.a/1.15,r=p.r*(1-Math.pow(1-k,3))*(.6+.4*k);if(r>2)g.push(`radial-gradient(circle ${r.toFixed(0)}px at ${p.x.toFixed(0)}px ${p.y.toFixed(0)}px,rgba(0,0,0,${(k*.9).toFixed(2)}) 30%,transparent)`)}
      LIT.style.setProperty('--m',g.length?g.join(','):'radial-gradient(circle 0 at 50% 50%,#000,transparent)');
    }
    /* magnetic letters: lift by proximity */
    for(const l of letters){const ddx=lx-l.cx,ddy=ly-l.cy,f=(hover||inStage)?Math.exp(-(ddx*ddx+ddy*ddy)/(2*95*95)):0;
      const o={x:l.y,v:l.v};sp(o,-f*16,.14,dt,.75);l.y=o.x;l.v=o.v;const sc=1+(-l.y/16)*.07;
      const tr=`translateY(${l.y.toFixed(2)}px) scale(${sc.toFixed(3)})`;l.els[0].style.transform=tr;l.els[1].style.transform=tr}
  };
}else{
  L.addEventListener('click',()=>{const v=!locked;locked=v;L.classList.toggle('full',v);L.classList.toggle('sw',v);if(v){boom();shine()}L.setAttribute('aria-pressed',v)});
}

const cv=document.createElement('canvas');cv.id='iz-vortex';cv.setAttribute('aria-hidden','true');document.body.insertBefore(cv,document.body.firstChild);
const ctx=cv.getContext('2d');let W=0,H=0,dpr=1;
const N=innerWidth<760?520:1300,P=[];
function size(){dpr=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
size();addEventListener('resize',size);
const RMAX=()=>Math.hypot(W,H)*.62;
function spawn(p,init){p.a=Math.random()*Math.PI*2;p.r=init?Math.pow(Math.random(),.6)*RMAX():RMAX()*(.85+Math.random()*.25);p.s=.6+Math.random()*1.1;p.z=Math.random();p.g=Math.random()<.78;p.px=null;return p}
for(let i=0;i<N;i++)P.push(spawn({},true));
let cx=W/2,cy=H/2,tcx=cx,tcy=cy,vx=-9999,vy=-9999,run=false,t0=performance.now(),pull=0,pulse=0;
window.__izPulse=()=>{pulse=1};
addEventListener('pointermove',e=>{vx=e.clientX;vy=e.clientY},{passive:true});
document.addEventListener('pointerleave',()=>{vx=vy=-9999});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
let stageVis=true;new IntersectionObserver(e=>{stageVis=e[0].isIntersecting}).observe(stage);
function target(){const b=L.getBoundingClientRect();if(b.bottom>0){tcx=b.left+b.width/2;tcy=b.top+b.height*.32}else{tcx=W*.72;tcy=H*.45}
if(vx>-1000&&fine){tcx+=(vx-tcx)*.12;tcy+=(vy-tcy)*.12}
const sb=stage.getBoundingClientRect();cv.style.opacity=sb.bottom>H*.4?1:.38}
function frame(t){run=false;if(document.hidden)return;const dt=Math.min(40,t-t0)/16.6;t0=t;
if(stageVis&&window.__izLogo)window.__izLogo(dt,t);
target();cx+=(tcx-cx)*.06;cy+=(tcy-cy)*.06;
pull+=((L.classList.contains('on')||locked?1:0)-pull)*.05;pulse*=Math.pow(.94,dt);
const boost=1+pull*1.4+pulse*4;
ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
const rm=RMAX();
for(const p of P){const w=(.004+3.2/(p.r+70))*p.s*boost;p.a+=w*dt;p.r-=(.18+26/(p.r+40))*p.s*dt*(1+pull*2.2)-pulse*2.4*p.s*dt;
if(p.r<14||p.r>rm*1.15){spawn(p);continue}
const tilt=.52+p.z*.18;let x=cx+Math.cos(p.a)*p.r,y=cy+Math.sin(p.a)*p.r*tilt;
const dx=x-vx,dy=y-vy,d2=dx*dx+dy*dy;if(d2<16900){const d=Math.sqrt(d2)||1,f=(130-d)/130*26;x+=dx/d*f;y+=dy/d*f}
if(p.px!==null){const k=Math.min(1,p.r/rm),near=1-k,al=Math.min(1,(.12+near*.75)*(.45+p.z*.55)*(1+pulse*1.5));
ctx.strokeStyle=p.g?`rgba(212,175,55,${al.toFixed(3)})`:`rgba(244,242,238,${(al*.7).toFixed(3)})`;ctx.lineWidth=(.5+p.z*1.3)*(.6+near*.9);
ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(x,y);ctx.stroke()}
p.px=x;p.py=y}
const g=ctx.createRadialGradient(cx,cy,0,cx,cy,120+pull*60+pulse*200);g.addColorStop(0,`rgba(212,175,55,${(.10+pull*.12+pulse*.2).toFixed(3)})`);g.addColorStop(1,'rgba(212,175,55,0)');ctx.fillStyle=g;ctx.globalAlpha=.25;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
ctx.globalCompositeOperation='source-over';
if(!R)kick()}
function kick(){if(!run){run=true;requestAnimationFrame(frame)}}
kick();
})();
