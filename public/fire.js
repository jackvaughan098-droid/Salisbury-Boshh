// The in-form reveal: flames drawn with WebGL over the section. One tap starts the walkout: clues, then the player.
// Draws one frame of fire onto a canvas: flames around "box", and along the bottom by "base".
function flames(cv) {
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }), U = {}; if (!gl) return null;
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); };
  const prog = gl.createProgram();
  make(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
  make(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 size;uniform vec4 box;uniform float k,time,base,card,flash;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.;a*=.5;}return v;}
// Colour of burning gas by heat: dark red, orange, yellow, then nearly white.
vec3 ramp(float t){vec3 c=mix(vec3(.20,.01,0.),vec3(.80,.10,.005),smoothstep(.0,.30,t));c=mix(c,vec3(1.,.38,.02),smoothstep(.24,.60,t));c=mix(c,vec3(1.,.70,.12),smoothstep(.56,.84,t));return mix(c,vec3(1.,.92,.58),smoothstep(.84,1.3,t));}
float sparks(vec2 p,float cell,float speed){vec2 q=p+vec2(sin(time*1.3+p.y*.015)*16.,time*speed),id=floor(q/cell);float r=hash(id);if(r<.84)return 0.;vec2 c=(id+.2+.6*vec2(hash(id+3.1),hash(id+7.7)))*cell;return smoothstep(2.1,.3,length((q-c)*vec2(1.,.55)))*(.5+.5*sin(time*9.+r*80.));}
// Rising, twisting tongues. "far" is 0 at the fuel and 1 at the flame's normal tip.
float tongues(vec2 p,float far,float seed){
 vec2 q=vec2(p.x/74.,p.y/150.+time*1.25)+seed;
 vec2 w=vec2(fbm(q),fbm(q+vec2(5.2,1.3)))-.5;
 float n=fbm(vec2(p.x/36.,p.y/104.+time*2.3)+seed+w*vec2(2.6,1.5));
 float fine=fbm(vec2(p.x/15.,p.y/50.+time*3.6)+seed+w*3.);
 float body=clamp((n-.24)*2.0,0.,1.)*.8+fine*.34;
 return smoothstep(0.,.62,body-far*.86+.06)*(1.12-far*.62)*(.62+body*.55);}
