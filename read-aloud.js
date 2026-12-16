(function(){
  'use strict';
  const synth=window.speechSynthesis,hasSynth=!!synth&&typeof SpeechSynthesisUtterance!=='undefined';
  const KEY='wildflower-read-aloud';
  let speaking=false,generation=0,muted=false,voices=[],currentAudio=null,pendingAuto=null,disarmPending=null,loadingVoice=false,loadingText='Loading voice…';
  let kokoroPromise=null,kokoroAllowed=null;
  try{muted=localStorage.getItem(KEY)==='off';}catch{}

  const style=document.createElement('style');
  style.textContent=`
    .read-aloud-button{position:fixed;left:20px;bottom:92px;z-index:50;display:flex;align-items:center;gap:7px;border:1px solid #fff8;background:#fbf9edf0;color:#254e3f;border-radius:24px;padding:10px 16px;font:700 12px 'DM Sans',system-ui,sans-serif;box-shadow:0 6px 22px #254e3f22;backdrop-filter:blur(8px);cursor:pointer;touch-action:manipulation;max-width:calc(100vw - 24px)}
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
    button.textContent=speaking?(loadingVoice?'⏳ '+(loadingText||'Loading voice…'):'⏹ Stop reading'):'🔊 Read to me';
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

  function refreshVoices(){
    if(!hasSynth)return;
    try{voices=synth.getVoices()||[];}catch{voices=[];}
  }
  refreshVoices();
  if(hasSynth&&typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',refreshVoices);

  async function waitForVoices(ms){
    if(!hasSynth)return;
    refreshVoices();
    if(voices.length)return;
    await new Promise(resolve=>{
      let done=false;
      const finish=()=>{if(done)return;done=true;try{synth.removeEventListener('voiceschanged',finish);}catch{}refreshVoices();resolve();};
      try{synth.addEventListener('voiceschanged',finish);}catch{}
      setTimeout(finish,ms||1600);
    });
  }

  const LEGACY=/david|mark|zira|hazel|george|susan|desktop|compact|espeak|festival|pico|bells|boing|bubbles|cellos|whisper|good news|bad news|albert/i;
  function scoreVoice(v){
    const n=(v.name||'').toLowerCase(),l=(v.lang||'').toLowerCase();
    if(!l.startsWith('en'))return -999;
    let s=20;
    if(/natural|neural/.test(n))s+=120;
    if(/online/.test(n))s+=70;
    if(/google/.test(n))s+=80;
    if(/aria|jenny|sonia|libby|emma|ava|samantha|karen|moira|tessa|allison|zoe|michelle|ana|maisie|natasha|joanna|salli|kimberly|ivy|nicole|kendra/.test(n))s+=55;
    if(/female/.test(n))s+=25;
    if(LEGACY.test(n))s-=200;
    return s;
  }
  function bestNaturalVoice(){
    refreshVoices();
    let best=null,score=20;
    for(const v of voices){const s=scoreVoice(v);if(s>score){score=s;best=v;}}
    return best;
  }

  function splitText(text){
    const clean=text.replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim();
    const sentences=clean.split(/(?<=[.!?])\s+|\n+/).filter(s=>s.trim().length);
    const raw=[];let buf='';
    for(const s of sentences){
      if((buf+' '+s).length>180&&buf){raw.push(buf);buf=s;}
      else buf=buf?buf+' '+s:s;
    }
    if(buf)raw.push(buf);
    const chunks=[];
    for(const part of raw){
      if(part.length<=180){chunks.push(part);continue;}
      let cur='';
      for(const w of part.split(' ')){
        if((cur+' '+w).length>180&&cur){chunks.push(cur);cur=w;}
        else cur=cur?cur+' '+w:w;
      }
      if(cur)chunks.push(cur);
    }
    return chunks;
  }

  // ---- Human-sounding neural voice (Kokoro, running locally on the GPU) ----
  async function canUseKokoro(){
    if(kokoroAllowed!==null)return kokoroAllowed;
    if(!('gpu' in navigator)||/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){kokoroAllowed=false;return false;}
    try{const a=await navigator.gpu.requestAdapter();kokoroAllowed=!!a&&!a.isFallbackAdapter;}catch{kokoroAllowed=false;}
    return kokoroAllowed;
  }
  function getKokoro(){
    if(kokoroPromise)return kokoroPromise;
    kokoroPromise=(async()=>{
      const mod=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');
      return mod.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{
        dtype:'fp32',device:'webgpu',
        progress_callback:p=>{
          if(speaking&&loadingVoice&&p&&typeof p.progress==='number'){
            loadingText='Loading voice… '+Math.max(0,Math.min(100,Math.round(p.progress)))+'%';syncButton();
          }
        }
      });
    })();
    kokoroPromise.catch(()=>{kokoroPromise=null;});
    return kokoroPromise;
  }
  function playAudioElement(audio,gen){
    return new Promise(resolve=>{
      let done=false;const finish=s=>{if(done)return;done=true;resolve(s);};
      audio.addEventListener('ended',()=>finish('ended'),{once:true});
      audio.addEventListener('error',()=>finish('error'),{once:true});
      let p;try{p=audio.play();}catch(e){finish('error');return;}
      if(p&&p.catch)p.catch(err=>finish(err&&err.name==='NotAllowedError'?'blocked':'error'));
    });
  }
  async function speakKokoro(text,gen){
    let tts;
    try{tts=await getKokoro();}catch(e){return speakFallback(text,gen);}
    if(gen!==generation)return;
    const chunks=splitText(text);
    if(!chunks.length){speaking=false;loadingVoice=false;syncButton();return;}
    let nextGen=tts.generate(chunks[0],{voice:'af_heart',speed:1});
    for(let i=0;i<chunks.length;i++){
      let audio;
      try{audio=await nextGen;}catch(e){loadingVoice=false;return speakFallback(chunks.slice(i).join(' '),gen);}
      if(gen!==generation)return;
      if(i+1<chunks.length)nextGen=tts.generate(chunks[i+1],{voice:'af_heart',speed:1});
      else nextGen=null;
      let blob;try{blob=audio.toBlob();}catch(e){loadingVoice=false;return speakFallback(chunks.slice(i).join(' '),gen);}
      if(i===0){loadingVoice=false;syncButton();}
      const url=URL.createObjectURL(blob);
      const a=new Audio(url);currentAudio=a;
      const result=await playAudioElement(a,gen);
      URL.revokeObjectURL(url);
      if(gen!==generation)return;
      if(result==='blocked'){armPending(text);speaking=false;currentAudio=null;syncButton();return;}
      if(result!=='ended'){loadingVoice=false;speaking=false;currentAudio=null;syncButton();return;}
    }
    if(gen===generation){speaking=false;currentAudio=null;syncButton();}
  }

  // ---- Natural browser voice (Edge Aria/Jenny, Chrome Google, macOS Samantha) ----
  function speakSynth(text,gen,voice){
    const chunks=splitText(text);
    if(!chunks.length){speaking=false;syncButton();return;}
    let started=false;
    try{synth.cancel();}catch{}
    chunks.forEach((chunk,i)=>{
      const u=new SpeechSynthesisUtterance(chunk);
      u.voice=voice;u.lang=voice.lang||'en-US';u.rate=.96;u.pitch=1;u.volume=1;
      u.onstart=()=>{if(gen===generation)started=true;};
      if(i===chunks.length-1)u.onend=()=>{if(gen===generation){speaking=false;syncButton();}};
      u.onerror=()=>{if(gen!==generation)return;if(!started){try{synth.cancel();}catch{}loadingVoice=false;speakRemote(text,gen);}};
      synth.speak(u);
    });
    setTimeout(()=>{if(gen===generation&&!started){try{synth.cancel();}catch{}loadingVoice=false;speakRemote(text,gen);}},1800);
  }

  // ---- Last-resort natural fallback: Google voice fetched as audio ----
  function ttsUrl(text){
    return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en-GB&q='+encodeURIComponent(text);
  }
  async function fetchTtsBlob(text){
    const target=encodeURIComponent(ttsUrl(text));
    const res=await fetch('https://api.allorigins.win/raw?url='+target,{cache:'force-cache'});
    if(!res.ok)throw new Error('tts '+res.status);
    const blob=await res.blob();
    if(!blob.size||blob.size<600)throw new Error('tts empty');
    return blob;
  }
  function armPending(text){
    pendingAuto=text;
    if(disarmPending)return;
    const handler=e=>{
      if(button.contains(e.target))return;
      if(!pendingAuto||speaking)return;
      const t=pendingAuto;pendingAuto=null;
      if(disarmPending){disarmPending();disarmPending=null;}
      startRead(t);
    };
    const events=['pointerdown','keydown','touchstart'];
    for(const ev of events)document.addEventListener(ev,handler,true);
    disarmPending=()=>{for(const ev of events)document.removeEventListener(ev,handler,true);disarmPending=null;};
  }
  async function speakRemote(text,gen){
    const chunks=splitText(text);
    if(!chunks.length){if(gen===generation){speaking=false;syncButton();}return;}
    let next=fetchTtsBlob(chunks[0]);
    for(let i=0;i<chunks.length;i++){
      let blob=null;
      try{blob=await next;}catch(e){}
      if(gen!==generation)return;
      if(!blob){loadingVoice=false;speaking=false;currentAudio=null;syncButton();return;}
      if(i+1<chunks.length)next=fetchTtsBlob(chunks[i+1]).catch(()=>null);
      else next=null;
      if(i===0){loadingVoice=false;syncButton();}
      const url=URL.createObjectURL(blob);
      const audio=new Audio(url);currentAudio=audio;
      const result=await playAudioElement(audio,gen);
      URL.revokeObjectURL(url);
      if(gen!==generation)return;
      if(result==='blocked'){armPending(text);speaking=false;currentAudio=null;syncButton();return;}
      if(result!=='ended'){loadingVoice=false;speaking=false;currentAudio=null;syncButton();return;}
    }
    if(gen===generation){speaking=false;currentAudio=null;syncButton();}
  }

  async function speakFallback(text,gen){
    if(hasSynth){
      await waitForVoices(1200);
      if(gen!==generation)return;
      const v=bestNaturalVoice();
      if(v){loadingVoice=false;syncButton();speakSynth(text,gen,v);return;}
    }
    loadingVoice=false;syncButton();
    await speakRemote(text,gen);
  }

  async function startRead(text){
    if(speaking)return;
    const clean=(text||'').trim();
    if(!clean)return;
    const gen=++generation;
    if(hasSynth){try{synth.cancel();}catch{}}
    if(currentAudio){try{currentAudio.pause();}catch{}currentAudio=null;}
    if(disarmPending){disarmPending();disarmPending=null;}
    pendingAuto=null;speaking=true;loadingVoice=true;loadingText='Loading voice…';
    try{localStorage.setItem(KEY,'on');}catch{}
    syncButton();
    if(await canUseKokoro()){
      if(gen!==generation)return;
      speakKokoro(clean,gen);return;
    }
    await speakFallback(clean,gen);
  }

  function stop(save){
    generation++;speaking=false;loadingVoice=false;pendingAuto=null;
    if(disarmPending){disarmPending();disarmPending=null;}
    if(currentAudio){try{currentAudio.pause();}catch{}currentAudio=null;}
    if(hasSynth){try{synth.cancel();}catch{}}
    if(save)try{localStorage.setItem(KEY,'off');}catch{}
    syncButton();
  }

  button.addEventListener('click',()=>{
    if(speaking){stop(true);return;}
    const text=pendingAuto||getText();
    if(disarmPending){disarmPending();disarmPending=null;}
    pendingAuto=null;
    startRead(text);
  });
  window.addEventListener('beforeunload',()=>{generation++;if(currentAudio){try{currentAudio.pause();}catch{}}if(hasSynth){try{synth.cancel();}catch{}}});
  syncButton();
  if(!muted)setTimeout(()=>{if(!speaking)startRead(getText());},700);
})();
