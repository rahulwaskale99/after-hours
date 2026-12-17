import { GIFEncoder, quantize, applyPalette } from 'gifenc';
let gifUrl;
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 40000);
}
function stamp(c, w, h) {
  const f = w / 1200,
    g = c.createLinearGradient(0, h - 153 * f, 0, h);
  g.addColorStop(0, '#03071200');
  g.addColorStop(1, '#030712e6');
  c.fillStyle = g;
  c.fillRect(0, h - 153 * f, w, 153 * f);
  c.fillStyle = '#ffffff';
  c.font = 'bold ' + 28 * f + 'px Arial';
  c.fillText('waskel_Ji', 37 * f, h - 51 * f);
  c.font = 18 * f + 'px monospace';
  c.fillStyle = '#ffc095';
  c.fillText('after-hours', 37 * f, h - 25 * f);
  c.textAlign = 'right';
  c.fillStyle = '#ffffff';
  c.font = '500 ' + 25 * f + 'px Arial';
  c.fillText(profile.name + ' City', w - 37 * f, h - 31 * f, w * 0.56);
  c.textAlign = 'left';
}
async function renderMedia(animated) {
  if (exporting) return;
  const w = animated ? 736 : 1920,
    h = animated ? 414 : 1080;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: animated });
  const before = [mode, phase, showStart];
  const status = $('shareStatus'),
    btn = $('gif');
  exporting = true;
  abortExport = false;
  for (const id of ['png', 'gif']) $(id).disabled = true;
  try {
    if (animated) {
      mode = 4;
      phase = 1;
      showStart = 0;
    }
    const count = animated ? 64 : 1;
    const gif = animated ? GIFEncoder() : null;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    dimensions(w, h);
    for (let i = 0; i < count; i++) {
      if (abortExport) return;
      frame(animated ? i * 0.127 : elapsed);
      c.drawImage(canvas, 0, 0, w, h);
      stamp(c, w, h);
      if (!animated) {
        const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
        if (blob && !abortExport) {
          download(blob, 'after-hours.png');
          status.textContent = 'Wallpaper saved.';
        }
        return;
      }
      const pixels = c.getImageData(0, 0, w, h).data;
      const palette = quantize(pixels, 256, { format: 'rgb444' });
      const index = applyPalette(pixels, palette, 'rgb444');
      gif.writeFrame(index, w, h, { palette, delay: i === count - 1 ? 680 : 90, repeat: 0 });
      btn.querySelector('small').textContent = Math.round((100 * (i + 1)) / count) + '%';
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    if (abortExport) return;
    gif.finish();
    if (gifUrl) URL.revokeObjectURL(gifUrl);
    gifUrl = URL.createObjectURL(new Blob([gif.bytes()], { type: 'image/gif' }));
    $('preview').src = gifUrl;
    $('saveGif').href = gifUrl;
    $('results').hidden = false;
    $('saveGif').focus();
    status.textContent = 'Animation ready.';
  } catch (err) {
    status.textContent = 'Rendering failed. Close this panel and try again.';
    console.error(err);
  } finally {
    [mode, phase, showStart] = before;
    resize();
    dirty = true;
    exporting = false;
    for (const id of ['png', 'gif']) $(id).disabled = false;
    btn.querySelector('small').textContent = 'GIF';
  }
}
async function copyText(text, what) {
  try {
    await navigator.clipboard.writeText(text);
    $('shareStatus').textContent = what + ' copied.';
  } catch {
    $('link').value = text;
    $('link').focus();
    $('link').select();
    $('shareStatus').textContent = 'Select Copy to save the highlighted text.';
  }
}
function sharing() {
  $('link').value = linkTo();
  $('shareStatus').textContent = '';
  $('native').hidden = !navigator.share;
  dialog('sharing', 'After Hours', 'Share your city');
}
document.getElementById('share').onclick = sharing;
document.getElementById('link').onclick = (e) => e.target.select();
document.getElementById('copy').onclick = () => {
  $('link').value = linkTo();
  copyText(linkTo(), 'Link');
};
document.getElementById('native').onclick = async () => {
  try {
    await navigator.share({
      title: 'After Hours',
      text: 'Meet me in ' + profile.name + ' City',
      url: linkTo(),
    });
  } catch (e) {
    if (e.name !== 'AbortError') copyText(linkTo(), 'Link');
  }
};
document.getElementById('png').onclick = () => renderMedia(false);
document.getElementById('gif').onclick = () => renderMedia(true);
document.getElementById('markdown').onclick = () =>
  copyText('[![My city in After Hours](./city.gif)](' + linkTo(4, false) + ')', 'README snippet');
