'use strict';
// The care game has its own save and never spends the exploration game's coins.
globalThis.HorseCare = (() => {
  const colors=['rose','lavender','blue','gold'];
  function create(saved={}){
    saved=saved&&typeof saved==='object'?saved:{};
    const state={name:'Daisy',feed:0,water:0,brush:0,soap:0,rinse:0,mane:'loose',tail:'loose',bow:'none',bowColor:'rose',coat:'spots',finished:false};
    for(const key of ['feed','water','brush','soap','rinse'])state[key]=Math.max(0,Math.min(100,Number(saved[key])||0));
    for(const key of ['mane','tail'])if(['loose','braided'].includes(saved[key]))state[key]=saved[key];
    if(['none','mane','tail','both'].includes(saved.bow))state.bow=saved.bow;
    if(colors.includes(saved.bowColor))state.bowColor=saved.bowColor;
    if(globalThis.HorseCatalog?.names.includes(saved.name))state.name=saved.name;
    if(['spots','chestnut','black','palomino','gray','rose',...(globalThis.HorseCatalog?.extra.map(c=>c.id)||[])].includes(saved.coat))state.coat=saved.coat;
    // A later washing step cannot be restored without its prerequisite.
    if(state.brush<100)state.soap=state.rinse=0;
    if(state.soap<100)state.rinse=0;
    state.finished=!!saved.finished;return state;
  }
  function styleDone(state){return state.mane==='braided'||state.tail==='braided'||state.bow!=='none';}
  function ready(state){return ['feed','water','brush','soap','rinse'].every(k=>state[k]===100)&&styleDone(state);}
  function use(state,tool){
    if(!['feed','water','brush','soap','rinse'].includes(tool))return {changed:false,message:'Choose a care tool first.'};
    if(tool==='soap'&&state.brush<100)return {changed:false,message:'Brush off the loose mud first, then add the bubbles.'};
    if(tool==='rinse'&&state.soap<100)return {changed:false,message:'Lather your horse with the sponge before rinsing.'};
    if(state[tool]===100)return {changed:false,message:{feed:'Your horse has enjoyed some hay.',water:'Fresh water is ready.',brush:'All brushed! Time for the soapy sponge.',soap:'Lovely bubbles! Now rinse them away.',rinse:'All clean! Time for braids and bows.'}[tool]};
    state[tool]=Math.min(100,state[tool]+(['feed','water'].includes(tool)?100:10));state.finished=false;
    return {changed:true,message:state[tool]===100?{feed:'A little hay, a happy horse.',water:'A fresh drink. Lovely!',brush:'Loose mud brushed away. Try the soapy sponge next.',soap:'All lathered! Switch to the shower to rinse.',rinse:'Sparkling clean. Make your mane and tail your own!'}[tool]:{brush:'Brush gently over the muddy coat.',soap:'Work the sponge over the coat. Look at those bubbles!',rinse:'Rinse the bubbles away.'}[tool]};
  }
  function style(state,key,value){
    if(state.rinse<100)return {changed:false,message:'Finish washing your horse, then open the styling collection.'};
    const valid=key==='bowColor'?colors:key==='bow'?['none','mane','tail','both']:['mane','tail'].includes(key)?['loose','braided']:[];
    if(!valid.includes(value))return {changed:false,message:'Choose a style from the collection.'};
    state[key]=value;state.finished=false;return {changed:true,message:'A lovely new look!'};
  }
  return {create,use,style,styleDone,ready,colors};
})();
