// Compile once per tool choice. The hot path only multiplies positions,
// and each stroke keeps the transform table it was created with.
export function compileBrush(mode){
 const matrices=[[1,0,0,1,0,0]]
 if(mode==='mirror')matrices.push([-1,0,0,1,360,0])
 return {matrices}
}
export const extra=[['Mulberry','#872449'],['Coral','#d46f74'],['Peach','#ffb772'],['Citron','#d4df68'],['Sea glass','#76bdc0'],['Iris','#473a9c'],['Lilac','#a890c7']]

export function studioTools(paper,actions){
 const header=paper.querySelector('.vs-top')
 header.insertAdjacentHTML('beforeend','<div class="vs-tab"><button data-current>Tools</button><button data-tools aria-label="All drawing tools" aria-expanded="false"><i></i></button></div>')
 header.insertAdjacentHTML('afterend','<img class="vs-guide" alt="" hidden><section class="vs-drawer" hidden></section><input type="file" accept="image/png,image/jpeg,image/webp" hidden>')
 const q=s=>paper.querySelector(s),drawer=q('.vs-drawer'),guide=q('.vs-guide'),file=q('input')
 drawer.innerHTML=`
  <button data-brush="trace"><span>Trace<small>Use a photo guide</small></span><b>Use</b></button>
  <button data-brush="moreink"><span>More colors<small>Add seven inks</small></span><b>Use</b></button>`
 let more=false
 function show(open){
  drawer.hidden=!open
  for(const button of paper.querySelectorAll('.vs-tab button'))button.setAttribute('aria-expanded',open)
 }
 for(const button of paper.querySelectorAll('.vs-tab button'))button.onclick=()=>show(drawer.hidden)
 paper.addEventListener('pointerdown',e=>{if(!e.target.closest('.vs-drawer,.vs-tab'))show(false)},true)
 q('[data-brush=moreink]').onclick=()=>{
  more=!more
  actions.colors(more)
  q('[data-brush=moreink] b').textContent=more?'On':'Use'
  show(false)
 }
 paper.clearGuide=()=>{
  if(guide.src)URL.revokeObjectURL(guide.src)
  guide.removeAttribute('src')
  guide.hidden=true
  q('[data-brush=trace] b').textContent='Use'
 }
 q('[data-brush=trace]').onclick=()=>{
  show(false)
  if(guide.hidden)file.click()
  else paper.clearGuide()
 }
 file.onchange=()=>{
  const item=file.files[0]
  if(item&&['image/png','image/jpeg','image/webp'].includes(item.type)){
   guide.src=URL.createObjectURL(item)
   guide.hidden=false
   q('[data-brush=trace] b').textContent='On'
  }
  file.value=''
 }
}
