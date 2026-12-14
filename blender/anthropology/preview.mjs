// Package the reduced GLB, camera metadata and stills as one offline file.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=dirname(fileURLToPath(import.meta.url))
const [folder,renders,output]=process.argv.slice(2)
if(!output)throw Error('Provide GLB folder, renders folder and destination HTML.')
const sources=JSON.parse(readFileSync(join(dir,'sources.json')))
const views=JSON.parse(readFileSync(join(folder,'Anthropology-light-views.json')))
const image=name=>join(renders,'Anthropology · '+name+'.webp')
const stills={}
for(const {name} of views){
 if(existsSync(image(name)))stills[name]='data:image/webp;base64,'+readFileSync(image(name)).toString('base64')
}
if(!stills['Main aisle'])throw Error('Include at least the Main aisle render.')
const model=readFileSync(join(folder,'Anthropology-light.glb')).toString('base64')
const bundle=await build({entryPoints:[join(dir,'viewer.js')],bundle:true,minify:true,format:'iife',write:false})
const license=readFileSync(resolve(dirname(fileURLToPath(import.meta.resolve('three'))),'../LICENSE'),'utf8')
const payload=JSON.stringify({sources,views,stills,model}).replaceAll('<','\\u003c')
const html=readFileSync(join(dir,'viewer.html'),'utf8')
  .replace('<!--records-->',()=>'<script type="application/json" id="payload">'+payload+'</script>')
  .replace('<!--bundle-->',()=>'<script>/* Three.js\n'+license+'*/\n'+bundle.outputFiles[0].text+'</script>')
writeFileSync(output,html)
