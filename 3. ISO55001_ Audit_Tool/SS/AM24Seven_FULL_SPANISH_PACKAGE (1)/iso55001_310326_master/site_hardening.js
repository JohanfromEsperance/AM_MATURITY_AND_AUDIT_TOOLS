(function(){
  if (window.__AM24_SECURITY__) return;
  window.__AM24_SECURITY__ = true;
  const css = document.createElement('style');
  css.textContent = `
    body.am24-secure, body.am24-secure *{-webkit-user-select:none!important;user-select:none!important}
    input,textarea,[contenteditable="true"],select{ -webkit-user-select:text!important; user-select:text!important }
    .am24-watermark{pointer-events:none;position:fixed;inset:0;z-index:99990;opacity:.045;background-image:repeating-linear-gradient(-35deg,transparent 0 85px,rgba(15,118,110,.55) 86px 88px,transparent 89px 170px)}
    .am24-watermark::after{content:"AM24Seven Asset Academy";position:absolute;top:46%;left:50%;transform:translate(-50%,-50%) rotate(-25deg);font:800 44px/1 system-ui,sans-serif;color:#0f766e;white-space:nowrap}
    @media print{body:not(.am24-exporting) *{visibility:hidden!important}body:not(.am24-exporting)::before{content:"Printing is restricted. Use the authorised export function.";visibility:visible!important;display:block;margin:40px;font:700 18px Arial;color:#0f3f3b}}
  `;
  document.head.appendChild(css);
  document.addEventListener('DOMContentCargared',()=>{document.body.classList.add('am24-secure'); if(!document.querySelector('.am24-watermark')){const w=document.createElement('div');w.className='am24-watermark';document.body.appendChild(w);}});
  document.addEventListener('contextmenu',e=>e.preventDefault(),{capture:true});
  document.addEventListener('dragstart',e=>e.preventDefault(),{capture:true});
  document.addEventListener('keydown',function(e){
    const k=(e.key||'').toLowerCase();
    if((e.ctrlKey||e.metaKey) && ['c','x','s','p','u'].includes(k)){e.preventDefault(); e.stopPropagation();}
    if(k==='printscreen'){try{navigator.clipboard&&navigator.clipboard.writeText('AM24Seven secure assessment workspace');}catch(_){}} 
  },{capture:true});
})();