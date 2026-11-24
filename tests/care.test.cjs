const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../horse-catalog.js'),'utf8'),context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../care-state.js'),'utf8'),context);
const care=context.HorseCare;
function complete(state,tool){for(let i=0;i<10;i++)care.use(state,tool);}
test('a new horse needs care and cannot be styled before washing',()=>{const s=care.create();assert.equal(s.brush,0);assert.equal(care.ready(s),false);assert.equal(care.style(s,'mane','braided').changed,false);assert.equal(s.mane,'loose');});
test('washing requires brushing, lathering, and then rinsing in order',()=>{const s=care.create();assert.equal(care.use(s,'soap').changed,false);assert.equal(care.use(s,'rinse').changed,false);complete(s,'brush');assert.equal(s.brush,100);assert.equal(care.use(s,'rinse').changed,false);complete(s,'soap');complete(s,'rinse');assert.equal(s.rinse,100);});
test('feed and water complete once; repeated care never exceeds 100',()=>{const s=care.create();care.use(s,'feed');care.use(s,'water');assert.equal(s.feed,100);assert.equal(s.water,100);assert.equal(care.use(s,'feed').changed,false);complete(s,'brush');complete(s,'brush');assert.equal(s.brush,100);});
test('clean horse can wear separate mane and tail braids and bows of any available color',()=>{const s=care.create();for(const tool of ['feed','water','brush','soap','rinse'])complete(s,tool);assert.equal(care.ready(s),false);care.style(s,'mane','braided');care.style(s,'tail','braided');care.style(s,'bow','both');care.style(s,'bowColor','lavender');assert.equal(care.ready(s),true);const restored=care.create(JSON.parse(JSON.stringify(s)));assert.equal(restored.mane,'braided');assert.equal(restored.tail,'braided');assert.equal(restored.bow,'both');assert.equal(restored.bowColor,'lavender');assert.equal(care.ready(restored),true);});
test('invalid saved progress and unsupported styles are sanitized',()=>{const s=care.create({brush:-5,soap:100,rinse:100,mane:'impossible',bowColor:'invalid'});assert.equal(s.brush,0);assert.equal(s.soap,0);assert.equal(s.rinse,0);assert.equal(s.mane,'loose');assert.equal(s.bowColor,'rose');assert.equal(care.use(s,'invalid').changed,false);});

test('all requested horses and new types restore; feeding is mandatory',()=>{assert.equal(context.HorseCatalog.names.length,55);for(const name of context.HorseCatalog.names){const s=care.create({name,coat:'pinto',water:100,brush:100,soap:100,rinse:100,mane:'braided'});assert.equal(s.name,name);assert.equal(s.coat,'pinto');assert.equal(care.ready(s),false);care.use(s,'feed');assert.equal(care.ready(s),true);}});
