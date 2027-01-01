import Setup from './Setup'
import React,{useState,useRef,useEffect} from 'react'
import FounderLab from '../../sunshine-lab/FounderLab.jsx'
import {checkFounderLab} from '../../sunshine-lab/founder-access.mjs'
import {storageKey as rehearsalStorageKey} from '../../sunshine-lab/journey.mjs'
import {createRoot} from 'react-dom/client'
import {createClient} from '@supabase/supabase-js'
import '../../index.css'
import Desk from '../../pages/admin/MarketingDesk'
import {Button} from '@/components/ui/button'
import {control} from '../control.mjs'
import {project,founderClient,confirmedStop,founderLogin} from './founder-client.mjs'

// Anon browser key only. Never load website auth or a privileged key.
import {browserKey} from './prelaunch-key.mjs'
const db=createClient(project,browserKey,{
  auth:{persistSession:false,detectSessionInUrl:false,storageKey:'emvi-prelaunch-founder'}
})
const client=founderClient(db,browserKey)
function Founder(){
  const [setup,start]=useState(false)
  const [uid,setUid]=useState(null)
  const [busy,wait]=useState(false)
  const [message,report]=useState('')
  const [version,reset]=useState(0)
  const lock=useRef(false)
  const [labEpoch,setLabEpoch]=useState(null)
  const labCheck=useRef(null)
  // The real founder stop remains in the sticky dashboard header. A failed or changed
  // server gate closes the fictional rehearsal; never reopen it automatically.
  useEffect(()=>{
    if(!uid||!labEpoch)return
    let closed=false
    const abort=new AbortController()
    labCheck.current=abort
    async function verify(){
      try{await checkFounderLab(control,client,labEpoch,abort.signal)}
      catch{if(!closed&&!abort.signal.aborted){try{localStorage.removeItem(rehearsalStorageKey)}catch{};setLabEpoch(null);report('Sunshine Test Center closed. Check the founder control status.');reset(n=>n+1)}}
    }
    const timer=setInterval(verify,15000)
    function visible(){if(document.visibilityState==='visible')verify()}
    document.addEventListener('visibilitychange',visible)
    return ()=>{closed=true;abort.abort();if(labCheck.current===abort)labCheck.current=null;clearInterval(timer);document.removeEventListener('visibilitychange',visible)}
  },[uid,labEpoch])
  async function openLab(){
    if(lock.current||!uid)return
    lock.current=true;wait(true);report('')
    try{setLabEpoch(await checkFounderLab(control,client))}
    catch{setLabEpoch(null);report('Sunshine Test Center is locked. Check the founder stop and sign-in status.')}
    finally{lock.current=false;wait(false)}
  }
  async function signIn(event){
    event.preventDefault()
    if(lock.current)return
    lock.current=true;wait(true);report('')
    const form=new FormData(event.currentTarget)
    event.currentTarget.reset()
    try{
      const id=await founderLogin(db.auth,form.get('identifier'),form.get('password'),form.get('factor'))
      await control(client,'status')
      setUid(id)
    }catch{
      report('Access locked. Check your Prelaunch account and founder assignment.')
      await db.auth.signOut({scope:'local'}).catch(()=>{})
    }finally{lock.current=false;wait(false)}
  }
  async function stop(){
    if(lock.current)return
    lock.current=true;wait(true);setLabEpoch(null);labCheck.current?.abort();try{localStorage.removeItem(rehearsalStorageKey)}catch{};report('Waiting for stop confirmation…')
    try{
      await confirmedStop(client)
      report('Stop confirmed at '+new Date().toLocaleTimeString()+'. Check current status below.')
    }catch{report('STOP NOT CONFIRMED. Retry or cancel any running draft job in GitHub Actions.')}
    finally{reset(n=>n+1);lock.current=false;wait(false)}
  }
  async function exit(){
    setLabEpoch(null);setUid(null)
    labCheck.current?.abort()
    try{sessionStorage.removeItem('emvi:lab:v1:'+uid);localStorage.removeItem(rehearsalStorageKey)}catch{}
    try{await db.auth.signOut({scope:'local'})}catch{}
    location.reload()
  }
  return <main className="min-h-screen bg-background text-foreground px-4 pb-12">
    <header className="sticky top-0 z-50 mx-auto mb-6 max-w-6xl rounded-b-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Founder Control Center</h1>
        {uid&&<div className="flex flex-wrap gap-2">
          <Button variant="destructive" disabled={busy} onClick={stop}>Stop test engine</Button>
          <Button variant="outline" disabled={busy} onClick={exit}>Exit & clear tab</Button>
        </div>}
      </div>
      <p className="text-sm text-muted-foreground">Private Prelaunch tools · No publishing · Live EmviApp is separate.</p>
      {uid&&<nav className="mt-3 flex flex-wrap gap-2" aria-label="Founder tools">
        <Button disabled={busy} variant={labEpoch?'outline':'default'} onClick={()=>{setLabEpoch(null);report('')}}>Founder dashboard</Button>
        <Button disabled={busy} variant={labEpoch?'default':'outline'} onClick={openLab}>☀ Sunshine Test Center</Button>
      </nav>}
      {message&&<p className="mt-2 font-semibold" role="alert">{message}</p>}
    </header>
    {setup?<Setup auth={db.auth} done={()=>{start(false);report('Authenticator verified. Founder assignment must be confirmed separately.')}}/>:uid?(!busy&&(labEpoch?<FounderLab/>:<Desk key={version} uid={uid} supabase={client} sandbox founder/>)):
      <form onSubmit={signIn} className="mx-auto mt-12 max-w-md space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="text-2xl font-semibold">Founder sign-in</h2>
        <p>Use your dedicated founder account. Save the address to your phone or bookmarks for quick access. For security, refreshing or closing this tab ends the session.</p>
        <label className="block">US phone or email<input required type="text" name="identifier" autoComplete="username" className="mt-1 w-full rounded-lg border bg-background p-3"/></label>
        <label className="block">Prelaunch password<input required type="password" name="password" autoComplete="current-password" className="mt-1 w-full rounded-lg border bg-background p-3"/></label>
        <label className="block">Authenticator app code<input required name="factor" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className="mt-1 w-full rounded-lg border bg-background p-3"/></label>
        <p className="text-sm">Requires a pre-enrolled authenticator. Phone practice codes cannot grant access.</p>
        <Button disabled={busy} type="submit">{busy?'Checking access…':'Sign in'}</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={()=>{report('');start(true)}}>Set up authenticator</Button>
      </form>}
  </main>
}
createRoot(document.getElementById('root')).render(<Founder/>)

