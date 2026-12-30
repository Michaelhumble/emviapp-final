import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {createClient} from '@supabase/supabase-js'
import '../../index.css'
import Desk from '../../pages/admin/MarketingDesk'
import {Button} from '@/components/ui/button'
import {control} from '../control.mjs'
import {project,founderClient,confirmedStop} from './founder-client.mjs'

// Anon browser key only. Never load website auth or a privileged key.
const db=createClient(project,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1empwZ21tc3p6dGxjc3R1bGdkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDIzMTk4MzQsImV4cCI6MjA1Nzg5NTgzNH0.yWPmLwy_ggWjN5gPFr-DuVM7KS9Dw40QvTfpWvjXpr8',{
  auth:{persistSession:false,detectSessionInUrl:false,storageKey:'emvi-prelaunch-founder'}
})
const client=founderClient(db)
function Founder(){
  const [uid,setUid]=useState(null)
  const [busy,wait]=useState(false)
  const [message,report]=useState('')
  const [version,reset]=useState(0)
  const lock=useRef(false)
  async function signIn(event){
    event.preventDefault()
    if(lock.current)return
    lock.current=true;wait(true);report('')
    const form=new FormData(event.currentTarget)
    event.currentTarget.reset()
    try{
      const {data,error}=await db.auth.signInWithPassword({email:form.get('email').trim(),password:form.get('password')})
      if(error||!data?.user?.id)throw Error()
      await control(client,'status')
      setUid(data.user.id)
    }catch{
      report('Access locked. Check your Prelaunch account and founder assignment.')
      await db.auth.signOut({scope:'local'}).catch(()=>{})
    }finally{lock.current=false;wait(false)}
  }
  async function stop(){
    if(lock.current)return
    lock.current=true;wait(true);report('Waiting for stop confirmation…')
    try{
      await confirmedStop(client)
      report('Stop confirmed at '+new Date().toLocaleTimeString()+'. Check current status below.')
    }catch{report('STOP NOT CONFIRMED. Retry or cancel any running draft job in GitHub Actions.')}
    finally{reset(n=>n+1);lock.current=false;wait(false)}
  }
  function exit(){
    sessionStorage.removeItem('emvi:lab:v1:'+uid)
    location.reload()
  }
  return <main className="min-h-screen bg-background text-foreground px-4 pb-12">
    <header className="sticky top-0 z-50 mx-auto mb-6 max-w-6xl rounded-b-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Founder channel · Prelaunch</h1>
        {uid&&<div className="flex gap-2">
          <Button variant="destructive" disabled={busy} onClick={stop}>Stop test engine</Button>
          <Button variant="outline" disabled={busy} onClick={exit}>Exit & clear tab</Button>
        </div>}
      </div>
      <p className="text-sm">Test decisions only · Sample listings · No publishing. Live EmviApp and Muse are separate.</p>
      {message&&<p className="mt-2 font-semibold" role="alert">{message}</p>}
    </header>
    {uid?(!busy&&<Desk key={version} uid={uid} supabase={client} sandbox founder/>):
      <form onSubmit={signIn} className="mx-auto mt-12 max-w-md space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="text-2xl font-semibold">Founder sign-in</h2>
        <p>Use only your dedicated Prelaunch account. Closing or refreshing this tab ends the session.</p>
        <label className="block">Email<input required type="email" name="email" autoComplete="username" className="mt-1 w-full rounded-lg border bg-background p-3"/></label>
        <label className="block">Prelaunch password<input required type="password" name="password" autoComplete="current-password" className="mt-1 w-full rounded-lg border bg-background p-3"/></label>
        <Button disabled={busy} type="submit">{busy?'Checking access…':'Sign in'}</Button>
      </form>}
  </main>
}
createRoot(document.getElementById('root')).render(<Founder/>)
