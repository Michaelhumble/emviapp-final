import React,{useEffect,useState} from 'react'
import Desk from './MarketingDesk'
import {Helmet} from 'react-helmet-async'
import {useAuth} from '@/context/auth'
import {supabase} from '@/integrations/supabase/client'

export default function Marketing(){
  const {user,loading}=useAuth()
  const [allowed,setAllowed]=useState(null)
  const id=user?.id
  useEffect(()=>{
    let active=true
    setAllowed(null)
    if(id&&!loading) supabase.rpc('has_role',{_user_id:id,_role:'admin'})
      .then(({data,error})=>{if(active)setAllowed(!error&&data===true?id:false)},()=>{if(active)setAllowed(false)})
    return ()=>{active=false}
  },[id,loading])
  return <main className="min-h-screen bg-background text-foreground px-4 py-10">
    <Helmet><title>Marketing HQ · EmviApp</title><meta name="robots" content="noindex,nofollow"/></Helmet>
    {loading||id&&allowed===null?'Checking access…':id&&allowed===id?<Desk key={id} uid={id} supabase={supabase}/>:<a href="/login">Administrator sign-in required</a>}
  </main>
}
