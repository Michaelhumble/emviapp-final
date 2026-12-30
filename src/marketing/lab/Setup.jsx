import React,{useEffect,useState,useRef} from 'react'
import {Button} from '@/components/ui/button'

export default function Setup({auth,done}){
  const [pending,show]=useState(null)
  const [message,report]=useState('')
  const [busy,wait]=useState(false)
  const lock=useRef(false)
  useEffect(()=>{
    if(!pending)return
    const timer=setTimeout(()=>location.reload(),300000)
    return ()=>clearTimeout(timer)
  },[pending])
  async function submit(e){
    e.preventDefault()
    if(lock.current)return
    lock.current=true;wait(true);report('')
    const fields=new FormData(e.currentTarget)
    e.currentTarget.reset()
    try{
      if(!pending){
        const session=await auth.signInWithPassword({email:fields.get('email').trim(),password:fields.get('password')})
        if(session.error||!session.data?.user?.email_confirmed_at)throw Error()
        const list=await auth.mfa.listFactors()
        if(list.error||!list.data||list.data.all.some(x=>x.status==='verified')){
          report('Cannot start setup. If already enrolled, return to sign-in.')
          return
        }
        const {data,error}=await auth.mfa.enroll({factorType:'totp',issuer:'EmviApp Prelaunch'})
        if(error||!data?.id||!data.totp?.qr_code)throw Error()
        show({id:data.id,qr:data.totp.qr_code})
      }else{
        const challenge=await auth.mfa.challenge({factorId:pending.id})
        if(challenge.error||!challenge.data?.id)throw Error()
        const result=await auth.mfa.verify({factorId:pending.id,challengeId:challenge.data.id,code:fields.get('code')})
        if(result.error||!result.data?.access_token)throw Error()
        show(null)
        await auth.signOut({scope:'local'})
        done()
      }
    }catch{
      report(pending?'Verification failed. Try a fresh code from the app.':'Check your verified Prelaunch account and try again.')
    }finally{wait(false);lock.current=false}
  }
  return <form onSubmit={submit} className="mx-auto max-w-md space-y-5 rounded-2xl border bg-card p-6">
    <h2 className="text-xl font-semibold">Set up an authenticator</h2>
    <p>This step protects your existing Prelaunch account. Founder permissions are assigned separately.</p>
    {!pending?<div key="login" className="space-y-3">
      <label className="block">Prelaunch email<input type="email" required autoComplete="username" name="email" className="w-full rounded-lg border bg-background p-3"/></label>
      <label className="block">Prelaunch password<input type="password" required name="password" autoComplete="current-password" className="w-full rounded-lg border bg-background p-3"/></label>
    </div>:<div key="code" className="space-y-3">
      <p>Scan this private QR code with your authenticator app. Enter its six digits here. Never share the QR or code. This page resets in five minutes.</p>
      <img className="mx-auto w-56 rounded-lg bg-background p-2" alt="Private authenticator setup" src={pending.qr}/>
      <label>Authenticator code<input required name="code" pattern="[0-9]{6}" inputMode="numeric" autoComplete="one-time-code" className="w-full rounded-lg border bg-background p-3"/></label>
    </div>}
    {message&&<p role="alert">{message}</p>}
    <div className="flex flex-wrap gap-3">
      <Button disabled={busy}>{pending?'Verify code':'Show private QR'}</Button>
      <Button disabled={busy} variant="outline" type="button" onClick={()=>location.reload()}>Cancel</Button>
    </div>
  </form>
}
