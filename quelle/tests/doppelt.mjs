import {createRequire} from 'node:module';import fs from 'node:fs';const need=createRequire('/opt/npm-tools/node_modules/');const acorn=need('acorn'),walk=need('acorn-walk');
const src=fs.readFileSync(process.argv[2]||'/tmp/alles.js','utf8'),ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true});
const zeilen=src.split('\n');const ort=l=>{let n=l;while(n>0&&!zeilen[n-1].startsWith('//@@'))n--;return zeilen[n-1].slice(5)+':'+(l-n)};
const D={};const OB=new Set(['V','SH','A']);const add=(o,k,node,art)=>{(D[o+'.'+k]??=[]).push({pos:node.start,end:node.end,l:node.loc.start.line,art})};
const keyN=k=>k.name??k.value;
walk.full(ast,n=>{
 if(n.type=='VariableDeclarator'&&OB.has(n.id.name)&&n.init?.type=='ObjectExpression')for(const p of n.init.properties)if(p.key)add(n.id.name,keyN(p.key),p,'literal');
 if(n.type=='CallExpression'&&n.callee.type=='MemberExpression'&&n.callee.object.name=='Object'&&n.callee.property.name=='assign'&&OB.has(n.arguments[0]?.name))for(const a of n.arguments.slice(1))if(a.type=='ObjectExpression')for(const p of a.properties)if(p.key)add(n.arguments[0].name,keyN(p.key),p,'assign');
 if(n.type=='AssignmentExpression'&&n.left.type=='MemberExpression'&&OB.has(n.left.object.name)&&!n.left.computed)add(n.left.object.name,n.left.property.name,n.right,'set');
});
// Lesezugriffe auf V.x / SH.x / A.x vor der nächsten Zuweisung (Umhüllungen)
const R={};walk.fullAncestor(ast,(n,anc)=>{if(n.type=='MemberExpression'&&OB.has(n.object.name)&&!n.computed){const p=anc[anc.length-2];if(p.type=='AssignmentExpression'&&p.left==n)return;(R[n.object.name+'.'+n.property.name]??=[]).push(n.start)}});
let tot=0;const tote=[];for(const k in D){const l=D[k].sort((a,b)=>a.pos-b.pos);if(l.length<2)continue;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1];
 // gelesen auf oberster Ebene zwischen a und Ende von b?
 const g=(R[k]||[]).some(p=>p>a.end&&p<b.end);if(!g){tot+=a.end-a.pos;tote.push([k,ort(a.l),a.end-a.pos,a.art,'ersetzt in '+ort(b.l)])}}}
tote.sort((a,b)=>b[2]-a[2]);for(const t of tote)console.log(t.join('  '));console.log('Zeichen tot',tot,'Stellen',tote.length);
