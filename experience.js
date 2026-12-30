import { clamp, progress, constellation } from './experience-geometry.js'

const root=document.documentElement
const guide=document.querySelector('.guide')
const nav=guide.querySelector('.chapters')
const links=Array.from(nav.querySelectorAll('#sections a'))
const sections=links.map(link=>document.querySelector(link.hash))
const dots=nav.querySelectorAll('.route i')
const trail=nav.querySelector('#trail')
const jump=nav.querySelector('.jump')
const currentName=jump.querySelector('span')
const previous=nav.querySelector('.previous')
const next=nav.querySelector('.next')
const compact=matchMedia('(max-width:1050px)')
let current=-2, pending=false, positions=[]
const updateArrow=(a,i,hint)=>{
 const link=i===-1?{hash:"#a",textContent:"Overview"}:links[i]
 a.setAttribute('aria-label',link?hint+' '+link.textContent:hint+' section')
 if(link){
  a.href=link.hash
  a.removeAttribute('aria-disabled')
 }else{
  a.removeAttribute('href')
  a.setAttribute('aria-disabled','true')
 }
}
function setSection(index){
 if(index===current)return
 current=index
 links.forEach((link,i)=>{
  if(i===index)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
  dots[i].classList.toggle('here',i===index)
  dots[i].classList.toggle('past',i<index)
 })
 currentName.textContent=links[index]?.textContent||'Overview'
 jump.setAttribute('aria-label',index<0?'Overview. Choose section':links[index].textContent+', section '+(index+1)+' of '+links.length+'. Choose section')
 updateArrow(previous,index-1,'Previous,')
 updateArrow(next,index+1,'Next,')
}
function follow(){
 pending=false
 const y=Math.max(0,window.scrollY)
 const {index, percent}=progress(positions,y)
 setSection(y<positions[0]-1?-1:index)
 trail.setAttribute('x2',percent+'%')
}
function schedule(){
 if(!pending){ pending=true; requestAnimationFrame(follow) }
}
function measure(){
 const bar=guide.offsetHeight
 const height=window.innerHeight
 const maximum=Math.max(0,document.documentElement.scrollHeight-height)
 // The next chapter takes over as its text enters the upper third of the reading area.
 positions=sections.map((section,i)=>{
  const top=section.getBoundingClientRect().top+scrollY
  const boundary=bar+(height-bar)*(i===links.length-1 ? .32 : .31)
  return Math.min(i===links.length-1?maximum-22:maximum,Math.max(0,top-boundary))
 })
 // Keep the last two destinations distinct on a tall display.
 for(let i=positions.length-2;i>0;i--)positions[i]=Math.max(0,Math.min(positions[i],positions[i+1]-Math.min(105,maximum/links.length)))
 schedule()
}
function menu(open){
 nav.classList.toggle('open',open)
 jump.setAttribute('aria-expanded',String(open))
}
jump.addEventListener('click',()=>menu(!nav.classList.contains('open')))
guide.addEventListener('keydown',e=>{
 if(e.key==='Escape' && nav.classList.contains('open')){menu(false);jump.focus({preventScroll:true})}
 if(e.target===jump&&e.key==='ArrowDown'){e.preventDefault();menu(true);links[Math.max(0,current)].focus()}
})
document.addEventListener('pointerdown',e=>{if(!guide.contains(e.target))menu(false)})
document.addEventListener('focusin',e=>{if(!guide.contains(e.target))menu(false)})
nav.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 menu(false)
 const target=document.querySelector(a.hash)
 if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true})}
})
compact.addEventListener('change',()=>menu(false))
root.classList.add('enhanced')
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',measure)
window.addEventListener('pageshow',measure)
window.addEventListener('load',measure)
document.fonts.ready.then(measure)
if('ResizeObserver' in window){
 const observer=new ResizeObserver(measure)
 for(const node of [document.body,guide,...sections,document.querySelector('#example')])observer.observe(node)
}
measure()
follow()
const one=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
function remember(k,v){try{localStorage.setItem('journey-'+k,String(v))}catch{}}
function read(k){try{return localStorage.getItem('journey-'+k)==='true'}catch{return false}}
const pressed=(button,v)=>button.setAttribute('aria-pressed',String(v))
const theme=one('.tone'),motion=one('.motion'),prefersStill=matchMedia('(prefers-reduced-motion: reduce)')
function setTone(dark){
 root.dataset.theme=dark?'dark':'light';pressed(theme,dark)
 theme.title=dark?'Light theme':'Dark theme'
 theme.setAttribute('aria-label','Dark theme')
 theme.querySelector('path').setAttribute('d',dark?'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4':'M21 13A9 9 0 1111 3a7.5 7.5 0 0010 10Z')
}
theme.onclick=()=>{
 setTone(root.dataset.theme!=='dark')
 try{localStorage.setItem('theme',root.dataset.theme)}catch{}
}
setTone(root.dataset.theme==='dark')


