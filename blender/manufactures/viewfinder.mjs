// Build the offline viewfinder with Node. No local HTTP server or CDN needed.
import {readFileSync, writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {createRequire} from 'node:module'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const [model,output,terrace]=process.argv.slice(2)
assert(model?.endsWith('.glb')&&output?.endsWith('.html'),'node blender/manufactures/viewfinder.mjs MODEL.glb OUTPUT.html [TERRACE.webp]')
const folder=dirname(fileURLToPath(import.meta.url))
const read=file=>readFileSync(join(folder,file),'utf8')
const keys=JSON.parse(readFileSync(model.replace(/\.glb$/,'-views.json'),'utf8'))
const sources=JSON.parse(read('sources.json'))
const records=Object.fromEntries(sources.map(({id,record,title})=>[id,{record,title}]))
assert(keys.every(k=>k.records.every(id=>records[id])))
// The terrace camera looks out beyond this asset. When available show the
// corresponding full-fair frame, otherwise keep that shot in Blender only.
if(!terrace)keys.splice(keys.findIndex(k=>k.name==='South terrace'),1)
const plate=terrace?'data:image/webp;base64,'+readFileSync(terrace).toString('base64'):''
const result=await build({
 entryPoints:[join(folder,'viewfinder.js')],format:'iife',bundle:true,write:false,
 target:'es2022',minify:true,legalComments:'inline',
 define:{CAMERA_DATA:JSON.stringify(keys),SOURCE_DATA:JSON.stringify(records)}
})
const license=readFileSync(join(dirname(createRequire(import.meta.url).resolve('three')),'../LICENSE'),'utf8')
const html=read('viewfinder.html')
 .replace('TERRACE_IMAGE',plate)
 .replace('<!-- LICENSE -->',()=> '<!-- Three.js\n'+license+'-->')
 .replace('<!-- SCENE -->',()=>gzipSync(readFileSync(model),{level:8}).toString('base64'))
 .replace('<!-- BUNDLE -->',()=>'<script>'+result.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')+'</script>')
writeFileSync(output,html,{flag:'wx'})
console.log(output,keys.length,'views,',sources.length,'sources,',html.length,'characters')
