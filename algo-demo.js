(() => {
  'use strict';
  const root = document.getElementById('algorithms-demo');
  if (!root) return;
  const get = (selector) => root.querySelector(selector);
  const nodes = { A: [32, 117], B: [142, 40], C: [135, 155], D: [247, 116], E: [240, 202], F: [356, 133] };
  const vertices = Object.keys(nodes);
  const edges = [
    ['A', 'B', 9],
    ['A', 'C', 2],
    ['B', 'F', 2],
    ['C', 'D', 1],
    ['C', 'E', 4],
    ['D', 'F', 1],
    ['E', 'F', 2],
  ];
  const graph = Object.fromEntries(vertices.map((node) => [node, []]));
  for (const [a, b, weight] of edges) {
    graph[a].push([b, weight]);
    graph[b].push([a, weight]);
  }
  for (const list of Object.values(graph)) list.sort(([a], [b]) => a.localeCompare(b));

  // Dijkstra uses a binary min-heap; old entries are discarded when popped.
  const before = (a, b) => (a.cost === b.cost ? a.node.localeCompare(b.node) < 0 : a.cost < b.cost);
  class MinHeap {
    items = [];
    push(entry) {
      const h = this.items;
      let i = h.push(entry) - 1;
      while (i > 0) {
        const parent = (i - 1) >> 1;
        if (!before(h[i], h[parent])) break;
        [h[i], h[parent]] = [h[parent], h[i]];
        i = parent;
      }
    }
    pop() {
      const h = this.items;
      if (!h.length) return undefined;
      const first = h[0],
        last = h.pop();
      if (h.length) {
        h[0] = last;
        for (let i = 0; ; ) {
          let low = i,
            left = 2 * i + 1,
            right = left + 1;
          if (left < h.length && before(h[left], h[low])) low = left;
          if (right < h.length && before(h[right], h[low])) low = right;
          if (low === i) break;
          [h[i], h[low]] = [h[low], h[i]];
          i = low;
        }
      }
      return first;
    }
  }

  function compute(start, goal, weighted) {
    const value = Object.fromEntries(vertices.map((node) => [node, Infinity]));
    value[start] = 0;
    const parent = {},
      processed = [],
      seen = new Set(),
      trace = [],
      queue = [start];
    const heap = new MinHeap();
    let queueHead = 0;
    if (weighted) heap.push({ node: start, cost: 0 });
    function frame(message, current = null, path = []) {
      const pending = weighted
        ? heap.items
            .filter((x) => x.cost === value[x.node] && !seen.has(x.node))
            .sort((a, b) => (before(a, b) ? -1 : before(b, a) ? 1 : 0))
            .map((x) => x.node + ' (' + x.cost + ')')
        : queue.slice(queueHead);
      trace.push({
        message,
        current,
        path,
        pending,
        processed: [...processed],
        value: { ...value },
        parent: { ...parent },
      });
    }
    frame(
      'Start at ' +
        start +
        '. ' +
        (weighted ? 'Prioritize lowest tentative cost.' : 'Use a first-in, first-out queue.'),
    );
    for (let entry; (entry = weighted ? heap.pop() : queue[queueHead++]) !== undefined; ) {
      const node = weighted ? entry.node : entry;
      if (weighted && (entry.cost !== value[node] || seen.has(node))) continue;
      processed.push(node);
      seen.add(node);
      if (node === goal) {
        const path = [node];
        while (path[0] !== start) path.unshift(parent[path[0]]);
        const cost = path
          .slice(1)
          .reduce((sum, next, i) => sum + graph[path[i]].find(([n]) => n === next)[1], 0);
        frame(
          'Route: ' +
            path.join(' → ') +
            '. ' +
            (path.length - 1) +
            ' ' +
            (path.length === 2 ? 'hop' : 'hops') +
            ', total weight ' +
            cost +
            '. ' +
            (weighted ? 'Lowest total weight.' : 'Fewest hops; weights did not affect the search.'),
          node,
          path,
        );
        break;
      }
      const updated = [];
      for (const [neighbor, weight] of graph[node]) {
        const next = value[node] + (weighted ? weight : 1);
        if (seen.has(neighbor) || next >= value[neighbor]) continue;
        value[neighbor] = next;
        parent[neighbor] = node;
        updated.push(neighbor + ' (' + next + ')');
        if (weighted) heap.push({ node: neighbor, cost: next });
        else queue.push(neighbor);
      }
      const message =
        (weighted ? 'Settle ' : 'Process ') +
        node +
        '. ' +
        (updated.length
          ? (weighted ? 'Relax edges to ' : 'Discover ') + updated.join(', ') + '.'
          : 'No improvements to neighboring vertices.');
      frame(message, node);
    }
    return trace;
  }

  const svg = get('svg'),
    graphNodes = new Map(),
    graphEdges = [];
  const NS = 'http://www.w3.org/2000/svg';
  const addSvg = (tag, attrs, text) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([name, value]) => node.setAttribute(name, value));
    if (text !== undefined) node.textContent = text;
    svg.append(node);
    return node;
  };
  for (const [a, b, weight] of edges) {
    const [x1, y1] = nodes[a],
      [x2, y2] = nodes[b];
    const line = addSvg('line', { x1, y1, x2, y2, class: 'algo-edge' });
    graphEdges.push({ a, b, line });
    addSvg('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 6, class: 'algo-edge-label' }, String(weight));
  }
  for (const [node, [cx, cy]] of Object.entries(nodes)) {
    const circle = addSvg('circle', { cx, cy, r: 17, class: 'algo-vertex' });
    addSvg('text', { x: cx, y: cy + 1, class: 'algo-node-label' }, node);
    graphNodes.set(node, circle);
  }
  get('[data-algo-edges]').textContent = edges.map(([a, b, w]) => a + '–' + b + ': ' + w).join('; ') + '.';
  const mode = get('#algo-mode'),
    start = get('#algo-start'),
    goal = get('#algo-goal');
  const buttons = [...root.querySelectorAll('[data-algo-step]')];
  const end = get('[data-algo-end]'),
    reset = get('[data-algo-reset]');
  const tbody = get('tbody');
  const tableRows = Object.fromEntries(
    vertices.map((node) => {
      const tr = tbody.insertRow(),
        th = document.createElement('th');
      th.scope = 'row';
      th.textContent = node;
      tr.append(th);
      return [node, { tr, value: tr.insertCell(), parent: tr.insertCell() }];
    }),
  );
  for (const select of [start, goal]) select.append(...vertices.map((n) => new Option(n, n)));
  start.value = 'A';
  goal.value = 'F';
  let index = 0,
    weighted = false,
    frames;
  const by = (selector) => get('[data-algo-' + selector + ']');
  function render() {
    const f = frames[index];
    by('status').textContent = f.message;
    by('counter').textContent = 'Step ' + index + ' of ' + (frames.length - 1);
    by('frontier-name').textContent = weighted ? 'Priority queue' : 'Queue';
    by('visited-name').textContent = weighted ? 'Settled' : 'Processed';
    by('frontier').textContent = f.pending.join(' → ') || 'Empty';
    by('visited').textContent = f.processed.join(' → ') || 'None';
    by('distance').textContent = weighted ? 'Weight' : 'Hops';
    by('complexity').textContent = weighted
      ? 'Data structure: binary min-heap. Search time: O((V + E) log V), not counting trace rendering; the priority queue picks the cheapest tentative vertex.'
      : 'Data structure: FIFO queue. Search time: O(V + E) using adjacency lists, not counting trace rendering; the queue explores one hop level at a time.';
    for (const [node, circle] of graphNodes) {
      const row = tableRows[node];
      row.value.textContent = Number.isFinite(f.value[node]) ? f.value[node] : '—';
      row.parent.textContent = f.parent[node] || '—';
      row.tr.classList.toggle('is-current', node === f.current);
      circle.classList.toggle('is-found', Number.isFinite(f.value[node]));
      circle.classList.toggle('is-settled', f.processed.includes(node));
      circle.classList.toggle('is-current', node === f.current);
      circle.classList.toggle('is-path', f.path.includes(node));
    }
    for (const { a, b, line } of graphEdges)
      line.classList.toggle(
        'is-path',
        f.path.some(
          (node, i) => i > 0 && ((node === a && f.path[i - 1] === b) || (node === b && f.path[i - 1] === a)),
        ),
      );
    buttons[0].disabled = index === 0;
    buttons[1].disabled = end.disabled = index === frames.length - 1;
    reset.disabled = index === 0;
  }
  function setup() {
    weighted = mode.value === 'dijkstra';
    frames = compute(start.value, goal.value, weighted);
    index = 0;
    render();
  }
  get('form').addEventListener('submit', (event) => event.preventDefault());
  [mode, start, goal].forEach((select) => select.addEventListener('change', setup));
  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      index = Math.min(frames.length - 1, Math.max(0, index + Number(button.dataset.algoStep)));
      render();
    }),
  );
  end.addEventListener('click', () => {
    index = frames.length - 1;
    render();
  });
  reset.addEventListener('click', () => {
    index = 0;
    render();
  });
  setup();
  get('[data-algo-fallback]').hidden = true;
  get('[data-algo-board]').hidden = false;
})();
