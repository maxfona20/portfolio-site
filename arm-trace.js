(() => {
  'use strict';
  const root = document.getElementById('arm64-trace');
  if (!root) return;
  const panel = root.querySelector('[data-trace-panel]');
  const instructions = [...root.querySelectorAll('.arm-trace__instructions > li')];
  const states = [
    [0, 0, 0, 27, '', 'X0 points to an array of 32-bit integers. The second element starts at 27.'],
    [1, 0, 0, 27, 'w1', 'MOV sets W1 to 1, the index of the second element.'],
    [
      1,
      27,
      0,
      27,
      'w2',
      'LDR zero-extends W1, shifts it left two places (1 × 4 bytes), and adds it to X0. It loads the 32-bit value 27 from address 0x1004 into W2.',
    ],
    [1, 27, 32, 27, 'w3', 'ADD puts 27 + 5 in W3. Memory at 0x1004 still holds 27.'],
    [
      1,
      27,
      32,
      32,
      'memory',
      'STR writes the 32-bit value in W3 back to address 0x1004. The array now holds 12, 32, and 41.',
    ],
  ];
  const rows = ['w1', 'w2', 'w3'].map((r) => root.querySelector('[data-trace-register="' + r + '"]'));
  rows.push(root.querySelector('[data-trace-memory]'));
  const count = root.querySelector('[data-trace-count]');
  const note = root.querySelector('[data-trace-note]');
  const next = root.querySelector('[data-trace-action="next"]');
  const prev = root.querySelector('[data-trace-action="previous"]');
  const last = states.length - 1;
  let index = 0;
  function render() {
    const state = states[index];
    rows.forEach((row, i) => {
      row.querySelector('[data-trace-value]').textContent = state[i];
      row.classList.toggle('is-changed', (row.dataset.traceRegister || 'memory') === state[4]);
    });
    instructions.forEach((item, i) => {
      if (i + 1 === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    count.textContent = 'Step ' + index + ' of ' + last;
    note.textContent = state[5];
    next.setAttribute('aria-disabled', String(index === last));
    prev.setAttribute('aria-disabled', String(index === 0));
  }
  root.querySelector('.arm-trace__buttons').addEventListener('click', (event) => {
    const button = event.target.closest('[data-trace-action]');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    switch (button.dataset.traceAction) {
      case 'next':
        index++;
        break;
      case 'previous':
        index--;
        break;
      case 'reset':
        index = 0;
        break;
      default:
        return;
    }
    render();
  });
  render();
  panel.hidden = false;
})();
