const strokes={
 close:'M19 20 Q42 45 82 79 M80 18 Q60 38 19 81',
 undo:'M36 15 Q26 25 11 39 L36 62 M13 39 C42 38 90 26 87 62 Q86 86 47 83',
}
// Draw a second, lighter pass over the first. Animate the line itself in
// three exposures. Never rotate or displace the control's hit target.
const cache=new Map()
function traces(d,seed){
 let k=seed*1193
 const trace=amount=>d.replace(/-?[\d.]+/g,n=>(+n+((k=k*16807%2147483647)/1073741824-1)*amount).toFixed(1))
 return [trace(1.42),trace(3.25)]
}
function print(d,seed,width){
 const [body,edge]=traces(d,seed)
 return '<path stroke-width="'+width+'" d="'+body+'"/><path opacity=".86" stroke-width="3.4" d="'+edge+'"/>'
}
export function ink(name,size=24,attrs='aria-hidden="true"',path=strokes[name]){
 const width=name==='pause'?14:name==='more'?12:7.7
 if(!cache.has(name)){
  const frames=[1,2,3].map(n=>'<g class="vi-pass">'+print(path,n,width)+'</g>').join('')
  cache.set(name,frames)
 }
 return '<svg class="line vi-ink" width="'+size+'" height="'+size+'" viewBox="0 0 100 100" '+attrs+' fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'+cache.get(name)+'</svg>'
}
