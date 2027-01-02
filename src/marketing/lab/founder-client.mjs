import {simulation} from './simulation.mjs'
import {control} from '../control.mjs'
import {checkedStageReadiness} from './stage-readiness.mjs'

// Only use the designated Prelaunch project, even if the main app is reconfigured.
export const project='https://zuzjpgmmszztlcstulgd.supabase.co'
export function founderClient(db,browserKey){
  const sample=simulation()
  return {
    async testCall(epoch,action,last4){
      const {data,error}=await db.auth.getSession()
      if(error||!data?.session?.access_token)throw Error('Sign in required')
      const response=await fetch('/api/emvi-founder-call',{method:'POST',redirect:'error',signal:AbortSignal.timeout(22000),
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},
        body:JSON.stringify({action,epoch,confirm:action==='call'?'one-ai-call-'+last4:undefined})})
      return response.json()
    },
    hqReports(expected,signal){return db.rpc('emvi_hq_reports',{expected}).abortSignal(signal)},
    stageReadiness(expected,signal){return checkedStageReadiness(db,expected,signal,requestSignal=>control(db,'status',{},requestSignal))},
    phoneInbox(expected,chosen,decision){return db.rpc("emvi_phone_inbox",{expected,chosen,decision})},
    intakeAudio(expected){return db.rpc('emvi_intake_audio',{expected})},
    communications(expected,request_id,decision){return db.rpc('emvi_communications',{expected,request_id,decision})},
    invites(expected,chosen,action_name,verified){return db.rpc("emvi_invites",{expected,chosen,action_name,verified})},
    discovery(expected,chosen,choice){return db.rpc("emvi_discovery",{expected,chosen,choice})},
    screenplays(expected,chosen,decision){
      return db.rpc('marketing_screenplays',{expected,chosen,decision})
    },
    currentVoice(expected){
      return db.rpc('marketing_current_voice',{expected})
    },
    async audition(voice,epoch,action,signal){
      const {data,error}=await db.auth.getSession()
      if(error||!data?.session?.access_token)throw Error('Sign in required')
      return fetch('/api/emvi-voice-test',{method:'POST',redirect:'error',signal,
        headers:{'Content-Type':'application/json',apikey:browserKey,Authorization:'Bearer '+data.session.access_token},
        body:JSON.stringify({voice,epoch,action})})
    },
    from(table){return sample.from(table)},
    rpc(name,args){
      if(name!=='marketing_control'&&name!=='marketing_daily_inbox'&&name!=='marketing_vi_sample')throw Error('Unavailable')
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

// Pre-enrolled accounts only. Never offer public founder signup or factor enrollment.
export async function founderLogin(auth,identifier,password,code){
  const value=identifier.trim()
  const phone=value.replace(/[() .-]/g,'')
  const login=value.includes('@')?{email:value}:
    /^(\+?1)?[2-9]\d{2}[2-9]\d{6}$/.test(phone)?{phone:'+1'+phone.slice(-10)}:null
  if(!login||!password||!/^\d{6}$/.test(code))throw Error('Invalid input')
  const session=await auth.signInWithPassword({...login,password})
  if(session.error||!session.data?.user?.id)throw Error('Login failed')
  const factors=await auth.mfa.listFactors()
  const factor=factors.data?.totp?.find(item=>item.status==='verified')
  if(factors.error||!factor)throw Error('Enrolled authenticator required')
  const challenge=await auth.mfa.challenge({factorId:factor.id})
  if(challenge.error||!challenge.data?.id)throw Error('Missing challenge')
  const result=await auth.mfa.verify({factorId:factor.id,challengeId:challenge.data.id,code})
  if(result.error||!result.data?.access_token)throw Error('Verification failed')
  const level=await auth.mfa.getAuthenticatorAssuranceLevel()
  if(level.error||level.data?.currentLevel!=='aal2')throw Error('Authenticator required')
  return session.data.user.id
}

