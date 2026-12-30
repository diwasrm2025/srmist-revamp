(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 1181px)');

  /* ---------- Preloader ---------- */
  const loader = $('#loader');
  const hideLoader = () => loader && loader.classList.add('done');
  addEventListener('load', () => setTimeout(hideLoader, 200));
  setTimeout(hideLoader, 1600);

  // One icon per navigation category, in display order.
  const categoryIcons = {
    m0: ['building-columns', 'users', 'award'],
    m1: ['school', 'book-open', 'flask', 'briefcase', 'building-columns', 'book-open'],
    m2: ['microscope', 'flask', 'briefcase'],
    m3: ['pen-to-square', 'calendar-days', 'map-location-dot'],
    m4: ['building', 'users', 'book-open'],
    m5: ['briefcase', 'graduation-cap'],
    m6: ['earth-asia', 'passport'],
    m7: ['bullhorn', 'calendar-days'],
  };
  $$('.mega').forEach((menu) => {
    const icons = categoryIcons[menu.id];
    function addIcon(label, i) {
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-' + icons[i];
      icon.setAttribute('aria-hidden', 'true');
      label.prepend(icon);
    }

    // Show ordinary groups together. Only the larger academic catalogue needs tabs.
    const side = $('.side', menu);
    if (!side) {
      const labels = $$('.col h4', menu);
      menu.style.setProperty('--groups', labels.length);
      labels.forEach(addIcon);
      return;
    }
    const buttons = $$('button', side);
    const panes = $$('.pane', menu);
    const groupTitle = document.createElement('span');
    groupTitle.className = 'group-title';
    menu.append(groupTitle);
    let selected = 0;
    function select(index) {
      selected = index;
      groupTitle.textContent = buttons[index]?.textContent.trim() || '';
      menu.dataset.cols = panes[index]?.dataset.cols || '1';
      buttons.forEach((button, i) => {
        button.tabIndex = !wide.matches || i === index ? 0 : -1;
        button.classList.toggle('on', i === index);
        button.setAttribute(wide.matches ? 'aria-selected' : 'aria-expanded', String(i === index));
        panes[i].classList.toggle('on', i === index);
      });
    }
    panes.forEach((pane, i) => {
      addIcon(buttons[i], i);
      const links = $$('a', pane);
      const columns = Math.ceil(links.length / 5);
      pane.dataset.cols = columns;
      pane.style.setProperty('--columns', columns);
      pane.style.setProperty('--rows', Math.ceil(links.length / columns));
      pane.replaceChildren(...links);
      pane.id = menu.id + '-panel-' + i;
      const button = buttons[i];
      button.id = pane.id + '-tab';
      button.setAttribute('aria-controls', pane.id);
      pane.setAttribute('aria-labelledby', button.id);
      button.addEventListener('pointerenter', (e) => {
        if (wide.matches && e.pointerType === 'mouse') select(i);
      });
      button.addEventListener('click', () => {
        select(!wide.matches && selected === i ? -1 : i);
        if (!wide.matches) button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
      button.addEventListener('keydown', (e) => {
        if (!wide.matches) return;
        const n = buttons.length;
        const next = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        select(next);
        buttons[next].focus();
      });
    });
    function layoutCategories() {
      side.setAttribute('role', wide.matches ? 'tablist' : 'group');
      if (wide.matches) side.setAttribute('aria-orientation', 'vertical');
      else side.removeAttribute('aria-orientation');
      buttons.forEach((button, i) => {
        button.removeAttribute(wide.matches ? 'aria-expanded' : 'aria-selected');
        if (wide.matches) {
          button.setAttribute('role', 'tab');
          panes[i].setAttribute('role', 'tabpanel');
          menu.insertBefore(panes[i], $('.mega-all', menu));
        } else {
          button.removeAttribute('role');
          panes[i].setAttribute('role', 'region');
          button.after(panes[i]);
        }
      });
      select(wide.matches ? Math.max(0, selected) : -1);
    }
    layoutCategories();
    wide.addEventListener('change', layoutCategories);
  });

  const navItems = $$('.nav-list > li').filter((item) => $('.mega', item));
  $('.home-link').addEventListener('pointerenter', () => closeAll());
  const ann = $('.dd');
  const nav = $('#primary-nav');
  const burger = $('#burger');

  const hdr = $('#hdr');
  new ResizeObserver(() => {
    const root = document.documentElement;
    root.style.setProperty('--header-height', hdr.offsetHeight + 'px');
    root.style.setProperty('--full-header', hdr.offsetHeight - $('.topbar').offsetHeight + 37 + 'px');
  }).observe(hdr);

  const setOpen = (el, on) => {
    el.classList.toggle('open', on);
    $('button', el)?.setAttribute('aria-expanded', String(on));
  };
  const closeAll = (except) => [...navItems, ann].forEach((el) => el && el !== except && setOpen(el, false));
  const setDrawer = (on) => {
    nav.classList.toggle('open', on);
    burger.setAttribute('aria-expanded', String(on));
  };

  [...navItems, ann].forEach((el) => {
    if (!el) return;
    let timer;
    const trigger = $('button', el);
    trigger.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      clearTimeout(timer);
      closeAll(el);
      setOpen(el, true);
      const first = $('.side button.on', el) || $('.side button, .col a, .dd-menu a', el);
      first?.focus();
    });
    trigger.addEventListener('click', (event) => {
      if (event.detail && event.pointerType === 'mouse' && wide.matches && el.matches('.nav-list > li')) {
        closeAll(el);
        setOpen(el, true);
        return;
      }
      const on = !el.classList.contains('open');
      closeAll(el);
      setOpen(el, on);
    });
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && wide.matches) {
        clearTimeout(timer);
        closeAll(el);
        setOpen(el, true);
      }
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && wide.matches) {
        timer = setTimeout(() => {
          if (!el.querySelector(':focus-visible')) setOpen(el, false);
        }, 210);
      }
    });
    el.addEventListener('focusout', (e) => {
      if (wide.matches && e.relatedTarget && !el.contains(e.relatedTarget)) setOpen(el, false);
    });
  });

  burger?.addEventListener('click', () => setDrawer(!nav.classList.contains('open')));
  wide.addEventListener('change', () => {
    closeAll();
    setDrawer(false);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#hdr')) {
      closeAll();
      setDrawer(false);
    }
    if (e.target.closest('#primary-nav a, .dd-menu a, .training-link, .logo-plate')) {
      closeAll();
      setDrawer(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
      const focused = $('.nav-list > li.open > .top, .dd.open > button');
      if (!focused && !nav.classList.contains('open')) return;
      closeAll();
      setDrawer(false);
      if (wide.matches) focused?.focus();
      else burger.focus();
    }
  });

  /* ---------- Programmes Finder ---------- */
  const programmes = [
    {
      cat: 'Engineering & Technology',
      school: 'School of Computing',
      level: 'UG',
      courses: [
        [
          'Artificial Intelligence',
          'Explore how machines represent knowledge, reason through decisions and interpret data.',
          'Create a route planner that compares paths across campus.',
        ],
        [
          'Artificial Intelligence and Machine Learning',
          'Study how algorithms learn from examples and how to measure model performance.',
          'Train an image classifier and compare its mistakes across categories.',
        ],
        [
          'Big Data Analytics and Data Science',
          'Work with data pipelines, distributed processing and statistical modelling at scale.',
          'Build a dashboard from a year of public transport records.',
        ],
        [
          'Computer Science and Business Systems',
          'Connect software development with business operations, accounting and decision making.',
          'Design an inventory system that recommends when to reorder supplies.',
        ],
        [
          'Computer Science and Engineering',
          'Explore algorithms, operating systems, networks and the design of reliable software.',
          'Build a shared file service with user permissions.',
        ],
        [
          'Cyber Security',
          'Study how access controls, secure coding and monitoring protect digital services.',
          'Create an account activity dashboard for a fictional school.',
        ],
        [
          'Information Technology',
          'Connect databases, networks and cloud services to support everyday applications.',
          'Deploy a campus room booking service with automatic backups.',
        ],
      ],
    },
    {
      cat: 'Engineering & Technology',
      school: 'School of Computing',
      level: 'PG',
      courses: [
        [
          'Computer Applications',
          'Design software around user needs, from database structure to interface testing.',
          'Build a digital library with search and borrowing histories.',
        ],
      ],
    },
    {
      cat: 'Engineering & Technology',
      school: 'School of Electrical & Electronics Engineering',
      level: 'UG',
      courses: [
        [
          'Electrical and Electronics Engineering',
          'Study circuits, power systems, electric machines and control theory.',
          'Model how rooftop solar panels could supply a classroom.',
        ],
        [
          'Electronics and Communication Engineering',
          'Explore signal processing, embedded electronics and wireless communication.',
          'Prototype a wireless temperature sensor and receiver.',
        ],
        [
          'Electronics and Communication Engineering with Data Science',
          'Combine electronic measurements with statistics and machine learning.',
          'Analyse vibration data to identify equipment that needs inspection.',
        ],
        [
          'Biomedical Engineering',
          'Apply electronics and engineering design to medical devices and human movement.',
          'Create a visual display for simulated motion sensor data.',
        ],
      ],
    },
    {
      cat: 'Engineering & Technology',
      school: 'School of Mechanical Engineering',
      level: 'UG',
      courses: [
        [
          'Mechanical Engineering',
          'Study how forces, materials, heat and manufacturing shape mechanical systems.',
          'Compare lightweight designs for a bicycle frame.',
        ],
      ],
    },
    {
      cat: 'Engineering & Technology',
      school: 'School of Bioscience & Technology',
      level: 'UG',
      courses: [
        [
          'Biotechnology',
          'Explore the links between cell biology, genetics and industrial applications.',
          'Visualise published data on how plant varieties respond to drought.',
        ],
        [
          'Food Technology',
          'Study the science of food processing, quality management and packaging.',
          'Compare packaging options for a local food producer.',
        ],
      ],
    },
    {
      cat: 'Management',
      school: 'Faculty of Management',
      level: 'PG',
      courses: [
        [
          'MBA',
          'Develop a management perspective across finance, marketing, operations and strategy.',
          'Prepare a market entry plan for a regional business.',
        ],
        [
          'MBA – Healthcare and Hospital Management',
          'Explore hospital administration, healthcare operations and service quality.',
          'Model appointment schedules to reduce waiting times.',
        ],
      ],
    },
    {
      cat: 'Management',
      school: 'Faculty of Management',
      level: 'UG',
      courses: [
        [
          'BBA',
          'Learn the foundations of management, business communication and entrepreneurship.',
          'Plan the launch budget for a student venture.',
        ],
      ],
    },
    {
      cat: 'FLABS',
      school: 'Faculty of Liberal Arts and Business Studies (FLABS)',
      level: 'UG',
      courses: [
        [
          'B.Com Commerce (General)',
          'Explore accounting, business law and the financial records behind commerce.',
          'Prepare year-end accounts for a fictional retailer.',
        ],
        [
          'B.Com Information Systems and Management',
          'Study how enterprise software supports business processes and management decisions.',
          'Map an order from purchase through delivery in a digital workflow.',
        ],
        [
          'B.Com Accounting & Finance',
          'Connect financial reporting with budgeting, investment and performance analysis.',
          'Compare cash flows for two proposed investments.',
        ],
        [
          'B.Com (Honours) & Logistics',
          'Examine procurement, shipping, warehousing and the cost of moving goods.',
          'Compare delivery routes for a regional distribution network.',
        ],
        [
          'B.Com Business Analytics',
          'Use statistics, spreadsheets and visualisation to explain business results.',
          'Investigate which products drive repeat purchases.',
        ],
        [
          'B.Com International Accounting and Finance',
          'Compare financial reporting, taxation and business practices across markets.',
          'Prepare a currency-adjusted comparison of two annual reports.',
        ],
        [
          'B.Com Banking, Financial Services and Insurance',
          'Explore the roles of banks, insurance providers and financial markets.',
          'Compare how different insurance products distribute risk.',
        ],
        [
          'B.Com Computer Applications',
          'Combine commerce with database management and business software.',
          'Build a billing tool that reconciles payments with invoices.',
        ],
        [
          'B.A English',
          'Read literature across periods and genres while developing close reading and writing skills.',
          'Curate an annotated collection of contemporary short fiction.',
        ],
        [
          'B.A Journalism and Mass Communication',
          'Explore reporting, editorial judgement, media ethics and storytelling across formats.',
          'Produce a short news feature about a campus event.',
        ],
        [
          'BCA Data Science',
          'Combine application development with statistics, data preparation and visual analysis.',
          'Create an interactive dashboard of local weather patterns.',
        ],
        [
          'BCA Computer Applications',
          'Study programming, database design and interfaces for web and desktop applications.',
          'Build a timetable planner with conflict detection.',
        ],
        [
          'B.Sc Computer Science',
          'Develop foundations in programming, algorithms, data structures and computing systems.',
          'Compare search methods on a digital catalogue.',
        ],
        [
          'B.Sc Cyber Security',
          'Explore privacy, network protection, digital evidence and secure computing practices.',
          'Design a data protection checklist for a student organisation.',
        ],
        [
          'B.Sc AI & Machine Learning',
          'Learn how mathematical models use training data to make predictions.',
          'Compare regression models for forecasting electricity use.',
        ],
        [
          'B.Sc Agentic AI',
          'Explore systems that plan actions, use tools and check progress under human supervision.',
          'Prototype a study planner that asks before changing a schedule.',
        ],
        [
          'B.Sc Visual Communication',
          'Study typography, photography, film and visual storytelling.',
          'Produce an exhibition identity and a short promotional film.',
        ],
        [
          'B.Sc Visual Communication & AI',
          'Combine design principles with generative tools and responsible media production.',
          'Develop a storyboard and document how each visual was created.',
        ],
        [
          'B.Sc Psychology',
          'Explore cognition, social behaviour and the methods used to study human experience.',
          'Review published studies on attention and study habits.',
        ],
        [
          'B.Sc AI and Animation',
          'Combine movement, character design and digital animation with AI-assisted workflows.',
          'Animate an original character using a motion reference.',
        ],
        [
          'B.Sc Hotel and Hospitality Administration',
          'Study guest services, hotel operations and food and beverage management.',
          'Create a service plan for a small conference hotel.',
        ],
        [
          'B.Sc Fintech',
          'Explore digital payments, financial data and the software behind financial services.',
          'Design a spending tracker using fictional transactions.',
        ],
      ],
    },
    {
      cat: 'FLABS',
      school: 'Faculty of Liberal Arts and Business Studies (FLABS)',
      level: 'PG',
      courses: [
        [
          'M.Sc Cybersecurity',
          'Study security architecture, risk assessment and incident management for organisations.',
          'Prepare a recovery plan for a simulated service outage.',
        ],
        [
          'M.Sc AI & Machine Learning',
          'Explore advanced machine learning, model evaluation and the limits of automated decisions.',
          'Compare model accuracy and fairness across a public dataset.',
        ],
        [
          'M.Sc Full Stack Development',
          'Develop web applications across front-end interfaces, server logic and databases.',
          'Build a project workspace with accounts, search and notifications.',
        ],
        [
          'M.Sc Computer Science',
          'Deepen your understanding of algorithms, distributed systems and computing research.',
          'Measure how a distributed job scheduler handles different workloads.',
        ],
        [
          'M.Sc Applied Data Science',
          'Apply statistical modelling and data engineering to questions from industry and society.',
          'Forecast demand using anonymised transport records.',
        ],
        [
          'M.Com Commerce',
          'Investigate business research, corporate reporting and financial management.',
          'Analyse working capital trends across published annual reports.',
        ],
        [
          'M.Com Accounting and Finance',
          'Study financial reporting, audit decisions and the valuation of companies.',
          'Compare two ways to value a fictional manufacturing company.',
        ],
        [
          'MCA Computer Applications',
          'Connect advanced programming, systems analysis and enterprise application design.',
          'Develop a multi-user platform for tracking internship projects.',
        ],
        [
          'MCA Generative AI',
          'Explore generative models, retrieval systems and ways to evaluate generated responses.',
          'Prototype a library assistant that cites its source documents.',
        ],
      ],
    },
  ].flatMap(({ cat, school, level, courses }) =>
    courses.map(([name, description, project]) => ({ cat, school, level, name, description, project })),
  );

  const info = $('#programme-info');
  function showProgramme(p) {
    $('#programme-title').textContent = p.name;
    $('#programme-level').textContent = p.level === 'UG' ? 'Undergraduate' : 'Postgraduate';
    $('#programme-school').textContent = p.school;
    $('#programme-description').textContent = p.description;
    $('#programme-project').textContent = p.project;
    info.showModal();
    info.scrollTop = 0;
  }
  info.addEventListener('click', (event) => {
    if (event.target !== info) return;
    const box = info.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      info.close();
  });

  const allFaculties = 'All programmes';
  let activeCat = allFaculties;
  const tabsEl = $('.tabs');
  const qEl = $('#q');
  const fsEl = $('#fs');
  const flEl = $('#fl');
  const listEl = $('#list');
  const countEl = $('#count');

  [allFaculties, ...new Set(programmes.map((p) => p.cat))].forEach((cat) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = cat;
    b.addEventListener('click', () => {
      activeCat = cat;
      fsEl.value = '';
      renderProgrammes();
    });
    tabsEl.append(b);
  });

  [...new Set(programmes.map((p) => p.school))].forEach((school) => fsEl.add(new Option(school, school)));

  function subjectFor(course) {
    if (course.cat !== 'FLABS') return '';
    if (/^[BM]\.Com\b/.test(course.name)) return 'commerce';
    if (/^[BM](CA\b|\.Sc (Computer Science|Cyber|AI\b|Agentic AI|Full Stack|Applied Data Science))/.test(course.name))
      return 'computer science';
    return '';
  }

  function renderProgrammes() {
    const query = qEl.value.trim().toLowerCase();
    const school = fsEl.value;
    const level = flEl.value;

    const matched = programmes.filter(
      (p) =>
        (activeCat === allFaculties || p.cat === activeCat) &&
        (p.name.toLowerCase().includes(query) || subjectFor(p) === query) &&
        (!school || p.school === school) &&
        (!level || p.level === level),
    );

    listEl.scrollTop = 0;
    listEl.replaceChildren(
      ...matched.map((p, i) => {
        const card = document.createElement('article');
        card.className = 'prog';
        card.style.animationDelay = `${Math.min(i * 30, 300)}ms`;

        const top = document.createElement('div');
        const head = document.createElement('div');
        head.className = 'prog-top';
        const pill = document.createElement('span');
        pill.className = `lvl-pill ${p.level === 'PG' ? 'lvl-pg' : 'lvl-ug'}`;
        pill.textContent = p.level;
        const sch = document.createElement('span');
        sch.className = 'prog-school';
        sch.textContent = p.school.replace('Faculty of Liberal Arts and Business Studies (FLABS)', 'FLABS');
        head.append(pill, sch);

        const title = document.createElement('h3');
        title.textContent = p.name;
        top.append(head, title);

        const foot = document.createElement('div');
        foot.className = 'prog-foot';
        const details = document.createElement('button');
        details.type = 'button';
        details.setAttribute('aria-label', 'View programme: ' + p.name);
        details.setAttribute('aria-haspopup', 'dialog');
        details.innerHTML = '<span>View programme</span><span aria-hidden="true">&#8599;</span>';
        details.addEventListener('click', () => showProgramme(p));
        foot.append(details);

        card.append(top, foot);
        return card;
      }),
    );

    countEl.textContent = matched.length
      ? `${matched.length} programme${matched.length > 1 ? 's' : ''}`
      : 'No programmes match. Clear the filters and try again.';

    $$('.tabs button').forEach((b) => {
      const on = b.textContent === activeCat;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  $('#find').addEventListener('submit', (e) => {
    e.preventDefault();
    renderProgrammes();
  });
  $('#find').addEventListener('reset', () => {
    activeCat = allFaculties;
    setTimeout(renderProgrammes, 0);
  });
  fsEl.addEventListener('input', () => {
    activeCat = allFaculties;
  });
  $('#find').addEventListener('input', renderProgrammes);

  // Build one local index from navigation destinations and the catalogue.
  const search = $('#site-search');
  const searchInput = $('#site-query');
  const results = $('#site-results');
  const words = (text) => text.trim().replace(/\s+/g, ' ');
  const normalize = (text) =>
    words(
      text
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, ' '),
    );
  const courseAliases = {
    'ai and machine learning': 'artificial intelligence and machine learning',
    'cs and business systems': 'computer science and business systems',
    'electrical and electronics engg': 'electrical and electronics engineering',
    'electronics and communication': 'electronics and communication engineering',
    'ece with data science': 'electronics and communication engineering with data science',
    'mba healthcare and hospital mgmt': 'mba healthcare and hospital management',
  };
  $$('#m1 .pane a[href="#programmes"]:not([data-subject])').forEach((link) => {
    const label = normalize(link.textContent);
    const course = programmes.find((p) => normalize(p.name) === (courseAliases[label] || label));
    if (!course) return;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showProgramme(course);
    });
  });

  const pages = new Map();
  function addPage(title, href, context) {
    if (!title || !href) return;
    if (!pages.has(href)) pages.set(href, { title, href, context, aliases: new Set() });
    pages.get(href).aliases.add(title);
  }
  for (const [name, anchor] of Object.entries({
    'Programme finder': 'programmes',
    'Career training': 'careers',
    Admissions: 'admissions',
    'Campus life': 'campus',
    'News & events': 'news',
    'Accommodation & transport': 'residence',
    'Sports & athletics': 'sports',
    'NCC & NSS': 'service',
    'International partners': 'global',
    'Visit campus': 'visit',
    'About SRM': 'about',
    'Leading recruiters': 'recruiters',
  }))
    addPage(name, '#' + anchor, 'Campus');
  addPage('Academics', '#programmes', 'Campus');
  addPage('Home', '#main', 'Campus');
  $$('main section[id]').forEach((section) => {
    const heading = $('h2', section);
    if (heading) addPage(words(heading.textContent), '#' + section.id, 'Campus');
  });
  addPage('Contact & directions', '#footer', 'Campus');
  $$('header a[href], main a[href], footer a[href]').forEach((a) => {
    const url = a.getAttribute('href');
    const title = words(a.getAttribute('aria-label') || a.textContent);
    if (!title || a.closest('.soc') || a.dataset.subject || (a.closest('#m1 .pane') && url === '#programmes'))
      return;
    addPage(title, url, url.startsWith('#') ? 'Campus' : 'Link');
  });
  const index = [
    ...pages.values(),
    ...programmes.map((course) => ({ title: course.name, context: course.level + ' programme', course })),
  ];
  for (const entry of index) {
    entry.key = normalize(entry.title);
    entry.terms = normalize(
      [entry.title, ...(entry.aliases || []), entry.course ? subjectFor(entry.course) : "", entry.course?.cat, entry.course?.school, entry.context].join(' '),
    );
  }
  function findPages() {
    const query = normalize(searchInput.value);
    const parts = query.split(' ');
    const matches = query
      ? index.filter((item) => parts.every((term) => item.terms.includes(term)))
      : index.filter((item) =>
          ['#programmes', '#admissions', '#careers', '#placements', '#library', '#footer'].includes(item.href),
        );
    const score = (item) =>
      item.key === query ? 0 : item.key.startsWith(query) ? 1 : item.key.includes(query) ? 2 : 3;
    if (query) matches.sort((a, b) => score(a) - score(b));
    $('#search-status').textContent = !query
      ? 'Popular pages'
      : matches.length
        ? matches.length + ' result' + (matches.length === 1 ? '' : 's')
        : 'No results. Try a subject, service or page name.';
    results.replaceChildren(
      ...matches.map((item) => {
        const row = document.createElement(item.course ? 'button' : 'a');
        const title = document.createElement('span');
        const label = document.createElement('small');
        title.textContent = item.title;
        label.textContent = item.context;
        row.append(title, label);
        if (item.href) row.setAttribute('href', item.href);
        row.addEventListener('click', () => {
          search.close();
          if (item.course) showProgramme(item.course);
        });
        return row;
      }),
    );
    results.scrollTop = 0;
  }
  function openSearch() {
    closeAll();
    setDrawer(false);
    searchInput.value = '';
    findPages();
    search.showModal();
    searchInput.focus();
  }
  $('#sBtn').addEventListener('click', openSearch);
  $('.search-head button').addEventListener('click', () => search.close());
  search.addEventListener('click', (e) => {
    if (e.target !== search) return;
    const r = search.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) search.close();
  });
  searchInput.addEventListener('input', findPages);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target === searchInput) {
      e.preventDefault();
      results.firstElementChild?.click();
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const items = [searchInput, ...results.children];
    const next = items.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
    items[(next + items.length) % items.length].focus();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !$('dialog[open]')) {
      e.preventDefault();
      openSearch();
    }
  });
  $$('[data-subject]').forEach((a) =>
    a.addEventListener('click', () => {
      activeCat = 'FLABS';
      fsEl.value = flEl.value = '';
      qEl.value = a.dataset.subject;
      renderProgrammes();
    }),
  );

  renderProgrammes();

  /* ---------- Interactive Research Pillars ---------- */
  const researchData = [
    {
      title: 'Research Centres & Laboratories',
      desc: 'Dedicated laboratories across computing, electronics, biotechnology and applied engineering support inquiry-led discovery and interdisciplinary projects.',
    },
    {
      title: 'Sponsored Research',
      desc: 'Collaborative funded projects backed by national agencies and industry partners advance applied solutions in engineering, healthcare and sustainability.',
    },
    {
      title: 'Incubation & Start-ups',
      desc: 'Incubation spaces provide faculty mentoring, prototyping facilities and entrepreneurial guidance for student-founded ventures.',
    },
    {
      title: 'Patents & Publications',
      desc: 'Faculty and scholars actively publish in peer-reviewed journals and file intellectual property across emerging scientific domains.',
    },
    {
      title: 'Industry Collaboration',
      desc: 'Joint laboratories, consultancy projects and research partnerships align academic inquiry directly with industry requirements.',
    },
  ];

  $$('.rp-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.res);
      $$('.rp-item').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', String(on));
      });
      const item = researchData[idx];
      if (!item) return;
      $('#res-title').textContent = item.title;
      $('#res-desc').textContent = item.desc;
    });
  });

  /* ---------- FAQ Accordion ---------- */
  $$('.faq-item').forEach((item) => {
    const btn = $('.faq-q', item);
    btn?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      $$('.faq-item').forEach((other) => {
        other.classList.remove('open');
        $('.faq-q', other)?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- News Cards quick jump ---------- */
  const newsTargets = ['#research', '#campus', '#global'];
  $$('.news-card').forEach((card, i) => {
    const go = () => $(newsTargets[i] || '#campus')?.scrollIntoView({ behavior: 'smooth' });
    card.addEventListener('click', go);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });

  /* ---------- Scroll Reveal & Animated Counters ---------- */
  function animateCounter(el) {
    const end = Number(el.dataset.count);
    if (!end || el.dataset.counted) return;
    el.dataset.counted = '1';
    const suffix = el.dataset.suffix || '';
    if (reduced) {
      el.textContent = end.toLocaleString('en-IN') + suffix;
      return;
    }
    let start;
    const duration = 1400;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    requestAnimationFrame(function step(now) {
      start ??= now;
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(end * easeOut(p)).toLocaleString('en-IN') + suffix;
      if (p < 1) requestAnimationFrame(step);
    });
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        target.classList.toggle('in', isIntersecting);
        if (!isIntersecting) return;
        $$('[data-count]', target).forEach(animateCounter);
        if (target.hasAttribute('data-count')) animateCounter(target);
        if (target.hasAttribute('data-count')) io.unobserve(target);
      });
    },
    { rootMargin: '-5% 0px -3% 0px' },
  );
  $$('.rv, .rv-clip, [data-count]').forEach((el) => io.observe(el));

  /* ---------- Scroll Progress, Timelines & Campus Gallery ---------- */

  const socialRail = $('.social-rail');
  const socialToggle = $('#social-toggle');
  const socialList = $('#social-list');
  const hero = $('#hero');
  function setSocial(open) {
    socialToggle.setAttribute('aria-expanded', String(open));
    socialToggle.setAttribute('aria-label', open ? 'Hide social links' : 'Show social links');
    socialList.inert = !open;
  }
  socialToggle.addEventListener('click', () => setSocial(socialList.inert));
  document.addEventListener('pointerdown', (e) => {
    if (!socialList.inert && !socialRail.contains(e.target)) setSocial(false);
  });
  socialRail.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setSocial(false);
      socialToggle.focus();
    }
  });
  socialRail.addEventListener('focusout', (e) => {
    if (!socialRail.contains(e.relatedTarget)) setSocial(false);
  });
  const footer = $('#footer');
  const compactFooter = matchMedia('(max-width: 1180px), (max-height: 660px)');
  function layoutFooter() {
    $$('.fg .col', footer).forEach((column) => {
      const details = $('details', column);
      if (compactFooter.matches && !details) {
        const group = document.createElement('details');
        const summary = document.createElement('summary');
        summary.append($('h4', column));
        group.append(summary, ...column.childNodes);
        column.append(group);
      } else if (!compactFooter.matches && details) {
        column.replaceChildren($('h4', details), ...$$('a', details));
      }
    });
  }
  compactFooter.addEventListener('change', layoutFooter);
  layoutFooter();

  function updateRail() {
    const show = hero.getBoundingClientRect().bottom <= hdr.offsetHeight &&
      footer.getBoundingClientRect().top > innerHeight / 2 + 44;
    if (show === socialRail.inert) {
      socialRail.inert = !show;
      if (!show) setSocial(false);
    }
  }
  addEventListener('resize', updateRail);

  const scrollBar = $('#scroll-progress');
  const heroVideo = $('.hero-video');
  const upBtn = $('#up');
  const admFab = $('#adm-fab');
  const ringFg = $('.ring-fg');
  const ringCirc = 131.95;

  const track = $('#campus-track');
  const campusBar = $('#campus-bar');
  const camIdx = $('#cam-idx');
  const camPrev = $('#cam-prev');
  const camNext = $('#cam-next');
  const slides = $$('.c-slide');
  const rankSec = $('#recognition');
  const rankBar = $('#rank-bar');
  const tlWrap = $('.timeline-wrap');
  const tlFill = $('#tl-fill');

  const playGallery = $('#cam-play');
  let paused = false;
  let visible = false;
  let dragging = false;
  let current = 0;
  let timer;
  function schedule() {
    clearTimeout(timer);
    if (!paused && visible && !document.hidden && !dragging) {
      timer = setTimeout(() => stepGallery(1), 3200);
    }
  }
  function updateGallery() {
    const stride = slides[1].offsetLeft - slides[0].offsetLeft;
    current = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / stride)));
    camIdx.textContent = String(current + 1).padStart(2, '0');
    campusBar.style.transform = 'scaleX(' + (current + 1) / slides.length + ')';
  }
  function stepGallery(dir) {
    const next = (current + dir + slides.length) % slides.length;
    track.scrollTo({
      left: slides[next].offsetLeft - slides[0].offsetLeft,
      behavior: reduced ? 'instant' : 'smooth',
    });
    schedule();
  }
  function setPlayback(button, stopped, label) {
    button.textContent = stopped ? '\u25b6' : '\u2161';
    button.setAttribute('aria-label', (stopped ? 'Play ' : 'Pause ') + label);
  }
  setPlayback(playGallery, paused, 'gallery');
  playGallery.onclick = () => {
    paused = !paused;
    setPlayback(playGallery, paused, 'gallery');
    schedule();
  };
  camPrev.onclick = () => stepGallery(-1);
  camNext.onclick = () => stepGallery(1);
  track.addEventListener('scroll', updateGallery, { passive: true });
  track.addEventListener('scrollend', schedule);
  track.addEventListener('pointerdown', () => {
    dragging = true;
    schedule();
  });
  function releaseGallery() {
    if (dragging) {
      dragging = false;
      schedule();
    }
  }
  window.addEventListener('pointerup', releaseGallery);
  window.addEventListener('pointercancel', releaseGallery);
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    },
    { threshold: 0 },
  ).observe(track);
  updateGallery();

  function onScroll() {
    const y = scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const docProgress = Math.min(1, Math.max(0, y / maxScroll));

    hdr.classList.toggle('scrolled', y > 64);
    updateRail();
    if (scrollBar) scrollBar.style.transform = `scaleX(${docProgress})`;
    upBtn?.classList.toggle('on', y > 520);
    admFab?.classList.toggle('on', y > 420 && footer.getBoundingClientRect().top >= innerHeight);
    if (ringFg) ringFg.style.strokeDashoffset = String(ringCirc * (1 - docProgress));

    if (rankSec && rankBar) {
      const r = rankSec.getBoundingClientRect();
      const rp = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / Math.max(1, r.height - innerHeight * 0.4)));
      rankBar.style.transform = `scaleX(${0.12 + rp * 0.88})`;
    }

    if (tlWrap && tlFill) {
      const t = tlWrap.getBoundingClientRect();
      const tp = Math.min(1, Math.max(0, (innerHeight * 0.65 - t.top) / Math.max(1, t.height)));
      tlFill.style.transform = `scaleY(${tp})`;
    }
  }

  let ticking = false;
  addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    },
    { passive: true },
  );
  addEventListener('resize', updateGallery);
  onScroll();

  upBtn?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  const film = $('.film');
  const syncFilm = () => setPlayback(film, heroVideo.paused, 'campus film');
  heroVideo.onplay = heroVideo.onpause = syncFilm;
  film.onclick = () => (heroVideo.paused ? heroVideo.play().catch(syncFilm) : heroVideo.pause());
  heroVideo.muted = true;
  heroVideo.autoplay = !reduced;
  if (reduced) heroVideo.pause();
  else heroVideo.play().catch(syncFilm);
  syncFilm();

  // Repeat one full group per belt so the end joins the start without a jump.
  const recruiters = $('.recruiters-wrap');
  const logoToggle = $('#logo-toggle');
  $$('.logo-belt').forEach((belt) => {
    const copy = belt.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    const strip = document.createElement('div');
    strip.className = 'logo-strip';
    belt.replaceWith(strip);
    strip.append(belt, copy);
  });
  function pauseLogos(stopped) {
    recruiters.classList.toggle('paused', stopped);
    setPlayback(logoToggle, stopped, 'recruiter logos');
  }
  pauseLogos(reduced);
  logoToggle.addEventListener('click', () => pauseLogos(!recruiters.classList.contains('paused')));

  /* ---------- Admissions Dialog ---------- */
  const pop = $('#pop');
  const px = $('#px');
  if (pop) {
    admFab?.addEventListener('click', () => pop.showModal());
    px?.addEventListener('click', () => pop.close());
    pop.addEventListener('click', (e) => {
      if (e.target === pop) pop.close();
    });
  }
})();
