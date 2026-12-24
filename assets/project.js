const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
const displayName = lang === 'zh' ? '梁朝智博士' : 'Chaozhi Liang, PhD';

document.querySelectorAll('[data-en][data-zh]').forEach(el => {
  el.textContent = el.dataset[lang];
});

document.title = `${document.querySelector('h1').textContent} | ${displayName}`;

const tabs = [...document.querySelectorAll('.case-tabs [role="tab"]')];
function showTab(index) {
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    if (!active) document.getElementById(tab.getAttribute('aria-controls')).querySelector('video')?.pause();
  });
}
tabs.forEach((tab, i) => {
  tab.onclick = () => showTab(i);
  tab.onkeydown = event => {
    const next = event.key === 'ArrowRight' ? (i + 1) % tabs.length
      : event.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    showTab(next);
    tabs[next].focus();
  };
});

document.querySelectorAll('[data-requires-assets]').forEach(section => {
  if (location.protocol === 'file:') {
    section.hidden = false;
    return;
  }
  const paths = section.dataset.requiresAssets.trim().split(/\s+/);
  Promise.all(paths.map(path => fetch(path, { method: 'HEAD', cache: 'no-store' })
    .then(response => response.ok).catch(() => false)))
    .then(available => { section.hidden = !available.every(Boolean); });
});

const projectId = document.body.dataset.project;
if (projectId) {
  const renderProject = data => {
    const project = data?.projects?.find(item => item.id === projectId);
    if (!project) return;
    const content = lang === 'zh' ? { ...project, ...project.zh } : project;
    document.querySelector('.case-intro h1').textContent = content.title;
    document.querySelector('.case-intro p:not(.case-period)').textContent = content.text;
    document.title = `${content.title} | ${displayName}`;

    const gallery = document.createElement('section');
    gallery.className = 'case-media';
    for (const item of document.body.dataset.staticMedia === 'true' ? [] : project.media || []) {
      const path = location.protocol === 'file:' && item.url?.startsWith('/') ? item.url.slice(1) : item.url;
      if (!path) continue;
      let url;
      try { url = new URL(path, location.href); } catch { continue; }
      const local = location.protocol === 'file:' && url.protocol === 'file:' && url.href.startsWith(new URL('.', location.href).href);
      if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.origin === location.origin) && !local) continue;
      const title = lang === 'zh' ? item.zh?.title || item.title : item.title;
      let media;
      if (item.kind === 'image') {
        media = document.createElement('img');
        media.alt = title || content.title;
        media.loading = 'lazy';
        media.src = url.href;
      } else if (item.kind === 'video' && /\.mp4$/i.test(url.pathname)) {
        media = document.createElement('video');
        media.controls = true;
        media.playsInline = true;
        media.preload = 'metadata';
        media.src = url.href;
      } else if (item.kind === 'cad' && /\.glb$/i.test(url.pathname)) {
        if (!document.querySelector('#model-viewer-script')) {
          const script = document.createElement('script');
          script.id = 'model-viewer-script';
          script.type = 'module';
          script.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js';
          document.head.append(script);
        }
        media = document.createElement('model-viewer');
        media.setAttribute('src', url.href);
        media.setAttribute('alt', title || content.title);
        media.setAttribute('camera-controls', '');
      } else {
        const reference = document.createElement('p');
        reference.className = 'case-reference';
        const link = document.createElement('a');
        link.href = url.href;
        link.textContent = `${title || item.kind} ↗`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        reference.append(link);
        document.querySelector('.case-page').append(reference);
        continue;
      }
      const figure = document.createElement('figure');
      figure.append(media);
      if (title) {
        const caption = document.createElement('figcaption');
        caption.textContent = title;
        figure.append(caption);
      }
      gallery.append(figure);
    }
    if (gallery.childElementCount) document.querySelector('.case-results').before(gallery);
  };
  if (location.protocol === 'file:') renderProject(window.__SITE_CONTENT__);
  else fetch('assets/content.json', { cache: 'no-store' })
    .then(response => response.ok ? response.json() : Promise.reject())
    .then(renderProject)
    .catch(() => renderProject(window.__SITE_CONTENT__));
}
