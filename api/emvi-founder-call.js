import {founderCall} from '../scripts/marketing/founder-call.mjs'
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const [status,state,last4]=await founderCall(req,process.env)
  return res.status(status).json({state,last4})
}
