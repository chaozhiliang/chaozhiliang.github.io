const filter=document.querySelector('#filter');if(filter)filter.addEventListener('change',()=>document.querySelectorAll('[data-category]').forEach(card=>card.hidden=filter.value!=='All'&&card.dataset.category!==filter.value));
if(location.pathname.endsWith('/index.html')||location.pathname.endsWith('/')){const main=document.querySelector('main');if(main&&!main.querySelector('.home-language')){const sw=document.createElement('div');sw.className='language-switch home-language';sw.innerHTML='<button type="button">English</button><button type="button">中文</button>';main.insertBefore(sw,main.querySelector('.eyebrow'));sw.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{const zh=i===1;document.documentElement.lang=zh?'zh-CN':'en';sw.querySelectorAll('button').forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));main.querySelector('h1').textContent=zh?'面向智能制造与循环制造的机器人技术':'Robotics for intelligent and circular manufacturing';main.querySelector('.intro').textContent=zh?'我在英国伯明翰大学从事机器人研究与工程开发，致力于构建连接学术研究、工业工程与技术商业化的智能机器人系统。':'I am a robotics researcher and engineer at the University of Birmingham, developing intelligent robotic systems that bridge research, industrial engineering and commercialisation.';}));}}
if(document.querySelector('.home-language')){const aside=document.querySelector('aside');if(aside)aside.append(document.querySelector('.home-language'));}
if(!document.querySelector('.language-switch')){const aside=document.querySelector('aside');if(aside){const sw=document.createElement('div');sw.className='language-switch home-language';sw.innerHTML='<button type="button">English</button><button type="button">中文</button>';aside.append(sw);sw.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{const u=new URL(location.href);u.searchParams.set('lang',i?'zh':'en');location.href=u.href;}));}}
else{const sw=document.querySelector('.language-switch');const aside=document.querySelector('aside');if(aside&&!aside.contains(sw))aside.append(sw);}
const rg=document.querySelector('.social-links a[href*="scholar.google.com"]');if(rg){rg.href='https://www.researchgate.net/profile/Chaozhi-Liang-3/research?_tp=eyJjb250ZXh0Ijp7InBhZ2UiOiJwcm9maWxlIiwicHJldmlvdXNQYWdlIjoiaG9tZSJ9fQ';rg.textContent='ResearchGate';}
document.querySelectorAll('a[href*="patents.google.com/?q=("]').forEach(a=>{const m=a.href.match(/q=\(([^)]+)\)/);if(m)a.href='https://patents.google.com/patent/'+m[1]+'/en';});
setTimeout(()=>{const zh=new URLSearchParams(location.search).get('lang')==='zh';const labels=zh?{Home:'首页','Engineering Portfolio':'工程作品集',Research:'科研','Publications & Patents':'出版物与专利',Commercialisation:'技术商业化','Education & Teaching':'教育与教学'}:{'首页':'Home','工程作品集':'Engineering Portfolio','科研':'Research','出版物与专利':'Publications & Patents','技术商业化':'Commercialisation','教育与教学':'Education & Teaching'};document.querySelectorAll('nav a').forEach(a=>{const key=a.textContent.trim();if(labels[key])a.textContent=labels[key]});const switches=[...document.querySelectorAll('.language-switch')];const aside=document.querySelector('aside');if(aside&&switches.length){switches.slice(1).forEach(x=>x.remove());aside.append(switches[0]);}document.querySelectorAll('.language-switch button').forEach((b,i)=>{b.setAttribute('aria-pressed',String((i===1)===zh));b.onclick=()=>{const u=new URL(location.href);u.searchParams.set('lang',i?'zh':'en');location.href=u.href;};});},80);
if((location.pathname.endsWith('/index.html')||location.pathname.endsWith('/'))&&!document.querySelector('.home-hero-video')){const v=document.createElement('video');v.className='home-hero-video';v.autoplay=true;v.muted=true;v.playsInline=true;v.loop=true;v.src='assets/home-background-20s-web.mp4';document.querySelector('main').prepend(v);}
if(document.querySelector('.home-hero-video')&&!document.querySelector('.home-video-hero')){const v=document.querySelector('.home-hero-video');const hero=document.createElement('div');hero.className='home-video-hero';v.parentNode.insertBefore(hero,v);hero.append(v);const overlay=document.createElement('div');overlay.className='home-video-overlay';overlay.innerHTML='<span class="eyebrow">Robotics · Intelligent manufacturing · Circular systems</span><h1>Robotics for intelligent and circular manufacturing</h1>';hero.append(overlay);}
if(document.body.classList.contains('welding-case')){
  const isChinese=new URLSearchParams(location.search).get('lang')==='zh';
  document.documentElement.lang=isChinese?'zh-CN':'en';
  document.querySelectorAll('[data-en][data-zh]').forEach(el=>{
    el.textContent=el.dataset[isChinese?'zh':'en'];
  });
  document.title=(isChinese?'工业焊接自动化':'Industrial welding automation')+' | Chaozhi Liang';
  const tabs=[...document.querySelectorAll('.case-tabs [role="tab"]')];
  const showTab=index=>{
    if(index!==1)document.querySelector('#operation-panel video')?.pause();
    tabs.forEach((tab,i)=>{
      const active=i===index;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
    });
  };
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>showTab(i));
    tab.addEventListener('keydown',event=>{
      const next=event.key==='ArrowRight'?(i+1)%tabs.length:event.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:event.key==='Home'?0:event.key==='End'?tabs.length-1:null;
      if(next===null)return;
      event.preventDefault();
      showTab(next);
      tabs[next].focus();
    });
  });
}