// The clocks on the two gables follow Tallinn time.
const localTime=one('.local-time')
const tallinn=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Tallinn',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
function harbourTime(){
 const now=new Date()
 const label=tallinn.format(now)
 const [hour,minute]=label.split(':').map(Number)
 one('#hour-hand').setAttribute('transform','rotate('+(hour%12*30+minute/2)+')')
 one('#minute-hand').setAttribute('transform','rotate('+minute*6+')')
 localTime.querySelector('time').textContent=label
 localTime.hidden=false
 setTimeout(harbourTime,60000-now.getSeconds()*1000-now.getMilliseconds())
}
harbourTime()

// Map links work as ordinary anchors before enhancement.
const caption=one('#harbour-caption'), invitation=caption.textContent
for(const link of all('.island a')){
 const describe=()=>{caption.textContent=link.dataset.caption}
 const restore=()=>{caption.textContent=one('.island a:focus-visible')?.dataset.caption||invitation}
 link.addEventListener('pointerenter',describe)
 link.addEventListener('focus',describe)
 link.addEventListener('pointerleave',restore)
 link.addEventListener('blur',restore)
}

// The examples use fictional data. All state stays on this page.
const allocation=one('#allocation')
function balance(){
 const applied=Number(allocation.value),remainder=Number(allocation.max)-applied
 const euros=n=>'€'+n.toLocaleString('en-US')
 allocation.setAttribute('aria-valuetext',euros(applied)+' applied')
 one('#settled').textContent=euros(applied)
 one('#carried').textContent=euros(remainder)
 one('#carry-note').textContent=remainder
  ? 'Carry '+euros(remainder)+' into the new year as a prepayment.'
  : 'The full payment settled invoices. No prepayment remains.'
}
one('.payment-controls').hidden=one('#restore-payment').hidden=false
allocation.oninput=balance
one('#restore-payment').onclick=()=>{allocation.value=allocation.defaultValue;balance()}
balance()

function choices(key,render){
 const buttons=all('[data-'+key+']')
 buttons[0].parentElement.hidden=false
 buttons.forEach(button=>button.onclick=()=>{
  buttons.forEach(item=>pressed(item,item===button))
  render(Number(button.dataset[key]))
 })
 render(0)
}

const letters=[
 ['Incoming message','I’m |Mira| from |Pine Pier|. We paid invoice |1042|. Why is it still open? Please call me.',
  'The consultant sees the original message. Try masking the identifying details before drafting a reply.'],
 ['After local masking','I’m |[Name]| from |[Company]|. We paid invoice |[Invoice]|. Why is it still open? Please call me.',
  'The question survives. The consultant can restore these details locally when the draft comes back.'],
 ['Assistant’s draft','Hello |[Name]|, I’ll check whether the payment was applied to invoice |[Invoice]|. When would be a good time to call?',
  'An open invoice has several possible explanations. The draft makes no assumption about the payment.'],
 ['Ready for review','Hello |Mira|, I’ll check whether the payment was applied to invoice |1042|. When would be a good time to call?',
  'The consultant checks the draft, confirms the customer and schedules a call in the ERP. The workflow checks that the activity was saved.']
]
// Size the letter to its longest stage so the controls stay under the pointer.
const stages=letters.map(([title,message,note],i)=>{
 const body=i?document.createElement('p'):one('#mail-content')
 const hint=i?document.createElement('p'):one('#mail-note')
 body.replaceChildren(...message.split('|').map((part,k)=>{
  if(k%2===0)return document.createTextNode(part)
  const mark=document.createElement('mark')
  mark.textContent=part
  return mark
 }))
 hint.textContent=note
 if(i){
  one('#letters').append(body)
  one('#mail-notes').append(hint)
 }
 return {title,body,hint}
})
choices('mail',i=>{
 one('#mail-title').textContent=stages[i].title
 stages.forEach(({body,hint},j)=>{
  body.classList.toggle('inactive',i!==j)
  hint.classList.toggle('inactive',i!==j)
 })
})

