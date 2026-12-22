import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
test('build outputs complete local pages with no broken internal links',()=>{
  execFileSync(process.execPath,[root+'verified-site/build.mjs']);
  const files=readdirSync(root+'site-dist',{recursive:true}).filter(x=>x.endsWith('.html'));
  assert.ok(files.length>=16);
  for(const filename of files){const html=readFileSync(root+'site-dist/'+filename,'utf8');assert.ok(html.includes('<main id="main">'));for(const [,href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){const local=href==='/'?'index.html':href.slice(1);assert.ok(existsSync(root+'site-dist/'+local)||existsSync(root+'site-dist/'+local+'.html'),filename+' -> '+href);}}
});
