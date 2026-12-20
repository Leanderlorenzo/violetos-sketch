import {ink as icon} from './ink.js'
import {marker,rubber} from './marker.js'
import {studioTools,extra,compileBrush} from './brushes.js'
const basic=[['Black','#101010'],['White','#fffefa'],['Umber','#372926'],['Yellow','#ffce00'],['Orange','#ff6800'],['Jade','#14775c'],['Blue','#3266ae']]
const swatches=basic.slice()
const undo=icon('undo')
export const tools=`  <div class="vs-tools"><div class="vs-inks">${swatches.map(([name,c],i)=>`<button aria-label="${name}" data-swatch="${i}" style="--ink:${c}"></button>`).join('')}</div>
   <div class="vs-tray">
    <button aria-label="Undo" data-undo>${undo}</button><button aria-label="Redo" data-redo>${undo}</button>
    <button aria-label="Eraser" class="vs-tool" data-eraser>${rubber}</button>
    <button aria-label="Felt-tip marker" class="vs-tool" data-marker>${marker}</button>
    <button aria-label="Stroke width" data-width><i></i></button>
   </div>
  </div>
`
export function sketch(host,book){
 host.innerHTML=`<section class="vs-paper">
  <canvas width="1080" height="1872" aria-label="Drawing paper"></canvas>
  <div class="vs-top"><button aria-label="Show sketches" data-close>${icon('close',21)}</button><button data-save>Save</button></div>
  ${tools}
  <div class="vs-width" hidden></div>
  <div class="vs-shelf" hidden></div>
 </section>`
 const q=s=>host.querySelector(s),on=(s,f)=>q(s).onclick=f,canvas=q('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false})
 const paper=q('.vs-paper'),shelf=q('.vs-shelf'),size=q('.vs-width')
 let paths=[],future=[],live,ink=2,erase=false,width=4,rub=24,base=null,drawings=book.load()
 function colors(value){
  const list=(value?extra:basic).map(v=>v.slice())
  swatches.splice(0,swatches.length,...list)
  for(const b of host.querySelectorAll('[data-swatch]')){
   const [label,c]=swatches[b.dataset.swatch]
   b.style.setProperty('--ink',c);b.ariaLabel=label
  }
  controls()
 }
 studioTools(paper,{colors})
 function controls(){
  q('[data-undo]').disabled=paths.length===0
  q('[data-redo]').disabled=future.length===0
  for(const el of host.querySelectorAll('[data-swatch]'))el.setAttribute('aria-pressed',+el.dataset.swatch===ink&&!erase)
  q('[data-marker]').setAttribute('aria-pressed',!erase)
  q('[data-eraser]').setAttribute('aria-pressed',erase)
  paper.style.setProperty('--dot',Math.min(32,erase?rub:width)+'px')
  paper.style.setProperty('--contrast',erase||[1,3,4].includes(ink)?'#111':'#fff')
  paper.style.setProperty('--marker-ink',swatches[ink][1])
  paper.style.setProperty('--pigment',erase?'#ede9de':swatches[ink][1])
  q('[data-width]').setAttribute('aria-expanded',!size.hidden)
  size.replaceChildren()
  for(const n of (erase?[8,15,24,33,42]:[1.3,2.4,4,8,15])){
   const b=document.createElement('button')
   b.setAttribute('aria-label',n+' px');b.setAttribute('aria-pressed',n===(erase?rub:width))
   b.style.setProperty('--size',Math.min(n,32)+'px')
   b.onclick=()=>{if(erase)rub=n;else width=n;select(erase)}
   size.append(b)
  }
 }
 function select(tool){erase=tool;paper.dataset.nib=tool?'eraser':'pencil';size.hidden=true;controls()}
 for(const b of host.querySelectorAll('[data-swatch]'))b.onclick=()=>{ink=+b.dataset.swatch;select(false)}
 on('[data-eraser]',()=>select(true));on('[data-marker]',()=>select(false))
 on('[data-width]',()=>{size.hidden=!size.hidden;controls()})
 ctx.scale(3,3);ctx.lineCap=ctx.lineJoin='round'
 function segment(path,i){
  for(const m of path.program.matrices){
   ctx.save();ctx.transform(...m);mark(path,i);ctx.restore()
  }
 }
 function mark(path,i){
  const ps=path.pts,c=ps[i],b=ps[i-1]||c,a=ps[i-2]||b
  ctx.lineWidth=path.width*(c.p+b.p)*.5
  ctx.strokeStyle=ctx.fillStyle=path.colour
  ctx.beginPath()
  if(!i){ctx.arc(c.x,c.y,ctx.lineWidth*.5,0,Math.PI*2);ctx.fill();return}
  ctx.moveTo((a.x+b.x)*.5,(a.y+b.y)*.5)
  ctx.quadraticCurveTo(b.x,b.y,(b.x+c.x)*.5,(b.y+c.y)*.5)
  ctx.stroke()
 }
 function redraw(){
  ctx.fillStyle='#fff';ctx.fillRect(0,0,360,624)
  if(base)ctx.drawImage(base,0,0,360,624)
  for(const path of paths)path.pts.forEach((_,i)=>segment(path,i))
  controls()
 }
 function sample(e){
  if(!live||live.id!==e.pointerId)return
  const b=canvas.getBoundingClientRect()
  const p=e.pointerType==='pen'&&e.pressure ? .78+.36*e.pressure : 1
  live.pts.push({x:(e.clientX-b.x)*360/b.width,y:(e.clientY-b.y)*624/b.height,p})
  segment(live,live.pts.length-1)
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button>0)return
  if(!size.hidden){size.hidden=true;controls();return}
  canvas.setPointerCapture(e.pointerId)
  live={id:e.pointerId,program:paper.brush||compileBrush(''),pts:[],width:erase?rub:width,colour:erase?'white':swatches[ink][1]}
  sample(e)
 }
 canvas.onpointermove=e=>{
  if(!live)return
  const samples=e.getCoalescedEvents?.()
  for(const point of samples?.length?samples:[e])sample(point)
 }
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(!live||e.pointerId!==live.id)return
  if(e.forPinch){live=null;redraw();return}
  if(e.type==='pointerup')sample(e)
  live.pts.push(live.pts.at(-1));segment(live,live.pts.length-1)
  paths.push(live);live=null;future=[];controls()
 }
 on('[data-undo]',()=>{if(paths.length){future.push(paths.pop());redraw()}})
 on('[data-redo]',()=>{if(future.length){paths.push(future.pop());redraw()}})
 on('[data-close]',()=>gallery())
 function open(img){
  paper.clearGuide();paths=[];future=[];base=img;saved=img?.src||null
  redraw();shelf.hidden=true;select(false)
 }
 let saved=null
 function gallery(){
  size.hidden=true
  shelf.hidden=false
  const hasDraft=(paths.length||base)&&canvas.toDataURL('image/png')!==saved
  shelf.innerHTML=`<header><h1>Sketches</h1></header>
   <main aria-label="Sketch library"></main>
   <footer><button data-new>New sketch</button><button data-return>Back to drawing</button></footer>`
  const main=q('main')
  const back=()=>{shelf.hidden=true;controls()}
  on('[data-new]',()=>open(null))
  on('[data-return]',back)
  function tile(src,title,go){
   const button=document.createElement('button'),img=new Image(),label=document.createElement('span')
   img.src=src;img.alt=''
   label.textContent=title
   button.append(img,label)
   button.onclick=()=>{if(img.naturalWidth)go(img)}
   main.append(button)
  }
  if(hasDraft)tile(canvas.toDataURL('image/png'),'Current drawing',back)
  drawings.forEach((src,i)=>tile(src,'Sketch '+(drawings.length-i),open))
  if(!main.children.length)main.innerHTML='<p>Saved drawings will appear here.</p>'
  if(hasDraft){
   // Do not throw away the current drawing to switch pages.
   const keep=()=>{const data=canvas.toDataURL('image/png');save(data)}
   for(const button of [q('[data-new]'),...main.querySelectorAll('button:not(:first-child)')])button.addEventListener('click',keep,{once:true,capture:true})
  }
 }
 function save(data){
  saved=data
  drawings=[data,...drawings.filter(x=>x!==data)]
  book.save(drawings)
 }
 on('[data-save]',()=>{
  if(paths.length||base)save(canvas.toDataURL('image/png'))
  gallery()
 })
 colors(false);redraw();select(false)
 if(drawings.length)gallery()
}
