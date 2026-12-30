import test from 'node:test'
import assert from 'node:assert/strict'
import {brief} from '../scripts/marketing/daily.mjs'
import {storyboard} from '../scripts/marketing/motion.mjs'
import {campaign} from '../src/marketing/attribution.mjs'

test('two review-only originals a day, four channels, all thirty ideas in rotation',()=>{
  const seen=new Set()
  for(let i=0;i<19;i++){
    const day=new Date(Date.UTC(2026,11,30+i)).toISOString().slice(0,10)
    const items=brief(day)
    assert.deepEqual(items,brief(day))
    assert.deepEqual(items.map(x=>x.owner),[true,false])
    for(const item of items){
      seen.add(item.id)
      assert.equal(item.status,'draft')
      assert.equal(item.approved,undefined)
      assert.equal(Object.keys(item.links).length,4)
      for(const lang of ['vi','en']){
        const {script,seconds}=storyboard(item,lang)
        assert.ok(seconds>0 && seconds<60)
        assert.match(script,/emvi\.app/)
        for(const pair of Object.values(item.links))
          assert.equal(campaign(new URL(pair[lang]).search).campaign_content,item.id+'_'+lang)
      }
    }
  }
  assert.equal(seen.size,30)
})
test('invalid dates, customer sources and subtitle commands are rejected',()=>{
  assert.throws(()=>brief('2026-02-31'))
  assert.throws(()=>brief('../bad'))
  const [item]=brief('2026-12-30')
  assert.throws(()=>storyboard({...item,id:'j123'},'en'))
  assert.throws(()=>storyboard({...item,en:'{unsafe}'},'en'))
})
