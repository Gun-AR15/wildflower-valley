const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../game.js'),'utf8');

// Run the real game loop with a small DOM/Canvas stand-in. Test access is injected
// in memory only; the browser build has no state-changing test API.
function game(saved){
  const elements=new Map(),events={},storage=new Map();
  if(saved!==undefined)storage.set('wildflower-valley',saved);
  const context=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
  function element(tag='DIV'){
    const listeners={};
    return {tagName:tag,open:false,hidden:false,children:[],classList:{toggle(){},add(){},remove(){}},
      getContext:()=>context,addEventListener:(name,fn)=>{listeners[name]=fn;},
      dispatch:(name,event={})=>listeners[name]?.(event),
      showModal(){this.open=true;},close(){this.open=false;listeners.close?.();},
      focus(){document.activeElement=this;},append(...children){this.children.push(...children);},replaceChildren(){this.children=[];},setPointerCapture(){}};
  }
  const document={getElementById:id=>{if(!elements.has(id))elements.set(id,element(id==='world'?'CANVAS':'DIV'));return elements.get(id);},createElement:tag=>element(tag.toUpperCase()),addEventListener(){},activeElement:{tagName:'BODY'}};
  const sandbox={document,innerWidth:1280,innerHeight:720,devicePixelRatio:1,console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},addEventListener:(name,fn)=>events[name]=fn,requestAnimationFrame:()=>{}};
  vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,'../horse-catalog.js'),'utf8'),sandbox);
  vm.runInContext(source.replace(/\}\)\(\);\s*$/, 'globalThis.gameTest={state,player,people,homes,pickups,keys,update,render,play,showShop,checkpoints,getRace:()=>race,showQuiz,quizRounds,coats};})();'),sandbox);
  const g=sandbox.gameTest;g.elements=elements;g.storage=storage;g.events=events;g.play();return g;
}
test('starts with 500 coins and a white horse with black spots; draws the world',()=>{const g=game();assert.equal(g.state.coins,500);assert.equal(g.state.coat,'spots');assert.deepEqual(Array.from(g.state.owned),['spots']);g.render();});
test('every resident has a distinct home and starts outside its front door',()=>{const g=game();assert.equal(g.homes.length,g.people.length);assert.equal(new Set(g.people.map(p=>p.home)).size,g.people.length);for(const p of g.people){assert.equal(p.x,p.home.x);assert.equal(p.y,p.home.y+90);assert.equal(p.name,p.home.name);}});
test('horses cannot walk or jump through cottage walls',()=>{const g=game(),h=g.homes[0];g.player.x=h.x;g.player.y=h.y+70;g.keys.add('w');for(let i=0;i<8;i++)g.update(.016);assert.ok(g.player.y>=h.y+48);g.keys.add('shift');g.events.keydown({key:' ',repeat:false,preventDefault(){}});for(let i=0;i<30;i++)g.update(.016);assert.ok(g.player.y>=h.y+48);});
test('diagonal movement is normalized and galloping is faster',()=>{const a=game(),b=game();const x=a.player.x,y=a.player.y;a.keys.add('d');a.update(1);b.keys.add('d');b.keys.add('s');b.update(1);assert.ok(Math.abs(Math.hypot(b.player.x-x,b.player.y-y)-150)<.01);assert.equal(a.player.x-x,150);const before=a.player.x;a.keys.add('shift');a.update(1);assert.equal(a.player.x-before,265);});
test('two riders can mount, E lets one off, and cooldown prevents immediate remount',()=>{
  const g=game(),p=g.people[0],q=g.people[1];
  g.player.x=p.x;g.player.y=p.y;g.update(.016);
  assert.equal(g.player.riders.length,1);assert.equal(g.player.riders[0],p);assert.ok(g.state.goals.rider);
  g.player.x=q.x;g.player.y=q.y;g.update(.016);
  assert.equal(g.player.riders.length,2);assert.equal(g.player.riders[1],q);
  const r=g.people[2];g.player.x=r.x;g.player.y=r.y;g.update(.016);
  assert.equal(g.player.riders.length,2);assert.ok(!g.player.riders.includes(r));
  g.events.keydown({key:'e',repeat:false,preventDefault(){}});
  assert.equal(g.player.riders.length,1);assert.equal(g.player.riders[0],p);
  g.events.keydown({key:'e',repeat:false,preventDefault(){}});
  assert.equal(g.player.riders.length,0);
  g.player.x=q.x;g.player.y=q.y;g.update(.016);
  assert.ok(!g.player.riders.includes(q));
  for(let i=0;i<500;i++)g.update(.016);
  g.update(.016);
  assert.ok(g.player.riders.includes(q));
});
test('coin pickups pay once per world visit',()=>{const g=game(),p=g.pickups[0];g.player.x=p.x;g.player.y=p.y;g.update(.016);const balance=g.state.coins;assert.ok(balance>=510);g.update(.016);assert.equal(g.state.coins,balance);});
test('race countdown freezes movement, eight ordered flags pay a reward once',()=>{const g=game();g.player.x=g.checkpoints[0].x;g.player.y=g.checkpoints[0].y;g.update(.01);assert.ok(g.getRace());const x=g.player.x;g.keys.add('d');g.update(.1);assert.equal(g.player.x,x);g.keys.clear();for(let i=0;i<40;i++)g.update(.1);const before=g.state.coins;for(const index of [1,2,3,4,5,6,7,0]){g.player.x=g.checkpoints[index].x;g.player.y=g.checkpoints[index].y;g.update(.016);}assert.equal(g.getRace(),null);assert.ok(g.state.coins>=before+100);const finish=g.state.coins;g.update(.016);assert.equal(g.state.coins,finish);});
test('shop purchases persist; owned coats equip for free; unaffordable coats are disabled',()=>{const g=game();g.showShop();let cards=g.elements.get('coats').children;cards[1].children[3].dispatch('click');assert.equal(g.state.coins,350);assert.equal(g.state.coat,'chestnut');cards=g.elements.get('coats').children;cards[5].children[3].dispatch('click');assert.equal(g.state.coins,0);cards=g.elements.get('coats').children;assert.equal(cards[2].children[3].disabled,true);cards[0].children[3].dispatch('click');assert.equal(g.state.coat,'spots');assert.equal(g.state.coins,0);const reload=game(g.storage.get('wildflower-valley'));assert.equal(reload.state.coins,0);assert.ok(reload.state.owned.includes('chestnut'));assert.equal(reload.state.coat,'spots');});
test('saddles can be bought, equipped, and saved separately from coats',()=>{
  const g=game();g.showShop();
  const grid=g.elements.get('saddles');
  assert.ok(grid.children.length>=5);
  assert.equal(g.state.saddle,'none');
  const before=g.state.coins;
  grid.children[1].children[3].dispatch('click');
  assert.equal(g.state.coins,before-120);
  assert.equal(g.state.saddle,'western');
  assert.ok(g.state.saddleOwned.includes('western'));
  assert.equal(g.state.coat,'spots');
  grid.children[1].children[3].dispatch('click');
  assert.equal(g.state.coins,before-120);
  const reload=game(g.storage.get('wildflower-valley'));
  assert.equal(reload.state.saddle,'western');
  assert.ok(reload.state.saddleOwned.includes('western'));
});
test('quiz rounds unlock fixed and endless surprise coats',()=>{
  const g=game();
  assert.equal(g.quizRounds.length,3);
  for(const r of g.quizRounds)assert.equal(r.questions.length,10);
  for(let round=0;round<3;round++){
    g.showQuiz();
    for(const q of g.quizRounds[round].questions){
      g.elements.get('quiz-choices').children[q.answer].dispatch('click');
      if(g.elements.get('quiz-next').hidden===false)g.elements.get('quiz-next').dispatch('click');
    }
    assert.equal(g.state.quizLevel,round+1);
    assert.ok(g.state.owned.includes(g.quizRounds[round].reward));
  }
  assert.equal(g.state.quizPassed,true);
  for(const id of ['golden','galaxy','aurora'])assert.ok(g.state.owned.includes(id));
  for(let s=1;s<=4;s++){
    g.showQuiz();
    assert.equal(g.elements.get('quiz-heading').textContent,'Surprise Round '+s+': ???');
    for(const q of g.quizRounds[(s-1)%3].questions){
      g.elements.get('quiz-choices').children[q.answer].dispatch('click');
      if(g.elements.get('quiz-next').hidden===false)g.elements.get('quiz-next').dispatch('click');
    }
    assert.equal(g.state.quizLevel,3+s);
    assert.ok(g.state.owned.includes('surprise-'+s));
    const sc=g.coats.find(c=>c.id==='surprise-'+s);
    assert.ok(sc&&sc.surprise===true&&sc.quizReward===true);
  }
  assert.equal(g.state.quizLevel,7);
  assert.equal(g.state.coat,'spots');
  const reload=game(g.storage.get('wildflower-valley'));
  assert.equal(reload.state.quizLevel,7);
  for(const id of ['golden','galaxy','aurora'])assert.ok(reload.state.owned.includes(id));
  for(let s=1;s<=4;s++)assert.ok(reload.state.owned.includes('surprise-'+s));
  reload.showShop();
  assert.ok(reload.elements.get('coats').children.some(c=>c.children[1].textContent==='??? Surprise Coat'));
});
test('corrupt storage recovers and world bounds contain movement',()=>{const g=game('{broken');assert.equal(g.state.coins,500);g.player.x=4180;g.keys.add('d');g.update(1);assert.equal(g.player.x,4160);const river=game();river.player.x=510;river.player.y=500;river.keys.add('a');river.update(.1);assert.equal(river.player.x,510);});

