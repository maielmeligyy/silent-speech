// Run the static scripts in one browser-like global. No hardware or network APIs.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=file=>fs.readFileSync(__dirname+'/'+file);
const html=read('index.html').toString();
test('assets resolve under both static deployment roots and fit size limit',()=>{
  const paths=[...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(match=>match[1]);
  assert.equal(paths.length,6);
  paths.push('./index.html');
  for(const base of ['https://example.org/silent-speech/','https://example.org/apps/silent-speech/']){
    for(const file of paths){
      const target=new URL(file,base).href;
      assert(target.startsWith(base));
      const data=read(target.slice(base.length));
      assert(data.length>0 && data.length<2000000);
    }
  }
});
class Element {
  constructor(){this.children=[];}
  add(item){this.value ||= item.value; this.append(item);}
  append(item){this.children.push(item);}
  setAttribute(k,v){this[k]=v;}
  removeAttribute(k){delete this[k];}
  replaceChildren(...items){this.children=items;}
  set innerHTML(_){this.firstChild={firstChild:{},lastChild:{}};this.lastChild=new Element();this.lastChild.firstChild={style:{}};}
  getContext(){return new Proxy({},{get:()=>()=>{}});}
}
test('static app, synthetic evaluation, local enrolment, new test, stop and clear',async()=>{
  const dom=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  const storage=new Map();
  let timer,time=0,stops=0;
  const world=vm.createContext({
    console,Blob,URL,Option:class{constructor(text,value){this.value=value;}},
    document:{getElementById:id=>dom[id],createElement:()=>new Element()},
    window:{addEventListener(){}},confirm:()=>true,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    setInterval:fn=>timer=fn,clearInterval(){},setTimeout:()=>1,clearTimeout(){},
    cancelAnimationFrame(){},performance:{now:()=>time},
    fetch:async file=>({ok:true,arrayBuffer:async()=>Uint8Array.from(read(file)).buffer})
  });
  const run=code=>vm.runInContext(code,world);
  for(const [,file] of html.matchAll(/<script src="(.*?)"/g)){
    assert(file.startsWith('./'));
    run(read(file).toString());
  }
  assert.equal(dom.choices.children.length,8);
  await dom.evaluate.onclick();
  assert.match(dom.report.firstChild.textContent,/20[/]32/);
  dom.personal.onclick();
  world.fakeStream={getTracks:()=>[{stop(){stops++;}}]};
  run('active={stream:fakeStream,ready:true,rows:[]};controls()');
  dom.persist.checked=true;
  dom.persist.onchange();
  function record(i,kind){
    dom.label.value=run('labels['+i+']');
    dom.label.onchange();
    assert.equal(dom[kind].disabled,false);
    dom[kind].onclick();
    world.axis=i;
    run(`for(let i=0;i<40;i++){
      const p=Array.from({length:468},()=>({x:.5,y:.5}));
      p[234].x=.1;p[454].x=.9;
      p[axis?13:78].y+=i*.002;
      active.take.frames.push(lipFrame(p,640,480,el('mesh').getContext('2d')));
    }`);
    time+=2000;timer();
    assert.equal(dom.download.hidden,false);
  }
  record(0,'record');
  assert(dom.test.disabled);
  record(1,'record');
  record(0,'record');
  await dom.evaluate.onclick();
  assert.match(dom.report.firstChild.textContent,/2[/]2/);
  record(1,'test');
  assert.match(dom.report.firstChild.textContent,/1[/]1/);
  assert.equal(JSON.parse([...storage.values()][0]).length,3);
  dom.record.onclick();
  dom.connect.onclick();
  assert.equal(stops,1);
  assert.equal(run('bank.length'),3);
  dom.undo.onclick();
  assert.equal(run('bank.length'),2);
  dom.clear.onclick();
  assert.equal(run('bank.length'),0);
  dom.persist.checked=false;
  dom.persist.onchange();
  assert.equal(storage.size,0);
});
