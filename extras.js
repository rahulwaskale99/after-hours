// The viaduct and the trains follow the same closed horizontal alignment.
const span = 1160,
  radius = 142.5,
  end = PI * radius,
  loop = span * 2 + 2 * end;
function rail(dist) {
  let s = ((dist % loop) + loop) % loop;
  if (s < span) return [s - span / 2, 185, 0];
  s -= span;
  if (s < end) {
    const t = s / radius;
    return [span / 2 + radius * sin(t), 42.5 + radius * cos(t), -t];
  }
  s -= end;
  if (s < span) return [span / 2 - s, -100, -PI];
  const t = (s - span) / radius;
  return [-span / 2 - radius * sin(t), 42.5 - radius * cos(t), -PI - t];
}
function line(b, p, q, w, col, kind = 0) {
  const a = V(...p),
    d = V(...q)
      .sub(a)
      .normalize(),
    v = d
      .clone()
      .cross(abs(d.y) > 0.98 ? V(0, 0, 1) : V(0, 1, 0))
      .setLength(w * 0.5);
  const u = d
    .clone()
    .cross(v)
    .setLength(w * 0.5);
  for (const e of [u, v]) {
    const s = V(...p),
      t = V(...q);
    b.face(
      s.clone().sub(e).toArray(),
      t.clone().sub(e).toArray(),
      t.add(e).toArray(),
      s.add(e).toArray(),
      col,
      kind,
    );
  }
}
const lamps = [],
  cars = [],
  trains = [],
  vessels = [];
