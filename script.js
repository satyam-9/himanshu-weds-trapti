const WEDDING = new Date('2027-02-12T18:00:00+05:30'); // Preetibhoj, 6 PM India time
const WHATSAPP = '919759186222';                       // number that receives the replies (91 + 10 digits)

const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* language */
const setLang = l => { root.dataset.lang = root.lang = l; try { localStorage.setItem('inv-lang', l); } catch {} };
try { if (localStorage.getItem('inv-lang') === 'hi') setLang('hi'); } catch {}
$('#lang').onclick = () => setLang(root.dataset.lang === 'hi' ? 'en' : 'hi');

/* music */
const song = $('#song'), mb = $('#music'); song.volume = .55;
const play = () => song.play().catch(() => {});
mb.onclick = () => song.paused ? play() : song.pause();
song.onplay = song.onpause = () => mb.setAttribute('aria-pressed', !song.paused);
let resume = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) { resume = !song.paused; song.pause(); } else if (resume) play(); });

/* lighting the lamp: flame, then the whole alcove, then the welcome, then the names */
const after = (ms, c) => setTimeout(() => root.classList.add(c), ms);
$('#light').onclick = () => {
  if (root.classList.contains('lit')) return;
  scrollTo(0, 0); root.classList.add('lit'); play();
  after(1300, 'glow'); after(6300, 'named'); after(10800, 'ready');
};

