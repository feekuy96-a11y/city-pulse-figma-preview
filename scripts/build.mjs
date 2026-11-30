import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root=new URL('../',import.meta.url);
const out=new URL('dist/',root);
mkdirSync(out,{recursive:true});
for(const file of ['index.html','styles.css','app.mjs'])copyFileSync(fileURLToPath(new URL(file,root)),fileURLToPath(new URL(file,out)));
console.log('Static Code Layer build available in dist/');
