import * as T from 'three';
const PI = Math.PI,
  TAU = PI * 2,
  { sin, cos, sqrt, abs, atan2, max, min, pow } = Math;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const mix = (x, y, a) => x + (y - x) * a;
const clamp = (x, a, b) => max(a, min(x, b));
const smooth = (t) => t * t * (3 - 2 * t);
function hash(s) {
  let h = 2166136261;
  for (const c of s.normalize().toLowerCase()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
let rand = random(42);
const range = (a, b) => a + rand() * (b - a),
  pick = (a) => a[Math.floor(rand() * a.length)];
const scene = new T.Scene(),
  canvas = document.getElementById('sea');
const camera = new T.PerspectiveCamera(40, 1, 0.45, 6900),
  mirror = camera.clone();
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: false,
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.autoClear = true;
const city = new T.Group();
scene.add(city);
const reflection = new T.WebGLRenderTarget(800, 440);
const worldRT = new T.WebGLRenderTarget(1, 1, { samples: 2 });
const uniforms = {
  time: { value: 0 },
  hour: { value: 0 },
  sun: { value: V(-0.556, 0.153, -0.823).normalize() },
  projection: { value: new T.Matrix4() },
  reflected: { value: reflection.texture },
  seed: { value: 1 },
};
function shader(vertexShader, fragmentShader, opt = {}) {
  return new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: T.DoubleSide, ...opt });
}
// Colors are composed in display space for consistent offscreen reflections.
const shared = `
uniform float hour,time,seed;
uniform vec3 sun;
float hash(vec2 p){vec3 x=fract(p.xyx*vec3(.1031,.1030,.0973));x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 return noise(p)*.52+noise(2.02*p+13.)*.27+noise(p*4.03)*.135+noise(p*8.11)*.075;
}
vec3 grade(vec3 dusk,vec3 night,vec3 dawn){
 return mix(mix(dusk,night,smoothstep(0.,1.,hour)),dawn,smoothstep(1.,2.,hour));
}
float day(){return smoothstep(1.,2.,hour);}
float dark(){return 1.-abs(hour-1.);}
vec3 horizon(){
 return grade(vec3(.99,.53,.365),vec3(.223,.302,.467),vec3(.98,.8,.596));
}
vec3 haze(){
 return grade(vec3(.65,.385,.45),vec3(.138,.218,.365),vec3(.62,.687,.725));
}
vec3 lightColor(){
 return grade(vec3(1.,.544,.212),vec3(.484,.692,1.),vec3(1.,.737,.44));
}
vec3 heavens(vec3 d){
 float y=max(0.,d.y);
 vec3 mid=grade(vec3(.429,.342,.52),vec3(.058,.087,.209),vec3(.455,.668,.82));
 vec3 z=grade(vec3(.082,.164,.337),vec3(.008,.018,.063),vec3(.104,.31,.566));
 vec3 c=mix(horizon(),mid,1.-exp(-y*6.));
 c=mix(c,z,smoothstep(.083,.51,y));
 float alignment=distance(d,sun);
 c+=lightColor()*(.356*exp(-3.97*alignment)+.711*exp(-15.*alignment))*(1.-.55*dark());
 return c;
}
vec3 fogged(vec3 c,vec3 p){
 vec3 v=p-cameraPosition;
 float t=max(0.,length(v)-253.);
 float f=1.-exp(-t*mix(.000412,.00077,day()));
 vec3 mist=mix(haze(),horizon(),.515*smoothstep(1180.,4000.,t));
 mist+=lightColor()*.598*exp(-5.*distance(normalize(v),sun));
 return mix(c,mist,f);
}
`;
const sky = new T.Mesh(
  new T.SphereGeometry(5300, 40, 22),
  shader(
    `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);}`,
    shared +
      `
 varying vec3 p;
 void main(){
  vec3 d=normalize(p);
  vec3 c=heavens(d);
  float delta=length(d-sun);
  float r=mix(.041,.028,dark());
  float h=smoothstep(.014,.243,d.y);
  vec2 uv=vec2(atan(d.x,-d.z)*2.31,d.y*10.);
  vec2 wind=vec2(time*.007,0.);
  float clouds=fbm(uv*1.61+wind+seed*.41)+.214*fbm(uv*vec2(4.,9.)+wind);
  float g=smoothstep(.54,.77,clouds);
  vec3 cc=grade(vec3(.96,.45,.38),vec3(.12,.164,.311),vec3(1.,.829,.729));
  c=mix(c,mix(cc,c*.581,smoothstep(.058,.472,d.y)),g*.481*h);
  c+=cc*.159*exp(-abs(clouds-.537)*24.)*h;
  c+=mix(vec3(1.,.95,.76),vec3(.62,.798,1.),dark())*(1.-smoothstep(r-.0012,r+.0006,delta));
  vec2 s=vec2(atan(d.x,-d.z),d.y)*387.;
  c+=step(.992,hash(floor(s)))*exp(-dot(fract(s)-.5,fract(s)-.5)*19.)*h*(.27+.66*dark())*(1.-day());
  float u=uv.x*1.8;
  for(int j=0;j<3;j++){
   float i=float(j);
   float ridge=(.014+fbm(vec2(u*1.41,12.*i))*.111+.048*noise(vec2(u*4.,17.+i))+.024*fbm(vec2(u*18.,i))+.007*noise(vec2(u*99.,i))-.031*i)*(.73+.27*sin(u+.6));
   if(d.y<ridge)c=mix(haze(),horizon(),.54-.179*i)+lightColor()*.279*exp(-4.*delta);
  }
  gl_FragColor=vec4(c,1.);
 }`,
    { depthWrite: false },
  ),
);
sky.frustumCulled = false;
sky.renderOrder = -100;
scene.add(sky);
const water = new T.Mesh(
  new T.PlaneGeometry(8600, 8600),
  shader(
    `varying vec3 pos;varying vec4 projected;uniform mat4 projection;
 void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;projected=projection*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
    shared +
      `
 uniform sampler2D reflected;
 varying vec3 pos;varying vec4 projected;
 void main(){
  vec3 v=pos-cameraPosition;
  vec2 p=pos.xz;
  float t=time*.53;
  float k=noise(p*vec2(.074,.191)+vec2(t*.429,t*.771));
  float a=noise(p*vec2(.21,.643)+k*1.226-vec2(.0,t*1.03));
  float b=noise(p*vec2(.42,1.42)+a*.64+t);
  float ripple=(.61*k+.44*a+.233*b-.63);
  vec2 uv=projected.xy/projected.w*.5+.5;
  float perspective=clamp(594./length(v),.35,1.68);
  uv+=vec2((a-.5)*.005+sin(p.x)*.0006,ripple*.102)*perspective;
  vec3 ref=texture2D(reflected,clamp(uv,.002,.998)).rgb;
  vec3 c=grade(vec3(.024,.061,.12),vec3(.008,.024,.071),vec3(.118,.236,.311));
  float f=1.-smoothstep(.0,.791,abs(normalize(v).y));
  c=mix(c,ref,.465+.336*f+.133*b);
  c+=pow(max(ref,vec3(.0)),vec3(4.))*.28;
  c+=lightColor()*.45*exp(-34.*abs(normalize(v).x-sun.x))*smoothstep(.48,.89,a);
  gl_FragColor=vec4(c+vec3(.021,.04,.056)*ripple,1.);
 }`,
  ),
);
water.rotation.x = -PI / 2;
scene.add(water);
const wall = shader(
  `
 attribute vec4 info;
 attribute vec3 tint;
 varying vec3 p,n,tone;
 varying vec4 data;
 varying vec2 st;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  p=w.xyz;n=mat3(modelMatrix)*normal;tone=tint;st=uv;data=info;
  gl_Position=projectionMatrix*viewMatrix*w;
 }`,
  shared +
    `
 varying vec3 p,n,tone;
 varying vec4 data;
 varying vec2 st;
 void main(){
  float type=data.x,id=data.y;
  vec3 d=normalize(p-cameraPosition),N=normalize(n);
  float side=.74+.26*dot(N,normalize(vec3(-.83,.1,.48)));
  vec3 c=tone*side;
  float luminous=1.-.67*day();
  if(type>5.5){
   float street=mod(p.x,90.)-45.;
   float wet=noise(p.xz*vec2(5.,.61));
   float dist=min(abs(street-7.6),abs(street+7.6));
   float lane=abs(mod(p.z+12.5,25.)-12.5);
   float spec=exp(-.08*lane-.28*dist)*smoothstep(.04,.77,wet);
   float streak=exp(-.19*dist)*smoothstep(.55,.93,noise(vec2(p.x*3.,p.z*.147)));
   c=tone*(.532+.61*day()+.57*wet)+vec3(1.,.411,.158)*spec*.627+vec3(.24,.39,.58)*streak;
  }else if(type>3.5){
   c=tone*(.624+.369*luminous);
   if(type>4.5)c*=.28+.72*smoothstep(.3,.78,sin(time*3.+id*113.));
  }else if(type>2.5){
   c*=.553+.881*day();
   c+=vec3(.06,.039,.028)*smoothstep(.68,.81,noise(p.xz*.21));
  }else if(type>.5){
   float h=data.z;
   float z=clamp(p.y/h,0.,1.);
   vec3 R=reflect(d,N);
   vec3 reflectedSky=heavens(normalize(R+vec3(0.,.23,0.)));
   float edge=min(st.x,data.w-st.x);
   float shine=pow(1.-abs(dot(d,N)),3.);
   float office=step(.45,fract(id*3.22));
   float floorNo=floor(st.y/3.78);
   vec2 scaled=st/vec2(1.674+fract(id*1.74)*.98,3.78);
   vec2 unit=fract(scaled);
   vec2 cell=floor(scaled);
   float q=hash(cell+id);
   float room=hash(vec2(floor(cell.x*.27),cell.y)+id);
   float row=hash(vec2(floorNo,id));
   float cut=hash(vec2(floor(st.x*.174),id));
   float f=max(.05,fwidth(scaled.x));
   float pane=smoothstep(.091,.16,unit.y)*(1.-smoothstep(.842,.98,unit.y))*smoothstep(.0,.088,unit.x);
   float stripe=step(.74,fract(id*5.33))*smoothstep(.4,.498,abs(fract(st.x*.149)-.5));
   pane*=1.-.664*stripe;
   float dusk=1.-day();
   float on=smoothstep(.694,.764,(room*.61+q*.224+row*.34)*(.83+office*.118+.14*fract(id))+.05);
   float dist=length(cameraPosition-p);
   float lower=smoothstep(0.,44.,p.y);
   float block=step(cut*.38+.091,z);
   vec3 frame=tone*(.721+.58*day())+vec3(.046,.039,.031)*stripe;
   vec3 glass=mix(frame*.42,reflectedSky*(.144+.38*day()+.173*shine),(.31+.58*z)*(.329+.685*block))*(.767+.3*cut);
   glass+=lightColor()*smoothstep(.921,.998,dot(R,sun))*(.127+.86*z)*(.74+.3*q);
   vec3 warm=mix(vec3(1.,.513,.193),vec3(1.,.871,.614),q);
   vec3 cold=mix(vec3(.241,.56,.886),vec3(.878,.96,1.),q);
   vec3 light=mix(warm,cold,step(.583+.27*id,fract(room*7.+floorNo*.036)));
   float blinds=.59+.36*step(.25,fract(unit.x*2.+q));
   float intensity=on*(.14+row*.382+q*.631)*luminous;
   glass+=intensity*light*blinds*(.754+.35*unit.y);
   c=mix(frame,glass,mix(pane,.68,smoothstep(.58,1.91,f)));
   c*=mix(.553,1.,lower);
   if(type>1.5){

    float band=1.-smoothstep(.28,.52,abs(st.y-h+.94));
    float trim=max(1.-smoothstep(.281,.88,edge),band);
    vec3 accent=mix(vec3(.328,.795,1.),vec3(1.,.561,.27),step(.59,fract(id*713.)));
    c+=accent*trim*(.462+.49*z)*luminous;
   }
  }else{
   c*=.52+day()*.83;
   c+=vec3(.022,.025,.044)*max(0.,N.y);
  }
  gl_FragColor=vec4(fogged(c,p),1.);
 }`,
);
// Compile the skyline into one draw call. Each face carries dimensions in metres.
class Batch {
  p = [];
  n = [];
  uv = [];
  info = [];
  tint = [];
  idx = [];
  face(a, b, c, d, color, kind = 0, id = 0, width = 1, height = 1, top = 1) {
    const index = this.p.length / 3,
      va = V(...a),
      vb = V(...b),
      vd = V(...d);
    const n = vb.sub(va).cross(vd.sub(va)).normalize();
    this.p.push(...a, ...b, ...c, ...d);
    this.uv.push(0, 0, width, 0, width, height, 0, height);
    const rgb =
      typeof color === 'number'
        ? [(color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255]
        : color;
    for (let i = 0; i < 4; i++) {
      this.n.push(n.x, n.y, n.z);
      this.info.push(kind, id, top, width);
      this.tint.push(...rgb);
    }
    this.idx.push(index, index + 1, index + 2, index, index + 2, index + 3);
  }
  box(x, y, z, w, h, d, c, type = 0, id = 0, rot = 0) {
    const a = (cos(rot) * w) / 2,
      b = (sin(rot) * w) / 2,
      e = (-sin(rot) * d) / 2,
      f = (cos(rot) * d) / 2;
    this.prism(
      [
        [x - a - e, z - b - f],
        [x - a + e, z - b + f],
        [x + a + e, z + b + f],
        [x + a - e, z + b - f],
      ],
      y - h / 2,
      h,
      c,
      type,
      id,
    );
  }
  prism(points, y, h, c, type = 0, id = 0, taper = 1) {
    const len = points.length;
    const mx = points.reduce((v, p) => v + p[0], 0) / len,
      mz = points.reduce((v, p) => v + p[1], 0) / len;
    const base = points.map(([x, z]) => [x, y, z]),
      top = points.map(([x, z]) => [mix(mx, x, taper), y + h, mix(mz, z, taper)]);
    for (let i = 0; i < len; i++) {
      const j = (i + 1) % len,
        a = base[i],
        b = base[j];
      this.face(a, b, top[j], top[i], c, type, id, Math.hypot(b[0] - a[0], b[2] - a[2]), h, y + h);
    }
    const roof = type === 1 || type === 2 ? 0 : type;
    if (len === 4) this.face(...top, c, roof, id);
    else for (let i = 1; i < len - 1; i++) this.face(top[0], top[i], top[i + 1], top[0], c, roof, id);
  }
  build(parent = city) {
    const g = new T.BufferGeometry();
    for (const [name, arr, num] of [
      ['position', this.p, 3],
      ['normal', this.n, 3],
      ['uv', this.uv, 2],
      ['info', this.info, 4],
      ['tint', this.tint, 3],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(arr, num));
    g.setIndex(this.idx);
    const obj = new T.Mesh(g, wall);
    parent.add(obj);
    return obj;
  }
}
let seed = 876,
  angle = 0.19,
  alt = 160,
  phase = 0,
  mode = 0,
  zoom = 1,
  towers = [],
  repos = [];
const steel = 0x566076,
  coal = 0x243349,
  amber = 0xffa445,
  ivory = 0xffdda0,
  ice = 0x83e5ff,
  red = 0xff4532;
function tower(b, x, z, w, d, h, style = 0, repo) {
  const c = pick([0x213046, 0x363e53, 0x28384a, 0x485064, 0x363646, 0x242e3d, 0x3f424c]),
    id = rand(),
    trim = repo?.color || pick([amber, ice, ivory, 0x59c2ff]);
  if (style === 1) {
    let y = 4;
    for (const [r, t] of [
      [1, 0.64],
      [0.863, 0.19],
      [0.69, 0.105],
      [0.503, 0.065],
    ]) {
      b.box(x, y + h * t * 0.5, z, w * r, h * t, d * r, c, 2, id);
      b.box(x, y + h * t, z, w * r + 0.27, 1.64, d * r + 0.28, trim, 4);
      y += h * t;
    }
    for (const s of [-1, 1]) b.box(x + s * w * 0.29, h * 0.44, z + d * 0.5, 0.83, h * 0.854, 0.37, trim, 4);
    b.box(x, h + 11, z, w * 0.235, 15, d * 0.227, steel);
    b.box(x, h + 24, z, 3.84, 32, 4, steel);
    b.box(x, h + 40, z, 1.58, 50, 1.58, ivory, 4);
    b.box(x, h + 66, z, 2.3, 2.8, 2.3, red, 5, id);
  } else if (style === 2) {
    const poly = Array.from({ length: 16 }, (_, i) => [
      x + cos((i * PI) / 8) * w * 0.5,
      z - sin((i * PI) / 8) * d * 0.5,
    ]);
    b.prism(poly, 4, h, c, 1, id, 0.877);
    for (let j = 0; j < 4; j++)
      b.prism(
        poly.map(([u, v]) => [mix(x, u, 0.89), mix(z, v, 0.89)]),
        h - j * 3.48,
        1.43,
        trim,
        4,
      );
    b.box(x, h + 5, z, w * 0.51, 11, d * 0.456, coal);
  } else {
    b.box(x, h * 0.5 + 4, z, w, h, d, c, style === 3 ? 2 : 1, id);
    if (h > 58) {
      b.box(x, h + 7, z, w * 0.6, 6, d * 0.57, c);
      b.box(x - w * 0.26, h + 6, z + d * 0.23, w * 0.193, 4, d * 0.249, steel);
      if (style === 3) {
        for (let i = 0; i < 3; i++) b.box(x, h + 2.8 - i * 3.7, z, w + 0.33, 1.19, d + 0.33, trim, 4);
        for (let j of [-1, 1]) b.box(x + w * 0.459 * j, 0.504 * h, z + d * 0.502, 1.09, h, 0.7, trim, 4);
      }
      if (h > 119) {
        b.box(x - w * 0.211, h + 15, z, 0.97, 19, 1.01, steel);
        b.box(x - w * 0.211, h + 25, z, 1.61, 1.66, 1.63, red, 5, id);
      }
    }
  }
  if (repo) towers.push({ x, z, w, d, h: h + 5, repo });
}
function skyline(b) {
  // A street grid interrupted by a waterfront, open avenues and service lanes.
  b.box(0, 1.95, -769, 3600, 4, 1538, 0x1b2738, 3);
  const core = [
    [0, -249, 65, 64, 342, 1],
    [-180, -149, 54, 54, 222, 3],
    [181, -249, 68, 68, 281, 2],
    [90, -149, 54, 62, 176, 3],
    [-91, -349, 65, 59, 282, 3],
    [351, -149, 58, 52, 201, 1],
    [267, -347, 67, 69, 193, 3],
    [-264, -249, 62, 57, 159, 2],
  ];
  for (let i = 0; i < core.length; i++) {
    const [x, z, w, d, h, s] = core[i],
      repo = repos[i];
    const growth = repo ? min(38, Math.log10(repo.stars + 1) * 7) : 0;
    tower(b, x + range(-5, 5), z, w, d, h * range(0.906, 1.09) + growth, s, repo);
  }
  for (let i = -16; i <= 16; i++)
    for (let j = 0; j < 12; j++) {
      const x = 90 * i,
        z = -49 - 100 * j;
      if (j < 2 && abs(x) > 540 && abs(x) < 810) continue;
      if (core.some(([u, v]) => abs(x - u) < 33 && abs(z - v) < 33)) continue;
      const cityCenter = Math.exp(-((x / 370) ** 2 + ((z + 312) / 292) ** 2));
      const left = Math.exp(-(((x + 789) / 207) ** 2 + ((z + 269) / 248) ** 2));
      const right = Math.exp(-(((x - 788) / 278) ** 2 + ((z + 229) / 263) ** 2));
      const h = range(25, 86) + (cityCenter * 146 + left * 168 + right * 182) * range(0.197, 1.074);
      if (j === 0 || rand() < 0.31) {
        for (let k of [-1, 1])
          for (let l of [-1, 1]) {
            const hh = j === 0 ? range(8, 30) : h * range(0.319, 0.813);
            tower(b, x + k * 18.71, z + l * 20.82, range(24, 34), range(27, 38), hh);
          }
      } else {
        tower(
          b,
          x + range(-5, 5),
          z + range(-6, 6),
          range(39, 68),
          range(43, 70),
          h,
          h > 140 && rand() < 0.46 ? pick([2, 3]) : 0,
        );
      }
    }
  for (let i = 0; i < 623; i++) {
    const x = range(-2843, 2843),
      z = range(-2619, -1303);
    tower(b, x, z, range(33, 102), range(42, 96), range(46, 192));
  }
}
function generate(name = 'rahulwaskale99', variant = 0, label = name) {
  seed = hash(name + variant);
  rand = random(seed);
  uniforms.seed.value = seed % 157;
  city.traverse((o) => {
    o.geometry?.dispose();
    if (o.isPoints) o.material.dispose();
  });
  city.clear();
  towers = [];
  const batch = new Batch();
  skyline(batch);
  if (typeof waterfront === 'function') waterfront(batch);
  batch.build();
  spell(label);
}
function resize() {
  const dpr = min(devicePixelRatio || 1, sqrt(2410000 / (innerWidth * innerHeight)));
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight, false);
  dimensions(canvas.width, canvas.height);
}
function dimensions(w, h) {
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  uniforms.viewport.value = h;
  worldRT.setSize(w, h);
  reflection.setSize(max(280, Math.floor(w * 0.55)), max(178, Math.floor(h * 0.49)));
}
function viewpoint(t) {
  const r = zoom * max(934, 620 / camera.aspect);
  camera.fov = 40;
  camera.position.set(sin(angle) * r, alt, cos(angle) * r - 220);
  camera.lookAt(0, 125, -220);
  if (mode === 1) {
    const s = trainPos(t);
    const [x, z, a] = rail(s - 169),
      [u, v] = rail(s + 20);
    camera.position.set(x + sin(a) * 3.83, 36.38 + sin(t * 0.623) * 0.285, z - cos(a) * 3.83);
    camera.lookAt(u + sin(a) * 71, 43, v - cos(a) * 71);
    camera.fov = 67;
  }
  if (mode === 2) {
    const z = -12 - ((t * 15) % 1010);
    camera.position.set(45 + sin(t * 0.45) * 0.285, 6.43 + 0.071 * sin(t * 4.6), z);
    camera.lookAt(45, 15 + 1.3 * sin(t * 0.327), z - 55);
    camera.fov = 73;
  }
  if (mode === 3) {
    const a = t * 0.114;
    camera.position.set(524 * sin(a), 382 + 62 * sin(a * 0.63), -231 + 521 * cos(a));
    camera.lookAt(0, 126, -228);
    camera.fov = 53;
  }
  if (mode === 4) {
    const dist = max(1240, 1332 / camera.aspect);
    camera.position.set(40 * sin(0.141 * t), 110, dist - 196);
    camera.lookAt(0, camera.aspect < 1 ? 246 : 259, -196);
    camera.fov = 40;
  }
  camera.updateProjectionMatrix();
}
function frame(t) {
  uniforms.time.value = t;
  uniforms.hour.value = phase;
  uniforms.sun.value
    .set(
      mix(-0.29, -0.556, smooth(clamp((camera.aspect - 0.48) / 0.94, 0, 1))),
      0.158 + 0.121 * min(1, phase) - 0.102 * max(0, phase - 1),
      -0.823,
    )
    .normalize();
  viewpoint(t);
  fleet.visible = mode === 4;
  uniforms.age.value = t - showStart;
  if (typeof animateCity === 'function') animateCity(t);
  mirror.copy(camera);
  mirror.position.y *= -1;
  const dir = camera.getWorldDirection(V());
  dir.y *= -1;
  mirror.up.set(0, -1, 0);
  mirror.lookAt(mirror.position.clone().add(dir));
  mirror.updateMatrixWorld();
  uniforms.projection.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
  water.visible = false;
  renderer.setRenderTarget(reflection);
  renderer.render(scene, mirror);
  water.visible = true;
  renderer.setRenderTarget(worldRT);
  renderer.render(scene, camera);
  finish();
}
