// Only create this separate entry on preview builds. No site bootstrap or shared chunks.
if(process.env.VERCEL_ENV==='preview'||process.argv.includes('--local-lab')){
  const {build}=await import('vite')
  const {resolve}=await import('node:path')
  const react=(await import('@vitejs/plugin-react-swc')).default
  await build({
    configFile:false,envFile:false,publicDir:false,plugins:[react()],
    resolve:{alias:{'@':resolve('src')}},
    build:{outDir:'dist',emptyOutDir:false,assetsDir:'lab-assets',
      rollupOptions:{input:[resolve('marketing-lab.html'),resolve('founder.html'),resolve('phone-test.html'),resolve('owner.html')]}}
  })
}

