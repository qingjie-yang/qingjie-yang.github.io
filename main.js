'use strict';
const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
const cn=document.documentElement.lang==='zh-CN';
const t=(en,zh)=>cn?zh:en;

// Explicit filenames also work in a downloaded folder. Use directory URLs on Pages.
if(location.protocol.startsWith('http')){
  for(const a of all('a[href$="index.html"]')){
    a.href=new URL('./',a.href).href;
  }
}
// Preserve bookmarks made when the site was one long page.
if(document.body.dataset.page==='home'){
  const previous=location.hash.slice(1);
  if(['research','publications','contact'].includes(previous)){
    const link=all('#nav a').find(a=>a.href.endsWith('/'+previous+'/index.html')||a.href.endsWith('/'+previous+'/'));
    if(link)location.replace(link.href);
  }
}
const filters=all('[data-filter]');
if(filters.length){
  const papers=all('.paper');
  const groups=all('.paper-group');
  function filterPapers(){
    const value=new URLSearchParams(location.search).get('type');
    const kind=filters.some(b=>b.dataset.filter===value)?value:'all';
    for(const paper of papers){
      paper.hidden=!(kind==='all'||(kind==='selected' ? paper.dataset.selected==='true':paper.dataset.type===kind));
    }
    for(const group of groups) group.hidden=!group.querySelector('.paper:not([hidden])');
    for(const button of filters) button.setAttribute('aria-pressed',String(kind===button.dataset.filter));
    const language=new URL($('#language').href);
    language.search=kind==='all'?'':'?type='+kind;
    $('#language').href=language.href;
  }
  for(const btn of filters) btn.onclick=()=>{
    const url=new URL(location.href);
    if(btn.dataset.filter==='all') url.searchParams.delete('type');
    else url.searchParams.set('type',btn.dataset.filter);
    if(location.protocol==='file:'){
      location.assign(url.href);
      return;
    }
    if(url.href!==location.href) history.pushState(null,'',url);
    filterPapers();
  };
  window.addEventListener('popstate',filterPapers);
  filterPapers();
}

let timer;
if($('#copy-email')) $('#copy-email').onclick=async()=>{
 const a=$('.email a');
 try{await navigator.clipboard.writeText(a.textContent);$('.notice').textContent=t('Email address copied','邮箱地址已复制')}
 catch{const range=document.createRange();range.selectNodeContents(a);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('.notice').textContent=t('Address selected. Copy to clipboard.','已选中邮箱地址，请复制。')}
 clearTimeout(timer);timer=setTimeout(()=>$('.notice').textContent='',2400)
};

// Iso-elevation lines of a synthetic terrain, in CSS pixels.
function contours(){
 const canvas=$('#topo'),ctx=canvas.getContext('2d'), w=canvas.clientWidth,h=canvas.clientHeight;
 const ratio=Math.min(devicePixelRatio||1,2), step=5, n=Math.ceil(w/step), m=Math.ceil(h/step);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.scale(ratio,ratio);
 const grid=[];
 for(let j=0;j<=m;j++){
  const row=[];grid.push(row);
  for(let i=0;i<=n;i++){
   const x=(i*step-w*(w<=720?.54:.77))/185,y=(j*step-(w<=720?130:.5*h))/185;
   const a=x+.18*Math.sin(y*3+x)+.07*Math.cos(x*5-y*2);
   const b=y+.13*Math.cos(3*x-y*2)+.07*Math.sin(x*2+y*6);
   row.push(13*Math.sin(1.56*a+.55*b)+11*Math.cos(2*b-.6*a)+6*Math.sin(2.4*a+2.3*b)+3*Math.cos(3*a-3.5*b)+a*4+b*3);
  }
 }
 for(let k=-34;k<=32;k++){
  const z=k*1.68;
  ctx.beginPath();ctx.lineWidth=k%5===0?1.15:.82;ctx.strokeStyle=k%5===0?'rgba(58,138,136,.235)':'rgba(59,139,134,.167)';
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const v=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]];
   if(Math.min(...v)>z||Math.max(...v)<z)continue;
   let pen=false;
   for(let s=0;s<4;s++){
    const next=(s+1)%4;if((v[s]<z)===(v[next]<z))continue;
    const f=(z-v[s])/(v[next]-v[s]);
    const x=step*(i+[f,1,1-f,0][s]),y=step*(j+[0,f,1,1-f][s]);
    if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);pen=!pen;
   }
  }
  ctx.stroke();
 }
}
if($('#topo')){
  if('ResizeObserver' in window) new ResizeObserver(contours).observe($('.hero'));
  else contours();
}