let axle;
function streetLight(b, x, y, z, scale = 1) {
  b.box(x, y + 3.88 * scale, z, 0.139, 7.76 * scale, 0.135, steel);
  b.box(x, y + 7.74 * scale, z, 0.71, 0.29, 0.61, ivory, 4);
  lamps.push([x, y + 7.79 * scale, z]);
}
function viaduct(b) {
  const n = 304,
    dl = loop / n;
  for (let i = 0; i < n; i++) {
    const [x, z, rot] = rail(dl * i);
    function piece(off, y, w, h, c, s = 0) {
      b.box(x - sin(rot) * off, y, z + cos(rot) * off, dl + 0.28, h, w, c, s, 0, rot);
    }
    piece(0, 25, 8.4, 1.74, 0x384054);
    piece(0, 23.46, 5.77, 1.57, coal);
    for (let side of [-1, 1]) {
      piece(4.05 * side, 26.31, 0.33, 1.11, 0x5a6375);
      piece(4.239 * side, 26.35, 0.131, 0.25, ice, 4);
      piece(1.06 * side, 26.077, 0.196, 0.364, 0x888899);
    }
    if (!(i % 4) && abs(x - 45) > 5) {
      b.box(x, 11.43, z, 3.74, 23, 4.567, 0x454860, 0, 0, rot);
      b.box(x, 22, z, 5.11, 2.91, 6.12, 0x434859, 0, 0, rot);
      b.box(x, 1.43, z, 6.32, 2.87, 7.2, coal, 0, 0, rot);
    }
  }
  const z = 204;
  b.box(0, 18.34, z, 2270, 3.32, 21, 0x343e4c);
  b.box(0, 19.985, z, 2270, 0.071, 20, 0x15192c, 3);
  for (let s of [-1, 1]) {
    b.box(0, 20.26, z + s * 10.17, 2232, 0.86, 0.65, steel);
    b.box(0, 19.48, z + s * 10.59, 2230, 0.32, 0.26, amber, 4);
    for (let i = -84; i < 84; i++) b.box(i * 12, 20.061, z + s * 4.581, 5, 0.016, 0.141, 0xc5beb5);
  }
  for (let i = -35; i <= 35; i++) {
    streetLight(b, i * 32, 20, z, 1.13);
    if (abs(i) > 9 && i % 2 === 0) {
      b.box(i * 32, 8, z, 5, 17, 13.1, steel);
      b.box(i * 32, 16, z, 7.6, 2, 19.7, steel);
    }
  }
  for (let side of [-1, 1]) {
    const x = side * 302;
    b.box(x, 3, z, 18, 6, 37, coal);
    for (let d of [-1, 1]) {
      const k = z + d * 12.7;
      b.box(x, 62, k, 7.1, 124, 5.81, 0x525769);
      b.box(x, 124, k, 4, 6, 3, 0x454953);
      b.box(x, 128, k, 1.23, 1.98, 1.92, red, 5);
      b.box(x + 3.62, 74, k, 0.31, 93, 0.581, ivory, 4);
      b.box(x - 3.62, 74, k, 0.31, 93, 0.581, ivory, 4);
      for (let i = -1; i <= 1; i += 2) {
        let last = [x, 122, k];
        for (let j = 1; j <= 30; j++) {
          const f = j / 30,
            xx = x + 302 * i * f,
            yy = 122 - 88 * (1 - (1 - f) ** 2);
          const tip = [xx, yy, k];
          line(b, last, tip, 1.06, 0x4b4e62);
          line(b, [xx, 20, k], tip, 0.336, steel);
          b.box(xx, yy + 0.6, k, 1.019, 0.92, 0.96, ivory, 4);
          last = tip;
        }
      }
    }
    for (let y of [15, 51, 91, 114]) b.box(x, y, z, 6.76, 5.6, 27, 0x47495a);
  }
}
function wheel(b) {
  const x = -339,
    y = 68,
    z = 12,
    r = 56;
  for (let side of [-1, 1])
    for (let d of [-1, 1]) {
      line(b, [x + side * 29, 1, z + d * 11], [x, y, z + d * 4], 2.2, steel);
      line(b, [x + side * 29, 1, z + d * 11], [x, y, z + d * 4], 0.44, ivory, 4);
    }
  b.box(x, y, z, 5, 5, 16, ivory, 4);
  const ring = new Batch();
  for (let i = 0; i < 84; i++) {
    const a = (i * TAU) / 84;
    const p = (j, r, z = 0) => [cos(j) * r, sin(j) * r, z];
    for (let d of [-1, 1]) {
      const s = p(a, r, d * 2),
        t = p(a + TAU / 84, r, d * 2);
      line(ring, s, t, 1.22, 0xff9659, 4);
      if (i % 2 === 0) {
        ring.box(...s, 2.71, 2.75, 3.56, 0xffddb2, 4);
        line(ring, [0, 0, d * 5], s, 0.361, 0xf6886c, 4);
      }
    }
  }
  axle = ring.build();
  axle.position.set(x, y, z);
}
function traffic() {
  const stock = new Batch();
  stock.box(0, 1.99, 0, 18.22, 3.64, 3.71, 0xb4bdc2);
  stock.box(0, 4, 0, 16.41, 0.764, 3.21, 0x727888);
  stock.box(0, 0.239, 0, 17.54, 0.471, 3.317, 0x283248);
  stock.box(0, 2.23, 0, 18.37, 1.63, 3.86, coal);
  for (let j = -4; j <= 4; j++) {
    stock.box(1.964 * j, 2.21, 0, 1.57, 1.16, 3.95, 0xffca88, 4);
    stock.box(j * 2, 0.11, 0, 1.11, 0.44, 2.8, 0x0b0f16);
  }
  stock.box(0, 1.081, 0, 18.381, 0.327, 3.99, 0x4dbfff, 4);
  for (let d of [-1, 1]) stock.box(9.21, 1.37, d * 1.33, 0.183, 0.397, 0.43, ivory, 4);
  stock.box(-9.246, 2.19, 0, 0.12, 1.34, 2.82, 0x14293c);
  stock.box(-9.317, 3.285, 0, 0.17, 0.305, 1.28, 0xf59f34, 4);
  for (const d of [-1, 1]) stock.box(-9.346, 1.12, 1.407 * d, 0.178, 0.569, 0.528, red, 4);
  for (const n of [-5, 5]) stock.box(n, 4.467, 0, 4.746, 0.346, 2.46, 0x545f6b);
  const car = stock.build();
  for (let i = 0; i < 7; i++) {
    const coach = i ? car.clone() : car;
    if (i) city.add(coach);
    trains.push(coach);
  }
  for (const c of [0xdad8cb, 0x495067, 0x1c2339, 0xb95b37, 0xe8a43a]) {
    const b = new Batch();
    b.box(0, 0.679, 0, 4.56, 0.797, 1.851, c);
    b.box(-0.078, 1.181, 0, 2.679, 0.646, 1.77, 0x11192c);
    b.box(-0.078, 1.554, 0, 2.51, 0.143, 1.722, c);
    for (let d of [-1, 1]) {
      b.box(2.356, 0.757, d * 0.661, 0.34, 0.359, 0.562, 0xfff7d9, 4);
      b.box(-2.321, 0.795, d * 0.645, 0.27, 0.342, 0.646, 0xff1f0c, 4);
      b.box(4, 0.12, d * 0.61, 3.729, 0.01, 0.32, 0xb89a72, 4);
      b.box(-3.72, 0.14, d * 0.71, 3.462, 0.041, 0.328, 0xb90e05, 4);
    }
    const proto = b.build();
    for (let j = 0; j < 60; j++) {
      const o = j ? proto.clone() : proto;
      if (j) city.add(o);
      const s = j % 2 ? 1 : -1;
      const road = j > 27 ? 1 : 0;
      const lane = Math.floor(range(0, 2));
      const x = j > 46 ? 45 : road ? pick([-225, -135, -45, 45, 135, 225]) : 0;
      cars.push({ o, s, road, x, id: rand(), lane, speed: road ? 12 + lane * 4 : 21 + lane * 7 });
    }
  }
}
function boat() {
  const b = new Batch();
  b.box(0, 1.011, 0, 31, 2, 8.39, coal);
  b.box(0, 2.09, 0, 30.41, 0.35, 8.57, ivory, 4);
  b.box(-2, 3.66, 0, 23, 3, 7.7, 0x9b9fa7);
  b.box(-4, 5.954, 0, 14.3, 1.94, 5.819, 0x707582);
  b.box(-6, 8.43, 0, 0.38, 4, 0.372, steel);
  b.box(-6, 10.48, 0, 0.47, 0.536, 0.526, red, 4);
  for (let i = 0; i < 12; i++) b.box(-12 + i * 1.78, 4, 0, 1.291, 1.461, 7.811, 0xffc872, 4);
  for (let j of [-1, 1])
    for (let k = 0; k < 57; k++)
      b.box(
        -k * 1.22,
        0.19,
        j * (4.09 + k * 0.24 + rand() * 1.9),
        1 + rand() * 4,
        0.12,
        rand() * 1.23,
        0x9caec2,
      );
  vessels.push(b.build());
}
function waterfront(b) {
  lamps.length = 0;
  cars.length = 0;
  vessels.length = 0;
  trains.length = 0;
  b.box(0, 2.46, 5, 3150, 3, 13, 0x282c3a);
  b.box(0, 3.75, 11.563, 2940, 0.313, 0.283, amber, 4);
  for (let i = -61; i <= 61; i++) {
    streetLight(b, i * 21, 4, 8, 0.86);
    if (!(i % 3)) b.box(i * 21, 4.763, 5, 9.35, 1.59, 3.857, coal);
  }
  for (let i = -7; i <= 7; i++) {
    const x = 45 + i * 90;
    b.box(x, 4, -592, 15, 0.156, 1180, 0x172138, 6);
    for (let s of [-1, 1]) {
      b.box(x + s * 7.75, 4.1, -592, 1.76, 0.424, 1180, 0x676575);
      b.box(x + s * 6.91, 4.322, -592, 0.163, 0.101, 1180, 0xaaaa90);
    }
    for (let j = 0; j < 47; j++) {
      streetLight(b, x + 7.6, 4, -j * 25);
      streetLight(b, x - 7.6, 4, -j * 25);
      if (abs(i) <= 3)
        for (let d of [-1, 1]) {
          b.box(x, 4.091, -j * 25 + d * 6, 0.19, 0.012, 6, 0xffca73);
          b.box(x + d * 3.7, 4.091, -j * 25 + 6, 0.133, 0.012, 6, 0xeeeeee);
        }
    }
  }
  viaduct(b);
  traffic();
  wheel(b);
  boat();
  installLights();
}
function trainPos(t) {
  return 513 + t * 23;
}
function animateCity(t) {
  trains.forEach((o, i) => {
    const [x, z, a] = rail(trainPos(t) - i * 18.89);
    o.position.set(x, 26.373, z);
    o.rotation.y = -a;
  });
  for (const { o, s, road, x, id, lane, speed } of cars) {
    if (road) {
      o.position.set(x + s * (1.927 + lane * 3.281), 4.105, -25 - ((id * 937 + t * speed) % 937));
      if (s < 0) o.position.z = -987 - o.position.z;
      o.rotation.y = (s * PI) / 2;
    } else {
      o.position.set(s * (((id * 1843 + t * speed) % 1843) - 921), 20.08, 204 + s * (2.42 + lane * 4.41));
      o.rotation.y = s < 0 ? PI : 0;
    }
  }
  axle.rotation.z = t * 0.044;
  vessels[0].position.set(((t * 7.31 + 552) % 1200) - 600, 0.372 + 0.12 * sin(t), 77);
  vessels[0].rotation.x = sin(t * 0.79) * 0.04;
}

