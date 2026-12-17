const $ = (id) => document.getElementById(id);
const icons = {
  sun: 'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6M18.4 18.4 20 20M4 20l1.6-1.6M18.4 5.6 20 4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  sunset: 'M2 17h20M6 21h12M12 2v5m-3-3 3 3 3-3M6 17a6 6 0 0 1 12 0M2 12h1M5 8l1 1m12 0 1-1m2 4h1',
  moon: 'M20.9 13.3A9.11 9.11 0 0 1 10.7 3.1 9.12 9.12 0 1 0 20.9 13.3ZM18 3v5m-2.5-2.5h5',
  muted: 'M11 5 6 9H2v6h4l5 4ZM16 10l5 5m0-5-5 5',
  sound: 'M11 5 6 9H2v6h4l5 4ZM15 8q4 4 0 8m3-11q7 7 0 14',
  star: 'm12 2.3 3.07 6.28L22 9.6l-5 4.86 1.18 6.93L12 18.1l-6.18 3.29L7 14.46 2 9.6l6.93-1.02Z',
  arrow: 'M5 19 19 5M6 5h13v13',
  focus: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  city: 'M2 21h20M4 21V10h5m0 11V4h7v17m0-9h4v9M12 8h1m-1 4h1m-1 4h1',
  train: 'M5 6q0-4 7-4t7 4v9q0 3-3 3H8q-3 0-3-3ZM5 11h14m-7-8v8M8 15h.5m7 0h.5M8 18l-3 4m11-4 3 4',
  car: 'M4 10 6 5h12l2 5M3 11l-1 2v5h20v-5l-1-2ZM5 18v2m14-2v2M6 14.5h2m8 0h2',
  plane: 'M11 15 3 18v-3l8-6V4q1-4 2 0v5l8 6v3l-8-3v4l2 2H9l2-2Z',
  spark: 'M10 3q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6M19 17v5m-2.5-2.5h5',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 4 20 12 6 20Z',
  share: 'M12 15V2M7 7l5-5 5 5M5 10H3v11h18V10h-2',
  x: 'm6 6 12 12M18 6 6 18',
  waves: 'M3 19V9m6 10V3m6 16V6m6 13v-7',
  house: 'M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7',
  heart: 'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  film: 'M2 4h20v16H2ZM6 4v16M18 4v16M2 9h4m12 0h4M2 15h4m12 0h4',
  download: 'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
  copy: 'M9 9h12v12H9ZM15 6V3H3v12h3',
  next: 'm9 6 6 6-6 6',
};
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  for (const [key, v] of Object.entries({
    stroke: 'currentColor',
    'stroke-width': name === 'pause' ? 3 : 1.75,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    fill: 'none',
    d: icons[name],
  }))
    path.setAttribute(key, v);
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-i]').forEach((el) => el.prepend(icon(el.dataset.i)));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused = reduced,
  elapsed = 0,
  last = 0,
  desired = 0,
  drift = 0,
  dirty = true,
  exporting = false,
  abortExport = false;
let angleTarget = 0.19,
  altTarget = 160,
  zoomTarget = 1,
  profile,
  formGit = true,
  request,
  tipTimer;
const modal = $('modal');
const byMode = [...document.querySelectorAll('[data-mode]')],
  byTime = [...document.querySelectorAll('[data-time]')];
