(() => {
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = requested === 'zh' || requested === 'en'
    ? requested : navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

  const projectId = new URLSearchParams(location.search).get('project');
  const page = location.pathname.split('/').pop();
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
    'research.html': ['Research', '科研'],
    'publications.html': ['Publications & Patents', '出版物与专利'],
    'commercialisation.html': ['Commercialisation', '技术商业化']
  };
  const aside = document.querySelector('aside');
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
  for (const [label, href] of [
    ['LinkedIn', 'https://uk.linkedin.com/in/chaozhi-liang-72a4b8150'],
    ['ResearchGate', 'https://www.researchgate.net/profile/Chaozhi-Liang-3/research?_tp=eyJjb250ZXh0Ijp7InBhZ2UiOiJwcm9maWxlIiwicHJldmlvdXNQYWdlIjoiaG9tZSJ9fQ']
  ]) {
    if (socials.childNodes.length) socials.append(' · ');
    const link = document.createElement('a');
    link.textContent = label;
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

  document.querySelectorAll('a[href*="patents.google.com/?q=("]').forEach(link => {
    const number = link.href.match(/q=\(([^)]+)\)/)?.[1];
    if (number) link.href = `https://patents.google.com/patent/${number}/en`;
  });

  if (!/\/index\.html$|\/$/.test(location.pathname)) return;
  const title = lang === 'zh' ? '面向智能制造与循环制造的机器人技术' : 'Robotics for intelligent and circular manufacturing';
  const main = document.querySelector('main');
  main.querySelector('h1').textContent = title;
  const intro = main.querySelector('.intro');
  if (intro) { intro.textContent = ''; intro.hidden = true; }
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
  hero.append(video, overlay);
  main.prepend(hero);
})();