void main(){
 vec2 p=vec2(gl_FragCoord.x/k,size.y-gl_FragCoord.y/k);
 float up=(size.y-p.y)/size.y,heat=0.,glow=0.;
 if(base>.01)heat=tongues(p*.8,up/base,0.)*smoothstep(0.,.08,base);
 if(card>.01){vec2 q=p-box.xy-box.zw*.5;q.x+=44.*q.y/box.w;
  vec2 hs=vec2(box.z-44.,box.w)*.5;float s=clamp(box.w/440.,.6,1.);
  float side=abs(q.x)-hs.x,top=-hs.y-q.y,low=q.y-hs.y;
  // Flames are fed from the photo's edges. They reach far above it, a little to the sides and hardly below.
  float lean=mix(24.,78.,smoothstep(hs.y,-hs.y,q.y))*s;
  float far=length(vec2(max(side,0.)/lean,max(top,0.)/(205.*s)))+max(low,0.)/(46.*s);
  float in_=max(max(side,top),low);
  if(in_<0.){ // over the picture: only the edges and the foot burn, so the face stays clear
   far=min(.14+min(-side/(17.*s),-top/(9.*s)),-low/(hs.y*.55));}
  heat=max(heat,tongues(p/max(s,.75),far,9.)*card);
  float d=length(max(vec2(side,max(top,low)),0.));
  glow=exp(-d/(95.*s))*step(0.,in_)*card*(.85+.15*noise(vec2(time*5.,1.)));}
 glow+=base*.5*exp(-up*3.2);
 float a=smoothstep(.02,.44,heat);vec3 c=ramp(heat)*a;
 c+=vec3(.95,.25,.03)*glow*.34*(1.-a);a=max(a,glow*.22);
 float s=(sparks(p,58.,150.)+sparks(p+31.,38.,95.)*.7)*clamp(base*1.3+card*.7,0.,1.)*(1.-up*.55);
 c+=vec3(1.,.62,.18)*s;a=clamp(a+s,0.,1.);
 c=mix(c,vec3(1.,.90,.68),flash);a=mix(a,1.,flash);
 gl_FragColor=vec4(c,a);}`);
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['size', 'box', 'k', 'time', 'base', 'card', 'flash']) U[n] = gl.getUniformLocation(prog, n);
  const draw = s => {
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.size, ...s.size); gl.uniform4f(U.box, ...s.box);
    for (const n of ['k', 'time', 'base', 'card', 'flash']) gl.uniform1f(U[n], s[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  draw.gl = gl; return draw;
}
function mountFire(el, { clues, sealed, onStart, onOpen, onLost }) {
  const cv = el.querySelector('canvas'), cover = el.querySelector('.cover'), ask = el.querySelector('.ask'), shot = el.querySelector('.hero-pic');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const draw = flames(cv), gl = draw?.gl;
  const now = { base: 0, card: 0, flash: 0 }, aim = { base: .34, card: 0 };
  let phase = sealed ? 'sealed' : 'open', seen = false, frame = 0, last = 0, timer = 0;

  if (!draw) el.classList.add('plain');

  const paint = t => {
    if (!gl) return;
    const r = el.getBoundingClientRect(), b = shot.getBoundingClientRect(), k = Math.min(1, Math.sqrt(420000 / (r.width * r.height)));
    const w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    draw({ ...now, k, size: [r.width, r.height], box: [b.left - r.left, b.top - r.top, b.width, b.height], time: t % 1000 });
  };
  const tick = ms => {
    frame = 0; if (!el.isConnected) { clearTimeout(timer); watch.disconnect(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return; }
    const t = ms / 1000, dt = Math.min(.06, last ? t - last : .016); last = t;
    const ease = 1 - Math.exp(-dt * 5); now.base += (aim.base - now.base) * ease; now.card += (aim.card - now.card) * ease; now.flash = Math.max(0, now.flash - dt * 1.7);
    paint(t); if (seen && !still) frame = requestAnimationFrame(tick);
  };
  const go = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
  const opened = () => { el.classList.add('open', 'gone'); aim.base = .12; aim.card = 1; if (still) { Object.assign(now, { base: .12, card: 1, flash: 0 }); go(); } };
  const reveal = () => { opened(); el.classList.add('hit'); el.querySelector('h2').focus({ preventScroll: true }); onOpen(); };
  function burst() { if (phase === 'open') return; phase = 'open'; clearTimeout(timer); now.base = 1.7; now.flash = still ? 0 : .85; reveal(); }
  function start() {
    if (phase === 'walk') return burst(); if (phase !== 'sealed') return;
    if (still) return burst();
    onStart();
    phase = 'walk'; cover.classList.add('walking'); let i = 0;
    const next = () => { if (!el.isConnected) return; if (i === clues.length) return burst(); ask.textContent = clues[i++]; aim.base = .3 + i * .22; now.base += .25; if (!still) ask.animate([{ transform: 'translateX(18vw) skewX(-16deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1,.3,1)' }); timer = setTimeout(next, 1150); };
    next();
  }
  cover.addEventListener('click', start);
  // Phones can drop the drawing surface while the page is in the background.
  cv.addEventListener('webglcontextlost', () => { if (el.isConnected) { clearTimeout(timer); onLost(); } });
  cover.addEventListener('contextmenu', e => e.preventDefault());
  if (!sealed) opened();
  const watch = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) go(); }); watch.observe(el); paint(3);
  addEventListener('resize', () => { if (still && el.isConnected) go(); });
}