choices('test',i=>{
 const invoices=[1042] // The ERP saved the invoice before the connection dropped.
 if(i!==2||!invoices.includes(1042))invoices.push(1042)
 const passes=i===0||invoices.length===1
 one('#copies').textContent=invoices.length
 one('.test-face').classList.toggle('repaired',invoices.length===1)
 const result=document.createElement('strong')
 result.textContent=passes?'Pass. ':'Fail. '
 one('#test-outcome').replaceChildren(result,[
  'The response says success. This test misses the second invoice. Try counting the records.',
  'We expected one invoice and found two. The retry created a duplicate. Try checking for an existing invoice first.',
  'The retry found invoice 1042 and skipped the second import. The same count check now finds exactly one record.'
 ][i])
})

const dictionary=[
 ['arve','arvet','arves','arveid'],
 ['ladu','ladu','laos','ladusid'],
 ['kaup','kaupa','kaubas','kaupu']
]
const forms=['Singular partitive','Singular inessive','Plural partitive']
const hints=[
 'After “two”, use this singular form. Sometimes it looks exactly like the base word.',
 'This form usually expresses “in”. Look at how the stem changes in the word for warehouse.',
 'Use this form for an unspecified number of things. Compare it with the singular form used after “two”.'
]
let noun=0,form=0
function inflect(){
 one('#word-base').textContent=dictionary[noun][0]
 one('#word-result').textContent=dictionary[noun][form+1]
 one('#word-rule').textContent=forms[form]
 one('#word-note').textContent=hints[form]
 if(noun===2&&form===2){
  const alternative=document.createElement('span')
  alternative.lang='et'
  alternative.textContent='kaupasid'
  one('#word-note').replaceChildren('The dictionary also accepts ',alternative,'. An assistant should recognise both forms.')
 }
}
choices('noun',i=>{noun=i;inflect()})
choices('form',i=>{form=i;inflect()})

