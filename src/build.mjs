import {createHash} from 'node:crypto'
import {actions} from './motion.js'
import ledger from './review.json' with {type:'json'}
const hash=createHash('sha256')
for(const name of fs.readdirSync('.').filter(n=>n.endsWith('.js')||['geo.bin','data.json','index.html'].includes(n)).sort()){
 hash.update(name).update(fs.readFileSync(name))
}
const digest=hash.digest('hex')
console.log('Review digest',digest)
if(Object.keys(ledger).length!==Object.keys(actions).length)throw Error('Action ledger mismatch')
for(const id of Object.keys(actions)){
 const entry=ledger[id]
 if(entry?.status==='pending')continue
 if(entry?.status!=='reviewed'||entry.digest!==digest||!['reviewer','credentials','scope','conflicts','report'].every(k=>typeof entry[k]==='string'&&entry[k].trim())||!entry.report.startsWith('https://')||!/^\d{4}-\d{2}-\d{2}$/.test(entry.date))throw Error('Review incomplete or outdated for '+id)
}
import * as fs from 'node:fs'
import * as zlib from 'node:zlib'
import {build} from 'esbuild'
const read=f=>fs.readFileSync(f,'utf8')
if(fs.existsSync('geo.bin')&&(!fs.existsSync('geo.gz')||fs.statSync('geo.bin').mtime>fs.statSync('geo.gz').mtime))fs.writeFileSync('geo.gz',zlib.gzipSync(fs.readFileSync('geo.bin'),{level:7}))
const result=await build({entryPoints:['main.js'],bundle:true,minify:true,legalComments:'inline',loader:{'.gz':'binary','.png':'dataurl'},write:false,format:'iife',target:'es2020'})
const inter=fs.readFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2').toString('base64')
const css=read('style.css').replace('INTERBASE',inter)
const credits=['three/LICENSE','lucide/LICENSE','@fontsource-variable/inter/LICENSE','fflate/LICENSE'].map(f=>read('node_modules/'+f)).join('\n')
// Save the exact source, including licenses. Never serialize a live DOM
// that may have been modified by an extension or the hosting platform.
const template=read('index.html').replace('/*STYLE*/',()=>css).replace('</html>',()=> '<!--\n'+credits.replaceAll('--','- -')+'\n-->\n</html>')
const [head,tail]=template.split('/*SCRIPT*/')
const escape=v=>JSON.stringify(v).replaceAll('<','\\u003c')
const factory='const kinePageParts=['+escape(head)+',document.currentScript?.textContent,'+escape(tail)+'];\n'
const html=head+factory+result.outputFiles[0].text.replaceAll('</script','<\\/script')+tail
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html)
console.log('Built '+(html.length/1024/1024).toFixed(2)+' MiB')
await import('./portability.mjs')
