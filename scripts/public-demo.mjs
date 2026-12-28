import { build } from 'vite'
import { rename, writeFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
await build({configFile:false,plugins:[react()],publicDir:false,build:{outDir:'public-demo',rollupOptions:{input:'demo.html'}}})
await rename('public-demo/demo.html','public-demo/index.html')
await writeFile('public-demo/vercel.json',JSON.stringify({headers:[{source:'/(.*)',headers:[{key:'Content-Security-Policy',value:"default-src 'self'; connect-src 'none'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'none'"}]}]}))
const {readFile}=await import('node:fs/promises')
const html=await readFile('public-demo/index.html','utf8')
const script=html.match(/<script [^>]*src="(\/assets\/[^"]+)"><\/script>/)
const style=html.match(/<link rel="stylesheet" [^>]*href="(\/assets\/[^"]+)">/)
const js=await readFile('public-demo'+script[1],'utf8')
const css=await readFile('public-demo'+style[1],'utf8')
if(/<\/script/i.test(js)||/<\/style/i.test(css)) throw Error('Unexpected embedded tag')
await writeFile('OFFLINE_PRESENTATION.html',html.replace(script[0],()=>'<script type="module">'+js+'</script>').replace(style[0],()=>'<style>'+css+'</style>'))