// Pinhole halos for street lamps and lit windows. Depth test lets buildings occlude them.
function installLights() {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(lamps.flat(), 3));
  const m = shader(
    `uniform float viewport;
 void main(){
  vec4 v=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp(viewport*9./(-v.z),5.,92.);
 }`,
    `uniform float hour;
 void main(){
  float r=length(gl_PointCoord-.5);
  float shine=(.66*exp(-r*9.)+.964*exp(-r*r*440.))*(1.-smoothstep(1.,2.,hour)*.81);
  gl_FragColor=vec4(1.,.49,.151,shine);
 }`,
    { blending: T.AdditiveBlending, transparent: true, depthWrite: false },
  );
  const points = new T.Points(g, m);
  city.add(points);
}
uniforms.viewport = { value: 720 };
const bloom = new T.WebGLRenderTarget(1, 1, { depthBuffer: false }),
  blur = bloom.clone();
const plane = new T.PlaneGeometry(2, 2);
const postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new T.Mesh(plane);
quad.frustumCulled = false;
const postUniforms = {
  inputImage: { value: worldRT.texture },
  lightImage: { value: bloom.texture },
  delta: { value: new T.Vector2() },
};
function post(frag) {
  return new T.ShaderMaterial({
    uniforms: postUniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:
      `varying vec2 p;uniform sampler2D inputImage,lightImage;uniform vec2 delta;
 void main(){` +
      frag +
      '}',
  });
}
const extract = post(`
 vec3 c=vec3(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec3 v=texture2D(inputImage,p+delta*vec2(float(i),float(j))).rgb;
  c+=max(vec3(0.),v-.474)*smoothstep(.36,.96,max(max(v.r,v.b),v.g));
 }
 gl_FragColor=vec4(c/9.,1.);`);
