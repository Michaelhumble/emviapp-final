// UI gating is in addition to (not a replacement for) the existing database founder RPC.
export async function checkFounderLab(control,client,expected=null,signal){
  const status=await control(client,'status',{},signal);
  if(status?.ok!==true||status.paused!==false||typeof status.epoch!=='string'||!status.epoch||
      (expected!==null&&status.epoch!==expected))throw Error('Founder test engine paused, changed or unavailable.');
  return status.epoch;
}