test('a galloping jump clears the river and lands on the opposite bank',()=>{
  const g=game(),river=440+Math.sin(500/260)*80;g.player.x=river+68;g.player.y=500;
  g.keys.add('a');g.keys.add('shift');g.update(.016);
  g.events.keydown({key:' ',repeat:false,preventDefault(){}});
  assert.equal(g.player.runningJump,true);
  for(let i=0;i<54;i++)g.update(.016);
  assert.equal(g.player.jump,0);assert.ok(g.player.x<river-52);
});
test('a walking jump cannot cross the river; stopping over water returns to a safe bank',()=>{
  const g=game(),river=440+Math.sin(500/260)*80;g.player.x=river+68;g.player.y=500;
  g.keys.add('a');g.update(.016);g.events.keydown({key:' ',repeat:false,preventDefault(){}});
  assert.equal(g.player.runningJump,false);for(let i=0;i<40;i++)g.update(.016);assert.ok(g.player.x>=river+52);
  g.keys.add('shift');g.update(.016);g.events.keydown({key:' ',repeat:false,preventDefault(){}});
  for(let i=0;i<10;i++)g.update(.016);g.keys.clear();for(let i=0;i<50;i++)g.update(.016);
  assert.equal(g.player.jump,0);assert.ok(g.player.x>=river+52);
});