const diffuse = post(`
 vec3 sum=texture2D(inputImage,p).rgb*.216;
 for(int i=1;i<=5;i++){
  float n=float(i),f=.201*exp(-.133*n*n);
  sum+=(texture2D(inputImage,p+delta*n).rgb+texture2D(inputImage,p-delta*n).rgb)*f;
 }
 gl_FragColor=vec4(sum,1.);`);
const composite = post(`
 vec3 rgb=texture2D(inputImage,p).rgb;
 vec3 light=texture2D(lightImage,p).rgb;
 vec2 q=p-.5;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
 rgb=(rgb-.285)*1.17+.276;
 rgb=mix(vec3(dot(rgb,vec3(.24,.691,.069))),rgb,1.152);
 rgb+=light*vec3(.786,.63,.526);
 rgb*=1.-.61*dot(q,q);
 rgb+=vec3(.007,.013,.034)+.016*(grain-.5);
 gl_FragColor=vec4(rgb,1.);`);
function finish() {
  const w = worldRT.width,
    h = worldRT.height;
  bloom.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
  blur.setSize(bloom.width, bloom.height);
  function apply(material, source, dest, x, y) {
    postUniforms.inputImage.value = source.texture;
    postUniforms.delta.value.set(x, y);
    quad.material = material;
    renderer.setRenderTarget(dest);
    renderer.render(quad, postCam);
  }
  apply(extract, worldRT, bloom, 1.39 / w, 1.39 / h);
  apply(diffuse, bloom, blur, 5 / w, 0);
  apply(diffuse, blur, bloom, 0, 5 / h);
  apply(composite, worldRT, null, 0, 0);
}

