// node check_university.mjs with Three.js 0.180 from the repository root
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import * as T from 'three'

const files=['world','midway','grounds','manufacturesPlan','showPlan','showProgramme','hallPlan','roofWalk','history',
 'exhibits/sources','exhibits/plates','exhibits/plan','exhibits/photos','exhibits/rooms','exhibits/days',
 'university/plates','university/plan','campusModel']
const script=files.map(f=>readFileSync(f+'.js','utf8')).join('\n;')
const {FAIR,buildUniversity,universityWalk}=runInNewContext(script+';({FAIR,buildUniversity,universityWalk})')
const plan=FAIR.grounds.university,{phases}=FAIR.history
const model=new T.Group(),ft=FAIR.metersPerFoot,layer=buildUniversity(T,model,ft,plan)
const root=model.getObjectByName('University_of_Chicago')
const byID=id=>plan.buildings.find(b=>b.id===id)
assert.equal(phases.filter(p=>!p.landscape).length,15)
assert.equal(new Set(phases.map(p=>p.id)).size,phases.length)
assert.equal(new Set(plan.buildings.map(b=>b.id)).size,plan.buildings.length)
assert.equal(new Set(FAIR.photos.map(p=>p.id)).size,FAIR.photos.length)
for(const p of plan.plates){
 assert.equal(createHash('sha256').update(readFileSync(p.preview)).digest('hex'),p.previewSha256)
 assert(p.record.startsWith('https://archive.org/')&&p.sha256.length===64)
}
for(const b of plan.buildings){
 assert(Object.keys(b.stages).length&&b.source.startsWith('https://'),b.id)
 if(b.catalog)assert(b.catalog.url.includes(b.catalog.id))
}
assert.equal(byID('ryerson').stages.fair,'third')
assert.equal(byID('ryerson').stages.january,'built')
assert.equal(byID('walker').stages.fair,'roofed')
assert.equal(byID('walker').stages['chicago-day'],'built')
assert.equal(byID('green').stages.park,'base')
assert.equal(byID('gym').stages['uc-hitchcock'],'partial')
assert(!byID('gym').stages['uc-commons'])
assert(!byID('harper').stages.park&&byID('harper').stages['uc-harper'])
assert(!byID('chapel').stages.jubilee&&byID('chapel').stages['uc-rockefeller'])
assert(!byID('international').stages['uc-oriental']&&byID('international').stages.museum)
const tested=new Set()
for(const p of [...phases,...phases.slice().reverse()]){
 assert(p.campus.records.every(id=>FAIR.photos.some(r=>r.id===id)))
 if(p.landscape)assert(phases.some(q=>q.id===p.landscape&&!q.landscape))
 layer.select(p)
 layer.light('night')
 assert.equal(root.userData.period,p.id)
 assert.equal(root.children.length,plan.buildings.filter(b=>b.stages[p.id]).length)
 assert.equal(new Set(root.children.map(o=>o.name)).size,root.children.length)
 for(const node of root.children){
  const b=byID(node.userData.campusId)
  assert.equal(node.userData.stage,b.stages[p.id])
  const sample=b.id+'/'+node.userData.stage
  if(tested.has(sample))continue
  tested.add(sample)
  const pos=node.getWorldPosition(new T.Vector3())
  const [e,n]=b.anchor
  assert(pos.distanceTo(new T.Vector3(e*ft,0,-n*ft))<.001,b.id)
  for(const m of node.children){
   const g=m.geometry,{position,color,normal}=g.attributes
   assert(position.count===color.count&&position.count===normal.count)
   assert(position.count>0&&position.count%3===0)
   g.computeBoundingBox()
   assert(g.boundingBox.min.toArray().concat(g.boundingBox.max.toArray()).every(Number.isFinite),sample)
  }
 }
}
const near=(x,y)=>{
 const {angle:a,origin:[u,v]}=plan
 return universityWalk(u+Math.cos(a)*x-Math.sin(a)*y,v+Math.sin(a)*x+Math.cos(a)*y,plan)
}
for(let i=0;i<=321;i++)assert(near(2308,i))
for(let i=1300;i<2308;i++)assert(near(i,319))
for(let i=319;i<1600;i++)assert(near(1300,i))
assert(near(1600,877)&&!near(1380,755))
console.log('PASS',phases.length,'dates forward and back,',tested.size,'forms,',plan.plates.length,'plates, Midway approach and Ellis Avenue')
