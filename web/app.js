'use strict';
const $ = id => document.getElementById(id);
const paths = {
  globe:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.3" ry="9.4"/><path d="M3 12h18"/>',
  down:'M5.5 9l6.5 6.5L18.5 9', left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7', arrow:'M4 12h16m-7-7 7 7-7 7',
  moon:'M20.8 14.5a9.3 9.3 0 0 1-11.3-11.3A9.1 9.1 0 1 0 20.8 14.5Z',
  sun:'<circle cx="12" cy="12" r="4.1"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  bell:'M5.7 9a6.3 6.3 0 1 1 12.6 0c0 4.3 1.2 5.7 2.1 7a1 1 0 0 1-.8 1.5H4.4a1 1 0 0 1-.8-1.5c.9-1.3 2.1-2.7 2.1-7ZM9.7 20.4a3 3 0 0 0 4.6 0',
  pulse:'M2 12h5l3.25-9 4.3 18 3-9H22',
  activity:'<rect x="2.5" y="3.5" width="19" height="14" rx="2.5"/><path d="M8 21h8m-4-3v3M6 11h2.5l2-4 3.4 7 1.8-3H18"/>',
  close:'M6 6l12 12M6 18 18 6',radio:'<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4m8.4 0a6 6 0 0 0 0-8.4M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16.1 16.1 5 5"/>',
  filter:'M3 6h18M6.5 12h11M10 18h4',
  refresh:'M20 10a8.2 8.2 0 0 0-14-4L3.5 8.5M3.5 3.5v5h5M4 14a8.2 8.2 0 0 0 14 4l2.5-2.5m0 5v-5h-5',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7.5 3v4m9-4v4M3 10h18m-13 4h.1m4 0h.1m4 0h.1M8 17.5h.1m4 0h.1"/>',
  external:'M13 4h7v7m0-7L9 15m1-10H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4',
  diagonal:'M5 19 19 5M6 5h13v13',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  x:'<path stroke="none" fill="currentColor" d="M18.9 2h3.4l-7.5 8.6 8.8 11.5h-6.9l-5.4-7.03-6.17 7.03H1.68l8-9.15L1.23 2h7.03l4.89 6.44L18.9 2Zm-1.2 18.1h1.9L7.24 3.91H5.16Z"/>',
  clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6.4V12l3.6 2.1"/>',
  user:'<circle cx="12" cy="7.8" r="4.2"/><path d="M4.7 21v-1.8c0-6.3 14.6-6.3 14.6 0V21"/>',
  timer:'<circle cx="12" cy="14" r="7.9"/><path d="M10 2h4m-2 4V2m0 12 3-3m3.1-3.2 1.8-1.9"/>',
  history:'M3.1 11a9 9 0 1 1 2.5 7.5M3 5v6h6m3-4v5l3 2',
  translate:'M2 5h12M8 2v3m3.7.5c-.7 5.1-4.6 9.8-9.2 12.3M5 9c1.3 3.1 3.4 5.2 6 6.8m1.4 5.2 4.9-12L22 21m-8.2-4h6.7',
  hint:'M9 17v-1.1c0-2.2-3.4-3.3-3.4-7.2a6.4 6.4 0 1 1 12.8 0c0 3.9-3.4 5-3.4 7.2V17ZM10 21h4',
  plan:'M3 9h5l12-5v15L8 14H3ZM8 9v5m-3 0 1.6 6h3.5l-1.5-5.6',
  reported:'<circle cx="12" cy="12" r="9.4"/><path d="m8 12 2.5 2.6L16.5 9"/>',
  banked:'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4ZM15 7.5v2.4m0 4.2v2.4',
  cancel:'<circle cx="12" cy="12" r="9.4"/><path d="m6 6 12 12"/>',
  other:'M21 11.5a9 9 0 0 1-12.7 8.2L3.5 21 5 16.9A9 9 0 1 1 21 11.5Z'
};
const icon = key => {
  const p = paths[key];
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${p.startsWith('<')?p:'<path d="'+p+'"/>'}</svg>`;
};
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = (url, label, cls='') => `<a target="_blank" class="${cls}" rel="noopener noreferrer" href="${esc(url)}">${label}${icon('external')}</a>`;
const postUrl = post=>'https://x.com/thsottiaux/status/'+post.id;
const profile = 'https://x.com/thsottiaux';
const remoteURL=document.documentElement.dataset.snapshot;

const verifiedID = '2136595292728484104';
const zones = {'Asia/Shanghai':'北京时间','America/Los_Angeles':'美西时间','UTC':'UTC'};
const labels = {plan:'重置预告',reported:'完成声明',cancel:'取消或延期',banked:'储备重置',other:'其他发言',hint:'可能暗示'};
const read = k=>{try{return localStorage.getItem('rr.'+k)}catch{return null}};
const save = (k,v)=>{try{localStorage.setItem('rr.'+k,v)}catch{}};
let zone = Object.hasOwn(zones,read('zone'))?read('zone'):'Asia/Shanghai';
let snapshot=null, connected=false, loading=false, lastPoll=0, previousKey='', page=0, currentMonth='', activeDialog='';
let isHistory = location.hash==='#history';
const openTranslations=new Set(), openTexts=new Set();
const formatter = {};
function dateTime(iso, tz=zone, seconds=false) {
  if(!iso || !Number.isFinite(Date.parse(iso)))return '—';
  formatter[tz] ??= new Intl.DateTimeFormat('sv-SE',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  return formatter[tz].format(new Date(iso)).slice(0,seconds?19:16);
}
const localDate=iso=>dateTime(iso).slice(0,10);
const now=()=>new Date().toISOString();
const byId=id=>snapshot?.posts.find(p=>p.id===id);
const validUntil=s=>Date.parse(s?.expiresAt)||0;
const ageOut=s=>!s?.feedOk || !s?.statusOk || !validUntil(s) || validUntil(s)<=Date.now() || Date.parse(s.checkedAt)>Date.now();
const current = () => {
  const unknown = reason=>({kind:'unknown',reason});
  if(!connected)return unknown('未能读取最新公开快照，历史发言仅供参考。');
  const d=snapshot.decision;
  if(d.kind==='unknown')return d;
  if(ageOut(snapshot))return unknown('本次采集已过期，等待获取最新数据。');
  if(d.kind==='scheduled' && !(Date.parse(d.deadline)>Date.now()))return {kind:'pending',reason:'已过预告截止时间，尚未核实重置结果。'};
  if(d.kind==='scheduled'||d.kind==='reported'){
    const p=byId(d.postId);
    if(!p||p.source!=='timeline')return unknown('无法核对最新发言。');
    if(d.kind==='reported' && Date.now()-Date.parse(p.at)>=21600000)return unknown('此前的完成声明已归档。');
    if(d.kind==='scheduled' && p.id!==verifiedID && Date.now()-Date.parse(p.at)>=86400000)return unknown('此前的重置预告已归档。');
  }
  return d;
};
function applyTheme(mode){
  document.documentElement.dataset.theme=mode;
  const dark=mode==='dark';
  $('theme').innerHTML=icon(dark?'sun':'moon');
  $('theme').setAttribute('aria-label',$('theme').title=dark?'切换至浅色模式':'切换至深色模式');
  document.querySelector('meta[name="theme-color"]').content=dark?'#121218':'#ffffff';
}
applyTheme(read('theme')==='dark'?'dark':'light');
$('theme').onclick=()=>{
  const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';
  applyTheme(mode);save('theme',mode);
};
let toastTimer;
function toast(msg) {
  clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,4000);
}
function deadlineText(iso,tz) {
  const t=dateTime(iso,tz);
  return `${+t.slice(5,7)} 月 ${+t.slice(8,10)} 日 ${t.slice(11)} 前`;
}
const pacific='America/Los_Angeles', beijing='Asia/Shanghai';
function pt(iso) {
  return new Intl.DateTimeFormat('en-US',{timeZone:pacific,timeZoneName:'short'}).formatToParts(new Date(iso)).find(t=>t.type==='timeZoneName').value;
}
function renderHero(d){
  const p=byId(d.postId);
  const isPlan=d.kind==='scheduled';
  const headline={unknown:'当前状态未知',pending:'重置消息待确认',none:'暂无明确重置预告',reported:'Tibo 称重置已完成',scheduled:p?.id===verifiedID?'第二轮重置已预告':'已有额度重置预告'};
  $('outlook').textContent=headline[d.kind]||headline.unknown;
  const line = isPlan
   ? `<span>预告截止　<b>北京时间 ${deadlineText(d.deadline,beijing)}</b></span><span class="detail">美西 ${deadlineText(d.deadline,pacific)} (${pt(d.deadline)})<span class="unverified">个人到账未核实</span></span>`
   : `<span>${esc(d.reason)}</span><span class="detail">个人额度到账情况未知</span>`;
  $('description').innerHTML=line;
  const origin=p?`<a href="${postUrl(p)}" target="_blank" rel="noreferrer" title="查看 Tibo 的 X 原帖">${icon('x')} Tibo · ${dateTime(p.at,pacific).slice(0,10)} (${pt(p.at)}) ${icon('diagonal')}</a>`:'';
  $('basis').innerHTML=`<button data-action="basis">查看依据 ${icon('arrow')}</button>${origin}`;
  document.title=`${$('outlook').textContent} · Reset Radar`;
}
const row=(name,value,ico='',cls='')=>`<div class="row ${cls}"><dt>${ico?icon(ico):''}${name}</dt><dd>${value}</dd></div>`;
function renderMonitor(d){
  const s=snapshot||{}, busy=loading;
  const good=connected&&!ageOut(s);
  const message=busy?'读取中':good?'快照有效':!connected?'已断开':s.checkedAt?'数据不可用':'等待采集';
  $('health').className='status '+(busy?'':good?'ok':'bad');
  $('health').innerHTML='<i></i>'+message;
  $('health').title='查看采集详情';
  $('stats').innerHTML=[
    row('监控对象',link(profile,'@thsottiaux'),'user','account'),
    row('采集频率','每小时一次','timer','frequency'),
    row('上次采集',dateTime(s.checkedAt||s.lastSuccessAt,zone,true),'history'),
    row('下次计划',connected?(Date.parse(s.nextCheckAt)<Date.now()?'等待下一份快照':dateTime(s.nextCheckAt,zone,true)):'—','clock')
  ].join('');
  $('refresh').classList.toggle('busy',!!busy);
  $('refresh').disabled=!!busy;
  $('refreshLabel').textContent=busy?'正在读取…':'刷新快照';
  const note=$('checkNote');
  note.hidden=!!busy;
  note.textContent=good?'每小时第 17 分钟计划采集，调度可能延迟或漏跑。刷新仅重读已发布快照。':'快照不可用或已失效。上次成功采集　'+dateTime(s.lastSuccessAt,zone,true);
}
function postTag(p,interactive=true){
  const isCurrent=p.id===current().postId&&['reported','scheduled'].includes(current().kind);
  const text=p.kind==='plan'&&!isCurrent?'历史预告':labels[p.kind];
  const content=icon(p.kind)+text;
  return interactive?
    `<button class="tag ${p.kind}" data-action="post" data-id="${p.id}" title="查看发言解读">${content}</button>`:
    `<span class="tag ${p.kind}">${content}</span>`;
}
function postHTML(p){
  const x=postUrl(p);
  const archived=p.source==='archive';
  const shown=openTranslations.has(p.id);
  const translated=p.id===verifiedID?'第二轮重置预告的截止为美西 12 月 26 日 16:00 前，即北京时间 12 月 27 日 08:00 前。':p.zh;
  const plain=p.text.replace(/(\s+https?:\/\/t\.co\/\w+)+\s*$/gi,'').trim()||p.text;
  const expand=plain.length>300&&!openTexts.has(p.id);
  const excerpt=expand?plain.slice(0,285)+'…':plain;
  return `<article class="post" data-id="${p.id}">
    <a class="avatar" target="_blank" rel="noreferrer" href="${profile}" aria-label="Tibo 的 X 主页"><img src="/logo.svg" alt="" width="43" height="43"></a>
    <div class="post-body"><div class="author">
      <b>Tibo</b><span class="handle">@thsottiaux</span><span class="dot">·</span>
      <time datetime="${esc(p.at)}" title="${dateTime(p.at,zone,true)} ${zones[zone]} · 美西 ${dateTime(p.at,pacific,true)}">${dateTime(p.at)}</time>
      <a class="post-link" href="${x}" target="_blank" rel="noreferrer" aria-label="在 X 查看 ${dateTime(p.at)} 的原帖" title="在 X 查看原帖">${icon('x')}${icon('diagonal')}</a>
    </div>
    <p class="speech" lang="en">${archived?'<span class="archiveFlag">[归档摘要] </span>':''}${esc(excerpt)}</p>
    ${shown&&p.zh?'<div class="translation">'+esc(translated.replace(/(\s*https?:\/\/t\.co\/\w+)+\s*$/gi,''))+'</div>':''}
    <div class="actions">${postTag(p)}
    ${p.zh?`<button class="text-button" data-action="translate" data-id="${p.id}" aria-expanded="${shown}">${icon('translate')}${shown?'收起译文':'查看译文'}</button>`:''}
    ${plain.length>300?`<button class="text-button" data-action="expand" data-id="${p.id}">${expand?'展开全文':'收起'}</button>`:''}
    <button class="text-button explain" data-action="post" data-id="${p.id}">解读 ${icon('right')}</button>
    </div></div></article>`;
}
function showPage(){
  const category=$('category').value;
  $('filterLabel').textContent=$('category').selectedOptions[0].textContent;
  const query=$('query').value.toLowerCase().trim(),date=$('date').value;
  const matches=(snapshot?.posts||[]).filter(p=>{
    if(category==='relevant' ? p.kind==='other' : category!=='all' && category!==p.kind)return false;
    if(date&&localDate(p.at)!==date)return false;
    return !query||[p.text,p.zh,postUrl(p),labels[p.kind]].some(s=>s?.toLowerCase().includes(query));
  });
  const perPage=isHistory?10:5;
  const pages=Math.ceil(matches.length/perPage);
  page=Math.max(0,Math.min(page,pages-1));
  const list=matches.slice(page*perPage,(page+1)*perPage);
  $('list').setAttribute('aria-busy','false');
  const help=snapshot?.posts.length?'没有符合条件的发言':'暂无可用发言记录';
  $('list').innerHTML=list.map(postHTML).join('')||`<div class="empty">${help}${snapshot?.posts.length?'<button data-action="clear" class="text-button">查看全部发言</button>':''}</div>`;
  $('more').innerHTML=isHistory ? `<button data-action="pageBack" ${page?'':'disabled'}>${icon('left')}上一页</button><span>${page+1} / ${pages||1} 页 · ${matches.length} 条</span><button data-action="pageNext" ${page+1<pages?'':'disabled'}>下一页 ${icon('right')}</button>` : (matches.length>5?`<button data-action="all">查看全部 ${matches.length} 条记录 ${icon('arrow')}</button>`:'');
}
function calendar(){
  const today=localDate(now());
  currentMonth ||= today.slice(0,7);
  const [y,m]=currentMonth.split('-').map(Number);
  const counts=new Map();
  for(const p of snapshot?.posts||[]){
    const key=localDate(p.at);
    const value=counts.get(key)||{n:0,related:0};
    value.n++;value.related+=p.kind==='other'?0:1;
    counts.set(key,value);
  }
  $('month').textContent=`${y} 年 ${m} 月`;
  const start=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7;
  const total=new Date(Date.UTC(y,m,0)).getUTCDate();
  let html='<span></span>'.repeat(start);
  for(let day=1;day<=total;day++){
    const key=`${currentMonth}-${String(day).padStart(2,'0')}`;
    const count=counts.get(key);
    const title=count?`${key} · ${count.n} 条发言，${count.related} 条重置相关`:`${key} · 无收录`;
    const classes=[count?'has':'',count?.related?'signal':'',today===key?'today':'',$('date').value===key?'selected':''].join(' ');
    html+=`<button data-day="${key}" title="${title}" aria-label="${title}" class="${classes}" ${count?'':'disabled'}>${day}</button>`;
  }
  $('days').innerHTML=html;
  const oldest=(snapshot?.posts||[]).at(-1);
  document.querySelector('[data-action=prev]').disabled=currentMonth<=(oldest?localDate(oldest.at):today).slice(0,7);
  document.querySelector('[data-action=next]').disabled=currentMonth>=today.slice(0,7);
}
function changeMonth(by){
  const [y,m]=currentMonth.split('-').map(Number);
  currentMonth=new Date(Date.UTC(y,m-1+by,1)).toISOString().slice(0,7);calendar();
}
function setSearch(on){
  $('searchBar').hidden=!on;
  document.querySelector('[data-action=search]').setAttribute('aria-expanded',String(on));
  if(!on){$('query').value='';$('date').value='';}
}
function filter(){page=0;showPage();calendar()}
$('category').onchange=filter;
$('query').oninput=filter;
$('date').onchange=()=>{currentMonth=$('date').value.slice(0,7);filter()};
$('zone').value=zone;
$('zone').onchange=()=>{
  zone=$('zone').value;save('zone',zone);
  currentMonth='';$('date').value='';page=0;render();
  toast(`发言与采集时间已切换为${zones[zone]}`);
};
let keepFilters=false;
function route(){
  isHistory=location.hash==='#history';
  document.body.classList.toggle('history',isHistory);
  $('hero').hidden=isHistory;$('historyTop').hidden=!isHistory;
  $('nav-home').removeAttribute('aria-current');$('nav-history').removeAttribute('aria-current');
  $(isHistory?'nav-history':'nav-home').setAttribute('aria-current','page');
  $('streamTitle').textContent=isHistory?'发言归档':'Tibo 发言动态';
  if(!keepFilters){
    $('category').value=isHistory?'all':'relevant';
    $('query').value=$('date').value='';currentMonth='';
  }
  setSearch(isHistory);
  document.querySelector('[data-action=search]').hidden=isHistory;
  page=0;keepFilters=false;window.scrollTo(0,0);
  if(snapshot||lastPoll)render();
}
window.addEventListener('hashchange',route);
const dialog=$('dialog');
const sourcesLine=`<p class="fine">${link('https://codex-reset.com/','Data: codex-reset.com')}　${link('https://codex-resets.com/','Codex Resets')}</p>`;
const personal=`<p class="fine">本工具不读取个人用量，无法验证账户是否到账。请在 ${link('https://chatgpt.com/codex/settings/usage','Codex 用量页')} 核对。</p>`;
function modal(key,title,html){
  activeDialog=key;
  $('dialogTitle').textContent=title;
  $('dialogContent').innerHTML=html;
  if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
}
function sources(){
  const s=snapshot||{};
  const desc=(ok,reason,stamp)=>`<p class="muted">${dateTime(stamp,zone,true)}　<span class="${ok?'highlight':'issue'}">${!connected?'快照未连接':esc(reason||(!ageOut(s)?'可用':'本轮结果失效'))}</span></p>`;
  modal('sources','采集详情',`<p>GitHub Actions 计划每小时采集一次，调度可能延迟或漏跑。下列时间均为${zones[zone]}。</p>
    <dl>${row('上次采集',dateTime(s.checkedAt||s.lastSuccessAt,zone,true))}${row('上次成功',dateTime(s.lastSuccessAt,zone,true))}${row('下次计划',connected?dateTime(s.nextCheckAt,zone,true):'—')}</dl>
    <h3>发言来源 · ${link('https://codex-reset.com/api/feed?locale=zh','codex-reset.com')}</h3>${desc(s.feedOk,s.feedReason,s.feedAt)}
    <p>读取 @thsottiaux 的 X 发言转录，核对原帖链接、编号和发言时间。上方时间为来源采集时间。</p>
    <h3>预告日程 · ${link('https://codex-resets.com/api/v1/status','codex-resets.com')}</h3>${desc(s.statusOk,s.statusReason,s.statusAt)}
    <p>核对同一原帖的预告日程。上方时间为来源生成时间。</p><p class="fine">两处均为第三方服务，可能漏收或延迟。网页只读取已发布快照，不能触发采集。</p>${personal}`);
}
function rules(){
  modal('rules','判断规则',`<p>GitHub Actions 计划每小时运行 Python 核对发言和日程，可能延迟或漏跑。Render 静态站只展示最新快照。</p>
   <h3>什么算有效预告？</h3><p>仅检查本轮发言。作者、原帖链接、发布时间、明确的重置措辞和时区都要能核对。两个来源要指向同一条仍有效的预告，截止时间必须一致，且没有后续取消或完成声明。</p>
   <h3>什么只作参考？</h3><p>疑问、玩笑和没有明确安排的暗示不会单独触发预告。储备重置需要另行兑换。历史列表包含原帖转录和标出的第三方摘要，译文仅供参考。</p>
   <h3>何时撤下判断？</h3><p>来源标记过期、时间回退、来源数据达到 75 分钟、本次采集结果达到 61 分钟或本轮采集失败，都会显示未知。明确截止一到，预告立即失效。一般预告最多展示 24 小时，已核对的 2026 年 12 月 25 日原帖按其明确截止处理。完成声明最多显示 6 小时。</p>
   <h3>到账能确认吗？</h3><p>预告只说明计划。即使发言称已完成，也无法确认覆盖你的账户。${link('https://help.openai.com/en/articles/20001498-how-resets-work-in-codex','查看 OpenAI 重置说明')}</p>
   ${personal}${sourcesLine}`);
}
function evidence(post=null){
  const d=current(), p=post||byId(d.postId);
  const active=p&&d.postId===p.id&&['scheduled','reported'].includes(d.kind);
  const verified=p?.id===verifiedID;
  const title=post?'发言解读':'判断依据';
  const intro=post?'':`<h3 style="margin:0 0 6px">${esc($('outlook').textContent)}</h3><p>${esc(d.reason)}</p>`;
  let html=intro;
  if(p){
    const usDate=dateTime(p.at,pacific,true), cnDate=dateTime(p.at,beijing,true);
    html+=`<h3 class="author"><img src="/logo.svg" alt=""> <b>Tibo</b> @thsottiaux · ${link(postUrl(p),'X 原帖')}</h3>
      <p class="muted">美西发言时间　${usDate} ${pt(p.at)}<br>北京发言时间　${cnDate}</p>
      <div class="quote">${verified?'“Second reset landing tomorrow by 4pm PST”':esc(p.text)}</div>
      ${postTag(p,false)}<p>${active?'这条发言是本轮判断的依据。':'这是一条历史发言，仅供查阅。'}${!verified?esc(p.reason):''}</p>`;
    if(verified){
      html+=`<h3>${active?'预告截止':'原帖所述截止（历史）'}</h3><p>原帖日期为美西 2026 年 12 月 25 日。“tomorrow” 指美西 12 月 26 日，“by” 给出最晚时间。</p>
        <dl>${row('美西时间','2026-12-26 16:00 前 (PST)')}${row('北京时间','2026-12-27 08:00 前')}</dl>
        <p>这是第二轮重置的预告截止，具体到账时间未知。前一轮的进展无法证明第二轮已完成。</p>`;
    }else if(active&&d.deadline){
      html+=`<dl>${row('美西截止',dateTime(d.deadline,pacific)+' 前')}${row('北京截止',dateTime(d.deadline,beijing)+' 前')}</dl><p>这里只显示预告截止，个人到账时间未知。</p>`;
    }
    if(p.source==='archive')html+='<p class="fine">上方内容由第三方摘要整理，原文请查看 X。</p>';
  }else{
    html+=`<p>历史预告不参与当前判断，预告过期也不会被视为重置完成。</p><button class="text-button" style="margin-top:16px" data-action="sources">查看采集详情 ${icon('right')}</button>`;
  }
  modal(post?'post:'+post.id:'basis',title,html+personal+sourcesLine);
}
dialog.addEventListener('close',()=>activeDialog='');
dialog.addEventListener('click',e=>{
  if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }
});
const enabled=()=>read('notifications')==='yes'&&window.Notification?.permission==='granted';
function notificationState(){
  const on=enabled();
  $('notifyLabel').textContent=on?'提醒已开启':'开启提醒';
  const button=$('notifyLabel').parentElement;
  button.classList.toggle('active',on);button.title=$('notifyLabel').textContent;
}
function preferences(){
  const on=enabled(),supported=!!window.Notification&&window.isSecureContext;
  const blocked=supported&&Notification.permission==='denied';
  modal('notifications','重置提醒',`<p>发现新的有效预告或 Tibo 的完成声明时，通过此浏览器提醒你。无需登录。</p>
    <p class="muted">请保持网页打开。浏览器休眠或关闭时可能收不到提醒。提醒无法验证个人额度。</p>
    ${!supported?'<p class="issue">当前浏览器不支持此类通知。</p>':blocked?'<p class="issue">通知权限已关闭。可在浏览器的网站设置中更改。</p>':`<button class="primary" data-action="permission">${on?'关闭提醒':'允许浏览器通知'}</button>`}`);
}
async function togglePermission(){
  if(enabled()){save('notifications','no');notificationState();dialog.close();toast('已关闭提醒');return}
  try{
    const result=await Notification.requestPermission();
    if(result==='granted'){
      save('notifications','yes');save('lastAlert',current().postId||'');
      notificationState();dialog.close();toast('已开启新预告和完成声明提醒');
    }else preferences();
  }catch{toast('浏览器未能开启通知');}
}
function maybeNotify(){
  if(!enabled())return;
  const d=current();
  if(!['scheduled','reported'].includes(d.kind)||!d.postId||d.postId===read('lastAlert'))return;
  try{
    const n=new Notification('Reset Radar · '+$('outlook').textContent,{
      body:d.deadline?'预告截止为北京时间 '+dateTime(d.deadline,beijing)+' 前，个人到账未核实。':'这是一条公开声明，请到个人用量页核实。',
      tag:'rr-'+d.postId,icon:'/logo.svg'
    });
    n.onclick=()=>{window.focus();location.hash='overview';evidence();n.close()};
    save('lastAlert',d.postId);
  }catch{toast('浏览器通知不可用，请查看当前页面。')}
}
function render(){
  const d=current();
  $('zoneLabel').textContent=zones[zone];
  renderHero(d);renderMonitor(d);showPage();calendar();
  if(dialog.open){
    if(activeDialog==='sources')sources();
    if(activeDialog==='basis')evidence();
    if(activeDialog.startsWith('post:'))evidence(byId(activeDialog.split(':')[1]));
  }
  previousKey=[d.kind,d.postId,ageOut(snapshot),localDate(now())].join('/');
}
let pollTimer;
async function poll(manual=false){
  if(loading)return;
  clearTimeout(pollTimer);
  loading=true;
  const previous=snapshot?.checkedAt;
  if(manual)renderMonitor(current());
  try{
    if(!remoteURL?.startsWith("https://raw.githubusercontent.com/"))throw Error("Missing snapshot URL");
    const res=await fetch(remoteURL,{method:'GET',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(17500)});
    if(!res.ok)throw Error('HTTP '+res.status);
    const data=await res.json();
    if(!data.decision||!Array.isArray(data.posts)||!data.posts.every(p=>/^\d{18,20}$/.test(p.id)&&Object.hasOwn(labels,p.kind)))throw Error('invalid state');
    {
      if(data.schema!=='reset-radar-v1'||!Date.parse(data.checkedAt)||Date.parse(data.checkedAt)<Date.parse(previous))throw Error('invalid snapshot');
      if(!['scheduled','pending','reported','unknown','none'].includes(data.decision.kind))throw Error('invalid decision');
    }
    snapshot=data;connected=true;
  }catch{connected=false}
  lastPoll=Date.now();
  loading=false;
  if(manual){
    toast(!connected||ageOut(snapshot)?'未能获取有效快照，当前状态未知':snapshot.checkedAt===previous?'已读取快照，暂无更新':'快照已更新');

  }
  render();
  maybeNotify();
  const next=(Date.parse(snapshot?.nextCheckAt)||0)-Date.now();
  const snapshotWait=!connected?180000:next>0?Math.min(3600000,next+30000):120000;
  pollTimer=setTimeout(poll,snapshotWait);
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){guard();if(Date.now()-lastPoll>120000)poll()}
});
window.addEventListener('pageshow',e=>{if(e.persisted){guard();poll()}});
function guard(){
  if(!snapshot)return;
  const d=current();
  const key=[d.kind,d.postId,ageOut(snapshot),localDate(now())].join('/');
  if(key!==previousKey)render();
}
setInterval(guard,1000);
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-action],[data-day]');
  if(!btn||btn.disabled)return;
  const {action,id,day}=btn.dataset;
  const goList=()=>document.querySelector('.stream').scrollIntoView({block:'start'});
  if(day){
    setSearch(true);$('query').value='';$('category').value='all';
    $('date').value=$('date').value===day?'':day;filter();goList();return;
  }
  switch(action){
    case 'notify':preferences();break;
    case 'permission':togglePermission();break;
    case 'rules':rules();break;
    case 'refresh':poll(true);break;
    case 'sources':sources();break;
    case 'basis':evidence();break;
    case 'post':evidence(byId(id));break;
    case 'close':dialog.close();break;
    case 'expand':
    case 'translate':{
      const set=action==='expand'?openTexts:openTranslations;
      if(set.has(id))set.delete(id);else set.add(id);
      showPage();
      document.querySelector(`[data-action="${action}"][data-id="${id}"]`)?.focus({preventScroll:true});
      break;
    }
    case 'search':
      setSearch($('searchBar').hidden);filter();if(!$('searchBar').hidden)$('query').focus();break;
    case 'clear':
      $('category').value='all';$('query').value=$('date').value='';currentMonth='';filter();break;
    case 'all':keepFilters=true;location.hash='history';break;
    case 'pageBack':page--;showPage();goList();break;
    case 'pageNext':page++;showPage();goList();break;
    case 'prev':changeMonth(-1);break;
    case 'next':changeMonth(1);break;
    case 'today':currentMonth='';calendar();break;
  }
});

notificationState();route();poll();