/* the flame: a small shader, so it never loops the same way twice */
(() => {
  const c = $('#flame'), g = c.getContext('webgl', { premultipliedAlpha: true, alpha: true });
  if (!g) { c.style.background = 'radial-gradient(9% 20% at 50% 74%,#fff6c8,#ffb03a 55%,#f2600000)'; return; }
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
  const p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision mediump float;varying vec2 v;uniform float t;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){
      vec2 p=vec2(v.x,(v.y+.92)*1.833);                       // y: 0 at the wick
      float H=1.32+.16*(n(vec2(t*2.1,3.))-.5)+.07*sin(t*9.)*n(vec2(t,8.)), y=p.y/H;
      p.x+=(n(vec2(p.y*1.7-t*2.4,t*.5))-.5)*.34*smoothstep(.1,1.,y)+(n(vec2(t*.8,1.))-.5)*.20*y*y;
      float w=.235*pow(clamp(y+.02,0.,1.),.42)*pow(clamp(1.-y,0.,1.),.62)*1.55;
      float d=abs(p.x)/max(w,.001);
      float body=smoothstep(1.05,.45,d)*smoothstep(-.02,.06,y)*step(y,1.);
      float core=smoothstep(.85,.0,d)*smoothstep(.02,.20,y)*smoothstep(1.02,.45,y);
      vec3 col=mix(vec3(1.,.36,.04),vec3(1.,.72,.25),smoothstep(1.,.35,d))*body;
      col=mix(col,vec3(1.,.95,.74),core*.95);
      col=mix(col,vec3(.16,.22,.75)*body*.7,smoothstep(.13,.0,y)*.75);
      vec2 q=(p-vec2(0.,.52))*vec2(1.,.62); float gl=exp(-dot(q,q)*7.5)*.42*smoothstep(1.,.55,abs(v.x))*smoothstep(1.,.6,abs(v.y));
      col+=vec3(1.,.42,.10)*gl;
      gl_FragColor=vec4(col,max(max(col.r,col.g),col.b));}`));
  g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  const T = g.getUniformLocation(p, 't'); let on = true;
  new IntersectionObserver(e => on = e[0].isIntersecting).observe($('#hero'));
  const draw = ms => { if (on && root.classList.contains('lit')) { g.uniform1f(T, ms / (calm ? 3000 : 1000) % 1000); g.drawArrays(g.TRIANGLES, 0, 3); } requestAnimationFrame(draw); };
  requestAnimationFrame(draw);
})();

/* photos appear by themselves once the files exist */
$$('.photo').forEach(i => {
  const ok = () => i.naturalWidth ? i.classList.add('ok') : i.remove();
  i.complete ? ok() : (i.onload = ok, i.onerror = () => i.remove());
});
const reel = $('#reel'), mid = () => reel.scrollLeft = (reel.scrollWidth - reel.clientWidth) / 2;
mid(); addEventListener('load', mid);

/* scratch tiles */
const cards = $$('.tile canvas'); let left = cards.length;
const show = c => { if (c.classList.contains('done')) return; c.classList.add('done'); if (!--left) { $('.after').classList.add('on'); $('.hint').style.visibility = 'hidden'; } };
$('#reveal').onclick = () => cards.forEach((c, i) => setTimeout(show, i * 260, c));
cards.forEach(c => {
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 240, 260); let last = null;
  [[0, '#d9a45e'], [.28, '#fff0cf'], [.5, '#e9bd7c'], [.72, '#fff6e2'], [1, '#c98f4a']].forEach(a => g.addColorStop(...a));
  x.fillStyle = g; x.fillRect(0, 0, 240, 260); x.strokeStyle = '#a8713a88'; x.lineWidth = 2; x.strokeRect(12, 12, 216, 236);
  x.translate(120, 130); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(12, 0); x.quadraticCurveTo(34, 15, 58, 0); x.quadraticCurveTo(34, -15, 12, 0); x.stroke(); } x.setTransform(1, 0, 0, 1, 0, 0);
  const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 240 / r.width, (e.clientY - r.top) * 260 / r.height]; };
  const rub = e => { const p = at(e); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 62; x.lineCap = 'round'; x.strokeStyle = '#000'; x.beginPath(); x.moveTo(...last); x.lineTo(p[0] + .1, p[1]); x.stroke(); last = p; };
  c.onpointerdown = e => { last = at(e); c.setPointerCapture(e.pointerId); rub(e); };
  c.onpointermove = e => last && rub(e);
  c.onpointerup = c.onpointercancel = () => {
    last = null; const d = x.getImageData(0, 0, 240, 260).data; let k = 0, n = 0;
    for (let i = 3; i < d.length; i += 4 * 37) { n++; if (d[i] < 40) k++; }
    if (k / n > .32) show(c);
  };
});

/* countdown */
const U = Object.fromEntries($$('[data-u]').map(e => [e.dataset.u, e]));
function tick() {
  const s = Math.floor((WEDDING - Date.now()) / 1000);
  if (s <= 0) { clearInterval(timer); $('#count').remove(); $('#count-label').innerHTML = '<span class="en">Thank you for your blessings</span><span class="hi">आपके आशीर्वाद के लिए आभार</span>'; return; }
  const v = { d: s / 86400, h: s / 3600 % 24, m: s / 60 % 60, s: s % 60 };
  for (const k in v) U[k].textContent = String(Math.floor(v[k])).padStart(2, '0');
}
const timer = setInterval(tick, 1000); tick();

/* reply on WhatsApp */
const n = $('#n');
$$('[data-n]').forEach(b => b.onclick = () => n.value = Math.min(50, Math.max(1, +n.value + +b.dataset.n)));
$('#rsvp').onsubmit = e => {
  e.preventDefault(); const who = $('#who').value.trim(); if (!who) return;
  const t = root.dataset.lang === 'hi'
    ? `नमस्ते! हिमांशु एवं तृप्ति के शुभ विवाह (12 फरवरी 2027) में हम पधार रहे हैं।\nपरिवार: ${who}\nअतिथि: ${n.value}`
    : `Namaste! We will join the wedding of Himanshu & Trapti on 12 February 2027.\nFamily: ${who}\nGuests: ${n.value}`;
  open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
};

/* soft entrance */
if (!calm) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -4% 0px' });
  $$('main>section:not(.hero)>*,li,footer>*').forEach(e => { if (!e.matches('ol,.after')) { e.classList.add('rise'); io.observe(e); } });
}
