(() => {
  'use strict';
  const panel = document.getElementById('security-controls');
  const details = document.getElementById('under-the-hood');
  if (!panel || !details) return;
  const items = [...panel.querySelectorAll('[data-security-check]')];
  const count = document.getElementById('security-count');
  const status = document.getElementById('security-result');
  const button = document.getElementById('security-recheck');
  let checked = false;
  let checking = false;

  const show = (item, result) => {
    item.dataset.result = result;
    item.querySelector('.security-state').textContent = {
      pass: 'Verified', missing: 'Not verified', pending: 'Checking', unknown: 'Unavailable',
    }[result];
  };
  const all = (tokens, required) => required.every((token) => tokens.includes(token));
  function evaluate(headers) {
    const read = (name) => (headers.get(name) || '').toLowerCase();
    const directives = Object.fromEntries(read('content-security-policy').split(';').map((part) => {
      const [name, ...values] = part.trim().split(/\s+/);
      return [name, values];
    }));
    const rule = (name, ...values) => all(directives[name] || [], values);
    const exact = (name, ...values) => rule(name, ...values) && directives[name].length === values.length;
    const permission = read('permissions-policy');
    const hstsAge = Number(read('strict-transport-security').match(/max-age\s*=\s*(\d+)/)?.[1] || 0);
    return {
      https: location.protocol === 'https:' && window.isSecureContext,
      hsts: hstsAge >= 31536000,
      csp: exact('default-src', "'none'") && exact('script-src', "'self'", "'wasm-unsafe-eval'") &&
        exact('script-src-attr', "'none'") && exact('style-src', "'self'") &&
        exact('style-src-attr', "'none'") && exact('connect-src', "'self'", 'https://api.open-meteo.com', 'https://geocoding-api.open-meteo.com') &&
        exact('object-src', "'none'") && exact('base-uri', "'none'") && exact('form-action', "'none'"),
      frames: exact('frame-ancestors', "'none'") && read('x-frame-options').trim() === 'deny',
      mime: read('x-content-type-options').trim() === 'nosniff',
      permissions: ['camera', 'microphone', 'geolocation', 'payment', 'usb'].every((name) =>
        new RegExp('(?:^|,)\\s*' + name + '\\s*=\\s*\\(\\)').test(permission)),
      referrer: read('referrer-policy').trim() === 'no-referrer',
      opener: read('cross-origin-opener-policy').trim() === 'same-origin',
    };
  }
  async function verify() {
    if (checking) return;
    checking = true; checked = true;
    button.disabled = true;
    count.textContent = '— / ' + items.length;
    status.textContent = 'Checking hosting protections…';
    items.forEach((item) => show(item, 'pending'));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      if (location.protocol === 'file:') throw new Error('Offline file');
      const response = await fetch(location.origin + '/', {
        method: 'HEAD', cache: 'no-store', credentials: 'omit', redirect: 'error',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Header check failed');
      const checks = evaluate(response.headers);
      for (const item of items) show(item, checks[item.dataset.securityCheck] ? 'pass' : 'missing');
      const passed = items.filter((item) => item.dataset.result === 'pass').length;
      count.textContent = passed + ' / ' + items.length;
      status.textContent = passed === items.length ? 'All listed checks verified.' : 'Some checks are not confirmed.';
    } catch {
      items.forEach((item) => show(item, 'unknown'));
      status.textContent = location.protocol === 'file:' ? 'Hosted checks unavailable offline.' : 'Could not retrieve hosting headers.';
    } finally {
      clearTimeout(timer);
      checking = false;
      button.disabled = false;
    }
  }
  details.addEventListener('toggle', () => { if (details.open && !checked) verify(); });
  button.addEventListener('click', verify);
  if (details.open) verify();
})();
