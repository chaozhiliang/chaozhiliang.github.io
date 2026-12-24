(()=>{"use strict";
const $=id=>document.getElementById(id);
const emptyData={summary:{visitors:0,views:0,pagesPerVisit:0},series:[],topPage:"—",topPageViews:0,pages:{top:[],entry:[],exit:[]},sources:[],sessions:[]};
let current=emptyData;
let connected=false,activePages="top";
function say(text){$("status").textContent=text}
function escapeHTML(s){return String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function render(d,live=false){
  current=d;
  $("visitors").textContent=live?Number(d.summary?.visitors||0).toLocaleString():"—";
  $("views").textContent=live?Number(d.summary?.views||0).toLocaleString():"—";
  $("perVisit").textContent=live?Number(d.summary?.pagesPerVisit||0).toFixed(1):"—";
  $("topPage").textContent=live?(d.topPage||"—"):"—";
  $("topPageViews").textContent=live?`${Number(d.topPageViews||0).toLocaleString()} views`:"Waiting for live data";
  const vals=d.series||[],labels=d.seriesLabels||[],max=Math.max(1,...vals),chart=$("trend");
  chart.classList.toggle("dense",vals.length>30);
  chart.replaceChildren(...vals.map((n,i)=>{
    const g=document.createElement("div");g.className="bar-group";
    const b=document.createElement("i");b.className="bar";b.style.height=`${Math.max(4,Number(n)/max*90)}%`;b.title=`${n} pageviews`;
    const l=document.createElement("span");l.className="bar-label";l.textContent=vals.length>18&&i%Math.ceil(vals.length/12)!==0?"":(labels[i]||String(i+1));
    g.title=labels[i]||String(i+1);
    g.append(b,l);return g
  }));
  renderPages(d.pages?.[activePages]||[]);
  const sources=d.sources||[],sourceMax=Math.max(1,...sources.map(x=>Number(x.visitors||0)));
  $("sources").replaceChildren(...sources.map(x=>{
    const row=document.createElement("div");row.className="source-row";
    row.innerHTML=`<span title="${escapeHTML(x.name)}">${escapeHTML(x.name)}</span><div class="source-track"><i style="width:${Math.max(4,Number(x.visitors||0)/sourceMax*100)}%"></i></div><b>${Number(x.visitors||0).toLocaleString()}</b>`;return row
  }));
  const sessions=$("sessions");
  sessions.replaceChildren(...(d.sessions||[]).map(s=>{
    const tr=document.createElement("tr");
    const journey=(s.paths||[]).map(p=>`<span class="session-path">${escapeHTML(p)}</span>`).join('<span class="session-arrow">›</span>');
    tr.innerHTML=`<td><span class="session-id">${escapeHTML(s.id)}</span></td><td class="sequence">${journey||"—"}</td><td><span class="device">${escapeHTML(s.device||"Unknown")}</span></td><td><span class="time">${escapeHTML(s.time||"")}</span></td>`;return tr
  }));
}
function renderPages(rows){
  const body=$("pages");
  if(!rows.length){body.innerHTML='<tr><td colspan="3" class="empty">No recorded visits yet.</td></tr>';return}
  body.replaceChildren(...rows.map(x=>{
    const tr=document.createElement("tr");tr.innerHTML=`<td class="path">${escapeHTML(x.path)}</td><td>${Number(x.views||0).toLocaleString()}</td><td>${Number(x.visitors||0).toLocaleString()}</td>`;return tr
  }));
}
async function load(){
  const endpoint=$("endpoint").value.trim().replace(/\/$/,""),key=$("adminKey").value;
  if(!endpoint||!key){say("Enter the collector address and admin key to load live data.");return}
  localStorage.setItem("portfolio.analytics.endpoint",endpoint);
  localStorage.setItem("portfolio.analytics.adminKey",key);
  say("Connecting to your analytics collector…");
  try{
    const r=await fetch(`${endpoint}/v1/stats?range=${encodeURIComponent($("range").value)}`,{headers:{"X-Analytics-Key":key},cache:"no-store"});
    if(!r.ok)throw Error(`HTTP ${r.status}`);
    const d=await r.json();connected=true;render(d,true);say("Connected — showing live data from your collector.");
  }catch(e){connected=false;render(emptyData);say(`Could not load live analytics: ${e.message}. Check the collector address and key.`)}
}
$("connect").addEventListener("click",load);
$("range").addEventListener("change",()=>{if(connected)load()});
document.querySelectorAll("[data-pages]").forEach(b=>b.addEventListener("click",()=>{
  activePages=b.dataset.pages;
  document.querySelectorAll("[data-pages]").forEach(x=>x.classList.toggle("selected",x===b));
  renderPages(current.pages?.[activePages]||[]);
}));
const endpoint=localStorage.getItem("portfolio.analytics.endpoint");if(endpoint)$("endpoint").value=endpoint;
const key=localStorage.getItem("portfolio.analytics.adminKey")||sessionStorage.getItem("portfolio.analytics.adminKey");if(key){localStorage.setItem("portfolio.analytics.adminKey",key);$("adminKey").value=key}
render(current);
if(endpoint&&key)load();
})();
