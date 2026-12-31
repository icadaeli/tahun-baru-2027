const CONFIG = {
  year: 2027, month: 1, day: 1,
  title: 'Happy New Year', hi: 'Hai, ', fallback: 'kamu', suffix: '…',
  sender: 'Ica', for: 'Untuk ', until: 'Menuju ',
  lines: ['Selamat tahun baru!', 'Semoga 2027 kamu penuh hal baik,', 'sehat, dan banyak alasan untuk senyum.'],
  units: ['Hari', 'Jam', 'Menit', 'Detik'],
  open: 'Tap untuk buka', skip: 'Lewati', replay: 'Putar ulang',
  again: 'Ulang kembang api', share: 'Bagikan', mute: 'Bisukan suara',
  hint: 'Tap langit untuk menyalakan kembang api',
  copied: 'Link tersalin', copy: 'Salin link ini', offline: 'Buka dari link HTTPS untuk membagikan ucapan.',
  poster: 'Simpan preview.jpg', noAudio: 'Audio tidak tersedia di browser ini.',
  colors: {
    night:'#060720', ink:'#321637', sky:'#111348', violet:'#412383', mist:'#a254ba',
    horizon:'#fc91ba', far:'#4d3585', mid:'#241952', near:'#0d0a29',
    sea:'#271659', cream:'#fff6df', gold:'#ffda84', honey:'#ffb743',
    pink:'#ff75c4', cyan:'#75ecff', lilac:'#b6a1ff', white:'#ffffff',
    shade:'#06042375', amberGlow:'#ffac3d52', edge:'#fff1c848',
    pane:'#0b092ccf', glass:'#382368d9',
    foil:['#8c3b08','#ffd167','#fff6ba','#ed931e','#9a420c','#ffcb4e','#fff2b0','#c4670c'],
    silk:['#452080','#9950ed','#6023af','#321064']
  }
};

