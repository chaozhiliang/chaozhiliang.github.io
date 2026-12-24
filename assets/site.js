(() => {
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = requested === 'zh' || requested === 'en'
    ? requested : navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  const displayName = lang === 'zh' ? '梁朝智' : 'Chaozhi Liang';
  document.title = document.title.replaceAll('Chaozhi Liang', displayName);

  const projectId = new URLSearchParams(location.search).get('project');
  const page = location.pathname.split('/').pop();
  document.querySelectorAll('a[href="commercialisation.html"]').forEach(link => link.remove());
  if (page === 'engineering.html' || page === 'research.html') document.body.classList.add('project-list-page');
  if (page === 'engineering.html' && projectId && !['ev-battery', 'pm-motor', 'welding', 'construction'].includes(projectId)) {
    location.replace(`project-template.html?project=${encodeURIComponent(projectId)}&lang=${lang}`);
    return;
  }
  if (page === 'engineering.html') {
    document.querySelectorAll('main section').forEach(section => {
      const heading = section.querySelector('h2')?.textContent.trim();
      if (heading === 'Interactive engineering models' || heading === '交互式工程模型') section.remove();
    });
  }

  const labels = {
    'index.html': ['Home', '首页'],
    'engineering.html': ['Engineering Portfolio', '工程作品集'],
    'research.html': ['Research Portfolio', '科研作品集'],
    'publications.html': ['Selected Achievements', '代表成果'],
    'commercialisation.html': ['Commercialisation', '技术商业化']
  };
  const aside = document.querySelector('aside');
  const brand = aside.querySelector('.brand');
  if (brand) {
    brand.textContent = lang === 'zh' ? '梁朝智博士' : 'Chaozhi Liang, PhD';
    const role = document.createElement('div');
    role.className = 'brand-role';
    role.textContent = lang === 'zh' ? '机器人研究员与工程师' : 'Robotics Researcher & Engineer';
    brand.after(role);
  }
  const pageHeader = document.querySelector('main > header');
  if (pageHeader && lang === 'zh') pageHeader.textContent = '梁朝智 · 机器人与智能制造';
  const footer = document.querySelector('main > footer');
  if (footer && lang === 'zh') footer.textContent = footer.textContent.replaceAll('Chaozhi Liang', displayName);
  const educationLink = aside.querySelector('nav a[href="education.html"]');
  if (educationLink && typeof educationLink.remove === 'function') educationLink.remove();
  for (const link of aside.querySelectorAll('.brand, nav a[href]')) {
    const target = new URL(link.getAttribute('href'), location.href);
    const file = target.pathname.split('/').pop();
    if (link.matches('nav a') && labels[file]) link.textContent = labels[file][lang === 'zh' ? 1 : 0];
    target.searchParams.set('lang', lang);
    link.setAttribute('href', file + target.search);
  }

  const socials = document.createElement('div');
  socials.className = 'sidebar-socials';
  for (const [label, href, iconText] of [
    ['LinkedIn', 'https://uk.linkedin.com/in/chaozhi-liang-72a4b8150', 'in'],
    ['ResearchGate', 'https://www.researchgate.net/profile/Chaozhi-Liang-3/research?_tp=eyJjb250ZXh0Ijp7InBhZ2UiOiJwcm9maWxlIiwicHJldmlvdXNQYWdlIjoiaG9tZSJ9fQ', 'RG'],
    [lang === 'zh' ? '邮箱' : 'Email', 'mailto:chaozhi.liang1@gmail.com', '✉']
  ]) {
    const link = document.createElement('a');
    const icon = document.createElement('span');
    icon.className = 'social-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = iconText;
    const text = document.createElement('span');
    text.textContent = label;
    link.append(icon, text);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    socials.append(link);
  }
  aside.querySelector('nav').before(socials);

  const switcher = document.createElement('div');
  switcher.className = 'language-switch';
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', lang === 'zh' ? '语言' : 'Language');
  for (const [id, label] of [['en', 'English'], ['zh', '中文']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.lang = id === 'zh' ? 'zh-CN' : 'en';
    button.setAttribute('aria-pressed', String(id === lang));
    button.onclick = () => {
      const url = new URL(location.href);
      url.searchParams.set('lang', id);
      location.href = url.href;
    };
    switcher.append(button);
  }
  aside.append(switcher);

  // Dynamic page content may replace links after this script runs.
  aside.addEventListener('click', event => {
    const link = event.target.closest('.brand, nav a[href]');
    if (!link || !aside.contains(link)) return;
    const url = new URL(link.href);
    url.searchParams.set('lang', document.documentElement.lang.startsWith('zh') ? 'zh' : 'en');
    link.href = url.href;
  }, true);

  const filter = document.querySelector('#filter');
  if (filter) filter.addEventListener('change', () =>
    document.querySelectorAll('[data-category]').forEach(card => {
      card.hidden = filter.value !== 'All' && card.dataset.category !== filter.value;
    }));

  if (lang === 'zh' && document.body?.classList.contains('publications-page')) {
    const grantsAwards = document.querySelector('#grants-awards');
    const publications = document.querySelector('#publications');
    const patents = document.querySelector('#patents');
    if (grantsAwards?.querySelector('h2')) grantsAwards.querySelector('h2').textContent = '科研资助与奖项';
    if (publications?.querySelector('h2')) publications.querySelector('h2').textContent = '论文';
    if (patents?.querySelector('h2')) patents.querySelector('h2').textContent = '专利';
    const grantAwardTitles = [
      'Dubai Future Solutions — Prototypes for Humanity 2026',
      'Innovate UK 大学研究创新商业化计划（ICURe）— Explore',
      'EPSRC 影响力加速计划（IAA）',
      'Innovate UK 大学研究创新商业化计划（ICURe）— Discover'
    ];
    const grantAwardDetails = [
      '入选全球展示的 100 个项目之一 · 2026年11月',
      '创业负责人 · 2026年9月',
      '项目编号 4976717 · 7.5 万英镑 · 共同研究者兼技术负责人 · 2025年3月–2026年9月',
      '创业负责人 · 2026年7月'
    ];
    [...(grantsAwards?.querySelectorAll('article') || [])].forEach((article, index) => {
      const title = article.querySelector('h3 strong');
      const detail = article.querySelector('p');
      if (title && grantAwardTitles[index]) title.textContent = grantAwardTitles[index];
      if (detail && grantAwardDetails[index]) detail.textContent = grantAwardDetails[index];
    });
    const patentTitles = [
      '外壳拆卸工具',
      '自动焊接生产线',
      '自适应喷胶机构',
      '带液压悬架系统的底盘',
      '运输机器人单转向轮',
      '背负式运输机器人并联悬架系统',
      '运输机器人单转向轮',
      '背负式运输机器人并联悬架系统',
      '背负式运输机器人',
      '可拆卸砂料储存装置',
      '柔性货架'
    ];
    const patentDates = [
      'WO2025172717 · 2025年2月',
      'CN202210980855.X · 2022年4月',
      'CN202110181087.7 · 2020年12月',
      'CN202110228744.9 · 2020年11月',
      'CN202011626633.5 · 2020年9月',
      'CN202010448243.7 · 2020年9月',
      'CN202030769917.4 · 2020年9月',
      'CN202020266361.1 · 2020年9月',
      'CN202023334666.0 · 2020年6月',
      'CN202021760646.7 · 2020年6月',
      'CN202010538248.9 · 2020年5月'
    ];
    [...(patents?.querySelectorAll('article') || [])].forEach((article, index) => {
      const title = article.querySelector('h3 strong');
      const date = article.querySelector('p');
      if (title && patentTitles[index]) title.textContent = patentTitles[index];
      if (date && patentDates[index]) date.textContent = patentDates[index];
    });
  }

  if (!/\/index\.html$|\/$/.test(location.pathname)) return;
  const title = lang === 'zh' ? '面向智能制造与循环制造的机器人技术' : 'Robotics for intelligent and circular manufacturing';
  const main = document.querySelector('main');
  main.querySelector('h1').textContent = title;
  const newsHeading = main.querySelector('section h2');
  if (lang === 'zh' && newsHeading?.textContent.trim() === 'Last news') {
    newsHeading.textContent = '最新消息';
    const news = [...main.querySelectorAll('section article')];
    const copy = [
      '论文《Robotic Disassembly of a Permanent-Magnet Motor for Component Recovery and Remanufacturing》发表于《Automation》（第 7 卷第 6 期，文章编号 200）。',
      '入选 Dubai Future Solutions – Prototypes for Humanity 2026 全球展示，成为 100 个入选项目之一。',
      '《Disturbance-Augmented Simulations for Improved Sim-to-Real Transfer of Compliant Reinforcement Learning-Based Robotic Control》发表于 IEEE CASE 2026。'
    ];
    const links = ['阅读论文 →', '了解更多 →', '查看论文 →'];
    news.forEach((article, index) => {
      if (article.querySelector('p') && copy[index]) article.querySelector('p').textContent = copy[index];
      if (article.querySelector('a') && links[index]) article.querySelector('a').textContent = links[index];
    });
  }

  const intro = main.querySelector('.intro');
  if (intro && lang === 'zh') intro.textContent = '工作涵盖循环制造、机器人拆解、工业自动化和施工现场物流，涉及基础研究、市场调研、产品开发、系统验证及客户交付，致力于将客户需求转化为可部署的机器人解决方案。';
  const video = document.createElement('video');
  video.className = 'home-hero-video';
  video.autoplay = video.muted = video.playsInline = video.loop = true;
  video.src = 'assets/home-background-20s-web.mp4';
  const hero = document.createElement('div');
  hero.className = 'home-video-hero';
  const overlay = document.createElement('div');
  overlay.className = 'home-video-overlay';
  const heading = document.createElement('h1');
  heading.textContent = title;
  overlay.append(heading);
  if (intro) overlay.append(intro);
  hero.append(video, overlay);
  main.prepend(hero);
})();