// Goods receipt simulation. No data leaves this page.
const matchResult=one('#matchResult'),approve=one('#approve'),stock=one('.stock'),matchers=all('[data-sku]')
let received=false,matched=false
one('.match').hidden=one('.approval').hidden=false
function receipt(){
 stock.classList.toggle('posted',received)
 one('#onhand').textContent=received?'9':'6'
 one('#incoming strong').textContent=received?'0':'3'
 approve.disabled=!matched||received
 approve.textContent=received?'Receipt saved':'Approve receipt'
 matchers.forEach(b=>b.disabled=received)
}
matchers.forEach(b=>b.onclick=()=>{
 matched=b.dataset.sku==='amber'
 matchers.forEach(btn=>pressed(btn,b===btn))
 matchResult.textContent=matched?'A17 Amber matches. Review the draft for 3 cartons at the main warehouse. There are still 6 on hand.':'The label says amber. White is a different item. No stock has changed.'
 receipt()
})
approve.onclick=()=>{
 if(!matched||received)return
 received=true
 matchResult.textContent='Saved and checked in the simulation. The main warehouse now has 9 cartons of A17 Amber.'
 receipt()
}
one('#reset').onclick=()=>{
 received=matched=false
 queueArt()
 matchers.forEach(b=>pressed(b,false))
 matchResult.textContent='A draft leaves the stock count unchanged.'
 receipt()
}
const compare=one('#compare')
compare.hidden=false
compare.onclick=()=>{
 const checked=one('.books').classList.toggle('checked')
 pressed(compare,checked)
 compare.textContent=checked?'Reset comparison':'Compare invoices'
 one('#verdict').textContent=checked?'Invoice 1042 is €300 short. Invoice 1043 is €300 over. Check the payment allocation before sign-off.':'Check each open amount before signing off.'
}
one('.flow').hidden=one('.sample').hidden=one('#advance').hidden=false
const flowSteps=all('[data-flow]'),advance=one('#advance')
const copy=[one('#flowText').textContent,'The assistant looks for product guidance on supplier item codes, item matching and goods receipts.','An example answer suggests checking the supplier’s codes against ERP items and confirming the warehouse before saving the receipt.','The reader can open the cited guide and check the steps. This walkthrough illustrates the process with a fictional question.']
let phase=0
function goTo(n){
 phase=n
 flowSteps.forEach((s,i)=>pressed(s,i===n))
 one('#flowText').textContent=copy[n]
 advance.textContent=['Follow the question →','See the answer →','Check the source →','Start again ↺'][n]
}
flowSteps.forEach((s,i)=>s.onclick=()=>goTo(i))
advance.onclick=()=>goTo((phase+1)%4)
const projects=all('#allProjects details'),list=one('#list')
const map=one('#stars'),paths=one('#paths'),search=one('#query'),category=one('#category')
// The map and searchable list share the same static records.
const coordinates=constellation(projects.length)
const skyPoints=projects.map((record,i)=>{
 const {x,y}=coordinates[i]
 const el=document.createElement('button')
 el.type='button';el.className='star'
 el.title=record.querySelector('.desc').textContent
 el.setAttribute('aria-label',el.title)
 el.style.left=x*100+'%';el.style.top=y*100+'%'
 el.onclick=()=>select(i)
 el.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault();select(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
  skyPoints[selection].el.focus({preventScroll:true})
 }
 map.append(el)
 return {x:x*640,y:y*490,el,record}
})
function paint(tag,attrs){
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
 Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));paths.append(node);return node
}
for(let i=0;i<165;i++){
 paint('circle',{cx:320+Math.sin(i*17.82)*310,cy:245+Math.sin(i*11.3)*240,r:i%4===0?1.7:.9,fill:'#bfe8ff',opacity:.25+i%5*.08})
}
const edges=[]
skyPoints.forEach((p,i)=>{
 const sorted=skyPoints.slice(0,i).map((q,j)=>({q,j,d:Math.hypot(p.x-q.x,p.y-q.y)})).sort((a,b)=>a.d-b.d)
 for(const {q,j} of sorted.slice(0,i%3?2:1)){
  const edge=paint('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y})
  edges.push({edge,i,j})
 }
})
let selection=0
function select(i){
 selection=(i+projects.length)%projects.length
 const {record,el}=skyPoints[selection]
 skyPoints.forEach(p=>{pressed(p.el,p.el===el);p.el.tabIndex=p.el===el?0:-1})
 edges.forEach(({edge,i,j})=>{
  const lit=i===selection||j===selection
  edge.setAttribute('stroke',lit?'#ffc18d':'#83bfdb65')
  edge.setAttribute('stroke-width',lit?2.3:1.2)
 })
 one('#counter').textContent=(selection+1)+' / '+projects.length
 one('#starName').textContent=el.title
 one('#starDetail').textContent=record.querySelector('p').textContent.split(/(?<=\.)\s/).slice(0,2).join(' ')
 one('#openStar').href='#'+record.id
}
one('#prevProject').onclick=()=>select(selection-1)
one('#nextProject').onclick=()=>select(selection+1)
select(projects.indexOf(one('#astromech-link')))
one('.atlas').hidden=one('.filters').hidden=false
function filter(){
 const q=search.value.trim().toLowerCase()
 let total=0
 projects.forEach(r=>{
  r.hidden=!!((category.value&&r.dataset.cat!==category.value)||!r.textContent.toLowerCase().includes(q))
  if(!r.hidden)total++
 })
 one('#count').textContent=total?total+' of '+projects.length+' projects. Names are anonymised. Each status is dated.':'No projects found. Try a different term or clear the filters.'
}
function clearFilters(){search.value=category.value='';filter()}
one('#clear').onclick=clearFilters
search.oninput=category.onchange=filter
filter()
// Unfold nested project, case and evidence links, even under a conflicting filter.
function reveal(hash){
 const target=document.getElementById(hash.slice(1))
 if(!target)return
 const details=target.closest('details')
 if(!details && target.id!=='index')return
 if(target.id==='index')list.open=true
 if(target.classList.contains('entry')){
  clearFilters()
  select(projects.indexOf(target))
  projects.forEach(p=>{if(p!==target)p.open=false})
 }
 for(let node=details;node;node=node.parentElement.closest('details'))node.open=true
 measure()
 target.scrollIntoView({block:'start'})
}
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]')
 if(link && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)reveal(link.getAttribute('href'))
})
window.addEventListener('hashchange',()=>reveal(location.hash))
reveal(location.hash)

