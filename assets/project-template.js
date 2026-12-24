const lang = new URLSearchParams(location.search).get('lang') === 'zh' ? 'zh' : 'en';
document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
const id = new URLSearchParams(location.search).get('project');
const localise = item => lang === 'zh' ? {...item, ...(item?.zh || {})} : item;
const safe = url => { try { return new URL(url, location.href).href } catch { return '' } };
const make = (tag, text, className) => { const el=document.createElement(tag); if(text)el.textContent=text; if(className)el.className=className; return el };
const render = data => {
  const project = (data?.projects || []).find(item => item.id === id);
  if (!project) return;
  const item = localise(project);
  document.querySelector('.case-intro h1').textContent = item.title || 'Project';
  document.querySelector('.case-period').textContent = item.period || item.status || (lang === 'zh' ? item.category || '项目' : item.category || 'Project');
  document.querySelector('.case-description').textContent = item.text || '';
  document.title = `${item.title || 'Project'} | ${lang === 'zh' ? '梁朝智博士' : 'Chaozhi Liang, PhD'}`;
  const tabs = document.querySelector('.case-tabs'), panels = document.querySelector('.case-panels');
  const media = Array.isArray(project.media) ? project.media : [];
  const viewTitles = lang === 'zh' && Array.isArray(item.viewTitlesZh)
    ? item.viewTitlesZh
    : (Array.isArray(item.viewTitles) ? item.viewTitles : []);
  const viewOrder = Array.isArray(item.viewOrder) ? item.viewOrder : ['cad', 'image', 'video'];
  const defaultTitles = {
    cad: lang === 'zh' ? '三维模型' : '3D model',
    image: lang === 'zh' ? '项目概览' : 'Project overview',
    video: lang === 'zh' ? '运行视频' : 'In operation'
  };
  const labels = viewOrder.map((kind, index) => ({kind, title:viewTitles[index] || defaultTitles[kind] || kind}));
  const views = labels.map(label => ({...label, ...(media.find(view => view.kind === label.kind) || {}), text:item.text || ''}));
  views.forEach((view, index) => {
    const viewItem = localise(view), tabId = `project-view-${index}`;
    const tab = make('button', viewItem.title || viewItem.kind, '');
    tab.type='button'; tab.setAttribute('role','tab'); tab.setAttribute('aria-controls',tabId); tab.setAttribute('aria-selected',String(index===0)); tab.tabIndex=index===0?0:-1;
    const panel=make('div',null,'case-panel'); panel.id=tabId; panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',tab.id||''); if(index)panel.hidden=true;
    const url=safe(viewItem.url || '');
    if(view.kind==='cad' && Array.isArray(project.modelSections)) {
      const slideDeck=project.modelSections.some(section=>section.mediaLayout==='slide');
      const sections=make('div',null,`model-subsections${slideDeck?' model-subsections--slides':''}`);
      project.modelSections.forEach(sectionData=>{
        const section=localise(sectionData), block=make('section',null,'model-subsection');
        if(section.title)block.append(make('h3',section.title));
        const assets=Array.isArray(section.media) ? section.media : [], layoutClass=section.mediaLayout ? ` ${section.mediaLayout}` : '', slot=make('div',null,`model-subsection-slot${assets.length?' has-media':''}${layoutClass}`);
        if(section.text)slot.append(make('p',section.text,'case-stage-text'));
        assets.forEach(assetData=>{
          const asset=localise(assetData), assetUrl=safe(asset.url || '');
          if(!assetUrl || asset.kind!=='image')return;
          const figure=make('figure',null,'model-subsection-media'), img=document.createElement('img');
          img.src=assetUrl; img.alt=asset.alt || asset.title || section.title; img.loading='lazy'; figure.append(img);
          if(asset.caption)figure.append(make('figcaption',asset.caption));
          slot.append(figure);
        });
        block.append(slot); sections.append(block);
      });
      panel.append(sections);
    } else {
      const gallery=Array.isArray(viewItem.assets) ? viewItem.assets : [];
      if(view.kind==='image' && gallery.length){
        const stage=make('div',null,`case-stage case-stage--${viewItem.layout || 'split'}`);
        gallery.forEach(assetData=>{const asset=localise(assetData),assetUrl=safe(asset.url || '');if(!assetUrl)return;const figure=make('figure',null,'case-gallery-item'),img=document.createElement('img');img.src=assetUrl;img.alt=asset.alt || viewItem.title || item.title;img.loading='lazy';figure.append(img);if(asset.caption)figure.append(make('figcaption',asset.caption));stage.append(figure)});
        panel.append(stage);
      } else {
        const stage=make('div',null,'case-stage');
        if((view.kind==='image' || view.kind==='cad') && url){const img=document.createElement('img');img.src=url;img.alt=viewItem.title||item.title;img.loading='lazy';stage.append(img)}
        else if(view.kind==='video' && url && viewItem.imageOnly){const img=document.createElement('img');img.src=url;img.alt=viewItem.title||item.title;img.loading='lazy';stage.append(img)}
        else if(view.kind==='video' && url){const video=document.createElement('video');video.src=url;video.controls=true;video.playsInline=true;video.preload='metadata';video.muted=true;video.defaultMuted=true;stage.append(video)}
        else {const copy=make('p',viewItem.text || item.text,'case-stage-text');stage.append(copy)}
        panel.append(stage); if(viewItem.caption)panel.append(make('p',viewItem.caption,'case-caption'));
      }
    }
    tabs.append(tab); panels.append(panel);
    tab.onclick=()=>{tabs.querySelectorAll('[role=tab]').forEach((button,i)=>{const active=button===tab;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;panels.children[i].hidden=!active})};
  });
  const syncPanelWindow=()=>{const width=tabs.getBoundingClientRect().width;if(width)panels.style.height=`${width*9/16}px`};
  syncPanelWindow();
  if(window.ResizeObserver){const observer=new ResizeObserver(syncPanelWindow);observer.observe(tabs)}else window.addEventListener('resize',syncPanelWindow);
  const results=document.querySelector('.case-results'); if(Array.isArray(project.results)&&project.results.length){results.hidden=false;results.replaceChildren(...project.results.map(result=>{const localResult=lang==='zh'?{...result,...(result.zh||{})}:result;const card=make('div');card.append(make('strong',localResult.value||''),make('span',localResult.label||''));return card}))}
  const reference=document.querySelector('.case-reference'); if(item.link){reference.hidden=false;const isPatent=item.linkType==='patent';reference.append(make('span',isPatent?(lang==='zh'?'专利链接':'Patent link'):(lang==='zh'?'论文链接':'Paper link')),document.createTextNode(' · '));const a=document.createElement('a');a.href=item.link;a.target='_blank';a.rel='noopener noreferrer';a.textContent=item.linkLabel || item.title || (isPatent?'Open patent':'Open paper');reference.append(a)}
};
if(location.protocol==='file:') render(window.__SITE_CONTENT__); else fetch('assets/content.json',{cache:'no-store'}).then(r=>r.json()).then(render).catch(()=>render(window.__SITE_CONTENT__));