function notify(msg) {
  $('toast').textContent = msg;
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => ($('toast').textContent = ''), 3100);
}
function dialog(section, kicker, title) {
  $('heading').textContent = title;
  $('eyebrow').textContent = kicker;
  modal.querySelectorAll('section').forEach((s) => (s.hidden = s.id !== section));
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $('tooltip').hidden = true;
}
$('close').onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) modal.close();
  }
};
modal.onclose = () => {
  request?.abort();
  abortExport = true;
};
const themeColors = {
  Java: 0xff7959,
  JavaScript: 0xffd569,
  TypeScript: 0x5acaff,
  Python: 0x63bfff,
  HTML: 0xff7852,
  CSS: 0xc297ff,
  Go: 0x68ffec,
  Rust: 0xf6a774,
  Vue: 0x70ffc4,
  Swift: 0xff8555,
};
const owner = 'rahulwaskale99';
const demo = {
  name: 'Rahul',
  login: owner,
  curated: true,
  items: [
    ['after-hours', 'JavaScript'],
    ['reposcope', 'JavaScript'],
    ['pocket-universe', 'HTML'],
    ['devmind-ai', 'Java', 1],
    ['expense-tracker-api', 'Java'],
    ['rate-limiter', 'Java'],
    ['log-analyzer', 'Java'],
    ['Java-Backend-Projects', null, 1],
  ].map(([name, language, stars = 0]) => ({ name, language, stars })),
};
const baseURL = 'https://rahulwaskale99.github.io/after-hours/';
const clean = (s, n) =>
  [...(s || '').trim().replace(/[\u0000-\u0008\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '')]
    .slice(0, n)
    .join('');
function linkTo(shot = mode, includeNote = true) {
  const params = new URLSearchParams();
  if (profile.curated) params.set('demo', '1');
  else if (profile.login) params.set('github', profile.login);
  else {
    params.set('name', profile.name);
    if (profile.note && includeNote) params.set('note', profile.note);
  }
  params.set('view', String(shot));
  params.set('light', String(shot === 4 ? 1 : desired));
  return baseURL + '#' + params;
}
function updateLink() {
  if (!profile) return;
  try {
    history.replaceState(null, '', '#' + linkTo().split('#')[1]);
  } catch {}
}
function reset() {
  zoomTarget = zoom = 1;
  angleTarget = angle = 0.19;
  altTarget = alt = 160;
  drift = 0;
}
function lighting(n, instant = false) {
  desired = n;
  if (instant || paused || reduced) phase = n;
  for (const b of byTime) b.setAttribute('aria-pressed', +b.dataset.time === n);
  dirty = true;
}
function togglePause(p) {
  paused = p;
  const b = $('pause');
  b.replaceChildren(icon(p ? 'play' : 'pause'));
  b.title = p ? 'Resume animation' : 'Pause animation';
  b.setAttribute('aria-label', b.title);
  dirty = true;
}
function cut(n, instant = false) {
  if (!instant && !reduced)
    canvas.animate([{ opacity: 0.42 }, { opacity: 1 }], { duration: 370, easing: 'ease-out' });
  if (!instant && paused) togglePause(false);
  if (n === 4) {
    showStart = elapsed - (paused ? 5 : 0);
    lighting(1, instant);
  }
  mode = n;
  if (n === 0) reset();
  for (const b of byMode) b.setAttribute('aria-pressed', +b.dataset.mode === mode);
  $('hint').style.opacity = n === 0 ? 1 : 0;
  $('tooltip').hidden = true;
  canvas.style.cursor = n === 0 ? 'grab' : 'default';
  dirty = true;
}
byTime.forEach(
  (b) =>
    (b.onclick = () => {
      if (mode === 4) cut(0);
      lighting(+b.dataset.time);
      updateLink();
    }),
);
byMode.forEach(
  (b) =>
    (b.onclick = () => {
      cut(+b.dataset.mode);
      updateLink();
    }),
);
$('pause').onclick = () => togglePause(!paused);
function display(data, view = 0, light = 0) {
  profile = data;
  repos = (profile.items || []).map((r) => ({ ...r, color: themeColors[r.language] || ice }));
  elapsed = 0;
  generate(data.login || data.name, 0, data.name);
  reset();
  lighting(light, true);
  cut(view, true);
  $('title').textContent = data.name + ' City';
  $('title').title = data.name + ' City';
  const info = document.createElement('span');
  info.textContent = data.login ? '@' + data.login : profile.note ? 'Open message' : 'Name in lights';
  $('identity').replaceChildren(info, icon('next'));
  $('identity').title = profile.login
    ? 'Browse the landmarks'
    : profile.note
      ? 'Read message'
      : 'Start drone show';
  $('hint').textContent = towers.length
    ? 'Drag to orbit  /  Click a tower'
    : 'Drag to orbit  /  Scroll to zoom';
  document.title = data.name + ' City · After Hours';
  $('results').hidden = true;
  if (profile.note) readMessage();
}
function readMessage() {
  dialog('letter', 'After Hours • A message', 'For ' + profile.name);
  $('message').textContent = profile.note;
}
$('land').onclick = () => {
  modal.close();
  cut(4);
  updateLink();
};
function project(t) {
  const r = t.repo;
  dialog(
    'project',
    'Landmark ' + String(towers.indexOf(t) + 1).padStart(2, '0') + '  /  ' + Math.round(t.h) + ' m',
    r.name,
  );
  $('details').textContent = [
    r.language || 'Project',
    profile.curated ? '' : r.stars + ' stars',
    r.description,
  ]
    .filter(Boolean)
    .join('  ·  ');
  $('visit').href =
    'https://github.com/' + encodeURIComponent(profile.login) + '/' + encodeURIComponent(r.name);
}
function directory() {
  dialog('directory', 'City guide', '@' + profile.login);
  $('source').textContent = profile.unavailable
    ? 'GitHub is unavailable. This skyline is based on the username only.'
    : profile.curated
      ? 'A selection of public projects from the creator.'
      : repos.length
        ? 'Landmarks are based on up to eight recently pushed public projects.'
        : 'This account has no public repositories to map.';
  $('list').replaceChildren();
  for (const t of towers) {
    const b = document.createElement('button');
    b.className = 'row';
    b.textContent = t.repo.name;
    const sm = document.createElement('small');
    sm.textContent = Math.round(t.h) + ' m';
    b.append(sm, icon('next'));
    b.onclick = () => project(t);
    $('list').append(b);
  }
}
$('identity').onclick = () =>
  profile.login ? directory() : profile.note ? readMessage() : (cut(4), updateLink());
$('viewAll').onclick = directory;
function chooseForm(git, focus = true) {
  request?.abort();
  formGit = git;
  $('dev').setAttribute('aria-pressed', git);
  $('gift').setAttribute('aria-pressed', !git);
  $('gitFields').hidden = !git;
  $('nameFields').hidden = git;
  $('problem').textContent = '';
  if (focus) $(git ? 'login' : 'guest').focus();
}
$('dev').onclick = () => chooseForm(true);
$('gift').onclick = () => chooseForm(false);
$('create').onclick = () => {
  dialog('creator', 'After Hours', 'Create your city');
  chooseForm(formGit);
};
async function github(input) {
  const login = input
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/$/, '');
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(login)) throw Error('Enter a valid GitHub username.');
  request?.abort();
  const control = (request = new AbortController());
  const timeout = setTimeout(() => control.abort('timeout'), 10500);
  try {
    const response = await fetch(
      'https://api.github.com/users/' + encodeURIComponent(login) + '/repos?sort=pushed&per_page=100',
      { signal: control.signal, credentials: 'omit', referrerPolicy: 'no-referrer' },
    );
    if (response.status === 404) throw Error('That GitHub account could not be found.');
    if (!response.ok) throw Error('GitHub is busy. Try again later or choose Any name.');
    const list = await response.json();
    const owned = list.filter((r) => !r.fork && r.name.toLowerCase() !== login.toLowerCase());
    const selected = [...owned, ...list.filter((r) => !owned.includes(r))].slice(0, 8);
    return {
      name: login,
      login,
      items: selected.map((r) => ({
        name: r.name,
        stars: r.stargazers_count || 0,
        language: r.language,
        description: clean(r.description, 185),
      })),
    };
  } finally {
    clearTimeout(timeout);
    if (request === control) request = null;
  }
}
$('form').onsubmit = async (e) => {
  e.preventDefault();
  const b = $('generate');
  b.disabled = true;
  $('problem').textContent = '';
  try {
    let data;
    if (formGit) data = await github($('login').value);
    else {
      const name = clean($('guest').value, 32);
      if (!name) throw Error('Enter a name to light up the sky.');
      data = { name, note: clean($('note').value, 280) };
    }
    if (!modal.open) return;
    modal.close();
    display(data, 0, 0);
    updateLink();
    if (!data.note) notify('Your skyline is ready. Try the drone show.');
  } catch (err) {
    if (err.name !== 'AbortError')
      $('problem').textContent =
        /GitHub/.test(err.message) || err.message?.startsWith('Enter')
          ? err.message
          : 'Could not reach GitHub. Try Any name or check your connection.';
  } finally {
    b.disabled = false;
  }
};
async function route() {
  const p = new URLSearchParams(location.hash.slice(1)),
    view = clamp(parseInt(p.get('view')) || 0, 0, 4),
    light = clamp(parseInt(p.get('light')) || 0, 0, 2);
  const name = clean(p.get('name'), 32),
    login = clean(p.get('github'), 39);
  if (name) display({ name, note: clean(p.get('note'), 280) }, view, light);
  else if (login) {
    try {
      display(await github(login), view, light);
    } catch (error) {
      if (error.name === 'AbortError') return;
      display({ name: login, login, unavailable: true }, view, light);
      notify('GitHub unavailable. Showing a name-based skyline.');
    }
  } else display(demo, view, light);
  $('boot').hidden = true;
}
const pointers = new Map(),
  ray = new T.Raycaster();