const panoramas=all('.vista')
const machine=one('.machine'),wire=one('#wire'),distance=wire.getTotalLength(),signals=all('.signals circle')
let moving=false,frame=0,lastPaint=0
let clock=0
function draw(t){
 frame=0
 const h=innerHeight
 for(const image of panoramas){
  const r=image.parentElement.getBoundingClientRect()
  if(r.bottom<0||r.top>h) continue
  const p=clamp((h-r.top)/(h+r.height))-.5
  image.style.transform=moving?'translate3d(0,'+(p*r.height*.18)+'px,0)':'none'
 }
 const r=machine.getBoundingClientRect()
 if(moving&&r.bottom>0&&r.top<h&&!document.hidden){
  clock+=(Math.min(t-lastPaint,60))/9000
  signals.forEach((s,i)=>{
   const p=(clock+i*.5+scrollY/Math.max(1,h)*.42)%1
   const pt=wire.getPointAtLength(distance*p)
   s.setAttribute('cx',pt.x);s.setAttribute('cy',pt.y)
  })
  frame=requestAnimationFrame(draw)
 }
 lastPaint=t
 const rect=one('#matching').getBoundingClientRect()
 const phase=clamp((h*.94-rect.top)/(h*.58))
 stock.dataset.arrival=phase>.24?'review':'delivery'
 const lift=clamp((h*1.04-rect.top)/(h*.67))
 all('.load').forEach((el,i)=>{
  const progress=received||matched?1:moving?clamp(lift*1.35-i*.14):1
  el.setAttribute('transform','translate('+(-55*(1-progress))+' '+(27.5*(1-progress))+')')
  el.setAttribute('opacity',.85+progress*.15)
 })
}
function queueArt(){if(!frame)frame=requestAnimationFrame(draw)}
let paused=read('paused')
function motionSetting(){
 moving=!prefersStill.matches&&!paused
 root.classList.toggle('moving',moving)
 one('.signals').setAttribute('visibility',moving?'visible':'hidden')
 motion.title=prefersStill.matches?'Reduced motion':moving?'Pause motion':'Resume motion'
 motion.disabled=prefersStill.matches
 pressed(motion,!moving)
 motion.setAttribute('aria-label',motion.title)
 motion.querySelector('path').setAttribute('d',moving?'M8 4V20M16 4V20':'M7 4L19 12L7 20Z')
 if(!moving)panoramas.forEach(el=>el.style.transform='none')
 queueArt()
}
motion.onclick=()=>{paused=moving;remember('paused',paused);motionSetting()}
prefersStill.addEventListener('change',motionSetting)
document.addEventListener('visibilitychange',queueArt)
window.addEventListener('scroll',queueArt,{passive:true})
window.addEventListener('resize',queueArt)
window.addEventListener('load',queueArt)
approve.addEventListener('click',queueArt)
motionSetting()
measure()
