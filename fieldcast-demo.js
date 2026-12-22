(() => {
  'use strict';
  const root = document.getElementById('fieldcast-demo');
  if (!root) return;

  const form = root.querySelector('.fieldcast-form');
  const input = root.querySelector('#fieldcast-city');
  const status = root.querySelector('.fieldcast-status');
  const choices = root.querySelector('.fieldcast-choices');
  const results = root.querySelector('.fieldcast-results');
  const forecast = root.querySelector('.fieldcast-forecast');
  const place = root.querySelector('.fieldcast-place');
  const meta = root.querySelector('.fieldcast-meta');
  const days = root.querySelector('.fieldcast-days');
  const units = [...root.querySelectorAll('[data-unit]')];
  const geo = 'https://geocoding-api.open-meteo.com/v1/search';
  const weather = 'https://api.open-meteo.com/v1/forecast';
  const weatherFields = [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'precipitation_probability_max',
  ];
  const dateFormat = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  let current = null,
    unit = 'f',
    active = null;

  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function initRequest(text) {
    if (active) active.abort();
    const controller = new AbortController();
    active = controller;
    status.textContent = text;
    forecast.hidden = true;
    return controller;
  }

  async function getJson(endpoint, params, controller) {
    const timer = window.setTimeout(() => controller.abort('timeout'), 8500);
    try {
      const url = new URL(endpoint);
      url.search = new URLSearchParams(params).toString();
      const response = await fetch(url, {
        signal: controller.signal,
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw new Error('Service returned an error.');
      const json = await response.json();
      if (!json || typeof json !== 'object' || json.error) throw new Error('Invalid response.');
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  function validLocation(item) {
    return (
      item &&
      typeof item.name === 'string' &&
      item.name &&
      Number.isFinite(item.latitude) &&
      Math.abs(item.latitude) <= 90 &&
      Number.isFinite(item.longitude) &&
      Math.abs(item.longitude) <= 180
    );
  }
  const unique = (parts) => [...new Set(parts.filter((part) => typeof part === 'string' && part.trim()))];
  const area = (loc) =>
    unique([loc.admin1, loc.country || loc.country_code])
      .filter((x) => x !== loc.name)
      .join(', ');
  const fullName = (loc) => unique([loc.name, loc.admin1, loc.country || loc.country_code]).join(', ');

  async function searchCity() {
    const term = input.value.trim();
    if (term.length < 2 || term.length > 70) {
      input.setCustomValidity('Enter a city name between 2 and 70 characters.');
      input.reportValidity();
      return;
    }
    const startFocus = document.activeElement;
    const request = initRequest('Searching for cities…');
    choices.hidden = true;
    results.replaceChildren();
    current = null;
    try {
      const json = await getJson(geo, { name: term, count: '8', language: 'en', format: 'json' }, request);
      if (active !== request) return;
      const locations = (Array.isArray(json.results) ? json.results : []).filter(validLocation).slice(0, 8);
      if (!locations.length) {
        status.textContent = 'No matching cities. Try a shorter name or include the state or country.';
        return;
      }
      const duplicate = (key) => locations.filter((loc) => fullName(loc) === key).length > 1;
      const items = locations.map((loc) => {
        const row = element('li');
        const button = element('button');
        button.type = 'button';
        const detail = duplicate(fullName(loc))
          ? unique([loc.admin2, area(loc), `${loc.latitude.toFixed(2)}°, ${loc.longitude.toFixed(2)}°`]).join(
              ' · ',
            )
          : area(loc);
        button.append(element('strong', loc.name), element('small', detail || 'Show forecast'));
        button.addEventListener('click', () => loadWeather(loc, button));
        row.append(button);
        return row;
      });
      results.replaceChildren(...items);
      choices.hidden = false;
      status.textContent = `${locations.length} matching ${locations.length === 1 ? 'location' : 'locations'}. Choose one to load weather.`;
      if (form.contains(startFocus) && document.activeElement === startFocus)
        choices.querySelector('h3').focus();
    } catch {
      if (active !== request) return;
      status.textContent =
        'Live city search is unavailable. No forecast has been loaded. Check your connection or try again.';
    } finally {
      if (active === request) active = null;
    }
  }

  function condition(code) {
    if (code === 0) return ['Clear', '☀'];
    if (code === 1) return ['Mainly clear', '◐'];
    if (code === 2) return ['Partly cloudy', '⛅'];
    if (code === 3) return ['Overcast', '☁'];
    if ([45, 48].includes(code)) return ['Fog', '≋'];
    if ([51, 53, 55, 56, 57].includes(code)) return ['Drizzle', '☂'];
    if ([61, 63, 65, 66, 67].includes(code)) return ['Rain', '☂'];
    if ([71, 73, 75, 77, 85, 86].includes(code)) return ['Snow', '❄'];
    if ([80, 81, 82].includes(code)) return ['Showers', '☂'];
    if ([95, 96, 99].includes(code)) return ['Thunderstorms', 'ϟ'];
    return ['Conditions unavailable', '—'];
  }

  function payloadDays(json) {
    const d = json.daily;
    if (
      !d ||
      !Array.isArray(d.time) ||
      d.time.length !== 5 ||
      !weatherFields.every((key) => Array.isArray(d[key]) && d[key].length === 5)
    )
      return null;
    const rows = d.time.map((date, i) => {
      const valid =
        typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date));
      return valid
        ? {
            date,
            icon: condition(d.weather_code[i]),
            high: d.temperature_2m_max[i],
            low: d.temperature_2m_min[i],
            rain: d.precipitation_probability_max[i],
          }
        : null;
    });
    return rows.every(Boolean) && rows.some((day) => Number.isFinite(day.high) || Number.isFinite(day.low))
      ? rows
      : null;
  }

  async function loadWeather(loc, trigger) {
    const request = initRequest(`Loading forecast for ${fullName(loc)}…`);
    current = null;
    try {
      const json = await getJson(
        weather,
        {
          latitude: loc.latitude,
          longitude: loc.longitude,
          timezone: 'auto',
          forecast_days: '5',
          temperature_unit: 'celsius',
          daily: weatherFields.join(','),
        },
        request,
      );
      if (active !== request) return;
      const data = payloadDays(json);
      if (!data) throw new Error('Forecast is not available.');
      current = {
        location: fullName(loc),
        zone: (typeof json.timezone === 'string' ? json.timezone : loc.timezone) || '',
        data,
      };
      render();
      status.textContent = 'Live forecast loaded.';
      if (document.activeElement === trigger) place.focus();
    } catch {
      if (active !== request) return;
      status.textContent = `Live weather for ${fullName(loc)} is unavailable right now. No forecast is being shown. Try selecting the city again.`;
    } finally {
      if (active === request) active = null;
    }
  }

  function displayTemp(value) {
    if (!Number.isFinite(value)) return '—';
    return `${Math.round(unit === 'f' ? (value * 9) / 5 + 32 : value)}°${unit.toUpperCase()}`;
  }
  function render() {
    if (!current) return;
    place.textContent = current.location;
    meta.textContent = current.zone
      ? `Dates are local to the selected city (${current.zone}).`
      : 'Dates are local to the selected city.';
    units.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.unit === unit)));
    days.replaceChildren(
      ...current.data.map((day) => {
        const item = element('li', undefined, 'fieldcast-day');
        const date = element('time', dateFormat.format(new Date(day.date + 'T00:00:00Z')));
        date.dateTime = day.date;
        const icon = element('span', day.icon[1], 'fieldcast-symbol');
        icon.setAttribute('aria-hidden', 'true');
        const temperatures = element('p', undefined, 'fieldcast-temperatures');
        temperatures.append(
          element('strong', `H ${displayTemp(day.high)}`),
          element('span', `L ${displayTemp(day.low)}`),
        );
        item.append(
          date,
          icon,
          element('p', day.icon[0]),
          temperatures,
          element(
            'p',
            Number.isFinite(day.rain)
              ? `Precip. chance ${Math.round(day.rain)}%`
              : 'Precip. chance unavailable',
          ),
        );
        return item;
      }),
    );
    forecast.hidden = false;
  }

  form.querySelector('fieldset').disabled = false;
  input.addEventListener('input', () => input.setCustomValidity(''));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    searchCity();
  });
  root.querySelectorAll('[data-city]').forEach((button) =>
    button.addEventListener('click', () => {
      input.value = button.dataset.city;
      input.setCustomValidity('');
      searchCity();
    }),
  );
  units.forEach((button) =>
    button.addEventListener('click', () => {
      unit = button.dataset.unit;
      render();
      status.textContent = `Temperatures shown in ${unit === 'f' ? 'Fahrenheit' : 'Celsius'}.`;
    }),
  );
})();