let moved = 0,
  pinch = 0;
function towerAt(x, y) {
  if (mode !== 0 || !towers.length || exporting) return;
  ray.setFromCamera({ x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 }, camera);
  let first,
    nearest = Infinity;
  for (const t of towers) {
    const pos = ray.ray.intersectBox(
      new T.Box3(V(t.x - t.w * 0.5, 4, t.z - t.d * 0.5), V(t.x + t.w * 0.5, t.h, t.z + t.d * 0.5)),
      V(),
    );
    if (!pos) continue;
    const distance = pos.distanceTo(camera.position);
    if (distance < nearest) {
      first = t;
      nearest = distance;
    }
  }
  return first;
}
function spacing() {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}
canvas.onpointerdown = (e) => {
  if (mode) return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  drift = 0;
  moved = 0;
  $('tooltip').hidden = true;
  if (pointers.size === 2) {
    pinch = spacing();
    moved = 70;
  }
};
canvas.onpointermove = (e) => {
  const x = e.clientX,
    y = e.clientY;
  if (pointers.has(e.pointerId)) {
    const pt = pointers.get(e.pointerId),
      dx = x - pt.x,
      dy = y - pt.y;
    moved += abs(dx) + abs(dy);
    pt.x = x;
    pt.y = y;
    if (pointers.size === 2) {
      const d = spacing();
      zoomTarget = clamp((zoomTarget * pinch) / max(1, d), 0.58, 1.64);
      pinch = d;
    } else {
      angleTarget -= dx * 0.0043;
      altTarget = clamp(altTarget + dy * 0.947, 41, 568);
      drift = clamp(-dx * 0.0013, -0.03, 0.03);
    }
    dirty = true;
    $('hint').style.opacity = 0;
    return;
  }
  const hit = towerAt(x, y),
    el = $('tooltip');
  el.hidden = !hit;
  canvas.style.cursor = hit ? 'pointer' : mode ? 'default' : 'grab';
  if (hit) {
    el.textContent = hit.repo.name + ' ↗';
    el.style.left = clamp(x + 12, 10, innerWidth - el.offsetWidth - 10) + 'px';
    el.style.top = max(12, y - 49) + 'px';
  }
};
canvas.onpointerleave = () => ($('tooltip').hidden = true);
canvas.onpointerup = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  if (moved < 6) {
    const hit = towerAt(e.clientX, e.clientY);
    if (hit) project(hit);
  }
};
canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
canvas.onwheel = (e) => {
  e.preventDefault();
  if (mode) return;
  zoomTarget = clamp(zoomTarget * Math.exp(e.deltaY * 0.00089), 0.58, 1.64);
  dirty = true;
};
function cleanView(hide) {
  document.body.classList.toggle('clean', hide);
  $('reveal').hidden = !hide;
}
$('hide').onclick = () => cleanView(true);
$('reveal').onclick = () => cleanView(false);
window.addEventListener('keydown', (e) => {
  if (modal.open || e.ctrlKey || e.metaKey || e.altKey || exporting) return;
  const key = e.key.toLowerCase();
  if (key === 'h') cleanView($('reveal').hidden);
  else if (key === 'escape') {
    cleanView(false);
    cut(0);
    updateLink();
  } else if (key === 't') {
    if (mode === 4) cut(0);
    lighting((desired + 1) % 3);
    updateLink();
  } else if (/^[1-5]$/.test(key)) {
    cut(+key - 1);
    updateLink();
  } else if (key === ' ' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    togglePause(!paused);
  } else if (!mode) {
    if (key === 'arrowleft') angleTarget -= 0.12;
    if (key === 'arrowright') angleTarget += 0.12;
    if (key === 'arrowup') altTarget = min(568, altTarget + 33);
    if (key === 'arrowdown') altTarget = max(41, altTarget - 33);
    dirty = true;
  }
});
let ctx,
  master,
  step = 0,
  playing = false,
  timer;
