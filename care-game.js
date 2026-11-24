const $=id=>document.getElementById(id),model=globalThis.HorseCare,canvas=$('care-world');
let stored;try{stored=JSON.parse(localStorage.getItem('wildflower-horse-care')||'{}');}catch{}
let state=model.create(stored||{}),tool='feed',view=null,turn=0,time=0,last=0,point=null,held=false,lastUse=0,effectUntil=0;
const coats=[{id:'spots',name:'Moonflower',color:'#f5f0dc',mane:'#38413a',spots:true},{id:'chestnut',name:'Autumn Ember',color:'#b36e46',mane:'#ebc383'},{id:'black',name:'Midnight',color:'#454749',mane:'#252b2c'},{id:'palomino',name:'Honeybee',color:'#d6b36c',mane:'#fff0c4'},{id:'gray',name:'Silver Mist',color:'#aab8b7',mane:'#e4e9dd'},{id:'rose',name:'Rosewater',color:'#d6a7a6',mane:'#835b75'}];
coats.push(...globalThis.HorseCatalog.extra);
let roster={};try{roster=JSON.parse(localStorage.getItem('wildflower-horse-roster')||'{}')||{};}catch{}
for(const name of HorseCatalog.names){const option=document.createElement('option');option.value=name;option.textContent=name;$('horse-select').append(option);}
for(const coat of coats){const option=document.createElement('option');option.value=coat.id;option.textContent=coat.name;$('horse-type').append(option);}
$('horse-select').addEventListener('change',()=>{roster[state.name]=state;state=model.create(roster[$('horse-select').value]||{name:$('horse-select').value});save();});
$('horse-type').addEventListener('change',()=>{state.coat=$('horse-type').value;save();});
const info={feed:['A little hay','Click to offer your horse some hay.','Give hay →'],water:['A fresh drink','Fill the trough with clean water.','Give water →'],brush:['The gentle brush','Drag over the muddy coat, or use the button.','Brush coat →'],soap:['A bubbly bath','Drag the soapy sponge over your horse’s coat.','Lather coat →'],rinse:['Rinse & shine','Wash away the bubbles to reveal a clean coat.','Rinse coat →']};
function save(){try{roster[state.name]=state;localStorage.setItem('wildflower-horse-roster',JSON.stringify(roster));localStorage.setItem('wildflower-horse-care',JSON.stringify(state));}catch{}update();}
function say(message){$('hint').textContent=message;}
function update(){
  const progress=(state.feed+state.water+state.brush+state.soap+state.rinse+(model.styleDone(state)?100:0))/6;
  $('care-progress').value=progress;$('total-progress').textContent=Math.round(progress)+'%';$('care-summary').textContent=Math.round(progress)+'%';$('finish').disabled=!model.ready(state);$('finish-quick').hidden=!model.ready(state);
  document.querySelectorAll('[data-step]').forEach(row=>{const done=row.dataset.step==='style'?model.styleDone(state):state[row.dataset.step]===100;row.classList.toggle('done',done);row.querySelector('b').textContent=done?'✓':'♡';});
  $('styling').disabled=state.rinse<100;$('style-hint').textContent=state.rinse===100?'Your horse is clean. Pick a look you love!':'Wash and rinse your horse to unlock styling.';
  document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(state[b.dataset.style]===b.dataset.value)));
  document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)));
  const [name,instruction,action]=info[tool];$('tool-name').textContent=name;$('tool-instruction').textContent=instruction;$('apply-tool').textContent=action;
  $('horse-name').textContent=state.name;$('horse-select').value=state.name;$('horse-type').value=state.coat;$('feeding-status').textContent=state.feed===100?state.name+' has been fed.':state.name+' needs hay before you can finish care.';$('care-toggle').firstChild.textContent=state.name+' '; 
}
function apply(){const result=model.use(state,tool);say(result.message);if(result.changed){save();effectUntil=time+.6;}return result;}
document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;point=null;update();say(info[tool][1]);}));
document.querySelectorAll('[data-style]').forEach(b=>b.addEventListener('click',()=>{const result=model.style(state,b.dataset.style,b.dataset.value);say(result.message);if(result.changed)save();}));
$('apply-tool').addEventListener('click',()=>{apply();point={x:0,y:1.8,z:.45};});
let panelOpener=null;
function closePanels(restoreFocus=false){for(const name of ['care','style']){$(name+'-panel').hidden=true;$(name+'-toggle').setAttribute('aria-expanded','false');}if(restoreFocus)panelOpener?.focus();}
for(const name of ['care','style'])$(name+'-toggle').addEventListener('click',()=>{const open=$(name+'-panel').hidden;closePanels();if(open){panelOpener=$(name+'-toggle');$(name+'-panel').hidden=false;panelOpener.setAttribute('aria-expanded','true');$(name+'-panel').querySelector('[data-close-panel]').focus();}});
document.querySelectorAll('[data-close-panel]').forEach(button=>button.addEventListener('click',()=>closePanels(true)));
addEventListener('keydown',event=>{if(event.key==='Escape')closePanels(true);});
$('finish-quick').addEventListener('click',()=>$('finish').click());
$('turn').addEventListener('click',()=>{turn+=Math.PI/2;say('A little turn, so you can admire every detail.');});
$('new-day').addEventListener('click',()=>{state=model.create({name:state.name,mane:state.mane,tail:state.tail,bow:state.bow,bowColor:state.bowColor,coat:state.coat});save();say('A new care day! Your horse has been playing in the meadow.');});
$('finish').addEventListener('click',()=>{if(!model.ready(state))return;closePanels();state.finished=true;save();$('celebration').showModal();});
for(const id of ['keep-styling','close-celebration'])$(id).addEventListener('click',()=>$('celebration').close());
async function portrait(){try{const blob=await view?.portrait();if(!blob)throw new Error('No image');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='my-clover-cottage-horse.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Your horse portrait is ready to keep.');}catch{say('The portrait could not be saved. You can still keep styling your horse.');}}
$('portrait').addEventListener('click',portrait);$('celebration-portrait').addEventListener('click',portrait);
function move(event){point=view?.hitTest(event.clientX,event.clientY)||null;canvas.style.cursor=point?'crosshair':'default';}
canvas.addEventListener('pointerdown',event=>{held=true;canvas.setPointerCapture(event.pointerId);move(event);if(point){apply();lastUse=time;}});
canvas.addEventListener('pointermove',move);
function release(){held=false;point=null;}for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);addEventListener('blur',release);document.addEventListener('visibilitychange',release);
const player={x:1100,y:1500,dir:0,moving:0,step:0,jump:0,rider:null},follow={x:1100,y:1500};
function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;time+=dt;if(held&&point&&time-lastUse>.12){apply();lastUse=time;}view?.render({player,coat:coats.find(c=>c.id===state.coat),time,race:null,width:innerWidth,height:innerHeight,camera:follow,care:state,tool,turn,effect:point&&(held||time<effectUntil)?point:null});requestAnimationFrame(frame);}
function fallback(){
  // Accessible tool buttons still work when a device cannot initialize WebGL.
  const replacement=document.createElement('canvas');replacement.id='care-world';canvas.replaceWith(replacement);const c=replacement.getContext('2d'),image=new Image();image.src='horse-meadow.svg';
  return {render({care,width,height,time}){replacement.width=width;replacement.height=height;c.fillStyle='#a9b999';c.fillRect(0,0,width,height);const size=Math.min(width*.6,height*.9,700),x=(width-size)/2,y=(height-size*.93)/2;if(image.complete&&image.naturalWidth)c.drawImage(image,x,y,size,size*.93);const sx=v=>x+v/600*size,sy=v=>y+v/560*size*.93;const dirt=Math.max(0,1-care.brush*.008-care.rinse*.002);c.fillStyle=`rgba(98,70,42,${dirt})`;for(let i=0;i<12;i++){c.beginPath();c.ellipse(sx(200+i%4*30),sy(292+Math.floor(i/4)*17),size*.012,size*.009,0,0,7);c.fill();}c.fillStyle=`rgba(255,255,244,${care.soap/100*(1-care.rinse/100)})`;for(let i=0;i<20;i++){c.beginPath();c.arc(sx(192+i%5*29),sy(278+Math.floor(i/5)*20),size*.008,0,7);c.fill();}c.strokeStyle='#454a40';c.lineWidth=5;if(care.mane==='braided'){c.beginPath();for(let i=0;i<25;i++){const t=i/24;c.lineTo(sx(386-t*32+Math.sin(i*2)*3),sy(170+t*90));}c.stroke();}if(care.tail==='braided'){c.beginPath();for(let i=0;i<25;i++)c.lineTo(sx(168+Math.sin(i*2)*4),sy(298+i*4));c.stroke();}const color={rose:'#d88aa0',lavender:'#a292c9',blue:'#8bb9c9',gold:'#dcc078'}[care.bowColor];function bow(bx,by){c.fillStyle=color;for(const side of [-1,1]){c.beginPath();c.ellipse(sx(bx)+side*size*.012,sy(by),size*.016,size*.01,side*.3,0,7);c.fill();}}if(['mane','both'].includes(care.bow))bow(382,194);if(['tail','both'].includes(care.bow))bow(169,316);},hitTest(){return null;},portrait(){return new Promise(resolve=>replacement.toBlob(resolve));}};
}
update();
try{const {createValleyRenderer}=await import('./renderer.js');view=createValleyRenderer(canvas,{care:true,input:canvas,coats,trees:[{x:960,y:1180,size:60,shade:1},{x:1310,y:1120,size:55,shade:2},{x:1470,y:1400,size:65,shade:0}],stones:[],animals:[],people:[],pickups:[],checkpoints:Array.from({length:8},(_,i)=>({x:1920+350*Math.cos(Math.PI/2+i*Math.PI/4),y:570+245*Math.sin(Math.PI/2+i*Math.PI/4)}))});}
catch(error){console.warn('Using illustrated care mode.',error);view=fallback();say('Use the care buttons to look after your horse. Styling works here too.');}
$('loading').hidden=true;requestAnimationFrame(frame);
