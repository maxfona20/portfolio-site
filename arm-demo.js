(() => {
  'use strict';
  const root = document.getElementById('arm64-demo');
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const view = canvas.getContext('2d');
  const original = document.createElement('canvas');
  const processed = document.createElement('canvas');
  const w = canvas.width,
    h = canvas.height;
  for (const item of [original, processed]) {
    item.width = w;
    item.height = h;
  }
  const art = original.getContext('2d', { willReadFrequently: true });
  const effect = processed.getContext('2d');
  if (!view || !art || !effect) return;

  // The deterministic, original artwork provides color and fine detail to compare.
  let seed = 913;
  const next = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const poly = (color, ...points) => {
    art.fillStyle = color;
    art.beginPath();
    art.moveTo(...points[0]);
    for (const point of points.slice(1)) art.lineTo(...point);
    art.closePath();
    art.fill();
  };
  const line = (color, width, ...points) => {
    art.strokeStyle = color;
    art.lineWidth = width;
    art.beginPath();
    art.moveTo(...points[0]);
    for (const point of points.slice(1)) art.lineTo(...point);
    art.stroke();
  };
  const box = (color, x, y, width, height) => {
    art.fillStyle = color;
    art.fillRect(x, y, width, height);
  };
  const circle = (color, x, y, radius) => {
    art.fillStyle = color;
    art.beginPath();
    art.arc(x, y, radius, 0, Math.PI * 2);
    art.fill();
  };
  function illustration() {
    const sky = art.createLinearGradient(0, 0, 0, 178);
    sky.addColorStop(0, '#0b2439');
    sky.addColorStop(0.58, '#24566c');
    sky.addColorStop(1, '#d98264');
    box(sky, 0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      const x = next() * w,
        y = next() * 140,
        opacity = next() * 0.55 + 0.12;
      box('rgba(255,235,190,' + opacity + ')', x, y, next() * 1.4 + 0.45, 0.9);
    }
    const glow = art.createRadialGradient(371, 72, 10, 371, 72, 46);
    glow.addColorStop(0, '#ffc27687');
    glow.addColorStop(1, '#ffc27600');
    box(glow, 321, 22, 100, 100);
    circle('#ffe2a1', 371, 72, 20);
    for (let i = 0; i < 26; i++) {
      const x = next() * w,
        y = 103 + next() * 48;
      line(i % 3 === 0 ? '#f5aa8b6f' : '#f7ad8d38', next() * 1.4 + 0.25, [x, y], [x + 8 + next() * 110, y]);
    }
    poly(
      '#283a55',
      [0, 173],
      [39, 152],
      [60, 157],
      [119, 111],
      [160, 141],
      [206, 124],
      [259, 157],
      [313, 132],
      [382, 157],
      [430, 134],
      [480, 144],
      [480, 221],
      [0, 221],
    );
    poly(
      '#1a3045',
      [0, 189],
      [43, 160],
      [79, 171],
      [118, 150],
      [151, 168],
      [209, 151],
      [260, 180],
      [288, 168],
      [345, 185],
      [406, 159],
      [447, 174],
      [480, 163],
      [480, 237],
      [0, 237],
    );
    poly('#193d47', [0, 200], [113, 188], [222, 189], [325, 201], [480, 185], [480, 280], [0, 280]);
    poly('#172e38', [0, 256], [124, 221], [276, 218], [480, 242], [480, 280], [0, 280]);
    for (let i = 0; i < 300; i++) {
      const x = next() * w,
        y = 193 + next() * 87;
      box(i % 4 === 0 ? '#a17d6199' : '#3b606280', x, y, next() * 3.4 + 0.6, next() * 1.45 + 0.4);
    }
    for (let i = 0; i < 30; i++) {
      const x = i * 18 + (next() * 16 - 8),
        y = 203 + Math.abs(x - 220) * 0.11;
      line('#443b38', 4, [x - 8, y + 8], [x + 9, y + 1]);
    }
    line('#799697', 2, [-2, 238], [195, 202], [487, 238]);
    line('#ac9381', 2, [-2, 247], [195, 208], [487, 247]);
    // Passenger car, windows and nose.
    poly('#0c1e29', [69, 210], [81, 185], [328, 185], [375, 208], [368, 224], [72, 224]);
    for (const x of [101, 148, 244, 283, 336]) {
      circle('#081520', x, 221, 10);
      circle('#61767d', x, 221, 4);
    }
    poly(
      '#cf542d',
      [67, 169],
      [96, 151],
      [292, 151],
      [333, 162],
      [363, 189],
      [389, 199],
      [390, 212],
      [67, 211],
    );
    poly('#f3914a', [70, 169], [94, 153], [291, 153], [334, 164], [359, 186], [69, 184]);
    poly('#edc982', [68, 193], [367, 193], [389, 201], [389, 205], [68, 204]);
    poly('#792e2a', [68, 204], [388, 205], [390, 213], [66, 213]);
    line('#ffdd9d', 1, [91, 157], [288, 157], [330, 166], [357, 186]);
    for (let x = 89; x < 290; x += 27) {
      box('#182733', x, 167, 22, 14);
      box('#85c8ca', x + 2, 169, 18, 9);
      box('#eed7b2', x + 2, 175, 18, 3);
      line('#284b55', 1, [x + 10, 169], [x + 10, 179]);
    }
    poly('#253d46', [307, 166], [329, 170], [351, 189], [306, 188]);
    poly('#83cad0', [312, 169], [327, 173], [343, 187], [312, 186]);
    line('#e5a978', 1, [299, 163], [299, 205]);
    box('#ffefad', 370, 197, 10, 3);
    box('#351b1b', 76, 206, 20, 2);
    for (let i = 0; i < 42; i++) {
      const x = next() * w,
        y = 257 + next() * 23,
        high = 3 + next() * 13;
      line(i % 3 === 0 ? '#bda16a' : '#647565', 0.8, [x, y], [x + 3, y - high]);
    }
  }

  illustration();
  const base = art.getImageData(0, 0, w, h);
  const gray = effect.createImageData(w, h),
    block = effect.createImageData(w, h);
  const src = base.data;
  for (let at = 0; at < src.length; at += 4) {
    const g = Math.round(0.2126 * src[at] + 0.7152 * src[at + 1] + 0.0722 * src[at + 2]);
    gray.data[at] = gray.data[at + 1] = gray.data[at + 2] = g;
    gray.data[at + 3] = src[at + 3];
  }
  const tile = 8;
  for (let y = 0; y < h; y += tile)
    for (let x = 0; x < w; x += tile) {
      const endY = Math.min(h, y + tile),
        endX = Math.min(w, x + tile);
      let r = 0,
        g = 0,
        b = 0;
      for (let py = y; py < endY; py++)
        for (let px = x; px < endX; px++) {
          const i = (py * w + px) * 4;
          r += src[i];
          g += src[i + 1];
          b += src[i + 2];
        }
      const n = (endY - y) * (endX - x);
      for (let py = y; py < endY; py++)
        for (let px = x; px < endX; px++) {
          const i = (py * w + px) * 4;
          block.data[i] = r / n;
          block.data[i + 1] = g / n;
          block.data[i + 2] = b / n;
          block.data[i + 3] = 255;
        }
    }
  const slider = root.querySelector('#arm-demo-split');
  const badge = root.querySelector('[data-arm-badge]');
  const output = root.querySelector('[data-arm-output]');
  const explanation = root.querySelector('[data-arm-explanation]');
  let mode = 'pixelated';

  function render() {
    const ratio = Number(slider.value);
    const split = Math.round((w * ratio) / 100);
    view.drawImage(processed, 0, 0);
    if (split) view.drawImage(original, 0, 0, split, h, 0, 0, split, h);
    if (split > 0 && split < w) {
      view.fillStyle = '#0a151ebd';
      view.fillRect(split - 1.6, 0, 3.2, h);
      view.fillStyle = '#f9f8e9';
      view.fillRect(split - 0.6, 0, 1.2, h);
    }
    output.textContent = ratio + '% original';
    slider.setAttribute('aria-valuetext', ratio + '% original, ' + (100 - ratio) + '% ' + mode);
    root.querySelector('.arm-demo__badge--left').hidden = ratio === 0;
    badge.hidden = ratio === 100;
  }
  function choose(nextMode) {
    mode = nextMode;
    effect.putImageData(mode === 'grayscale' ? gray : block, 0, 0);
    badge.textContent = mode === 'grayscale' ? 'GRAYSCALE' : '8 × 8 PIXELATION';
    explanation.textContent =
      mode === 'grayscale'
        ? 'Grayscale uses red, green, and blue to estimate brightness, then sets all three channels to that value.'
        : 'Pixelation averages the colors in each 8 × 8 tile and paints the whole tile with that one color.';
    render();
  }
  for (const radio of root.querySelectorAll('input[name="arm-effect"]')) {
    radio.addEventListener('change', () => {
      if (radio.checked) choose(radio.value);
    });
  }
  slider.addEventListener('input', render);
  choose('pixelated');
  root.querySelector('[data-arm-panel]').hidden = false;
  root.querySelector('[data-arm-fallback]').hidden = true;
})();
