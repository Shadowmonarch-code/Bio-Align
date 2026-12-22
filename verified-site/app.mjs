import {composition,profileCsv,numericInput,MAX_INPUT} from './core.mjs';
const views={dashboard:'/dashboard',tools:'/tools',databases:'/databases',documentation:'/documentation',tutorials:'/tutorials',about:'/about',settings:'/settings',workspaces:'/workspaces',coffee:'/contact',dataset:'/tools/csv',upload:'/tools',analysis:'/feature-status',thesis:'/feature-status','plant-breeding':'/feature-status','analyze-data':'/feature-status'};
const view=new URLSearchParams(location.search).get('view');
if(location.pathname==='/'&&Object.hasOwn(views,view))location.replace(views[view]);
const theme=document.querySelector('#theme');
try{const saved=localStorage.getItem('bioalign-theme');if(saved)document.documentElement.dataset.theme=saved;}catch{}
theme?.addEventListener('click',()=>{const current=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');const next=current==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('bioalign-theme',next);}catch{}});
const tool=document.querySelector('[data-tool]');
if(tool){
  const $=id=>document.getElementById(id);
  const input=$('input'),result=$('results'),error=$('error'),status=$('status'),exportBtn=$('export'),file=$('file');
  const type=tool.dataset.tool;
  const examples={composition:'>example\nAACCGGTTNN',csv:'sample,value,note\nA,1,first\nB,3,"two, fields"\nC,,third',statistics:'1, 2, 3'};
  const runners={composition, csv:profileCsv,statistics:numericInput};
  let current=null;
  function reset(message='No calculation yet.'){current=null;result.replaceChildren();error.textContent='';status.textContent=message;exportBtn.disabled=true;}
  function display(val){if(val===null)return 'Unavailable';if(typeof val==='number')return Number.isInteger(val)?String(val):String(Number(val.toPrecision(8)));return String(val);}
  function table(headers,rows){const wrap=document.createElement('div');wrap.className='table-wrap';const t=document.createElement('table'),thead=t.createTHead(),tr=thead.insertRow();for(const h of headers){const th=document.createElement('th');th.scope='col';th.textContent=h;tr.append(th);}const b=t.createTBody();for(const row of rows){const r=b.insertRow();for(const c of row)r.insertCell().textContent=display(c);}wrap.append(t);result.append(wrap);}
  function show(data){
    if(type==='composition'){table(['Measure','Result'],[['Record',data.label||'Untitled'],['Total bases',data.length],['Known bases',data.canonical],['GC %',data.gc],...Object.entries(data.counts)]);}
    else if(type==='statistics')table(['Measure','Result'],Object.entries(data).map(([k,v])=>[k==='sampleSD'?'Sample standard deviation':k==='n'?'Observations':k,v]));
    else{table(['Measure','Result'],[['Rows',data.rowCount],['Columns',data.columnCount]]);table(['Column','Type','Missing','Present','Mean','Sample SD'],data.columns.map(c=>[c.name,c.kind,c.missing,c.present,c.stats?.mean??null,c.stats?.sampleSD??null]));}
  }
  input.addEventListener('input',()=>reset('Input changed. Calculate again.'));
  $('clear').addEventListener('click',()=>{input.value='';file.value='';reset();input.focus();});
  $('example').addEventListener('click',()=>{input.value=examples[type];file.value='';reset('Example loaded. Click Calculate to run it.');});
  file.addEventListener('change',async()=>{reset();const f=file.files?.[0];if(!f)return;try{if(f.size>MAX_INPUT*4)throw Error('File exceeds the size limit.');const t=await f.text();if(t.length>MAX_INPUT)throw Error('File exceeds the character limit.');input.value=t;reset('File read locally. Click Calculate to run it.');}catch(e){input.value='';error.textContent=e.message;}});
  $('run').addEventListener('click',()=>{reset();try{const data=runners[type](input.value);show(data);current={tool:type,methodVersion:'1.0',result:data};status.textContent='Calculated from current input.';exportBtn.disabled=false;}catch(e){error.textContent=e.message;status.textContent='Calculation not completed.';}});
  exportBtn.addEventListener('click',()=>{if(!current)return;const url=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='bioalign-'+type+'-result.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
