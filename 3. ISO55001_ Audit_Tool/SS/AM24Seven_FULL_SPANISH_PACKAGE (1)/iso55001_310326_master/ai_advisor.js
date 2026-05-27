(function(){
  if (window.__AM24_AI_ADVISOR__) return;
  window.__AM24_AI_ADVISOR__ = true;
  const css = document.createElement('style');
  css.textContent = `
    #am24AiToggle{position:fixed;right:18px;bottom:18px;z-index:99998;border:1px solid #0f766e;background:#0f766e;color:#fff;border-radius:999px;padding:11px 15px;font-weight:800;box-shadow:0 12px 30px rgba(15,118,110,.28);cursor:pointer}
    #am24AiPanel{position:fixed;right:18px;bottom:72px;width:min(460px,calc(100vw - 28px));height:min(720px,calc(100vh - 95px));z-index:99997;background:#fffdfa;border:1px solid #d7dee8;border-radius:18px;box-shadow:0 22px 70px rgba(15,23,42,.26);overflow:hidden;display:none}
    #am24AiPanel.open{display:block}
    #am24AiHead{height:44px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px;background:linear-gradient(135deg,#0f766e,#0f3f3b);color:#fff;font-family:system-ui,sans-serif;font-weight:800}
    #am24AiClose{border:1px solid rgba(255,255,255,.6);background:transparent;color:#fff;border-radius:9px;padding:5px 8px;cursor:pointer}
    #am24AiPanel iframe{width:100%;height:calc(100% - 44px);border:0}
    @media(max-width:760px){#am24AiPanel{right:8px;bottom:65px;width:calc(100vw - 16px);height:calc(100vh - 85px)}#am24AiToggle{right:10px;bottom:12px}}
    @media print{#am24AiToggle,#am24AiPanel{display:none!important}}
  `;
  document.head.appendChild(css);
  function build(){
    if(document.getElementById('am24AiToggle')) return;
    const btn = document.createElement('button');
    btn.id = 'am24AiToggle';
    btn.type = 'button';
    btn.textContent = 'Asesor IA';
    const panel = document.createElement('div');
    panel.id = 'am24AiPanel';
    panel.innerHTML = `<div id="am24AiHead"><span>Johan: Asset Management Advisor</span><button id="am24AiClose" type="button">Close</button></div>
      <iframe id="JotFormIFrame-019d13a5da1676358c4cc76ff9f40b554300"
        title="Johan: Asset Management Advisor" allowtransparency="true"
        allow="geolocation; microphone; camera; fullscreen"
        src="https://agent.jotform.com/019d13a5da1676358c4cc76ff9f40b554300?embedMode=iframe&autofocus=0&background=1&shadow=1"
        frameborder="0" scrolling="no"></iframe>`;
    document.body.appendChild(btn);
    document.body.appendChild(panel);
    btn.addEventListener('click',()=>panel.classList.toggle('open'));
    panel.querySelector('#am24AiClose').addEventListener('click',()=>panel.classList.remove('open'));
    const s = document.createElement('script');
    s.src = 'https://cdn.jotfor.ms/s/umd/9206e5a9f19/for-form-embed-handler.js';
    s.onload = function(){
      if(window.jotformEmbedHandler){
        window.jotformEmbedHandler("iframe[id='JotFormIFrame-019d13a5da1676358c4cc76ff9f40b554300']","https://www.jotform.com");
      }
    };
    document.body.appendChild(s);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentCargared', build); else build();
})();