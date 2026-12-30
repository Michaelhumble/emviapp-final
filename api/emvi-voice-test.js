import {audition} from '../scripts/marketing/audition.mjs'
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  try{
    const [status,data]=await audition(req,process.env)
    return res.status(status).json(status===200?{clip:data}:{error:data})
  }catch{
    return res.status(503).json({error:'Test interrupted. Check saved clips before trying again.'})
  }
}
