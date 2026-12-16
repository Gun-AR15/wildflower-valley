(function(){
  'use strict';
  const synth=window.speechSynthesis;
  if(!synth||typeof SpeechSynthesisUtterance==='undefined')return;
  const KEY='wildflower-read-aloud';
  let speaking=false,generation=0,muted=false;
  try{muted=localStorage.getItem(KEY)==='off';}catch{}

  const style=document.createElement('style');
  style.textContent=`
    .read-aloud-button{position:fixed;left:20px;bottom:92px;z-index:50;display:flex;align-items:center;gap:7px;border:1px solid #fff8;background:#fbf9edf0;color:#254e3f;border-radius:24px;padding:10px 16px;font:700 12px 'DM Sans',system-ui,sans-serif;box-shadow:0 6px 22px #254e3f22;backdrop-filter:blur(8px);cursor:pointer;touch-action:manipulation}
    .read-aloud-button:hover{background:#fffef6}
    .read-aloud-button:active{transform:scale(.96)}
    .read-aloud-button.speaking{background:#254e3f;color:#fbf9ed;border-color:#254e3f}
    @media(max-width:620px){.read-aloud-button{left:12px;bottom:84px;padding:9px 13px;font-size:11px}}
  `;
  document.head.appendChild(style);

  const button=document.createElement('button');
  button.type='button';button.className='read-aloud-button';button.id='read-aloud-button';
  button.setAttribute('aria-label','Read this page aloud');
  document.body.appendChild(button);

  function syncButton(){
    button.textContent=speaking?'⏹ Stop reading':'🔊 Read to me';
    button.classList.toggle('speaking',speaking);
    button.setAttribute('aria-pressed',String(speaking));
  }

  function getText(){
    const dialog=document.querySelector('dialog[open]');
    if(dialog)return dialog.innerText.trim();
    const main=document.querySelector('main');
    if(main){const t=main.innerText.trim();if(t.length>30)return t;}
    const parts=[];
    const hint=document.getElementById('hint');
    if(hint&&hint.textContent.trim())parts.push(hint.textContent.trim());
    for(const sel of ['#nearby','.adventure','.controls','.care-panel:not([hidden])','.style-panel:not([hidden])','.toolbox']){
      const el=document.querySelector(sel);
      if(el&&el.innerText&&el.innerText.trim())parts.push(el.innerText.trim());
    }
    return parts.join('\n\n').trim()||document.body.innerText.trim();
  }

  function pickVoice(){
    const voices=synth.getVoices();
    if(!voices.length)return null;
    const prefs=['Google UK English Female','Google US English','Samantha','Microsoft Zira','Microsoft Aria','Microsoft Jenny','Karen','Moira','en-GB','en-US','en'];
    for(const pref of prefs){const v=voices.find(v=>v.name===pref||v.name.includes(pref));if(v)return v;}
    return voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith('en'))||voices[0];
  }

  function splitText(text){
    const clean=text.replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim();
    const sentences=clean.split(/(?<=[.!?])\s+|\n+/).filter(s=>s.trim().length);
    const chunks=[];let buf='';
    for(const s of sentences){
      if((buf+' '+s).length>220&&buf){chunks.push(buf);buf=s;}
      else buf=buf?buf+' '+s:s;
    }
    if(buf)chunks.push(buf);
    return chunks;
  }

  function stop(save){
    generation++;synth.cancel();speaking=false;
    if(save)try{localStorage.setItem(KEY,'off');}catch{}
    syncButton();
  }

  function start(){
    const text=getText();
    if(!text)return;
    generation++;
    const gen=generation;
    synth.cancel();
    const voice=pickVoice();
    const chunks=splitText(text);
    speaking=true;let started=false;
    try{localStorage.setItem(KEY,'on');}catch{}
    syncButton();
    chunks.forEach((chunk,i)=>{
      const u=new SpeechSynthesisUtterance(chunk);
      if(voice)u.voice=voice;
      u.lang=voice?voice.lang:'en-US';
      u.rate=.95;u.pitch=1.05;u.volume=1;
      u.onstart=()=>{if(gen===generation)started=true;};
      if(i===chunks.length-1)u.onend=()=>{if(gen===generation){speaking=false;syncButton();}};
      u.onerror=()=>{if(gen===generation){speaking=false;syncButton();}};
      synth.speak(u);
    });
    setTimeout(()=>{
      if(gen===generation&&!started&&!synth.speaking&&!synth.pending){speaking=false;syncButton();}
    },1800);
  }

  button.addEventListener('click',()=>{if(speaking)stop(true);else start();});
  window.addEventListener('beforeunload',()=>{synth.cancel();});
  if(typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',()=>synth.getVoices());
  syncButton();
  if(!muted)setTimeout(()=>{if(!speaking)start();},700);
})();
