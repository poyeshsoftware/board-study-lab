import {build} from 'esbuild';
import fs from 'node:fs';
const res=await build({entryPoints:['demo.jsx'],bundle:true,minify:true,metafile:true,outfile:'app.js',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}});
const modules=[...new Set(Object.keys(res.metafile.inputs).map(i=>i.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean))].sort();
let credits='';
for(const mod of modules){
 const path='node_modules/'+(mod==='react-compiler-runtime'?'react':mod);
 const license=fs.readdirSync(path).find(n=>/^licen[cs]e(\.md|\.txt)?$/i.test(n));
 if(!license)throw Error('Missing license for '+mod);
 credits+=mod+'\n'+fs.readFileSync(path+'/'+license,'utf8').trim()+'\n\n';
}
fs.writeFileSync('THIRD_PARTY.txt',credits.replace(/[ \t]+$/gm,'').trim()+'\n');
