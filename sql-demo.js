(() => {
  'use strict';
  const root = document.querySelector('#sql-demo');
  if (!root) return;

  const presets = {
    filter: {
      statement: 'SELECT title, score\nFROM projects\nWHERE score >= :minimum\nORDER BY score DESC, title;',
      note: 'Filter the rows, then order the results by score. The score is a bound parameter, not concatenated into the SQL.',
      hasParameter: true,
    },
    join: {
      statement:
        'SELECT p.title, t.label AS track, p.score\nFROM projects AS p\nJOIN tracks AS t ON t.id = p.track_id\nORDER BY t.label, p.title;',
      note: 'Match each project’s track_id to the primary key in tracks. This brings the readable track name into the result.',
    },
    group: {
      statement:
        'SELECT t.label AS track, COUNT(p.id) AS projects,\n       ROUND(AVG(p.score), 1) AS average_score\nFROM tracks AS t\nLEFT JOIN projects AS p ON p.track_id = t.id\nGROUP BY t.id, t.label\nORDER BY projects DESC, track;',
      note: 'Summarize projects by track. LEFT JOIN keeps empty tracks; COUNT(p.id) is zero there, and AVG returns NULL.',
    },
    index: {
      statement:
        'EXPLAIN QUERY PLAN\nSELECT title FROM projects\nWHERE score >= :minimum\nORDER BY score DESC;',
      note: 'Inspect how SQLite plans a lookup. SEARCH … USING INDEX means SQLite can use the score index rather than scan every project.',
      hasParameter: true,
    },
  };

  const seed = `CREATE TABLE tracks (id INTEGER PRIMARY KEY, label TEXT NOT NULL);
CREATE TABLE projects (id INTEGER PRIMARY KEY, title TEXT NOT NULL, track_id INTEGER NOT NULL REFERENCES tracks(id), score INTEGER NOT NULL);
CREATE INDEX idx_projects_score ON projects(score);
INSERT INTO tracks VALUES (1, 'Systems'), (2, 'Web'), (3, 'Data'), (4, 'Mobile');
INSERT INTO projects VALUES
 (1, 'Pixel Lab', 1, 92), (2, 'Tile Sketch', 1, 80),
 (3, 'Weather Map', 2, 88), (4, 'Campus Atlas', 2, 72),
 (5, 'SQLite Notes', 3, 91), (6, 'Route Report', 3, 63);
PRAGMA query_only = ON;`;

  const form = root.querySelector('form');
  const controls = form.querySelector('fieldset');
  const select = root.querySelector('#sql-demo-preset');
  const minimum = root.querySelector('#sql-demo-min');
  const parameter = root.querySelector('.sql-demo-parameter');
  const code = root.querySelector('.sql-demo-code');
  const note = root.querySelector('.sql-demo-note');
  const status = root.querySelector('.sql-demo-status');
  const results = root.querySelector('.sql-demo-results');
  const run = form.querySelector('button[type="submit"]');
  const loaderURL = new URL('vendor/sqlite-loader.js', document.baseURI).href;
  const loaderIntegrity = 'sha384-HzZ1wrgVqKFMp8aj9jzgBaRyrIQL2DoO7oLR4tMeBTHLqWLhIoHja0iRb23tCwcp';
  const wasmIntegrity = 'sha256-V6h/IoGJmzZhRIhD2gT1rxnI3gBrpj6cWSfIrlg0i1g=';
  let scriptPolicy;
  let loading = null;
  let request = 0;
  let busy = false;

  function make(tag, content) {
    const element = document.createElement(tag);
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function loadLoader() {
    if (typeof window.initSqlJs === 'function') return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.integrity = loaderIntegrity;
      script.crossOrigin = 'anonymous';
      if (window.trustedTypes) {
        scriptPolicy ??= window.trustedTypes.createPolicy('portfolio-sqlite', {
          createScriptURL(value) {
            if (value !== loaderURL || new URL(value).origin !== location.origin) {
              throw new TypeError('Unexpected SQLite script URL');
            }
            return value;
          },
        });
        script.src = scriptPolicy.createScriptURL(loaderURL);
      } else {
        script.src = loaderURL;
      }
      script.onload = () =>
        typeof window.initSqlJs === 'function' ? resolve() : reject(new Error('SQLite loader unavailable'));
      script.onerror = () => {
        script.remove();
        reject(new Error('SQLite loader unavailable'));
      };
      document.head.append(script);
    });
  }

  async function openDatabase() {
    if (!loading) {
      loading = (async () => {
        const [response] = await Promise.all([
          fetch(new URL('vendor/sqlite.wasm.gz', document.baseURI), { credentials: 'same-origin', integrity: wasmIntegrity, redirect: 'error' }),
          loadLoader(),
        ]);
        if (!response.ok || !response.body) throw new Error('SQLite binary unavailable');
        const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
        const wasmBinary = new Uint8Array(await new Response(stream).arrayBuffer());
        const SQL = await window.initSqlJs({ wasmBinary });
        const db = new SQL.Database();
        try {
          db.run(seed);
        } catch (error) {
          db.close();
          throw error;
        }
        return db;
      })().catch((error) => {
        loading = null;
        throw error;
      });
    }
    return loading;
  }

  function clearResults() {
    results.replaceChildren();
    results.hidden = true;
  }

  function syncPreset() {
    const preset = presets[select.value];
    if (!preset) return;
    request++;
    code.textContent = preset.statement;
    note.textContent = preset.note;
    parameter.hidden = !preset.hasParameter;
    minimum.disabled = !preset.hasParameter;
    clearResults();
    status.textContent = 'Press Run query to see the result.';
  }

  function drawTable(columns, rows) {
    const table = make('table');
    table.append(make('caption', 'SQLite query results'));
    const titles = make('tr');
    for (const name of columns) {
      const heading = make('th', name);
      heading.scope = 'col';
      titles.append(heading);
    }
    const head = make('thead');
    head.append(titles);
    const body = make('tbody');
    for (const row of rows) {
      const tr = make('tr');
      for (const cell of row) tr.append(make('td', cell === null ? 'NULL' : String(cell)));
      body.append(tr);
    }
    table.append(head, body);
    results.replaceChildren(table);
    results.hidden = false;
  }

  select.addEventListener('change', syncPreset);
  minimum.addEventListener('change', syncPreset);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const preset = presets[select.value];
    if (!preset) return;
    if (location.protocol === 'file:') {
      status.textContent =
        'SQLite is unavailable in the standalone file. Open the hosted site to run this query.';
      return;
    }
    if (typeof WebAssembly === 'undefined' || typeof DecompressionStream !== 'function') {
      status.textContent =
        'This browser cannot load the local SQLite engine. The SQL example is still available above.';
      return;
    }
    const params = preset.hasParameter ? { ':minimum': Number(minimum.value) } : undefined;
    const id = ++request;
    const first = !loading;
    busy = true;
    run.disabled = true;
    clearResults();
    status.textContent = first ? 'Loading the local SQLite engine…' : 'Running the query…';
    try {
      const db = await openDatabase();
      if (id !== request) return;
      const query = db.prepare(preset.statement);
      try {
        if (params) query.bind(params);
        const columns = query.getColumnNames();
        const rows = [];
        while (query.step()) rows.push(query.get());
        if (rows.length) drawTable(columns, rows);
        status.textContent = rows.length
          ? `SQLite returned ${rows.length} row${rows.length === 1 ? '' : 's'}.`
          : 'SQLite returned no matching rows. Try another minimum score.';
      } finally {
        query.free();
      }
    } catch {
      if (id === request)
        status.textContent =
          'Could not run SQLite. Check your connection and try again; no sample results were substituted.';
    } finally {
      busy = false;
      run.disabled = false;
    }
  });
  controls.disabled = false;
})();
