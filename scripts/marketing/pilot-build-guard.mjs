// A build-only opt-in, not an authentication boundary. No environment value
// can enable this on production, other branches, or an unrecognized project.
export function pilotOriginForBuild(env){
 if(env.VERCEL!=='1'||env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='codex/sunshine-private-pilot-v10'||env.VERCEL_PROJECT_ID!=='prj_fdokR943hH1qcte0rT1hWb6jdXDF'||env.VERCEL_GIT_REPO_ID!=='959458141')return '';
 const host=env.VERCEL_URL;
 if(typeof host!=='string'||!/^emviapp-final-[a-z0-9]+-michael-nguyens-projects-991db491\.vercel\.app$/.test(host))return '';
 return 'https://'+host;
}
