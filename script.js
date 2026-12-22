(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    root = document.documentElement;
  const projects = window.PORTFOLIO_PROJECTS || [];
  const write = (key, value) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  };
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let manualPause = false;
  try {
    manualPause = localStorage.getItem('portfolio-motion') === 'reduced';
  } catch {}
  let toastTimer;
  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3200);
  }
  function syncMotion() {
    const paused = manualPause || motionQuery.matches;
    root.dataset.motion = paused ? 'paused' : 'full';
    $('motion-toggle').textContent = paused ? 'Motion paused ▷' : 'Pause motion Ⅱ';
    $('motion-toggle').setAttribute('aria-pressed', String(paused));
    $('motion-toggle').disabled = motionQuery.matches;
    $('motion-toggle').title = motionQuery.matches ? 'Reduced motion is enabled in your system settings' : '';
    $('motion-metric').textContent = paused ? 'Reduced' : 'Enabled';
  }
  $('motion-toggle').addEventListener('click', () => {
    manualPause = !manualPause;
    write('portfolio-motion', manualPause ? 'reduced' : 'full');
    syncMotion();
  });
  motionQuery.addEventListener('change', syncMotion);
  syncMotion();
  function syncTheme() {
    const light = root.dataset.theme === 'light';
    $('theme-toggle').setAttribute('aria-pressed', String(light));
    $('theme-toggle').setAttribute('aria-label', light ? 'Use dark theme' : 'Use light theme');
    document.querySelector('meta[name="theme-color"]').content = light ? '#f2f2e9' : '#10120f';
  }
  const themeToggle = $('theme-toggle');
  let requestedTheme = root.dataset.theme,
    themeTransition = null;
  function applyTheme() {
    root.dataset.theme = requestedTheme;
    write('portfolio-theme', requestedTheme);
    syncTheme();
  }
  function clearThemeReveal() {
    root.classList.remove('theme-transition');
    for (const prop of ['--theme-x', '--theme-y', '--theme-radius']) root.style.removeProperty(prop);
  }
  themeToggle.addEventListener('click', () => {
    requestedTheme = requestedTheme === 'light' ? 'dark' : 'light';
    if (themeTransition) {
      themeTransition.skipTransition();
      applyTheme();
      return;
    }
    if (
      typeof document.startViewTransition !== 'function' ||
      motionQuery.matches ||
      root.dataset.motion === 'paused'
    ) {
      applyTheme();
      return;
    }
    // Anchor the reveal to the button for pointer, keyboard and shortcut use.
    const rect = themeToggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2;
    root.style.setProperty('--theme-x', x + 'px');
    root.style.setProperty('--theme-y', y + 'px');
    root.style.setProperty('--theme-radius', radius + 'px');
    root.classList.add('theme-transition');
    try {
      const transition = document.startViewTransition(applyTheme);
      themeTransition = transition;
      transition.ready.catch(() => {});
      transition.finished.catch(applyTheme).finally(() => {
        themeTransition = null;
        clearThemeReveal();
      });
    } catch {
      clearThemeReveal();
      applyTheme();
    }
  });
  motionQuery.addEventListener('change', () => {
    if (motionQuery.matches) themeTransition?.skipTransition();
  });
  $('motion-toggle').addEventListener('click', () => {
    if (root.dataset.motion === 'paused') themeTransition?.skipTransition();
  });
  syncTheme();
  document.addEventListener('visibilitychange', () => root.classList.toggle('page-hidden', document.hidden));
  // Navigation preserves real URLs and works without JavaScript.
  const nav = $('primary-nav'),
    stickyHeader = document.querySelector('.top');
  function closeMenu() {
    nav.classList.remove('is-open');
    $('menu-toggle').setAttribute('aria-expanded', 'false');
    $('menu-toggle').setAttribute('aria-label', 'Open navigation');
  }
  $('menu-toggle').addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    $('menu-toggle').setAttribute('aria-expanded', String(open));
    $('menu-toggle').setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.top')) closeMenu();
  });
  document.querySelector('.top').addEventListener('focusout', (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      $('menu-toggle').focus();
    }
  });
  function bindPlaygroundTabs(tabSelector, panelSelector, readTab, readPanel, onSelect) {
    const tabs = [...document.querySelectorAll(tabSelector)];
    const panels = [...document.querySelectorAll(panelSelector)];
    function select(id, { focus = false, record = false } = {}) {
      const tab = tabs.find((t) => readTab(t) === id);
      if (!tab) return false;
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = readPanel(panel) !== id;
      });
      if (record && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
      if (focus) tab.focus({ preventScroll: true });
      if (onSelect) onSelect(id);
      return true;
    }
    panels.forEach((panel) => {
      const tab = tabs.find((t) => readTab(t) === readPanel(panel));
      if (!tab) return;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
    });
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(readTab(tab), { record: true }));
      tab.addEventListener('keydown', (event) => {
        const last = tabs.length - 1;
        const next =
          event.key === 'ArrowRight'
            ? (index + 1) % tabs.length
            : event.key === 'ArrowLeft'
              ? (index - 1 + tabs.length) % tabs.length
              : event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? last
                  : -1;
        if (next < 0) return;
        event.preventDefault();
        select(readTab(tabs[next]), { focus: true, record: true });
      });
    });
    return select;
  }
  let activePlayground = 'exploration',
    scrollFrame = 0;
  const selectPlayground = bindPlaygroundTabs(
    '[data-playground-view-tab]',
    '[data-playground-view]',
    (tab) => tab.dataset.playgroundViewTab,
    (panel) => panel.dataset.playgroundView,
    (id) => {
      activePlayground = id;
      scheduleScroll();
    },
  );
  const selectDemo = bindPlaygroundTabs(
    '[data-demo-tab]',
    '[data-demo-panel]',
    (tab) => tab.dataset.demoTab,
    (panel) => panel.dataset.demoPanel,
    () => selectPlayground('technical'),
  );
  selectDemo('arm64-demo');
  selectPlayground('exploration');
  if (window.initPortfolioWallet) window.initPortfolioWallet($('playground-wallet'));
  function go(id, record = true) {
    const target = $(id);
    if (!target) return;
    const view = target.closest('[data-playground-view]');
    if (view) selectPlayground(view.dataset.playgroundView);
    const panel = target.closest('[data-demo-panel]');
    if (panel) selectDemo(panel.dataset.demoPanel);
    if (target.tagName === 'DETAILS') target.open = true;
    if (record && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    const isViewEntry = ['work', 'exploration', 'technical', 'experiments'].includes(id);
    const position = isViewEntry ? $('experiments') : target;
    const label = target.getAttribute('aria-labelledby');
    const focus = isViewEntry
      ? $('view-tab-' + activePlayground)
      : target.tagName === 'DETAILS'
        ? target.querySelector('summary')
        : (label ? $(label) : null) || target;
    if (!focus.matches('a,button,input,summary')) focus.tabIndex = -1;
    focus.focus({ preventScroll: true });
    // Align all routes to the same visible content edge. CSS scroll-padding and
    // section-specific scroll-margin otherwise accumulate (notably Contact).
    const headerBottom = Math.max(0, stickyHeader.getBoundingClientRect().bottom);
    const top = Math.max(0, scrollY + position.getBoundingClientRect().top - headerBottom - 16);
    window.scrollTo({ top, behavior: root.dataset.motion === 'paused' ? 'instant' : 'smooth' });
    scheduleScroll();
  }
  function route() {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const aliases = { '/projects': 'notebook', projects: 'work', '/': 'home', path: 'skills' };
    go(aliases[id] || id, false);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = a.getAttribute('href').slice(1);
    if (!$(id)) return;
    e.preventDefault();
    go(id);
  });
  window.addEventListener('hashchange', route);
  route();
  const scrollSections = ['experiments', 'about', 'contact'];
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  function updateScroll() {
    scrollFrame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const percent = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    $('scroll-progress').style.transform = `scaleX(${percent})`;
    // Use one consistent activation line below the actual sticky header.
    // In short viewports a section can be visible without ever reaching the
    // header (especially Contact at the end of the document).
    const viewport = window.visualViewport?.height || innerHeight;
    const headerBottom = Math.max(0, stickyHeader.getBoundingClientRect().bottom);
    const line = Math.min(
      viewport - 1,
      headerBottom + Math.min(160, Math.max(24, (viewport - headerBottom) * 0.2)),
    );
    let section = '';
    for (const id of scrollSections) {
      const bounds = $(id).getBoundingClientRect();
      if (bounds.top <= line) section = id;
      else break;
    }
    if (max > 0 && scrollY >= max - 4 && $('contact').getBoundingClientRect().top < viewport)
      section = 'contact';
    // Projects covers the whole Playground, independent of its selected view.
    const active = section;
    for (const link of navLinks) {
      const selected = link.hash === '#' + active;
      if (selected && !link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
      else if (!selected && link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
    }
  }
  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  window.visualViewport?.addEventListener('resize', scheduleScroll, { passive: true });
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(scheduleScroll);
    for (const area of [document.body, stickyHeader, $('experiments')]) resize.observe(area);
  }
  scheduleScroll();
  // Persist only validated IDs. Broken or blocked storage never prevents browsing.
  const SAVED_KEY = 'mf-saved-projects-v2';
  let saved = new Set(),
    storageWritable = true;
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (raw) {
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) throw Error();
      saved = new Set(items.filter((id) => projects.some((p) => p.id === id)));
    }
  } catch {
    storageWritable = false;
  }
  function saveSelection() {
    if (storageWritable && !write(SAVED_KEY, JSON.stringify([...saved]))) storageWritable = false;
  }
  function updateSaved() {
    document.querySelectorAll('[data-save]').forEach((b) => {
      const yes = saved.has(b.dataset.save),
        p = projects.find((p) => p.id === b.dataset.save);
      b.setAttribute('aria-pressed', String(yes));
      b.setAttribute('aria-label', (yes ? 'Unsave ' : 'Save ') + (p?.title || 'project'));
      b.textContent = b.classList.contains('bookmark')
        ? yes
          ? '◆'
          : '◇'
        : yes
          ? 'Saved to your shortlist ✓'
          : 'Save this project ◇';
    });
    $('saved-count').textContent = saved.size;
  }
  let category = 'all';
  const cards = [...document.querySelectorAll('.project-card')];
  function filter() {
    const q = $('project-search').value.trim().toLowerCase();
    let count = 0;
    cards.forEach((card) => {
      const p = projects.find((p) => p.id === card.dataset.project);
      const matches =
        (category === 'all' || (category === 'saved' ? saved.has(p.id) : p.category === category)) &&
        [p.title, p.summary, ...p.tags, ...p.bullets].join(' ').toLowerCase().includes(q);
      card.hidden = !matches;
      if (matches) count++;
    });
    $('project-count').textContent =
      `${count} of ${cards.length} projects${category === 'saved' ? ' saved' : ''}${q ? ' matching your search' : ''}`;
    $('project-empty').hidden = count !== 0;
    scheduleScroll();
  }
  function setFilter(value) {
    category = value;
    document
      .querySelectorAll('[data-filter]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === category)));
    filter();
  }
  document
    .querySelectorAll('[data-filter]')
    .forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  $('project-search').addEventListener('input', filter);
  $('reset-filters').addEventListener('click', () => {
    $('project-search').value = '';
    setFilter('all');
    $('project-search').focus();
  });
  $('view-toggle').addEventListener('click', () => {
    const list = $('project-grid').classList.toggle('list-view');
    $('view-toggle').setAttribute('aria-pressed', String(list));
    $('view-toggle').textContent = list ? 'Grid view ▦' : 'List view ☷';
  });
  document.querySelectorAll('[data-tech]').forEach((b) =>
    b.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      $('project-search').value = b.dataset.tech;
      setFilter('all');
      go('work');
    }),
  );
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-save]');
    if (!b) return;
    const id = b.dataset.save;
    if (!projects.some((p) => p.id === id)) return;
    const yes = !saved.has(id);
    yes ? saved.add(id) : saved.delete(id);
    saveSelection();
    updateSaved();
    filter();
    toast(
      (yes ? 'Project saved.' : 'Project removed from saved.') +
        (!storageWritable ? ' Kept for this visit only.' : ''),
    );
    if (b.hidden || !b.getClientRects().length) document.querySelector('[data-filter="saved"]').focus();
  });
  window.addEventListener('storage', (e) => {
    if (e.key !== SAVED_KEY && e.key !== null) return;
    try {
      const values = e.newValue ? JSON.parse(e.newValue) : [];
      if (!Array.isArray(values)) return;
      saved = new Set(values.filter((id) => projects.some((p) => p.id === id)));
      updateSaved();
      filter();
    } catch {}
  });
  updateSaved();
  filter();
  // Native dialogs give keyboard users consistent Escape and focus behavior.
  const openers = new WeakMap();
  function openDialog(dialog) {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    openers.set(dialog, document.activeElement);
    closeMenu();
    dialog.showModal();
  }
  function closeDialog(dialog) {
    dialog.close();
  }
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      const opener = openers.get(dialog);
      if (document.querySelector('dialog[open]')) return;
      const active = document.activeElement;
      if (active !== document.body && !dialog.contains(active)) return;
      if (opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
      else (document.querySelector('[data-filter="' + category + '"]') || $('command-open')).focus();
    });
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
        dialog.close();
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = [
        ...dialog.querySelectorAll(
          'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
        ),
      ].filter((n) => n.getClientRects().length);
      if (!items.length) return;
      const first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  });
  document
    .querySelectorAll('[data-close]')
    .forEach((b) => b.addEventListener('click', () => closeDialog($(b.dataset.close))));
  function openProject(id) {
    const p = projects.find((p) => p.id === id);
    if (!p) return;
    const host = $('case-content');
    host.replaceChildren();
    $('case-context').textContent = p.index + ' / ' + p.context;
    const h = el('h2', p.title);
    h.id = 'project-dialog-title';
    host.append(h, el('p', p.summary, 'case-summary'));
    const tags = el('div', undefined, 'tags');
    p.tags.forEach((t) => tags.append(el('span', t, 'tag')));
    host.append(tags, el('p', p.role, 'case-role'));
    const notes = el('div', undefined, 'case-notes');
    notes.append(el('h3', 'What I worked on'));
    const ul = el('ul');
    p.bullets.forEach((t) => ul.append(el('li', t)));
    notes.append(ul);
    host.append(notes, el('p', p.takeaway, 'case-takeaway'));
    const actions = el('div', undefined, 'case-actions');
    const save = el('button', 'Save this project ◇', 'btn');
    save.dataset.save = p.id;
    save.type = 'button';
    actions.append(save);
    if (p.id === 'flask') {
      const button = el('button', 'Try the request playground ↗', 'btn primary');
      button.addEventListener('click', () => {
        closeDialog($('project-dialog'));
        go('lab');
      });
      actions.append(button);
    }
    if (p.casePath) {
      const full = el('a', 'Open full case study ↗', 'text-link');
      full.href = location.protocol === 'file:' ? 'https://maxfona.me/' + p.casePath : p.casePath;
      actions.append(full);
    }
    if (p.demoHref && p.id !== 'flask') {
      const demo = el(
        'button',
        p.id === 'fieldcast'
          ? 'Try live weather ↗'
          : p.id === 'venmo'
            ? 'Try the sample wallet ↗'
            : 'Try the image comparison ↗',
        'btn primary',
      );
      demo.type = 'button';
      demo.addEventListener('click', () => {
        closeDialog($('project-dialog'));
        go(p.demoHref.slice(1));
      });
      actions.append(demo);
    }
    if (p.repo) {
      const gh = el('a', 'View project source ↗', 'text-link');
      gh.href = p.repo;
      gh.target = '_blank';
      gh.rel = 'noopener noreferrer';
      gh.setAttribute('aria-label', 'View ' + p.title + ' source (new tab)');
      actions.append(gh);
    }
    host.append(actions);
    if (p.id === 'ai') {
      const process = el('div', undefined, 'production-flow');
      process.append(el('p', 'THE CONTENT WORKFLOW', 'eyebrow'));
      const ol = el('ol');
      ['Script & plan', 'Generate visuals', 'Create voice', 'Edit & publish'].forEach((v, i) => {
        const li = el('li');
        li.append(el('span', String(i + 1).padStart(2, '0'), 'mono'), el('strong', v));
        ol.append(li);
      });
      process.append(ol);
      host.append(process);
    }
    updateSaved();
    openDialog($('project-dialog'));
    $('project-dialog').scrollTop = 0;
  }
  document
    .querySelectorAll('[data-case]')
    .forEach((b) => b.addEventListener('click', () => openProject(b.dataset.case)));
  // Command menu can search project names as well as sections and actions.
  const commands = [
    { label: 'Selected work', hint: 'SECTION', run: () => go('work') },
    { label: 'Flask project', hint: 'PROJECT', run: () => go('flask-case') },
    { label: 'Playground exploration', hint: 'SECTION', run: () => go('exploration') },
    { label: 'Technical demos', hint: 'SECTION', run: () => go('technical') },
    { label: 'C++ and data types', hint: 'TRY IT', run: () => go('cpp-demo') },
    { label: 'Graph algorithms and data structures', hint: 'TRY IT', run: () => go('algorithms-demo') },
    { label: 'SQLite query lab', hint: 'TRY IT', run: () => go('sql-demo') },
    { label: 'Request playground', hint: 'TRY IT', run: () => go('lab') },
    { label: 'Sample wallet', hint: 'TRY IT', run: () => go('wallet-demo') },
    { label: 'ARM64 image comparison', hint: 'TRY IT', run: () => go('arm64-demo') },
    { label: 'ARM64 register trace', hint: 'TRY IT', run: () => go('arm64-trace') },
    { label: 'Live Fieldcast weather', hint: 'TRY IT', run: () => go('fieldcast-demo') },
    { label: 'Project catalog API', hint: 'SECTION', run: () => go('project-api') },
    { label: 'About Max', hint: 'SECTION', run: () => go('about') },
    { label: 'Experience', hint: 'SECTION', run: () => go('experience') },
    { label: 'Skills & certifications', hint: 'SECTION', run: () => go('skills') },
    { label: 'Contact', hint: 'SECTION', run: () => go('contact') },
    { label: 'Download résumé', hint: 'PDF', run: () => document.querySelector('.hero a[download]').click() },
    {
      label: 'Saved projects',
      hint: 'SHORTLIST',
      run: () => {
        $('project-search').value = '';
        setFilter('saved');
        go('work');
      },
    },
    { label: 'Switch color theme', hint: 'APPEARANCE', run: () => $('theme-toggle').click() },
    { label: 'Pause or resume motion', hint: 'PREFERENCE', run: () => $('motion-toggle').click() },
    { label: 'Local project notebook', hint: 'LOCAL DEMO', run: () => go('notebook') },
    {
      label: 'Surprise me',
      hint: 'RANDOM PROJECT',
      run: () => openProject(projects[Math.floor(Math.random() * projects.length)].id),
    },
    ...projects.map((p) => ({ label: p.title, hint: 'PROJECT', run: () => openProject(p.id) })),
  ];
  function renderCommands() {
    const q = $('command-input').value.trim().toLowerCase();
    $('command-list').replaceChildren();
    commands
      .filter((c) => c.label.toLowerCase().includes(q) && !(c.hint === 'PREFERENCE' && motionQuery.matches))
      .forEach((c) => {
        const li = el('li'),
          b = el('button');
        b.type = 'button';
        b.append(el('span', c.label), el('small', c.hint));
        b.addEventListener('click', () => {
          closeDialog($('command-dialog'));
          c.run();
        });
        li.append(b);
        $('command-list').append(li);
      });
    $('command-empty').hidden = $('command-list').children.length > 0;
  }
  function openCommands() {
    if ($('command-dialog').open) {
      closeDialog($('command-dialog'));
      return;
    }
    $('command-input').value = '';
    renderCommands();
    openDialog($('command-dialog'));
    $('command-input').focus();
  }
  $('command-open').addEventListener('click', openCommands);
  $('command-input').addEventListener('input', renderCommands);
  $('command-dialog').addEventListener('keydown', (e) => {
    const buttons = [...$('command-list').querySelectorAll('button')];
    if (!buttons.length) return;
    const index = buttons.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next =
        e.key === 'ArrowDown' ? (index + 1) % buttons.length : index <= 0 ? buttons.length - 1 : index - 1;
      buttons[next].focus();
    }
    if (e.key === 'Enter' && document.activeElement === $('command-input')) {
      e.preventDefault();
      buttons[0].click();
    }
  });
  document.addEventListener('keydown', (e) => {
    const typing = e.target.closest('input,textarea,select,[contenteditable="true"]');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommands();
    } else if (
      e.key === '/' &&
      !typing &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !document.querySelector('dialog[open]')
    ) {
      e.preventDefault();
      openCommands();
    }
  });
  $('copy-email').addEventListener('click', async () => {
    try {
      if (!navigator.clipboard) throw Error();
      await navigator.clipboard.writeText('maxfona20@gmail.com');
      $('copy-status').textContent = 'Email copied.';
    } catch {
      $('copy-status').textContent = 'Copy this address: maxfona20@gmail.com';
    }
  });
  // CLS is observed, never fabricated; unsupported browsers show an honest fallback.
  if ('PerformanceObserver' in window && PerformanceObserver.supportedEntryTypes?.includes('layout-shift')) {
    let cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) cls += e.value;
      $('cls-metric').textContent = cls.toFixed(3);
    }).observe({ type: 'layout-shift', buffered: true });
    $('cls-metric').textContent = '0.000';
  } else $('cls-metric').textContent = 'Unavailable';
})();