// Sample a local text stencil into independent flight targets. The exact same
// paths are used for the reflection, display, poster and animated export.
let fleet,
  showStart = 0;
uniforms.age = { value: 0 };
const fleetMat = shader(
  `
 attribute vec4 flight;
 uniform float age,viewport;
 varying vec3 shade;varying float alpha;
 void main(){
  float t=mod(max(0.,age),14.);
  float k=flight.w;
  float launch=smoothstep(k*1.24,2.87+1.481*k,t);
  float leave=smoothstep(9.7+k,13.18+k*.7,t);
  float arc=sin(launch*3.14159);
  vec3 q=mix(flight.xyz,position,launch);
  float angle=6.283*k+launch*3.47;
  q+=vec3(cos(angle)*158.,126.+sin(angle)*84.,sin(angle)*148.)*arc;
  q+=vec3(512.*cos(angle),317.*sin(angle)-91.,k*466.)*leave;
  q.y+=sin(age*1.81+k*4.61)*1.68;
  vec4 v=modelViewMatrix*vec4(q,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp(24.*viewport/(-v.z),5.,38.);
  float h=sin(position.x*.006+age*1.337)*.5+.5;
  shade=mix(vec3(.16,.71,1.),vec3(1.,.453,.133),smoothstep(.21,.73,h));
  alpha=(1.-smoothstep(.386,.966,leave))*smoothstep(.0,.131,launch)*(.786+.19*sin(k*7.+age*4.7));
 }`,
  `varying vec3 shade;varying float alpha;
 void main(){
  float d=length(gl_PointCoord-.5);
  vec3 c=(shade*exp(-d*9.)*1.846+vec3(.843)*exp(-d*d*206.));
  gl_FragColor=vec4(c,alpha);
 }`,
  { transparent: true, blending: T.AdditiveBlending, depthWrite: false },
);
function spell(text) {
  if (fleet) {
    scene.remove(fleet);
    fleet.geometry.dispose();
  }
  const cv = document.createElement('canvas');
  cv.width = 1200;
  cv.height = 190;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = 'white';
  ctx.font = '900 149px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 600, 102, 1140);
  const pixels = ctx.getImageData(0, 0, 1200, 190).data;
  const rng = random(seed + 19817),
    pos = [],
    flight = [];
  for (let y = 1; y < 190; y += 6)
    for (let x = 2; x < 1200; x += 6) {
      if (pixels[(y * 1200 + x) * 4 + 3] < 89) continue;
      pos.push((x - 600) * 0.77, 516 + (95 - y) * 0.918, -160 + rng() * 3);
      flight.push((rng() - 0.5) * 946, 11 + rng() * 22, -5 + rng() * 111, rng());
    }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geom.setAttribute('flight', new T.Float32BufferAttribute(flight, 4));
  fleet = new T.Points(geom, fleetMat);
  fleet.frustumCulled = false;
  scene.add(fleet);
}
