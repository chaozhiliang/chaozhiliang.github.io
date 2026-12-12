const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('assets/site.js', 'utf8');
const pages = ['index.html', 'engineering.html', 'research.html', 'publications.html', 'commercialisation.html', 'education.html'];

function check(page, lang) {
  const location = new URL(`file:///C:/site/${page}?lang=${lang}`);
  const makeLink = (file, brand = false) => ({
    value: file,
    textContent: brand ? 'Chaozhi Liang' : '',
    getAttribute() { return this.value; },
    setAttribute(_, value) { this.value = value; },
    get href() { return new URL(this.value, location).href; },
    set href(value) { this.value = value; },
    matches(selector) { return !brand && selector === 'nav a'; }
  });
  const brand = makeLink('index.html', true);
  const links = pages.map(file => makeLink(file));
  let socials;
  const aside = {
    querySelectorAll() { return [brand, ...links]; },
    querySelector() { return { before(node) { socials = node; } }; },
    append() {},
    contains(link) { return link === brand || links.includes(link); },
    addEventListener(_, callback) { this.onClick = callback; }
  };
  const homeContent = { h1: { textContent: '' }, '.intro': { textContent: '' } };
  const main = { querySelector(selector) { return homeContent[selector]; }, prepend() {} };
  const document = {
    documentElement: { lang: 'en' },
    querySelector(selector) { return selector === 'aside' ? aside : selector === 'main' ? main : null; },
    querySelectorAll() { return []; },
    createElement() {
      return {
        childNodes: [],
        setAttribute() {},
        append(...nodes) { this.childNodes.push(...nodes); }
      };
    }
  };

  vm.runInNewContext(source, { URL, URLSearchParams, location, navigator: { language: 'en' }, document });
  assert.equal(brand.textContent, 'Chaozhi Liang');
  assert.equal(new URL(brand.href).searchParams.get('lang'), lang);
  for (const link of links) assert.equal(new URL(link.href).searchParams.get('lang'), lang);
  assert.equal(links[3].textContent, lang === 'zh' ? '出版物与专利' : 'Publications & Patents');
  const socialLinks = socials.childNodes.filter(node => typeof node === 'object');
  assert.deepEqual(socialLinks.map(link => link.textContent), ['LinkedIn', 'ResearchGate']);
  assert.ok(socialLinks.every(link => link.href.startsWith('https://')));

  links[2].value = 'research.html'; // A later content render replaces the URL.
  aside.onClick({ target: { closest: () => links[2] } });
  assert.equal(new URL(links[2].href).searchParams.get('lang'), lang);
  if (page === 'index.html') assert.ok(homeContent.h1.textContent);
}

for (const lang of ['en', 'zh']) {
  for (const page of ['index.html', 'publications.html', 'project-welding.html']) check(page, lang);
}
console.log('Navigation, brand and social links passed.');