(() => {
'use strict';
const C = CONFIG, P = C.colors, $ = id => document.getElementById(id);
// Opsional. Perbarui salinan teks statis Open Graph bila CONFIG diedit.
if (typeof document === 'undefined') {
  if (typeof module !== 'undefined' && require.main === module) {
    const fs = require('node:fs');
    const file = require('node:path').join(__dirname, 'index.html');
    const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;')
      .replaceAll('>','&gt;').replaceAll('"','&quot;');
    const title = escape(C.title + ' ' + C.year);
    const desc = escape(C.lines.join(' '));
    const html = fs.readFileSync(file,'utf8')
      .replace(/<title>[^<]*<\/title>/, () => '<title>' + title + '</title>')
      .replace(/(property="og:(?:title|image:alt)" content=")[^"]*/g, (_,prefix) => prefix + title)
      .replace(/(property="og:description" content=")[^"]*/, (_,prefix) => prefix + desc);
    fs.writeFileSync(file,html);
  }
  return;
}
const query = new URLSearchParams(location.search);
const who = Array.from(query.get('to')?.trim() || C.fallback).slice(0, 42).join('');
const preview = query.get('preview') === 'midnight';
const target = +new Date(C.year, C.month - 1, C.day);
const media = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => media.matches;
const palette = [P.gold, P.pink, P.cyan, P.honey];
const tau = Math.PI * 2, rand = Math.random, sin = Math.sin, cos = Math.cos;
const clamp = n => Math.min(1, Math.max(0, n));
const ease = t => t * t * (3 - 2 * t);
const ctx = id => $(id).getContext('2d');
const fx = ctx('effects'), sky = ctx('sky'), city = ctx('city');
let W, H, sea, dpr, scale, time = 0, stars = [], ripples = [], lights = [];
let dx = 0, dy = 0, tx = 0, ty = 0;
for (const [key, value] of Object.entries(P)) {
  if (typeof value === 'string') document.documentElement.style.setProperty('--' + key, value);
}
function label(id, value) { $(id).querySelector('span').textContent = value; }
document.title = C.title + ' ' + C.year;
label('hello', C.hi);
$('hello').querySelector('em').textContent = who + C.suffix;
function fitName() {
  const g=ctx('gift');
  g.font='100px Georgia,serif';
  const ratio=g.measureText(C.hi).width/100;
  g.font='italic 100px Georgia,serif';
  const em=ratio+g.measureText(who+C.suffix).width/100+2.45;
  $('hello').style.fontSize=Math.max(23,Math.min(82,innerHeight*.08,innerWidth*.12,
    Math.min(700,innerWidth*.94)/em))+'px';
}
$('openLabel').textContent = query.has('poster') ? C.poster : C.open;
for (const id of ['skip','replay','again','share']) label(id, C[id]);
$('sound').setAttribute('aria-label', C.mute);
$('sound').title = C.mute;
$('until').textContent = C.until + C.year;
label('title', C.title);
$('title').querySelector('b').textContent = C.year;
$('dear').textContent = C.for + who;
$('from').textContent = C.sender;
const digits = document.querySelectorAll('#timer strong');
document.querySelectorAll('#timer small').forEach((el,i) => el.textContent = C.units[i]);

function gradient(g, colors) {
  colors.forEach((color,i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function linear(g,x,y,u,v,colors) {
  return gradient(g.createLinearGradient(x,y,u,v), colors);
}
function halo(g,x,y,r,c,a) {
  g.save();
  g.globalAlpha *= a;
  g.fillStyle = gradient(g.createRadialGradient(x,y,0,x,y,r), [c,c+'45',c+'00']);
  g.fillRect(x-r,y-r,r*2,r*2);
  g.restore();
}
function star(g,x,y,r,c) {
  g.fillStyle = c;
  g.beginPath();
  for (let i=0;i<8;i++) {
    const a=i*tau/8, d=i%2 ? .19*r : r;
    g.lineTo(x+cos(a)*d*.72,y+sin(a)*d);
  }
  g.fill();
}
function giftArt() {
  const g = ctx('gift');
  g.setTransform(2,0,0,2,0,0);
  g.clearRect(0,0,480,390);
  const foil = (x,y,u,v) => linear(g,x,y,u,v,P.foil);
  function shape(path,fill,edge=P.gold,width=1) {
    const p = new Path2D(path);
    g.fillStyle=fill; g.fill(p);
    if(edge) { g.strokeStyle=edge; g.lineWidth=width; g.stroke(p); }
    return p;
  }
  halo(g,240,205,192,P.honey,.32);
  g.save(); g.translate(240,332); g.scale(1,.135);
  halo(g,0,0,174,P.honey,.75);
  for(let j=0;j<3;j++) {
    g.strokeStyle=linear(g,-155,0,155,0,[P.gold+'00',P.gold,P.cream,P.honey,P.gold+'00']);
    g.lineWidth=1.8-j*.4;
    g.beginPath(); g.arc(0,0,110+j*24,.1+j,5.7+j); g.stroke();
  }
  g.restore();
  g.save(); g.translate(240,193); g.rotate(-.105); g.translate(-240,-193);
  g.lineJoin='round';
  const box=shape('M141 164L340 164V276Q340 281 334 282L264 308L145 281Q141 280 141 275Z',
    linear(g,157,150,262,307,P.silk),P.honey,1.6);
  shape('M264 171L340 162V278L264 308Z',linear(g,262,170,347,273,[P.near,P.silk[2],P.silk[3]]));
  g.save();g.clip(box);
  for(let i=0;i<1250;i++) {
    const x=140+rand()*200,y=182+rand()*122;
    g.globalAlpha=rand()*.82;
    if(i%42===0) star(g,x,y,rand()*5+2,P.gold);
    else {g.fillStyle=i%2?P.lilac:P.gold;g.fillRect(x,y,1,1);}
  }
  g.restore();
  shape('M142 169L338 161V193L263 221L142 191Z',P.shade,null);
  shape('M186 183L220 190V298L186 290Z',foil(182,220,225,220));
  shape('M293 188L316 178V287L293 296Z',foil(291,200,321,200));
  shape('M134 140L213 119L349 139L265 168Z',linear(g,156,127,294,162,P.silk));
  shape('M134 140L265 167V209L134 180Z',linear(g,203,147,193,201,P.silk),P.cream,1.6);
  shape('M265 167L349 139V179L265 209Z',linear(g,274,150,298,206,P.silk),P.gold,1.6);
  shape('M181 150L259 126L295 131L219 158V199L181 191Z',foil(178,150,227,155));
  shape('M179 128L201 122L323 147V188L294 199V157Z',foil(289,153,332,165));
  shape('M133 177L265 205L349 175V181L265 211L133 182Z',foil(134,168,349,176));
  for (const side of [1,-1]) {
    g.save();
    if(side<0) {g.translate(480,5);g.scale(-1,1);g.translate(0,-4);}
    shape('M240 129C184 108 171 124 149 143C124 167 119 199 82 187L98 207L83 220C142 231 145 160 184 151Q219 149 242 137Z',foil(126,136,173,194));
    shape('M238 128C197 43 136 43 139 99C141 135 193 144 238 135Z',foil(153,69,223,136),P.cream,1.3);
    shape('M231 129C193 98 144 81 147 107C153 131 198 139 231 129Z',
      linear(g,166,96,181,139,[P.foil[0],P.honey,P.foil[4],P.gold]));
    shape('M228 126C207 87 177 67 155 69C189 52 223 103 228 126Z',P.cream+'9c',null);
    g.restore();
  }
  shape('M218 121Q239 111 257 119L259 142Q237 150 219 142Z',foil(217,128,265,131));
  g.restore();
  g.globalCompositeOperation='lighter';
  for (let i=0;i<720;i++) {
    const a=rand()*tau,r=105+rand()*114;
    const x=240+r*cos(a),y=204+.79*r*sin(a);
    g.globalAlpha=rand()*(220-r)/115;
    if(i%21===0) {halo(g,x,y,17,P.honey,.75);star(g,x,y,4+rand()*10,P.cream);}
    else {g.fillStyle=P.gold; g.fillRect(x,y,rand()*2,rand()*2.4);}
  }
  g.globalAlpha=1;
  for(const [x,y] of [[128,151],[266,206],[310,69],[204,299],[359,239],[86,111],[398,172],[170,74]]) {
    halo(g,x,y,22,P.honey,.9);star(g,x,y,11,P.cream);
  }
  g.globalCompositeOperation='source-over';
}
giftArt();

function background() {
  sky.fillStyle=linear(sky,0,0,0,sea,[P.night,P.sky,P.violet,P.mist]);
  sky.fillRect(0,0,W,H);
  halo(sky,W*.48,H*.39,W*.48,P.night,.56);
  sky.save();
  sky.globalCompositeOperation='lighter';
  for (let i=0;i<220;i++) {
    const x=rand()*W, y=H*(.6-.42*x/W+(rand()-.5)*.26);
    halo(sky,x,y,(.035+rand()*.145)*scale,i%3?P.violet:P.pink,.019+rand()*.04);
  }
  for(let i=0;i<W*sea/380;i++) {
    sky.globalAlpha=.15+rand()*.66;
    sky.fillStyle=i%3?P.cream:P.lilac;
    const r=.3+rand()*1.2;
    sky.fillRect(rand()*W,rand()*sea,r,r);
  }
  sky.globalAlpha=1;
  stars=Array.from({length:Math.min(145,Math.round(W*H/4700))},(_,i) =>
    ({x:rand()*W,y:rand()*sea,r:i%6?1+rand()*2:3+rand()*4,a:rand()*tau}));
  for (const [u,v] of [[.18,.32],[.88,.21],[.77,.48]]) {
    const x=u*W,y=H*v,l=scale*.15;
    sky.fillStyle=linear(sky,x,y,x+l,y-l*.48,[P.cream+'ad',P.lilac+'00']);
    sky.beginPath();sky.moveTo(x,y);sky.lineTo(x+l,y-l*.48);sky.lineTo(x+2,y-2);sky.fill();
    halo(sky,x,y,6,P.cream,.5);
  }
  sky.restore();
  const g=city;
  g.fillStyle=linear(g,0,sea-H*.19,0,sea,[P.horizon+'00',P.horizon]);
  g.fillRect(0,sea-H*.19,W,H*.19);
  lights=[];ripples=[];
  for(let k=0;k<3;k++) {
    for(let x=-10;x<W+12;) {
      const w=(.015+rand()*.04)*scale, side=Math.abs(x/W-.5)*2;
      const h=scale*(.032+(.045+.14*side)*rand())*(1.3-k*.29);
      const y=sea-h;
      const col=[P.far,P.mid,P.near][k];
      g.fillStyle=col;
      g.fillRect(x,y,w,h+1);
      if(rand()<.52) {
        g.fillRect(x+w*.2,y-5,w*.6,6);
        g.fillRect(x+w*.5,y-17,1,15);
        g.fillStyle=P.pink;g.fillRect(x+w*.5,y-18,1.6,2);
      }
      g.fillStyle=P.lilac+'60';g.fillRect(x,y,1,h);
      const c=[P.gold,P.cream,P.lilac,P.cyan][Math.floor(rand()*4)];
      const step=3+k*1.25;
      for(let u=x+2;u<x+w-2;u+=step) for(let v=y+3;v<sea;v+=step+1) {
        if(rand()<.4) {
          g.globalAlpha=rand()*.7+.18;g.fillStyle=rand()<.35?P.gold:c;
          g.fillRect(u,v,step*.44,step*.48);
        }
      }
      g.globalAlpha=1;
      if(k===2) lights.push({x:x+w*.5,c});
      x+=w+rand()*3;
    }
  }
  for(const [u,f] of [[.112,1],[.848,.86]]) {
    const x=W*u,h=scale*.29*f,b=scale*.027;
    for(let i=0;i<5;i++) {
      const width=b*(1-i*.185),y=sea-h*(.55+i*.11);
      g.fillStyle=P.near;g.fillRect(x-width,y,width*2,sea-y);
      g.fillStyle=i%2?P.gold:P.lilac;g.fillRect(x-width,y,width*2,1.6);
      for(let j=-1;j<=1;j++) g.fillRect(x+width*.72*j,y+2,1,h*.093);
    }
    g.fillRect(x,sea-1.16*h,1,h*.19);
    halo(g,x,sea-h*1.16,7,P.gold,.7);
  }
  g.fillStyle=linear(g,0,sea,0,H,[P.sea,P.near,P.night]);
  g.fillRect(0,sea,W,H-sea);
  for(const {x,c} of lights) {
    halo(g,x,sea,5,c,.75);
    for(let i=0;i<48;i++) {
      const z=rand();
      ripples.push({x:x+(rand()-.5)*(6+z*28),y:sea+z*(H-sea),c,w:rand()*(4+z*16),a:rand()*(1-z)*.68});
    }
  }
  for (const p of ripples) {
    g.fillStyle=p.c;g.globalAlpha=p.a;g.fillRect(p.x,p.y,p.w,.9);
  }
  g.globalAlpha=1;
}
function resize() {
  W=innerWidth; H=innerHeight; sea=Math.round(.825*H);
  dpr=Math.min(2,devicePixelRatio||1);scale=Math.min(W,H);
  for(const g of [sky,city,fx]) {
    g.canvas.width=Math.round(W*dpr);g.canvas.height=Math.round(H*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
  }
  fitName();background();
  if (dust.length) form($('word').textContent);
}
function ambient(t) {
  fx.globalCompositeOperation='lighter';
  for (const s of stars) {
    fx.globalAlpha=.53+.41*sin(s.a+t*1.65);
    const x=s.x+dx*4,y=s.y+dy*3;
    if(s.r>3) halo(fx,x,y,2*s.r,P.lilac,.4);
    star(fx,x,y,s.r,P.cream);
  }
  if (state!=='intro' || time>1.3 || calm()) {
    for(let i=0;i<62;i++) {
      const x=W*((i*.618)%1)+sin(t*.5+i)*8, y=((i*.133+t*.028)%1)*H;
      fx.globalAlpha=.47+.38*sin(i+t*1.8);
      star(fx,x,y,i%5?1.7:3.3,P.gold);
    }
    for(let i=0;i<ripples.length;i+=7) {
      const p=ripples[i];fx.globalAlpha=p.a*(.55+.45*sin(i+t*2));
      fx.fillStyle=p.c;fx.fillRect(p.x+sin(i+t)*3,p.y,p.w,1.2);
    }
  }
  fx.globalAlpha=1;
}

// Audio dibuat saat interaksi pertama, termasuk noise untuk ledakan.
let audio, volume, noise, muted=false, noticeTimer;
function notice(text) {
  clearTimeout(noticeTimer);
  $('notice').textContent=text; $('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,3200);
}
function unlock() {
  if(muted) return;
  try {
    if(!audio) {
      audio=new (window.AudioContext || window.webkitAudioContext)();
      volume=audio.createGain(); volume.gain.value=.32; volume.connect(audio.destination);
      noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=rand()*2-1;
    }
    if(audio.state==='suspended') audio.resume().catch(()=>notice(C.noAudio));
  } catch { notice(C.noAudio); }
}
function sound(type) {
  if(!audio || !volume || !noise || muted || document.hidden) return;
  const t=audio.currentTime;
  function note(start,end,duration,level,delay=0) {
    const src=audio.createOscillator(), gain=audio.createGain(), at=t+delay;
    src.frequency.setValueAtTime(start,at);
    src.frequency.exponentialRampToValueAtTime(end,at+duration);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(level,at+.023);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    src.connect(gain).connect(volume);src.start(at);src.stop(at+duration);
  }
  if(type==='chime') { note(880,880,1.45,.22);note(1320,1320,1,.075,.065);return; }
  if(type==='up') {note(380,1560,.85,.09);return;}
  note(124,32,.76,.65);
  const src=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
  src.buffer=noise;
  filter.type='lowpass';filter.frequency.setValueAtTime(2300,t);
  filter.frequency.exponentialRampToValueAtTime(130,t+1.24);
  gain.gain.setValueAtTime(.8,t);gain.gain.exponentialRampToValueAtTime(.001,t+1.55);
  src.connect(filter).connect(gain).connect(volume);src.start();src.stop(t+1.57);
}
$('sound').onclick=()=>{
  muted=!muted;
  $('sound').setAttribute('aria-pressed',String(muted));
  unlock();
  if(volume) volume.gain.setTargetAtTime(muted?0:.32,audio.currentTime,.012);
  if(!muted) sound('chime');
};

// Teks diraster sekali tiap perubahan, lalu menjadi sasaran partikel.
let chunks=[], dust=[], morphAt=0, scatter=false, paper=[];
function form(text,burst=false) {
  $('word').textContent=text;
  $('word').dataset.dust='on';
  const mask=document.createElement('canvas');
  mask.width=960; mask.height=240;
  const m=mask.getContext('2d',{willReadFrequently:true});
  m.font='bold 194px Georgia, serif';m.textAlign='center';m.textBaseline='middle';
  m.fillText(text,480,118,944);
  const pixels=m.getImageData(0,0,960,240).data, points=[];
  for(let i=3;i<pixels.length;i+=4) if(pixels[i]>100) points.push(i>>2);
  if(!points.length) {dust=[];$('word').dataset.dust='off';return;}
  const factor=Math.min(W*.88/960,H*.24/240,Math.max(.45,W*.62/Math.max(1,m.measureText(text).width)));
  const size=Math.max(1.15,Math.min(4.5,5.1*factor));
  morphAt=time;scatter=burst;
  dust=Array.from({length:2400},(_,i)=>{
    const a=rand()*tau, r=scale*(.12+.6*rand()), p=points[Math.floor(rand()*points.length)];
    const x=dust[i]?.x??(W/2+scale*(rand()-.5)*.32);
    const y=dust[i]?.y??(H*.44+scale*(rand()-.5)*.32);
    return {x,y,sx:x,sy:y,u:cos(a)*r,v:sin(a)*r,
      ex:W/2+(p%960-480)*factor,ey:H*.405+(Math.floor(p/960)-120)*factor,
      s:size*(.58+.7*rand()),phase:a,c:i%4?P.gold:P.cream};
  });
}
function breakGift() {
  const box=$('gift').getBoundingClientRect();
  chunks=[];
  for(let j=0;j<13;j++) for(let i=0;i<16;i++) {
    const a=rand()*tau, v=scale*(.13+.36*rand());
    chunks.push({i,j,x:box.left+i*box.width/16,y:box.top+j*box.height/13,
      w:box.width/16,h:box.height/13,u:cos(a)*v,v:sin(a)*v});
  }
}
function drawDust() {
  const z=clamp((time-morphAt)/.56);
  if(chunks.length && z<1) {
    fx.globalAlpha=1-z;
    for(const b of chunks) {
      fx.drawImage($('gift'),b.i*60,b.j*60,60,60,b.x+b.u*z,b.y+b.v*z,b.w*(1-z),b.h*(1-z));
    }
    fx.globalAlpha=1;
  } else chunks=[];
  const f=clamp((time-morphAt)/(scatter?2.35:1.6));
  for(const p of dust) {
    const progress=clamp(f*1.16-p.phase*.024);
    const v=ease(progress), sweep=scatter?sin(Math.PI*Math.pow(progress,.56)):.11*sin(Math.PI*progress);
    p.x=p.sx+(p.ex-p.sx)*v+p.u*sweep;
    p.y=p.sy+(p.ey-p.sy)*v+p.v*sweep;
    fx.fillStyle=p.c;fx.globalAlpha=.7+.28*sin(p.phase+time*2.4);
    fx.fillRect(p.x,p.y,p.s,p.s);
  }
  fx.globalAlpha=1;
}
function confetti() {
  paper=Array.from({length:110},(_,i)=>({
    x:W*.5,y:H*.43,vx:(rand()-.5)*scale*1.52,vy:-rand()*scale*.95,
    phase:rand()*tau,c:palette[i%4],life:2.4+rand()
  }));
}
function drawPaper(dt) {
  for(const p of paper) {
    p.life-=dt;p.vy+=dt*scale*.72;p.vx*=Math.exp(-dt);
    p.x+=dt*p.vx;p.y+=dt*p.vy;
    fx.save();fx.translate(p.x,p.y);fx.rotate(time*3+p.phase);
    fx.fillStyle=p.c;fx.globalAlpha=clamp(p.life);
    fx.fillRect(-2,-4,4*cos(time*4+p.phase),8);fx.restore();
  }
  paper=paper.filter(p=>p.life>0 && p.y<H+10);
}

// Maksimal satu ledakan tiap 380 ms, tanpa kilatan layar penuh.
let rockets=[], sparks=[], blooms=[], lastShot=-2, lastBoom=-2, showAt=-100, cue=0;
const sequence=[
  [0,.2,.28,0,2],[.63,.78,.31,1,1],[1.35,.48,.16,0,0],
  [2.4,.23,.36,2,1],[3.25,.79,.24,0,2],[4.3,.5,.2,3,0],
  [5.8,.16,.24,1,0],[6.4,.83,.31,2,1],[7.45,.54,.18,3,0]
];
function launch(x,y,kind,color) {
  if(calm() || time-lastShot<.38 || rockets.length>=4) return;
  lastShot=time;
  rockets.push({x,y,kind,color,start:time,base:x+scale*(rand()-.5)*.36});
  sound('up');
}
function pathPoint(kind,a,r) {
  if(kind===2) return [sin(a)**3,-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16];
  const radius=kind===1?1:kind===3?.64+.5*r:Math.sqrt(r);
  return [cos(a)*radius,sin(a)*radius*(kind===3?.72:1)];
}
function explode(b) {
  lastBoom=time;
  sound('boom');
  blooms.push({x:b.x,y:b.y,c:b.color,age:0});
  const willow=b.kind===3, count=willow?155:108, size=scale*(willow?.49:.36);
  if(sparks.length+count>760) sparks.splice(0,sparks.length+count-760);
  for(let i=0;i<count;i++) {
    const [u,v]=pathPoint(b.kind,i*tau/count,rand());
    const ttl=(willow?2.55:1.3)+rand()*.6;
    sparks.push({x:b.x,y:b.y,vx:u*size,vy:v*size,life:ttl,ttl,
      c:i%7?b.color:P.cream,willow,history:[]});
  }
}
function stroke(g,x,y,u,v,color,width) {
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function drawFire(dt) {
  const entry=sequence[cue];
  if(entry && showAt>=0 && time-showAt>=entry[0] && time-lastShot>=.38) {
    launch(W*entry[1],H*entry[2],entry[3],palette[entry[4]]);cue++;
  }
  rockets=rockets.filter(b=>{
    const p=clamp((time-b.start)/.78);
    if(p===1 && time-lastBoom>=.38) {explode(b);return false;}
    const x=b.base+(b.x-b.base)*p, y=b.y+(sea-b.y)*(1-p)**1.6;
    const q=Math.max(0,p-.21), u=b.base+(b.x-b.base)*q, v=b.y+(sea-b.y)*(1-q)**1.6;
    stroke(fx,x,y,u,v,linear(fx,x,y,u,v,[P.cream,b.color+'00']),2);
    halo(fx,x,y,10,b.color,.85);star(fx,x,y,4,P.cream);return true;
  });
  for(const b of blooms) {
    b.age+=dt;
    const f=clamp(1-b.age/2);
    halo(fx,b.x,b.y,scale*.31,b.c,.28*f);
    halo(fx,b.x,sea,scale*.26,b.c,.32*f);
    fx.fillStyle=b.c;
    for(let i=0;i<45;i++) {
      const z=i/45;
      fx.globalAlpha=f*(1-z)*.5;
      fx.fillRect(b.x+scale*(.044*sin(i*32+time*2)-.035),sea+z*(H-sea),scale*(.04+.045*cos(i)),1.6);
    }
    fx.globalAlpha=1;
  }
  blooms=blooms.filter(b=>b.age<2);
  const drag=Math.exp(-1.1*dt);
  for(const s of sparks) {
    s.life-=dt;
    const tail=s.history;
    tail.push(s.x,s.y);
    if(tail.length>(s.willow?42:12)) tail.splice(0,2);
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    s.vx*=drag;s.vy=s.vy*drag+scale*(s.willow?.22:.155)*dt;
    const a=clamp(s.life/s.ttl);
    fx.globalAlpha=.8*a;
    stroke(fx,tail[0],tail[1],s.x,s.y,s.c,s.willow?1.65:1.2);
    fx.globalAlpha=.16*a;fx.fillStyle=s.c;fx.fillRect(s.x-3,s.y-3,6,6);
    fx.globalAlpha=Math.sqrt(a);fx.fillRect(s.x-1,s.y-1,2.4,2.4);
  }
  sparks=sparks.filter(s=>s.life>0 && s.y<H+5);
  fx.globalAlpha=1;
}
function fireShow() {
  if(calm()) {
    if(time-lastShot<.4) return;
    lastShot=time;
    blooms=[{x:.25*W,y:.25*H,c:P.gold,age:0},{x:.76*W,y:.34*H,c:P.pink,age:0}];
    sound('chime');return;
  }
  showAt=time;cue=0;
}

let state='intro', since=0, live=false, lastNumber='', lineIndex=0, hasOpened=false;
function change(next) {
  state=next; since=time;
  $('intro').hidden=next!=='intro';
  $('clock').hidden=next!=='wait';
  $('ending').hidden=!['finale','letter','end'].includes(next);
  $('card').hidden=!['letter','end'].includes(next);
  $('actions').hidden=next!=='end';
  $('skip').hidden=['wait','end'].includes(next);
  $('replay').hidden=!['wait','end'].includes(next);
  $('hint').textContent=next==='end'?C.hint:'';
  $('ending').dataset.show=String(next==='finale');
  if(!['name','old','three','new'].includes(next)) {
    dust=[]; $('word').textContent='';
  }
}
function reset() {
  $('notice').hidden=true;chunks=[];
  rockets=[];sparks=[];blooms=[];paper=[];dust=[];showAt=-100;cue=0;
  prepareCard();
  $('word').dataset.dust='off';
  lastNumber='';lineIndex=0;
}
function clock() {
  const result=remaining(target);
  digits.forEach((el,i)=>{
    const str=String(result.parts[i]).padStart(2,'0');
    if(el.textContent!==str) el.textContent=str;
  });
  return result;
}
function celebrate() {
  change('new');form(String(C.year),true);sound('boom');
  if(navigator.vibrate && !muted && !calm()) navigator.vibrate(65);
}
function prepareCard() {
  $('message').replaceChildren();
  lineIndex=0;
  for(const line of C.lines) {
    const span=document.createElement('span');
    span.textContent=line;span.hidden=true;
    $('message').append(span,document.createTextNode(' '));
  }
  $('from').hidden=true;
}
function addLine() { $('message').children[lineIndex++].hidden=false; }
function finish() {
  change('end');
  while(lineIndex<C.lines.length) addLine();
  $('from').hidden=false;
}
function skip() {
  unlock();reset();hasOpened=true;
  live=!preview && Date.now()<target;
  if(live) { clock();change('wait'); }
  else finish();
  sound('chime');
}
function start() {
  if(query.has('poster')) {poster();return;}
  if(calm()) {skip();return;}
  unlock();reset();hasOpened=true;
  live=!preview && Date.now()<target;
  breakGift();change('name');form(who,true);confetti();sound('boom');
}
function advance() {
  const age=time-since, left=(target-Date.now())/1000;
  if(live && ['name','wait','old','three'].includes(state) && left<=0) {
    live=false;
    if(calm()) {finish();sound('chime');} else celebrate();
    return;
  }
  switch(state) {
    case 'name':
      if(age>=4.3) {
        if(live) {change('wait');clock();sound('chime');}
        else {change('old');form(String(C.year-1));sound('chime');}
      }
      break;
    case 'wait':
      if(lastClock!==Math.ceil(left)) {clock();lastClock=Math.ceil(left);}
      if(left<=6 && !calm()) {change('old');form(String(C.year-1));sound('chime');}
      break;
    case 'old':
      if(live?left<=3:age>=3) {
        change('three');lastNumber=String(live?Math.ceil(left):3);sound('chime');
      }
      break;
    case 'three': {
      const n=Math.ceil(live?left:3-age);
      if(n<=0) {celebrate();break;}
      if(lastNumber!==String(n)) {lastNumber=String(n);sound('chime');}
      break;
    }
    case 'new':
      if(age>=3.15) {change('finale');sound('chime');fireShow();}
      break;
    case 'finale':
      if(age>=10.8) {prepareCard();change('letter');sound('chime');}
      break;
    case 'letter':
      if(lineIndex<C.lines.length && age>=.95+1.45*lineIndex) {addLine();sound('chime');}
      if(age>=1+C.lines.length*1.45) $('from').hidden=false;
      if(age>=2.6+C.lines.length*1.45) finish();
      break;
  }
}
$('open').onclick=start;
$('skip').onclick=skip;
$('replay').onclick=()=>{
  reset();change('intro');hasOpened=false;
  window.scrollTo(0,0);
};
$('again').onclick=()=>{
  unlock();
  if(!calm()) change('finale');
  fireShow();
};
$('share').onclick=async()=>{
  const url=new URL(location.href);
  if(url.protocol!=='https:') {notice(C.offline);return;}
  url.searchParams.delete('preview');url.searchParams.delete('poster');
  if(navigator.share) {
    try {await navigator.share({title:document.title,url:url.href});return;}
    catch(e) {if(e.name==='AbortError') return;}
  }
  try {await navigator.clipboard.writeText(url.href);notice(C.copied);}
  catch {window.prompt(C.copy,url.href);}
};
document.addEventListener('pointermove',e=>{
  tx=e.clientX/W-.5;ty=e.clientY/H-.5;
});
document.addEventListener('click',e=>{
  if(e.target.closest('button') || !hasOpened) return;
  unlock();tx=e.clientX/W-.5;ty=e.clientY/H-.5;
  if(calm()) {
    if(time-lastShot>.4) {
      lastShot=time;blooms=[{x:e.clientX,y:e.clientY,c:P.gold,age:0}];sound('chime');
    }
  } else launch(e.clientX,e.clientY,Math.floor(rand()*4),palette[Math.floor(rand()*4)]);
});
function stillBurst(g,x,y,r,kind,c) {
  g.save();g.globalCompositeOperation='lighter';
  halo(g,x,y,r,c,.19);
  for(let i=0;i<88;i++) {
    const [u,v]=pathPoint(kind,i*tau/88,rand()), d=kind===3?.5*rand():0;
    for(let j=3;j<=18;j++) {
      const z=j/18;
      g.globalAlpha=z*.86;
      g.fillStyle=j===18?P.cream:c;
      g.fillRect(x+u*r*z,y+(v*z+d*z*z)*r,j===18?3:1.7,2);
    }
  }
  g.restore();
}

// ?poster=1 memakai mesin gambar yang sama, tanpa dependensi.
function poster() {
  const out=document.createElement('canvas');out.width=1200;out.height=630;
  const g=out.getContext('2d');

  W=1200;H=630;scale=630;sea=520;
  for(const layer of [sky,city]) {layer.canvas.width=W;layer.canvas.height=H;}
  background();
  g.drawImage(sky.canvas,0,0);g.drawImage(city.canvas,0,0);
  stillBurst(g,182,165,161,3,P.gold);
  stillBurst(g,1017,197,137,2,P.pink);
  stillBurst(g,928,99,84,0,P.cyan);
  g.textAlign='center';g.shadowColor=P.night;g.shadowBlur=20;
  g.fillStyle=linear(g,0,118,0,400,[P.cream,P.gold,P.cream,P.honey]);
  g.font='76px Georgia,serif';g.fillText(C.title,600,188,660);
  g.font='bold 230px Georgia,serif';g.fillText(String(C.year),600,389,650);
  g.font='italic 42px Georgia,serif';g.fillText(C.sender,600,459,500);
  resize();dirty=true;
  const link=document.createElement('a');link.download='preview.jpg';
  link.href=out.toDataURL('image/jpeg',.89);link.click();
}
let raf,prev=0,dirty=true, lastClock=-1;
function draw(now) {
  const dt=prev?Math.max(0,(now-prev)/1000):0;prev=now;
  time+=dt;
  if(state==='name' && time-morphAt>2.2 && time-dt-morphAt<=2.2) sound('chime');
  const before=state;
  advance();
  if(!calm() || dirty || state!==before || blooms.length) {
    dirty=false;
    const step=Math.min(.05,dt);
    dx=calm()?0:dx+(tx-dx)*step*4;dy=calm()?0:dy+(ty-dy)*step*4;
    $('city').style.transform='translate('+dx*13+'px,'+dy*5+'px) scale(1.024)';
    $('sky').style.transform='translate('+dx*5+'px,'+dy*3+'px) scale(1.014)';
    fx.clearRect(0,0,W,H);
    ambient(calm()?0:time);
    if(calm()) {
      for(const b of blooms) stillBurst(fx,b.x,b.y,scale*.16,0,b.c);
      blooms=[];
    } else {
      drawFire(step);
      if(dust.length) drawDust();
      if(state==='three' || (state==='old' && live)) {
        fx.font='bold '+scale*.135+'px Georgia,serif';
        fx.textAlign='center';fx.fillStyle=P.cream;fx.fillText(state==='old'?String(Math.max(1,Math.ceil((target-Date.now())/1000))):lastNumber,W/2,H*.66);
      }
      fx.globalCompositeOperation='source-over';
      if(paper.length) drawPaper(step);
    }
  }
  raf=requestAnimationFrame(draw);
}
media.addEventListener('change',()=>{
  dirty=true;
  if(calm() && hasOpened) {
    reset();
    if(live && Date.now()<target) {change('wait');clock();}
    else finish();
  }
});
window.addEventListener('resize',()=>{resize();dirty=true;});
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(raf);prev=0;
  if(document.hidden) {if(audio) audio.suspend().catch(()=>{});}
  else {
    if(audio && !muted) audio.resume().catch(()=>{});
    raf=requestAnimationFrame(draw);
  }
});
resize();
raf=requestAnimationFrame(draw);
})();
