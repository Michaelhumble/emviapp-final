import {simulation} from './simulation.mjs'
import {control} from '../control.mjs'

// Only use the designated Prelaunch project, even if the main app is reconfigured.
export const project='https://zuzjpgmmszztlcstulgd.supabase.co'
export function founderClient(db){
  const sample=simulation()
  return {
    from(table){return sample.from(table)},
    rpc(name,args){
      if(name!=='marketing_control')throw Error('Unavailable')
      return db.rpc(name,args)
    }
  }
}
export async function confirmedStop(client){
  const receipt=await control(client,'pause')
  if(!receipt.paused||receipt.active.length!==0)throw Error('Stop unconfirmed')
  const current=await control(client,'status')
  if(!current.paused||current.epoch!==receipt.epoch||current.active.length)throw Error('Stop unconfirmed')
  return current
}
