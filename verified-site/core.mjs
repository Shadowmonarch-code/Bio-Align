export const MAX_INPUT=1_000_000;
function requireText(text) {
  if(typeof text !== 'string' || !text.trim()) throw Error('Enter or import non-empty data.');
  if(text.length > MAX_INPUT) throw Error('Input is too large (maximum 1,000,000 characters).');
}
export function composition(text) {
  requireText(text);
  const lines=text.trim().split(/\r?\n/);
  let label='';
  if(lines[0].startsWith('>')) {
    label=lines.shift().slice(1).trim();
    if(!label) throw Error('FASTA header must contain an identifier.');
  }
  if(lines.some(line=>line.startsWith('>'))) throw Error('Enter just one record at a time.');
  const seq=lines.join('').replace(/\s/g,'').toUpperCase();
  if(!seq || /[^ACGTN]/.test(seq)) throw Error('Use DNA letters A, C, G, T or N only. RNA, gaps and other ambiguity codes are not accepted.');
  const counts={A:0,C:0,G:0,T:0,N:0};
  for(const letter of seq) counts[letter]++;
  const length=seq.length, canonical=length-counts.N;
  return {label,length,canonical,counts,gc:canonical?100*(counts.G+counts.C)/canonical:null};
}
export function parseCsv(text) {
  requireText(text);
  text=text.replace(/^\uFEFF/,'');
  const rows=[]; let row=[], cell='', state='start';
  const finishCell=()=>{row.push(cell);cell='';state='start';};
  const finishRow=()=>{finishCell();rows.push(row);row=[];};
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(state==='quoted') {
      if(c==='"' && text[i+1]==='"'){cell+='"';i++;}
      else if(c==='"')state='closed';
      else cell+=c;
      continue;
    }
    if(c===','){finishCell();continue;}
    if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;finishRow();continue;}
    if(state==='closed')throw Error('Unexpected character after a quoted field.');
    if(c==='"') {if(state!=='start')throw Error('Unexpected quote in an unquoted field.');state='quoted';}
    else {cell+=c;state='unquoted';}
  }
  if(state==='quoted')throw Error('Unclosed quoted field.');
  if(row.length || cell || state!=='start')finishRow();
  if(!rows.length)throw Error('CSV is empty.');
  const header=rows.shift().map(s=>s.trim());
  if(!header.length||header.some(s=>!s)||new Set(header).size!==header.length)throw Error('Column names must be non-empty and unique.');
  if(rows.some(r=>r.length!==header.length))throw Error('All rows must have the same number of fields as the header.');
  return {header,rows};
}
export function stats(values){
  if(!Array.isArray(values)||!values.length||values.some(x=>typeof x!=='number'||!Number.isFinite(x)))throw Error('Supply at least one finite numeric observation.');
  const n=values.length, sorted=[...values].sort((a,b)=>a-b);
  let mean=0; for(let i=0;i<n;i++)mean=mean*i/(i+1)+values[i]/(i+1);
  let sumSq=0; for(const x of values)sumSq+=(x-mean)**2;
  const median=n%2?sorted[(n-1)/2]:sorted[n/2-1]/2+sorted[n/2]/2;
  const sd=n>1?Math.sqrt(sumSq/(n-1)):null;
  if(!Number.isFinite(mean)||!Number.isFinite(median)||(sd!==null&&!Number.isFinite(sd)))throw Error('Numeric magnitude is too large for reliable calculations.');
  return {n,mean,median,min:sorted[0],max:sorted[n-1],sampleSD:sd};
}
const numberPattern=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
export function numericInput(text){
  requireText(text);
  const cells=text.trim().split(/[\s,]+/);
  if(cells.some(s=>!numberPattern.test(s)))throw Error('Use finite numbers separated by commas or whitespace.');
  return stats(cells.map(Number));
}
export function profileCsv(text){
  const {header,rows}=parseCsv(text);
  return {rowCount:rows.length,columnCount:header.length,columns:header.map((name,j)=>{
    const present=rows.map(r=>r[j].trim()).filter(Boolean);
    const missing=rows.length-present.length;
    const numeric=present.length>0&&present.every(x=>numberPattern.test(x)&&Number.isFinite(Number(x)));
    return {name,missing,present:present.length,kind:present.length===0?'empty':numeric?'numeric':'text',stats:numeric?stats(present.map(Number)):null};
  })};
}
