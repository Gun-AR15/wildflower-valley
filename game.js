'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('world'), ctx = canvas.getContext('2d'), mc = $('map').getContext('2d');
  const W = 4200, H = 3300, TAU = Math.PI * 2;
  const coats = [
    {id:'spots',name:'Moonflower',description:'White as a cloud. A little spotted.',color:'#f5f0dc',mane:'#38413a',spots:true,price:0},
    {id:'chestnut',name:'Autumn Ember',description:'A warm chestnut with a golden mane.',color:'#b36e46',mane:'#ebc383',price:150},
    {id:'black',name:'Midnight',description:'For moonlit meadow adventures.',color:'#454749',mane:'#252b2c',price:200},
    {id:'palomino',name:'Honeybee',description:'A little sunshine wherever you go.',color:'#d6b36c',mane:'#fff0c4',price:250},
    {id:'gray',name:'Silver Mist',description:'Soft silver and a windswept mane.',color:'#aab8b7',mane:'#e4e9dd',price:200},
    {id:'rose',name:'Rosewater',description:'A touch of wildflower magic.',color:'#d6a7a6',mane:'#835b75',price:350},
    {id:'golden',name:'Golden Star',description:'A shimmering golden coat for quiz champions.',color:'#e8c464',mane:'#fff3c3',pattern:'dapple',price:0,quizReward:true,tier:1},
    {id:'galaxy',name:'Galaxy Dream',description:'A starry night sky stitched into a coat.',color:'#3a2d6e',mane:'#f0d6ff',pattern:'galaxy',price:0,quizReward:true,tier:2},
    {id:'aurora',name:'Aurora Rainbow',description:'Glowing ribbons of rainbow light in a coat.',color:'#5ec8c8',mane:'#ffe9a8',pattern:'rainbow',price:0,quizReward:true,tier:3}
  ];
  coats.push(...globalThis.HorseCatalog.extra.map(c=>({...c,description:c.build==='pony'?'A smaller pony for big adventures.':c.build==='draft'?'A tall, sturdy meadow companion.':'A beautiful new coat for the valley.'})));
  const saddles = [
    {id:'none',name:'Bareback',description:'No saddle at all. Just you and your horse.',price:0,color:'#8a5a33',pad:'#d9c39a',trim:'#c9a15d',style:'bare'},
    {id:'western',name:'Sunset Western',description:'A sturdy leather saddle with a tall horn.',price:120,color:'#8a5a33',pad:'#d9c39a',trim:'#c9a15d',style:'western'},
    {id:'english',name:'Meadow English',description:'A light, close-contact riding saddle.',price:160,color:'#3b3029',pad:'#e6ddc7',trim:'#b8b3a6',style:'english'},
    {id:'trail',name:'Explorer Trail',description:'Comfortable for long rides, with saddlebags.',price:220,color:'#5f6b3f',pad:'#c8b98a',trim:'#8d7a4d',style:'trail'},
    {id:'rainbow',name:'Rainbow Ribbon',description:'A bright padded saddle for show days.',price:280,color:'#5a4a8a',pad:'#f2ead6',trim:'#d88aa0',style:'rainbow'},
    {id:'royal',name:'Royal Velvet',description:'Deep velvet with a golden trim.',price:360,color:'#5b2f63',pad:'#e8d7ef',trim:'#d4b25e',style:'royal'}
  ];
  const quizRounds = [
    {reward:'golden',questions:[
      {q:'What is a baby horse called?',choices:['A foal','A calf','A puppy','A kitten'],answer:0},
      {q:'How many legs does a horse have?',choices:['Two','Four','Six','Eight'],answer:1},
      {q:'What is a female horse called?',choices:['A mare','A stallion','A colt','A foal'],answer:0},
      {q:'What sound does a horse make?',choices:['A bark','A moo','A neigh','A quack'],answer:2},
      {q:'What is a horse’s foot called?',choices:['A paw','A claw','A hoof','A fin'],answer:2},
      {q:'What do horses mostly eat?',choices:['Hay and grass','Candy','Pizza','Cookies'],answer:0},
      {q:'What is a horse’s home called?',choices:['A nest','A stable','A burrow','A den'],answer:1},
      {q:'What should a horse always have fresh?',choices:['Juice','Soda','Water','Milk'],answer:2},
      {q:'Which tool helps brush a horse?',choices:['A hammer','A spoon','A curry comb','A pencil'],answer:2},
      {q:'What is a group of horses called?',choices:['A flock','A pack','A herd','A school'],answer:2}
    ]},
    {reward:'galaxy',questions:[
      {q:'What is a male horse called?',choices:['A mare','A stallion','A foal','A filly'],answer:1},
      {q:'What is a baby female horse called?',choices:['A colt','A mare','A filly','A gelding'],answer:2},
      {q:'What do horses wear on their feet?',choices:['Sneakers','Socks','Horseshoes','Sandals'],answer:2},
      {q:'What should you wear on your head when riding?',choices:['A crown','A party hat','A riding helmet','A scarf'],answer:2},
      {q:'What do you call a person who rides a horse?',choices:['A pilot','A rider','A chef','A swimmer'],answer:1},
      {q:'What is a horse’s tail made of?',choices:['Hair','Feathers','Scales','Leaves'],answer:0},
      {q:'Which of these is a horse color?',choices:['Blue','Green','Chestnut','Purple'],answer:2},
      {q:'What do horses like to do in a field?',choices:['Swim in the sea','Run and graze','Climb trees','Build nests'],answer:1},
      {q:'Which of these is a healthy snack for a horse?',choices:['Chocolate','Candy bar','Coffee','Carrots'],answer:3},
      {q:'What do you call a horse’s coat?',choices:['Its shoes','Its teeth','Its saddle','Its hair'],answer:3}
    ]},
    {reward:'aurora',questions:[
      {q:'Which of these is a horse breed?',choices:['Poodle','Arabian','Beagle','Siamese'],answer:1},
      {q:'What is the hair on a horse’s neck called?',choices:['The tail','The mane','The hoof','The ear'],answer:1},
      {q:'Which of these can a horse do?',choices:['Fly','Climb trees','Gallop','Swim under water'],answer:2},
      {q:'What kind of animal is a horse?',choices:['A fish','A reptile','A bird','A mammal'],answer:3},
      {q:'What do horses use to chew their food?',choices:['A beak','Teeth','Flippers','Claws'],answer:1},
      {q:'How many ears does a horse have?',choices:['Four','Six','Two','Eight'],answer:2},
      {q:'What is a horse’s bed in a stable often made of?',choices:['Glass','Straw','Stone','Plastic'],answer:1},
      {q:'What does “pinto” mean for a horse?',choices:['Stripes','Spots only','Patches of two colors','No hair'],answer:2},
      {q:'Which is the fastest gait of a horse?',choices:['Walk','Trot','Canter','Gallop'],answer:3},
      {q:'Where do you put a saddle on a horse?',choices:['On its head','On its tail','On its back','On its ear'],answer:2}
    ]}
  ];
  const MAX_QUIZ_LEVEL=9999;
  function makeSurpriseCoat(n){
    const id='surprise-'+n,existing=coats.find(c=>c.id===id);if(existing)return existing;
    let s=(n*2654435761+173)>>>0;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
    const adjs=['Moonlit','Starry','Berry','Crystal','Sunset','Misty','Snowy','Honey','Coral','Rainbow','Cloud','Firefly','Lucky','Velvet','Sparkle','Frosted','Peachy','Dreamy','Silver','Twilight','Bubblegum','Sunbeam','Daisy','Cotton','Cocoa','Pixie','Glitter','Breezy','Jellybean','Moonbeam'];
    const nouns=['Dream','Dancer','Comet','Blossom','Spark','Ribbon','Star','Cloud','Breeze','Firefly','Meadow','Wish','Snow','Petal','Shine','Magic','Pepper','Dew','Twilight','Aurora','Butterfly','Muffin','Puddle','Cupcake','Sprinkle','Dazzle','Whisper','Glimmer','Parade','Carnival'];
    const colors=['#f5a3c7','#9ad8ff','#b8f2c9','#ffe28a','#c9a7ff','#ffb38a','#7fe0d4','#f7b7e3','#a0c4ff','#ffd6a5','#b9fbc0','#fdc5f5'];
    const manes=['#fff3c4','#f0d6ff','#cdefff','#ffd0d8','#2b2b3a','#5b3a6e','#ffffff','#ffe9a8','#b6f2e8','#ffb7c5'];
    const patterns=['dapple','roan','pinto','galaxy','rainbow','spots'];
    const name=adjs[Math.floor(rnd()*adjs.length)]+' '+nouns[Math.floor(rnd()*nouns.length)];
    const coat={id,name,description:`Surprise coat #${n} — unlocked by finishing the quiz!`,color:colors[Math.floor(rnd()*colors.length)],mane:manes[Math.floor(rnd()*manes.length)],price:0,quizReward:true,surprise:true,surpriseIndex:n,tier:n+quizRounds.length};
    const pattern=patterns[Math.floor(rnd()*patterns.length)];
    if(pattern==='spots')coat.spots=true;else coat.pattern=pattern;
    coats.push(coat);return coat;
  }
  function ensureSurpriseCoats(){
    const unlocked=Math.max(0,(state.quizLevel||0)-quizRounds.length);
    for(let n=1;n<=Math.min(unlocked+3,MAX_QUIZ_LEVEL);n++)makeSurpriseCoat(n);
  }
  let saved; try { saved = JSON.parse(localStorage.getItem('wildflower-valley') || 'null'); } catch {}
  const savedQuizLevel = saved && Number.isFinite(saved.quizLevel) ? Math.max(0, Math.min(MAX_QUIZ_LEVEL, Math.floor(saved.quizLevel))) : 0;
  let teaserMax = Math.max(0, savedQuizLevel - quizRounds.length) + 3;
  if (saved && Array.isArray(saved.owned)) for (const id of saved.owned) { const m = /^surprise-(\d+)$/.exec(id); if (m) teaserMax = Math.max(teaserMax, Math.min(MAX_QUIZ_LEVEL, Number(m[1])) + 2); }
  for (let n = 1; n <= Math.min(teaserMax, MAX_QUIZ_LEVEL); n++) makeSurpriseCoat(n);
  const state = {coins:500,owned:['spots'],coat:'spots',saddle:'none',saddleOwned:['none'],goals:{},...saved};
  state.coins = Number.isFinite(state.coins) && state.coins >= 0 ? state.coins : 500;
  state.owned = Array.isArray(state.owned) ? state.owned.filter(id => coats.some(c=>c.id===id)) : ['spots'];
  if (!state.owned.includes('spots')) state.owned.push('spots');
  if (!state.owned.includes(state.coat)) state.coat='spots';
  state.saddleOwned = Array.isArray(state.saddleOwned) ? state.saddleOwned.filter(id=>saddles.some(s=>s.id===id)) : ['none'];
  if (!state.saddleOwned.includes('none')) state.saddleOwned.push('none');
  if (!state.saddleOwned.includes(state.saddle)) state.saddle='none';
  state.quizPassed = state.quizPassed === true;
  state.quizLevel = Number.isFinite(state.quizLevel) ? Math.max(0, Math.min(MAX_QUIZ_LEVEL, Math.floor(state.quizLevel))) : 0;
  if (state.quizPassed) state.quizLevel = Math.max(state.quizLevel, 1);
  if (state.owned.includes('golden')) state.quizLevel = Math.max(state.quizLevel, 1);
  if (state.owned.includes('galaxy')) state.quizLevel = Math.max(state.quizLevel, 2);
  if (state.owned.includes('aurora')) state.quizLevel = Math.max(state.quizLevel, 3);
  for (const id of state.owned) { const m = /^surprise-(\d+)$/.exec(id); if (m) state.quizLevel = Math.max(state.quizLevel, Math.min(MAX_QUIZ_LEVEL, Number(m[1]) + quizRounds.length)); }
  state.quizPassed = state.quizLevel >= 1;
  for (let i = 0; i < state.quizLevel; i++) { const reward = i < quizRounds.length ? quizRounds[i].reward : makeSurpriseCoat(i - quizRounds.length + 1).id; if (!state.owned.includes(reward)) state.owned.push(reward); }
  ensureSurpriseCoats();
  state.goals = state.goals && typeof state.goals==='object' ? state.goals : {};
  const player = {x:1240,y:1150,dir:0,moving:0,step:0,jump:0,jumpDuration:.48,runningJump:false,safeX:1240,safeY:1150,riders:[]};
  let width=innerWidth,height=innerHeight,camera={x:player.x,y:player.y},time=0,last=0,toastUntil=0,started=false,explored=0;
  const keys = new Set(), trees=[],flowers=[],stones=[],animals=[],people=[];
  let seed=81;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const checkpoints=Array.from({length:8},(_,i)=>({x:1920+350*Math.cos(Math.PI/2+i*TAU/8),y:570+245*Math.sin(Math.PI/2+i*TAU/8)}));
  let race=null,raceCooldown=0;
  const riverX=y=>440+Math.sin(y/260)*80;
  const inRiver=(x,y)=>Math.abs(x-riverX(y))<52 && !(y>1030&&y<1150);
  for(let i=0;i<145;i++){const x=70+rand()*(W-140),y=70+rand()*(H-140);if(Math.hypot(x-player.x,y-player.y)>230 && Math.hypot((x-1920)/1.3,y-570)>440 && !inRiver(x,y) && !(x<1000&&y>1430)&&!(Math.abs(y-1090)<100&&x<700))trees.push({x,y,size:35+rand()*35,shade:Math.floor(rand()*3)});}
  for(let i=0;i<1100;i++)flowers.push({x:rand()*W,y:rand()*H,c:Math.floor(rand()*5),s:1+rand()*2});
  for(let i=0;i<75;i++)stones.push({x:rand()*W,y:rand()*H,s:3+rand()*7});
  const species=['bear','wolf','snake','frog','bird','rabbit','deer'];
  for(let i=0;i<36;i++){const type=species[i%species.length];animals.push({x:650+rand()*1750,y:250+rand()*1600,type,dir:rand()*TAU,step:rand()*10,timer:rand()*4,speed:type==='bird'?50:type==='frog'?15:22});}
  animals.push({x:1400,y:1190,type:'deer',dir:0,step:0,timer:2,speed:20},{x:1050,y:1060,type:'rabbit',dir:1,step:0,timer:3,speed:22});
  const homes=[
    {x:1120,y:1190,name:'Mia',color:'#ba7a57',wall:'#ead8ba',roof:'#98725a'},
    {x:1560,y:1070,name:'Lily',color:'#8b9ab0',wall:'#d7e0d4',roof:'#657b82'},
    {x:820,y:1390,name:'Sam',color:'#b59b63',wall:'#e7ddb5',roof:'#8c7955'},
    {x:1660,y:950,name:'Willow',color:'#bc87a0',wall:'#e4ced2',roof:'#856b7d'},
    {x:2350,y:1460,name:'Noah',color:'#8aa37b',wall:'#d2ddbe',roof:'#637b63'}
  ];
  for(const home of homes)people.push({x:home.x,y:home.y+90,color:home.color,name:home.name,home,cooldown:0});
  for(let i=trees.length-1;i>=0;i--)if(homes.some(h=>Math.abs(trees[i].x-h.x)<115&&Math.abs(trees[i].y-h.y)<150))trees.splice(i,1);
  const inHome=(x,y)=>homes.some(h=>Math.abs(x-h.x)<57&&Math.abs(y-h.y)<48);
  const pickups=Array.from({length:28},(_,i)=>({x:750+rand()*1700,y:250+rand()*1550,taken:false,phase:i}));
  function save(){try{localStorage.setItem('wildflower-valley',JSON.stringify(state));}catch{}updateUI();}
  function updateUI(){ $('coins').textContent=state.coins;for(const name of ['explore','rider','race'])$('goal-'+name).classList.toggle('done',!!state.goals[name]);}
  function goal(name){if(!state.goals[name]){state.goals[name]=true;save();}}
  function toast(message){$('toast').textContent=message;$('toast').classList.add('show');toastUntil=time+4;}
  function resize(){width=innerWidth;height=innerHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
  addEventListener('resize',resize);resize();
  function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
  function line(c,points,color,w){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
  function horse(c,x,y,coat,dir,step,moving,jump=0,rider=null,scale=1,saddle=null){
    c.save();c.translate(x,y);c.scale(scale,scale);ellipse(c,0,6,33,11,'#35573924');c.translate(0,-jump);c.scale(Math.cos(dir)<0?-1:1,1);
    const stride=Math.sin(step)*moving*10;
    line(c,[[-22,-15],[-26+stride,7],[-22+stride,8]],coat.mane,5);line(c,[[15,-14],[20-stride,8],[25-stride,8]],coat.mane,5);
    line(c,[[-28,-26],[-40,-20],[-44,-8+Math.sin(step)*4]],coat.mane,7);
    ellipse(c,-2,-24,30,16,coat.color);line(c,[[-17,-15],[-18-stride,12],[-13-stride,12]],coat.color,6);line(c,[[22,-19],[28+stride,10],[33+stride,10]],coat.color,6);
    line(c,[[17,-25],[26,-49],[35,-50]],coat.color,17);ellipse(c,35,-48,15,10,coat.color);ellipse(c,45,-45,7,7,coat.color);
    line(c,[[25,-49],[24,-63],[29,-56]],coat.color,5);line(c,[[34,-53],[35,-65],[39,-55]],coat.color,4);
    line(c,[[22,-53],[17,-43],[15,-34]],coat.mane,7);ellipse(c,39,-50,2,2,'#303b33');ellipse(c,49,-44,1.5,1.5,'#7d8170');
    if(coat.spots){for(const [sx,sy,rx,ry] of [[-20,-28,6,7],[-3,-19,7,5],[12,-29,6,6],[28,-47,4,5],[-10,-34,4,3]])ellipse(c,sx,sy,rx,ry,'#41443b');}
    if(coat.id==='golden'){for(const [sx,sy,rx,ry] of [[-18,-28,2.5,2.5],[-4,-20,2,1.6],[12,-27,2.2,2.2],[24,-46,1.8,1.8],[-12,-34,1.5,1.5]])ellipse(c,sx,sy,rx,ry,'#fff7cf');}
    if(coat.pattern==='galaxy'){const cs=['#ffffff','#ffe9a8','#ffc2e0','#bfe7ff'];for(let i=0;i<12;i++){const sx=-25+i*5,sy=-34+((i*7)%16)-4;ellipse(c,sx,sy,1.4+(i%3)*.5,1.4+(i%2)*.6,cs[i%cs.length]);}}
    if(coat.pattern==='rainbow'){const cs=['#ff8fa3','#ffd166','#8bd3ff','#9be7a8','#c9a7ff','#ffffff'];for(let i=0;i<13;i++){const sx=-25+i*4.6,sy=-34+((i*5)%16)-4;ellipse(c,sx,sy,1.6,1.6,cs[i%cs.length]);}}
    if(saddle&&saddle.id!=='none'){
      const pad=saddle.pad||'#d9c39a',leather=saddle.color||'#8a5a33',trim=saddle.trim||'#c9a15d';
      ellipse(c,-4,-34,28,9,pad);
      ellipse(c,-4,-36,22,8,leather);
      if(saddle.style==='rainbow'){const cols=['#d88aa0','#dcc078','#8bb9c9','#a292c9'];for(let i=0;i<4;i++)line(c,[[-24+i*12,-39],[-20+i*12,-31]],cols[i],3);}
      if(saddle.style==='royal'){line(c,[[-25,-38],[19,-38]],trim,2);}
      ellipse(c,-25,-38,6,5,leather);ellipse(c,19,-38,6,4,leather);
      if(saddle.style==='western')ellipse(c,24,-41,3,5,trim);
      if(saddle.style==='trail'){ellipse(c,-31,-29,7,6,trim);ellipse(c,-31,-29,4,3,leather);}
      line(c,[[6,-34],[8,-22]],trim,2);ellipse(c,8,-20,3,3,'#9a9a90');
      line(c,[[-12,-34],[-14,-22]],trim,2);ellipse(c,-14,-20,3,3,'#9a9a90');
    }
    const riderList=Array.isArray(rider)?rider:(rider?[rider]:[]);
    const drawRider=(p,dx,dy)=>{ellipse(c,-1+dx,-25+dy,16,5,'#8e6850');line(c,[[-4+dx,-36+dy],[4+dx,-19+dy],[6+dx,-12+dy]],'#3d5260',5);line(c,[[-4+dx,-35+dy],[-2+dx,-54+dy]],p.color,12);ellipse(c,-1+dx,-64+dy,7,8,'#e1bb92');ellipse(c,-1+dx,-70+dy,10,3,'#655a44');line(c,[[2+dx,-48+dy],[13+dx,-37+dy],[25+dx,-39+dy]],'#e1bb92',3);line(c,[[13+dx,-37+dy],[35+dx,-43+dy]],'#876747',1);};
    if(riderList[1])drawRider(riderList[1],-18,-2);
    if(riderList[0])drawRider(riderList[0],0,0);
    c.restore();
  }
  function person(c,p){c.save();c.translate(p.x,p.y);ellipse(c,0,4,10,4,'#35573924');line(c,[[-3,-11],[-5,2]],'#52605c',4);line(c,[[3,-11],[5,2]],'#52605c',4);line(c,[[0,-14],[0,-28]],p.color,12);line(c,[[-6,-24],[-9,-12]],'#d9b58c',3);line(c,[[6,-24],[9,-12]],'#d9b58c',3);ellipse(c,0,-38,7,8,'#e1bb92');ellipse(c,0,-44,10,3,'#806e4a');c.restore();}
  function animal(c,a){
    c.save();c.translate(a.x,a.y);ellipse(c,0,3,15,5,'#3557391c');c.scale(Math.cos(a.dir)<0?-1:1,1);const bob=Math.sin(a.step)*2;
    if(a.type==='bird'){c.translate(0,-30-bob);line(c,[[-12,-Math.sin(a.step)*9],[0,0],[12,-Math.sin(a.step)*9]],'#526e72',3);ellipse(c,0,0,5,3,'#e9e3b9');}
    else if(a.type==='snake'){c.strokeStyle='#819352';c.lineWidth=5;c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(-8,-10,0,10,10,0);c.stroke();ellipse(c,12,-1,5,3,'#92a062');ellipse(c,14,-2,1,1,'#314936');}
    else if(a.type==='frog'){ellipse(c,0,-2-bob,8,5,'#70a16b');ellipse(c,-6,1,5,3,'#66965a');ellipse(c,6,1,5,3,'#66965a');ellipse(c,5,-7-bob,3,3,'#9ebd6b');ellipse(c,6,-8-bob,1,1,'#324f3d');}
    else{const bear=a.type==='bear',deer=a.type==='deer',rabbit=a.type==='rabbit';const color=bear?'#806b53':deer?'#ba9361':rabbit?'#ded8bf':'#939b96';const size=bear?1.3:rabbit?.65:1;
      c.scale(size,size);for(const lx of [-11,10])line(c,[[lx,-9],[lx+Math.sin(a.step+lx)*3,3]],color,5);
      ellipse(c,0,-13,19,11,color);ellipse(c,17,-20,deer?7:9,deer?13:8,color);ellipse(c,24,-18,6,4,color);
      if(rabbit){ellipse(c,15,-33,3,10,color);ellipse(c,22,-32,3,9,color);ellipse(c,-18,-13,5,5,'#f3efdf');}
      else if(bear){ellipse(c,13,-28,4,4,color);ellipse(c,22,-28,4,4,color);}
      else{line(c,[[12,-24],[11,-33],[18,-26]],color,4);line(c,[[-16,-15],[-28,-20]],color,5);}
      if(deer){line(c,[[17,-29],[15,-41],[10,-44]],'#7b6b4e',2);line(c,[[15,-37],[21,-43]],'#7b6b4e',2);}ellipse(c,21,-22,1.5,1.5,'#314334');
    }c.restore();
  }
  function tree(c,t){const {x,y,size:s,shade}=t;ellipse(c,x+6,y+4,s*.65,s*.24,'#345f3820');line(c,[[x,y],[x,y-s*.8]],'#8d8059',s*.13);const colors=['#527e58','#658f5c','#779b62'];ellipse(c,x-s*.25,y-s*.85,s*.5,s*.5,colors[shade]);ellipse(c,x+s*.3,y-s*.9,s*.5,s*.5,colors[shade]);ellipse(c,x,y-s*1.25,s*.55,s*.5,colors[shade]);ellipse(c,x-s*.16,y-s*1.45,s*.26,s*.19,'#a3b77a35');}
  function label(text,x,y,size=13){ctx.font=`italic ${size}px Georgia`;ctx.textAlign='center';ctx.fillStyle='#466b508a';ctx.fillText(text,x,y);}
  function cottage(x,y){ctx.fillStyle='#d6c89c';ctx.fillRect(x-45,y-55,90,60);ctx.fillStyle='#a46f57';ctx.beginPath();ctx.moveTo(x-55,y-54);ctx.lineTo(x,y-105);ctx.lineTo(x+55,y-54);ctx.fill();ctx.fillStyle='#696e51';ctx.fillRect(x-9,y-29,18,34);ctx.fillStyle='#e9e2b9';ctx.fillRect(x-32,y-37,15,16);ctx.fillRect(x+18,y-37,15,16);ctx.fillStyle='#b48766';ctx.fillRect(x+28,y-96,10,30);}
  function terrain(){
    ctx.fillStyle='#a4be84';ctx.fillRect(0,0,W,H);
    for(let i=0;i<22;i++)ellipse(ctx,350+(i*347)%2200,200+(i*241)%1800,170+(i%3)*60,95,'#b6cc922e');
    ctx.strokeStyle='#d3cc9b';ctx.lineWidth=55;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(750,1700);ctx.bezierCurveTo(750,1300,1390,1460,1280,1120);ctx.bezierCurveTo(1160,700,1640,920,1920,815);ctx.stroke();
    ctx.lineWidth=32;ctx.beginPath();ctx.moveTo(1250,1160);ctx.bezierCurveTo(1000,1050,660,1100,220,1090);ctx.stroke();
    ctx.strokeStyle='#c5c495';ctx.lineWidth=40;ctx.beginPath();ctx.ellipse(1920,570,350,245,0,0,TAU);ctx.stroke();
    ctx.lineWidth=116;ctx.strokeStyle='#87b7ac';ctx.beginPath();for(let y=-30;y<H+40;y+=20){const x=riverX(y);y===-30?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();ctx.lineWidth=86;ctx.strokeStyle='#99c9bb';ctx.stroke();
    for(let y=0;y<H;y+=85){const x=riverX(y);line(ctx,[[x-20+Math.sin(time+y)*5,y],[x+10,y]],'#d5e5cc65',2);}
    const bx=riverX(1090);ctx.fillStyle='#ad936a';ctx.fillRect(bx-90,1040,180,100);for(let x=bx-85;x<bx+90;x+=15)line(ctx,[[x,1043],[x,1137]],'#ceb58a',10);line(ctx,[[bx-95,1042],[bx+95,1042]],'#8d7757',5);line(ctx,[[bx-95,1138],[bx+95,1138]],'#8d7757',5);
    for(const f of flowers){if(inRiver(f.x,f.y))continue;ctx.fillStyle=['#e9deb1','#f4eee0','#d2a6af','#acacd0','#cad58b'][f.c];ctx.fillRect(f.x,f.y,f.s+1,f.s+1);if(f.c===1){ctx.fillStyle='#d6bd70';ctx.fillRect(f.x+1,f.y+1,1,1);}}
    for(const s of stones)if(!inRiver(s.x,s.y))ellipse(ctx,s.x,s.y,s.s,s.s*.6,'#899b7a');
    ellipse(ctx,2070,1440,142,91,'#8cab8a');ellipse(ctx,2070,1435,130,81,'#90bdb0');ellipse(ctx,2060,1425,100,60,'#a3cbbb');
    for(let i=0;i<8;i++){const a=i*2.3;ellipse(ctx,2070+Math.cos(a)*100,1435+Math.sin(a)*60,9,4,'#719870');}
    cottage(790,1600);cottage(950,1650);
    for(const home of homes){ctx.fillStyle='#c7bb95';ctx.fillRect(home.x-12,home.y+30,24,95);cottage(home.x,home.y+35);label(home.name+"’s home",home.x,home.y-85,12);for(const side of [-1,1]){ellipse(ctx,home.x+side*43,home.y+48,13,7,'#6f8a58');ellipse(ctx,home.x+side*44,home.y+44,3,3,home.color);}}
    for(let i=0;i<9;i++){const x=650+i*48;line(ctx,[[x,1740],[x,1715]],'#ece4bb',5);if(i<8)line(ctx,[[x,1725],[x+48,1725]],'#ece4bb',4);}
    label('Clover Cottage',865,1780,18);label('The wandering woods',1050,400,22);label('Willow water',2070,1560,18);label('Wildflower meadow',1450,1530,23);label('MEADOW DASH',1920,550,17);label('a friendly race for every creature',1920,575,12);
    const start=checkpoints[0];ellipse(ctx,start.x,start.y,58,30,'#f1da8d40');ctx.strokeStyle='#f7e9ab';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(start.x,start.y,52+Math.sin(time*2)*3,27,0,0,TAU);ctx.stroke();
    for(let i=0;i<8;i++){const p=checkpoints[i],active=race&&i===race.next;line(ctx,[[p.x-20,p.y],[p.x-20,p.y-45]],'#8a805d',3);ctx.fillStyle=active?'#fff4a7':i===0?'#d6ae62':'#f2ead1';ctx.beginPath();ctx.moveTo(p.x-20,p.y-45);ctx.lineTo(p.x+3,p.y-38);ctx.lineTo(p.x-20,p.y-30);ctx.fill();if(active){ctx.strokeStyle='#fff2a5';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y,45,25,0,0,TAU);ctx.stroke();}}
    if(!race)label('Step into the ring to race',1920,875,14);
    for(const p of pickups){if(p.taken)continue;const bob=Math.sin(time*2+p.phase)*3;ellipse(ctx,p.x,p.y,9,4,'#64804a20');ellipse(ctx,p.x,p.y-13+bob,6,8,'#d7af51');ellipse(ctx,p.x-1,p.y-14+bob,3,5,'#f8df8c');}
    ctx.strokeStyle='#749c63';ctx.lineWidth=30;ctx.strokeRect(12,12,W-24,H-24);
  }
  let pointer=null;
  let valley3D=null;
  function update(dt){
    time+=dt;if(time>toastUntil)$('toast').classList.remove('show');
    const paused=$('welcome').open||$('shop').open||$('quiz').open||!started;
    if(!paused){
      let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
      if(pointer){dx=pointer.x-width/2;dy=pointer.y-height/2;if(Math.hypot(dx,dy)<20)dx=dy=0;}
      const length=Math.hypot(dx,dy);player.moving=length?1:0;
      if(length&&!(race&&race.countdown>0)){dx/=length;dy/=length;const speed=player.jump>0&&player.runningJump?300:keys.has('shift')?265:150,nx=Math.max(40,Math.min(W-40,player.x+dx*speed*dt)),ny=Math.max(70,Math.min(H-40,player.y+dy*speed*dt));const leaping=player.jump>0&&player.runningJump;if(!inHome(nx,player.y)&&(leaping||!inRiver(nx,player.y)))player.x=nx;if(!inHome(player.x,ny)&&(leaping||!inRiver(player.x,ny)))player.y=ny;player.dir=Math.atan2(dy,dx);player.step+=dt*(speed/20);explored+=dt;if(explored>12)goal('explore');}
      if(player.jump>0){player.jump=Math.max(0,player.jump-dt/player.jumpDuration);if(player.jump===0){if(inRiver(player.x,player.y)){player.x=player.safeX;player.y=player.safeY;toast('Almost! Gallop toward the bank, then press Space to clear the river.');}player.runningJump=false;}}
      if(!inRiver(player.x,player.y)){player.safeX=player.x;player.safeY=player.y;}
      for(const p of people){p.cooldown=Math.max(0,p.cooldown-dt);if(player.riders.length<2&&p.cooldown===0&&!player.riders.includes(p)&&distance(player,p)<48){player.riders.push(p);goal('rider');toast(player.riders.length===1?'A new friend! Find one more friend to ride too, or press E to let them off.':'Two friends are riding with you! Press E to let one off.');}}
      for(const p of pickups)if(!p.taken&&distance(p,player)<32){p.taken=true;state.coins+=10;save();toast('+10 coins · A little meadow treasure!');}
      if(!race&&time>raceCooldown&&distance(player,checkpoints[0])<42)startRace();
      if(race)updateRace(dt);
    }else player.moving=0;
    for(const a of animals){a.timer-=dt;if(a.timer<0){a.dir+=(rand()-.5)*2;a.timer=2+rand()*4;}const nx=a.x+Math.cos(a.dir)*a.speed*dt,ny=a.y+Math.sin(a.dir)*a.speed*dt;if(nx<620||nx>W-70||ny<120||ny>H-80||inRiver(nx,ny))a.dir+=Math.PI;else{a.x=nx;a.y=ny;}a.step+=dt*5;}
    camera.x+=(player.x-camera.x)*Math.min(1,dt*5);camera.y+=(player.y-camera.y)*Math.min(1,dt*5);
    const nearHome=homes.find(h=>Math.hypot(player.x-h.x,player.y-h.y)<135);let nearby='';if(player.riders.length===2)nearby='♡ Two quiet friends are riding with you · E to let one off';else if(player.riders.length===1)nearby='♡ A quiet friend is riding with you · Find one more friend to ride too · E to let them off';else if(people.some(p=>p.cooldown<=0&&distance(player,p)<150))nearby='♡ Walk up to a person to give them a ride';else if(distance(player,checkpoints[0])<180&&!race)nearby='⚑ Step into the golden ring to race · Hold Shift to gallop';else if(nearHome)nearby=nearHome.name+'’s home · A little cottage in the valley';else if(inRiver(player.x+65,player.y)||inRiver(player.x-65,player.y))nearby='Hold Shift to gallop, then Space to jump over the river!';
    $('nearby').hidden=!nearby||paused||!!race;$('nearby').textContent=nearby;
  }
  function startRace(){race={countdown:3.2,elapsed:0,next:1,passed:0,opponents:[{type:'deer',speed:206,t:0},{type:'wolf',speed:220,t:-.08},{type:'rabbit',speed:190,t:-.14}]};$('race-hud').hidden=false;goal('race');toast('A friendly race! Follow the flags. Shift to gallop.');}
  function updateRace(dt){
    if(race.countdown>0){race.countdown-=dt;$('race-status').textContent=Math.ceil(Math.max(0,race.countdown))||'Go!';return;}
    race.elapsed+=dt;$('race-status').textContent=race.elapsed.toFixed(1)+' seconds';$('race-progress').textContent=`Flag ${race.passed+1} of 8 · Shift to gallop`;
    for(const a of race.opponents)a.t+=dt*a.speed/1900;
    if(distance(player,checkpoints[race.next])<70){race.passed++;if(race.passed===8){const rank=1+race.opponents.filter(a=>a.t>=1).length,reward=rank===1?100:50;state.coins+=reward;save();toast(`${rank===1?'First place!':'Lovely race!'} +${reward} coins · ${race.elapsed.toFixed(1)} seconds`);race=null;raceCooldown=time+12;$('race-hud').hidden=true;}else race.next=(race.next+1)%8;}
  }
  function drawMap(){mc.fillStyle='#c4d0a6';mc.fillRect(0,0,170,128);mc.save();mc.scale(170/W,128/H);mc.lineWidth=100;mc.strokeStyle='#8bb9af';mc.beginPath();for(let y=0;y<=H;y+=50){if(y===0)mc.moveTo(riverX(y),y);else mc.lineTo(riverX(y),y);}mc.stroke();for(const t of trees)ellipse(mc,t.x,t.y,38,38,'#799b67');for(const h of homes){mc.fillStyle=h.roof;mc.fillRect(h.x-45,h.y-35,90,70);}mc.strokeStyle='#e9dfb4';mc.lineWidth=40;mc.beginPath();mc.ellipse(1920,570,350,245,0,0,TAU);mc.stroke();ellipse(mc,2070,1440,140,90,'#8bb9af');mc.fillStyle='#b38f68';mc.fillRect(740,1540,100,80);mc.fillRect(900,1590,100,80);mc.restore();const px=player.x/W*170,py=player.y/H*128;ellipse(mc,px,py,7,7,'#fbf7dc');ellipse(mc,px,py,4,4,'#365e48');}
  function render(){
    if(valley3D){valley3D.render({player,coat:coats.find(c=>c.id===state.coat),saddle:saddles.find(s=>s.id===state.saddle),time,race,width,height,camera});drawMap();return;}
    ctx.clearRect(0,0,width,height);const zoom=Math.min(1.3,Math.max(.75,width/1300));ctx.save();ctx.translate(width/2,height/2);ctx.scale(zoom,zoom);ctx.translate(-camera.x,-camera.y);terrain();
    const entities=[...trees.map(t=>({y:t.y,draw:()=>tree(ctx,t)})),...animals.map(a=>({y:a.y,draw:()=>animal(ctx,a)})),...people.filter(p=>!player.riders.includes(p)).map(p=>({y:p.y,draw:()=>person(ctx,p)})),{y:player.y,draw:()=>horse(ctx,player.x,player.y,coats.find(c=>c.id===state.coat),player.dir,player.step,player.moving,Math.sin(player.jump*Math.PI)*32,player.riders,1,saddles.find(s=>s.id===state.saddle))}];
    if(race)for(const a of race.opponents){const angle=Math.PI/2+Math.min(a.t,1)*TAU,op={...a,x:1920+350*Math.cos(angle),y:570+245*Math.sin(angle),dir:angle+Math.PI/2,step:time*9};entities.push({y:op.y,draw:()=>animal(ctx,op)});}
    entities.sort((a,b)=>a.y-b.y);for(const e of entities)e.draw();for(let i=0;i<18;i++){const x=(i*179+time*9)%W,y=(i*277+Math.sin(time+i)*12)%H;ellipse(ctx,x,y,2,1,'#fff2c58c');}
    ctx.restore();const vignette=ctx.createRadialGradient(width/2,height/2,Math.min(width,height)*.25,width/2,height/2,width*.8);vignette.addColorStop(0,'#e7edc500');vignette.addColorStop(1,'#294e3020');ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);drawMap();
  }
  function frame(now){const dt=Math.min((now-last)/1000||0,.05);last=now;update(dt);render();requestAnimationFrame(frame);}
  let shopTab='coats';
  function showShop(){keys.clear();pointer=null;buildShop();$('shop').showModal();}
  function syncShopTab(){
    $('coats').hidden=shopTab!=='coats';$('saddles').hidden=shopTab!=='saddles';
    const selectTab=(id,on)=>{const el=$(id);el.className='shop-tab'+(on?' active':'');if(el.setAttribute)el.setAttribute('aria-selected',on?'true':'false');};
    selectTab('tab-coats',shopTab==='coats');selectTab('tab-saddles',shopTab==='saddles');
    $('shop-title').textContent=shopTab==='coats'?'The coat collection':'The saddle collection';
    $('shop-copy').textContent=shopTab==='coats'?'A different coat. The same wild heart.':'A different saddle for every adventure.';
  }
  function buildShop(){buildCoats();buildSaddles();syncShopTab();}
  function buildCoats(){
    const grid=$('coats');grid.replaceChildren();const currentSaddle=saddles.find(s=>s.id===state.saddle);
    for(const coat of coats){
      const locked=!!coat.quizReward&&(state.quizLevel||0)<coat.tier,owned=state.owned.includes(coat.id),equipped=state.coat===coat.id;
      const mystery=locked&&!!coat.surprise;
      const card=document.createElement('article');card.className='coat-card'+(locked?' locked':'')+(mystery?' mystery':'');
      const preview=document.createElement('canvas');preview.width=260;preview.height=150;
      const previewCoat=mystery?{...coat,color:'#b9c1b9',mane:'#9aa39a',spots:false,pattern:null}:coat;
      const pc=preview.getContext('2d');horse(pc,120,115,previewCoat,0,0,0,0,null,1.55,currentSaddle);
      if(mystery){pc.font='bold 54px Georgia,serif';pc.fillStyle='#607757';pc.textAlign='center';pc.fillText('?',130,102);}
      const title=document.createElement('h3');title.textContent=mystery?'??? Surprise Coat':coat.name;
      const description=document.createElement('p');
      description.textContent=mystery?'Finish the quiz to reveal this surprise coat!':locked?`Pass all 10 questions in quiz round ${coat.tier} to unlock.`:coat.description;
      const button=document.createElement('button');
      button.textContent=mystery?'Locked · Surprise':locked?`Locked · Pass round ${coat.tier}`:equipped?'Wearing this ♡':owned?'Wear this coat':`✦ ${coat.price} coins · Buy`;
      button.className=equipped?'equipped':'';button.disabled=locked||equipped||(!owned&&state.coins<coat.price);
      button.addEventListener('click',()=>{if(locked)return;if(!state.owned.includes(coat.id)){if(state.coins<coat.price)return;state.coins-=coat.price;state.owned.push(coat.id);}state.coat=coat.id;save();buildShop();toast(`${coat.name} · Your new adventure look`);});
      card.append(preview,title,description,button);grid.append(card);
    }
  }
  function buildSaddles(){const grid=$('saddles');grid.replaceChildren();const currentCoat=coats.find(c=>c.id===state.coat);for(const saddle of saddles){const owned=state.saddleOwned.includes(saddle.id),equipped=state.saddle===saddle.id;const card=document.createElement('article');card.className='coat-card';const preview=document.createElement('canvas');preview.width=260;preview.height=150;horse(preview.getContext('2d'),120,115,currentCoat,0,0,0,0,null,1.55,saddle);const title=document.createElement('h3');title.textContent=saddle.name;const description=document.createElement('p');description.textContent=saddle.description;const button=document.createElement('button');button.textContent=equipped?(saddle.id==='none'?'Riding bareback ♡':'Wearing this ♡'):saddle.id==='none'?'Wear no saddle':owned?'Wear this saddle':`✦ ${saddle.price} coins · Buy`;button.className=equipped?'equipped':'';button.disabled=equipped||(!owned&&state.coins<saddle.price);button.addEventListener('click',()=>{if(!state.saddleOwned.includes(saddle.id)){if(state.coins<saddle.price)return;state.coins-=saddle.price;state.saddleOwned.push(saddle.id);}state.saddle=saddle.id;save();buildShop();toast(`${saddle.name} · Your new saddle`);});card.append(preview,title,description,button);grid.append(card);}}
  let quizRound=0,quizIndex=0,quizScore=0,quizFinished=false,quizSurprise=false;
  function showQuiz(){
    keys.clear();pointer=null;if($('quiz').open)$('quiz').close();
    const level=state.quizLevel||0;quizSurprise=level>=quizRounds.length;
    quizRound=quizSurprise?(level-quizRounds.length)%quizRounds.length:Math.min(level,quizRounds.length-1);
    quizIndex=0;quizScore=0;quizFinished=false;renderQuiz();$('quiz').showModal();
  }
  function renderQuiz(){
    const qs=quizRounds[quizRound].questions,q=qs[quizIndex];let note;
    if(quizSurprise){
      const n=Math.max(1,(state.quizLevel||0)-quizRounds.length+1);makeSurpriseCoat(n);
      $('quiz-heading').textContent=`Surprise Round ${n}: ???`;note='Get all 10 right to reveal a surprise coat!';
    }else{
      const reward=coats.find(c=>c.id===quizRounds[quizRound].reward);
      $('quiz-heading').textContent=`Round ${quizRound+1} of ${quizRounds.length}: ${reward.name}`;
      note=`Get all 10 right to unlock the ${reward.name} coat.`;
    }
    $('quiz-count').textContent=`Question ${quizIndex+1} of ${qs.length}`;
    $('quiz-bar').max=qs.length;$('quiz-bar').value=quizIndex;$('quiz-question').textContent=q.q;$('quiz-feedback').textContent='';
    $('quiz-next').hidden=true;$('quiz-restart').hidden=true;$('quiz-note').hidden=false;$('quiz-note').textContent=note;
    const wrap=$('quiz-choices');wrap.replaceChildren();
    q.choices.forEach((text,i)=>{const b=document.createElement('button');b.className='quiz-choice';b.textContent=text;b.addEventListener('click',()=>answerQuiz(i,b));wrap.append(b);});
  }
  function answerQuiz(choice,button){
    if(quizFinished)return;
    const qs=quizRounds[quizRound].questions,q=qs[quizIndex],correct=choice===q.answer;
    if(correct)quizScore++;
    const choices=$('quiz-choices').children;
    for(const b of choices)b.disabled=true;
    if(button)button.className='quiz-choice '+(correct?'correct':'wrong');
    if(!correct&&choices[q.answer])choices[q.answer].className='quiz-choice correct';
    $('quiz-feedback').textContent=correct?'That’s right!':`Not quite — the answer is “${q.choices[q.answer]}”.`;
    if(quizIndex===qs.length-1)finishQuiz();else $('quiz-next').hidden=false;
  }
  function finishQuiz(){
    quizFinished=true;$('quiz-next').hidden=true;
    const qs=quizRounds[quizRound].questions,all=quizScore===qs.length;
    if(all){
      if(quizSurprise){
        const n=Math.max(1,(state.quizLevel||0)-quizRounds.length+1),reward=makeSurpriseCoat(n);
        state.quizLevel=(state.quizLevel||0)+1;state.quizPassed=true;if(!state.owned.includes(reward.id))state.owned.push(reward.id);
        ensureSurpriseCoats();save();toast(`Surprise! The ${reward.name} coat is unlocked!`);
        $('quiz-feedback').textContent=`Surprise! 10/10 — you unlocked the ${reward.name} coat!`;
        $('quiz-note').hidden=false;$('quiz-note').textContent='Another surprise coat is waiting! Tap Quiz again to reveal the next one.';
      }else{
        const round=quizRounds[quizRound],reward=coats.find(c=>c.id===round.reward);
        if((state.quizLevel||0)<=quizRound){
          state.quizLevel=(state.quizLevel||0)+1;if(!state.owned.includes(round.reward))state.owned.push(round.reward);
          state.quizPassed=state.quizLevel>=1;save();toast(`Perfect! The ${reward.name} coat is unlocked!`);
          $('quiz-feedback').textContent=`Perfect! ${quizScore}/${qs.length} — the ${reward.name} coat is yours!`;
        }else{
          $('quiz-feedback').textContent=`Perfect! ${quizScore}/${qs.length} again — you already have the ${reward.name} coat.`;
        }
        $('quiz-note').hidden=false;
        $('quiz-note').textContent=state.quizLevel<quizRounds.length
          ?`Next round: ${coats.find(c=>c.id===quizRounds[state.quizLevel].reward).name} — fun new questions await! Tap Quiz when you are ready.`
          :'All 3 rounds done! Surprise coats are waiting — tap Quiz to reveal the next one.';
      }
    }else{
      $('quiz-feedback').textContent=`You got ${quizScore}/${qs.length}. Get all 10 right to ${quizSurprise?'reveal the surprise coat':'unlock the '+coats.find(c=>c.id===quizRounds[quizRound].reward).name+' coat'}.`;
      $('quiz-restart').hidden=false;
    }
  }
  function nextQuiz(){const qs=quizRounds[quizRound].questions;if(quizIndex<qs.length-1){quizIndex++;renderQuiz();}}
  function restartQuiz(){quizIndex=0;quizScore=0;quizFinished=false;renderQuiz();}
  function play(){if($('welcome').open)$('welcome').close();started=true;keys.clear();canvas.focus();}
  $('play').onclick=play;$('close-welcome').onclick=play;$('welcome').addEventListener('cancel',()=>{started=true;});$('help').onclick=()=>{keys.clear();pointer=null;$('welcome').showModal();};$('open-shop').onclick=showShop;$('fence-jump').addEventListener('click',()=>{canvas.focus();jump(true);});$('tab-coats').addEventListener('click',()=>{shopTab='coats';syncShopTab();});$('tab-saddles').addEventListener('click',()=>{shopTab='saddles';syncShopTab();});$('open-quiz').addEventListener('click',showQuiz);$('quiz-next').addEventListener('click',nextQuiz);$('quiz-restart').addEventListener('click',restartQuiz);$('close-quiz').addEventListener('click',()=>$('quiz').close());$('quiz').addEventListener('close',()=>canvas.focus());$('close-shop').onclick=()=>$('shop').close();
  for(const id of ['shop','welcome'])$(id).addEventListener('close',()=>canvas.focus());
  function jump(forceRunning){if(player.jump!==0||(race&&race.countdown>0))return;player.runningJump=(forceRunning||keys.has('shift'))&&!!player.moving;player.jumpDuration=player.runningJump?.85:.48;player.jump=1;}
  addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','BUTTON'].includes(document.activeElement.tagName))return;const key=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key))e.preventDefault();if($('welcome').open||$('shop').open||$('quiz').open)return;keys.add(key);if(e.repeat)return;if(key===' ')jump(false);if(key==='e'&&player.riders.length){const p=player.riders.pop();p.x=Math.max(40,player.x-55);p.y=Math.min(H-40,player.y+30);p.cooldown=7;toast(player.riders.length?'A lovely ride! One friend is still riding with you.':'A lovely little ride. See you down the trail!');}if(key==='c')showShop();});
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();pointer=null;});document.addEventListener('visibilitychange',()=>{keys.clear();pointer=null;});
  canvas.addEventListener('pointerdown',e=>{if(!started)return;canvas.focus();canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY};});canvas.addEventListener('pointermove',e=>{if(pointer)pointer={x:e.clientX,y:e.clientY};});
  function clearPointer(){pointer=null;}canvas.addEventListener('pointerup',clearPointer);canvas.addEventListener('pointercancel',clearPointer);canvas.addEventListener('lostpointercapture',clearPointer);
  if(typeof window!=='undefined'&&location.protocol!=='file:'){
    import('./renderer.js').then(({createValleyRenderer})=>{
      const view=document.createElement('canvas');view.className='scene-canvas';view.setAttribute('aria-hidden','true');
      try{valley3D=createValleyRenderer(view,{trees,stones,animals,people,homes,pickups,checkpoints,coats,width:W,height:H,input:canvas});canvas.before(view);canvas.style.opacity='0';document.body.dataset.graphics='3d';}
      catch(error){view.remove();console.warn('3D graphics unavailable; using the illustrated valley.',error);}
    }).catch(error=>console.warn('Using the illustrated valley.',error));
  }
  updateUI();$('welcome').showModal();requestAnimationFrame(frame);
})();
