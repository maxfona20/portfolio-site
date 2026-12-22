(() => {
  'use strict';
  const root = document.getElementById('cpp-demo');
  if (!root) return;
  const find = (s) => root.querySelector(s);
  const form = find('[data-cpp-form]');
  const result = find('[data-cpp-result]');
  const status = find('[data-cpp-status]');
  const types = {
    i8: ['std::int8_t', 8, true],
    u8: ['std::uint8_t', 8, false],
    i16: ['std::int16_t', 16, true],
    i32: ['std::int32_t', 32, true],
    u32: ['std::uint32_t', 32, false],
    f32: ['float', 32, 'float'],
    f64: ['double', 64, 'float'],
  };
  const typeInput = find('#cpp-type');
  const valueInput = find('#cpp-value');
  const show = (key, text) => {
    find('[data-cpp-' + key + ']').textContent = text;
  };
  const integer = /^[-+]?[0-9]+$/;
  const decimal = /^[-+]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:e[-+]?[0-9]+)?$/i;
  const floatingValue = (n) => (Object.is(n, -0) ? '−0' : String(n).replace('-', '−'));
  const withMinus = (n) => String(n).replace('-', '−');
  const decimalView = (n, width) =>
    width === 64 && Number.isFinite(n) && !Number.isInteger(n)
      ? n.toPrecision(17).replace('-', '−')
      : floatingValue(n);
  function bounds(width, signed) {
    const top = 1n << BigInt(signed ? width - 1 : width);
    return [signed ? -top : 0n, top - 1n];
  }
  function inspect() {
    const [type, width, kind] = types[typeInput.value];
    const bytes = width / 8;
    const raw = valueInput.value.trim();
    const asFloat = kind === 'float';
    const signed = kind === true;
    const [min, max] = bounds(width, signed);
    const count = bytes === 1 ? 'byte' : 'bytes';
    const range = asFloat
      ? '±' + (width === 32 ? '3.40 × 10³⁸' : '1.80 × 10³⁰⁸') + ' (approx.)'
      : withMinus(min) + ' to ' + withMinus(max);
    show('width', width + ' bits · ' + bytes + ' ' + count);
    show('range', range);
    show('decl', type + ' values[3];');
    root.querySelectorAll('[data-cpp-offset]').forEach((node) => {
      const offset = Number(node.dataset.cppOffset) * bytes;
      node.textContent = 'byte +' + offset;
    });
    show(
      'size',
      'Array elements are adjacent. Each step is ' +
        bytes +
        ' ' +
        count +
        ', so all three values occupy ' +
        bytes * 3 +
        ' bytes (assuming 8 bits per byte).',
    );
    show(
      'layout',
      asFloat
        ? width === 32
          ? 'IEEE 754 binary32 · 1 sign, 8 exponent, 23 fraction bits'
          : 'IEEE 754 binary64 · 1 sign, 11 exponent, 52 fraction bits'
        : signed
          ? 'Signed · two’s complement'
          : 'Unsigned · all bits encode magnitude',
    );
    let bits, stored, note;
    try {
      if (asFloat) {
        if (!decimal.test(raw) || raw.length > 40) throw Error('Enter a decimal number, such as 0.1.');
        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) throw Error('Enter a finite value within the supported decimal range.');
        const buffer = new DataView(new ArrayBuffer(bytes));
        stored = width === 32 ? Math.fround(parsed) : parsed;
        if (width === 32) {
          buffer.setFloat32(0, stored);
          bits = BigInt(buffer.getUint32(0));
        } else {
          buffer.setFloat64(0, stored);
          bits = buffer.getBigUint64(0);
        }
        if (!Number.isFinite(stored))
          note = 'This decimal is too large for binary32 and rounds to ' + floatingValue(stored) + '.';
        else if (width === 32 && !Object.is(stored, parsed))
          note = 'The browser rounds this value to binary32. Compare the decimal view with the input.';
        else
          note =
            'Showing the ' + (width === 32 ? 'binary32' : 'binary64') + ' encoding of this decimal input.';
      } else {
        if (!integer.test(raw) || raw.length > 40)
          throw Error('Enter a whole decimal number for this integer type.');
        stored = BigInt(raw);
        if (stored < min || stored > max)
          throw Error('Out of range for ' + type + '. Allowed: ' + range + '.');
        bits = BigInt.asUintN(width, stored);
        note =
          signed && stored < 0n
            ? 'The leading 1 represents a negative value in this signed two’s-complement type.'
            : 'This value fits within the selected integer type.';
      }
    } catch (error) {
      status.textContent = error.message;
      status.dataset.error = 'true';
      valueInput.setAttribute('aria-invalid', 'true');
      for (const key of ['stored', 'hex', 'bits', 'bytes']) show(key, '—');
      return;
    }
    status.dataset.error = 'false';
    valueInput.removeAttribute('aria-invalid');
    status.textContent = note;
    const hex = bits
      .toString(16)
      .toUpperCase()
      .padStart(bytes * 2, '0');
    show('stored', asFloat ? decimalView(stored, width) : withMinus(stored));
    show('hex', '0x' + hex);
    show('bits', bits.toString(2).padStart(width, '0').match(/.{8}/g).join(' '));
    show('bytes', hex.match(/.{2}/g).reverse().join(' '));
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    inspect();
  });
  typeInput.addEventListener('change', inspect);
  root.querySelectorAll('[data-cpp-example]').forEach((button) =>
    button.addEventListener('click', () => {
      [typeInput.value, valueInput.value] = button.dataset.cppExample.split('|');
      inspect();
    }),
  );
  inspect();
  form.hidden = status.hidden = result.hidden = false;
})();