function soundtrack() {
  playing = !playing;
  if (playing) {
    ctx ??= new AudioContext();
    ctx.resume();
    master = ctx.createGain();
    master.gain.value = 0.21;
    master.connect(ctx.destination);
    const echo = ctx.createDelay(1),
      gain = ctx.createGain();
    echo.delayTime.value = 0.421;
    gain.gain.value = 0.27;
    master.connect(echo);
    echo.connect(gain);
    gain.connect(echo);
    gain.connect(ctx.destination);
    function tone(freq, duration, vol, detune = 0) {
      const t = ctx.currentTime,
        osc = ctx.createOscillator(),
        env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(vol, t + 0.079);
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + duration + 0.1);
    }
    const tick = () => {
      if (document.hidden || paused) return;
      const base = [0, -5, -3, -7][Math.floor(step / 8) % 4] + (seed % 4);
      const chord = [0, 7, 12, 15, 19, 22, 26],
        pitch = (n) => 110 * 2 ** ((base + n) / 12);
      if (step % 8 === 0) {
        tone(pitch(-12), 5, 0.52);
        [0, 7, 15, 22].forEach((n) => tone(pitch(n), 5, 0.147, -4));
      }
      if (step % 4 !== 3) {
        const f = pitch(chord[2 + (hash(String(seed + (step % 32))) % 5)]);
        tone(f, 2.41, 0.23);
        tone(f * 2.001, 0.76, 0.046);
      }
      step++;
    };
    tick();
    timer = setInterval(tick, 402);
  } else {
    clearInterval(timer);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.074);
  }
  const b = $('music');
  b.setAttribute('aria-pressed', playing);
  b.title = playing ? 'Mute soundtrack' : 'Play soundtrack';
  b.setAttribute('aria-label', b.title);
  b.replaceChildren(icon(playing ? 'sound' : 'muted'));
}
$('music').onclick = soundtrack;
function loopFrame(now) {
  requestAnimationFrame(loopFrame);
  const dt = min(0.12, (now - last) / 1000);
  last = now;
  if (!profile || exporting || document.hidden) return;
  if (!paused) elapsed += dt;
  const f = reduced ? 1 : 1 - Math.exp(-dt * 10);
  if (!pointers.size && abs(drift) > 0.0001 && !reduced && !paused) {
    angleTarget += drift * dt * 60;
    drift *= Math.exp(-dt * 8);
  }
  const moving =
    abs(phase - desired) + abs(angle - angleTarget) + abs(zoom - zoomTarget) + abs(alt - altTarget) > 0.0008;
  if (!dirty && paused && !moving) return;
  phase = mix(phase, desired, smooth(clamp(dt * 8, 0, 1)) * 0.43 + min(1, dt * 2.1) * 0.57);
  if (abs(phase - desired) < 0.002) phase = desired;
  angle = mix(angle, angleTarget, f);
  alt = mix(alt, altTarget, f);
  zoom = mix(zoom, zoomTarget, f);
  frame(elapsed);
  dirty = false;
}
window.addEventListener('resize', () => {
  if (!exporting) resize();
  dirty = true;
});
window.addEventListener('hashchange', () => {
  if (!exporting) route();
});
togglePause(paused);
resize();
route();
requestAnimationFrame(loopFrame);
