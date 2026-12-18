import {rings,glide,newShip,rewind,tolerance,rate,gates,newJet,launch,fly,profile,settle,purchase,price,height,angle,update,newRun,finish,hazards,largeTank,safeSpeed} from './physics.mjs'
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const saveKey='epoch-road-v1'
function load(){
  try{return profile(JSON.parse(sessionStorage.getItem(saveKey)))}
  catch{return profile()}
}
const player=load()
function save(){
  try{sessionStorage.setItem(saveKey,JSON.stringify(player))}catch{}
}
const capacity=()=>player.upgraded?largeTank:100
const start=()=>({...newRun(capacity()),jet:false,ufo:false,z:0,vz:0,cool:0,
  ...(player.ufo?newShip():player.jet?newJet():{}),cycle:player.cycle})
let movie=player.seen || player.coins || player.upgraded ? -1:0
function skip(){
  movie=-1
  player.seen=true
  save()
  document.body.classList.remove('cinema')
  el('skip').hidden=true
}
const hud=document.querySelector('output'), car=start()
const inputs={gas:new Set(),brake:new Set()}
const keys={ArrowUp:"gas",ArrowDown:"brake",KeyW:"gas",KeyS:"brake",ArrowRight:'gas',KeyD:'gas',ArrowLeft:'brake',KeyA:'brake'}
for(const id of Object.keys(inputs)){
  const button=document.getElementById(id)
  button.onpointerdown=e=>{
    button.setPointerCapture(e.pointerId)
    inputs[id].add(e.pointerId)
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>inputs[id].delete(e.pointerId)
  button.oncontextmenu=e=>e.preventDefault()
}
function release(){inputs.gas.clear();inputs.brake.clear()}
function reset(){release();impact=victory=-1e5;Object.assign(car,start());result.hidden=true}
document.querySelector('#reset').onclick=reset
window.onpagehide=window.onblur=document.onvisibilitychange=release
window.onkeydown=e=>{
  if(!menu.hidden){
    if(e.code==='Enter' && e.target===document.body)el('play').click()
    return
  }
  if(e.code==='Escape' && !result.hidden){
    if(!el('confirm').hidden)el('cancel').click()
    else if(!el('home').hidden)showMenu()
    return
  }
  if(movie>=0 && result.hidden){skip();e.preventDefault();return}
  if(e.repeat || !result.hidden && e.code!=="KeyR")return
  if(e.code==='Space' && car.jet && result.hidden){
    e.preventDefault()
    launch(car)
  }
  if(keys[e.code])inputs[keys[e.code]].add(e.code)
  if(e.code==='KeyR')reset()
}
window.onkeyup=e=>inputs[keys[e.code]]?.delete(e.code)

let w,h,m
window.onresize=()=>{
  w=innerWidth;h=innerHeight
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  m=Math.min(h/20,w/16)
}
window.onresize()
const dark='#142e36', brass='#ffbc52', red='#db5027', cream='#fff1bf'
function fill(color){ctx.fillStyle=color;ctx.fill()}
function box(x,y,width,height,color,r=0){
  ctx.beginPath();ctx.roundRect(x,y,width,height,r);fill(color)
}
function dot(x,y,r,color){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);fill(color)
}
function poly(color,...points){
  ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  fill(color)
}
function sky(){
  const gradient=ctx.createLinearGradient(0,0,0,h*.65)
  gradient.addColorStop(0,'#68c4cd');gradient.addColorStop(.58,'#ffe2a5');gradient.addColorStop(1,'#ff995b')
  box(0,0,w,h,gradient)
  const u=Math.min(w,h)
  dot(w*.74,h*.29,u*.126,'#ffedaf66')
  dot(w*.74,h*.29,u*.104,'#fff6ce')
  for(let i=0;i<11;i++){
    let x=((i*.37+1-car.x*.0006)%1.3+1.3)%1.3-.2
    box(x*w,h*(.15+.035*(i%6)),u*(.07+i%4*.05),u*.008,'#fff6d68c',6)
  }
  for(const [layer,color] of ['#dea375','#ac7861','#586b64','#285159'].entries()){
    const base=h*(.39+layer*.074)
    const shift=car.x*m*(.04+.065*layer)
    const ridge=x=>base-u*(.077*Math.sin(x*8+layer)+.04*Math.sin(x*17)+.012*Math.cos(x*51))
    ctx.beginPath();ctx.moveTo(0,h)
    for(let i=0;i<w+10;i+=8)ctx.lineTo(i,ridge((i+shift)/u))
    ctx.lineTo(w,h);fill(color)
    if(layer===2){
      for(let i=-shift%(u*.8);i<w;i+=u*.8){
        const y=ridge(i/u+shift/u)+u*.025
        for(let j=0;j<3;j++){
          const top=y-u*(.14-j*.026),x=i+j*u*.031
          box(x,top,u*.017,u*.18,color)
          box(x-u*.003,top,u*.023,u*.009,color)
          for(let k=0;k<7;k++)dot(x-k*u*.017,top-u*(.012+k*.006),u*(.006+k*.002),'#90675030')
        }
        box(i-u*.04,y-u*.055,u*.16,u*.12,color)
        for(let j=0;j<6;j++)box(i+u*(j*.024-.03),y-u*.044,u*.011,u*.017,brass)
      }
    }
    if(layer===3)for(let i=Math.floor(shift/12);i<(shift+w)/12+1;i++){
      const x=i*12-shift,y=ridge(i*12/u),s=u*(.06+.035*Math.sin(i*73))
      poly(color,x-s*.25,y+10,x,y-s,x+s*.25,y+10)
    }
  }
}
function wagon(t){
  for(let i=0;i<10;i++){
    const p=(t*.00065+i/10)%1
    ctx.globalAlpha=(1-p)*.84
    dot(26-p*(42+car.v*9),-77-p*39+3*Math.sin(i),4+p*14,'#fff9de')
  }
  ctx.globalAlpha=1
  box(-48,-65,44,46,dark,4)
  box(-42,-60,31,24,'#7fced0',3)
  poly('#d6f1da',-41,-58,-21,-58,-40,-41)
  box(-54,-70,55,8,red,4)
  box(-52,-70,51,2,brass)
  box(-48,-36,41,19,red)
  box(-44,-33,20,10,'#b43820',2)
  for(let j=0;j<3;j++)box(-41+j*6,-31,3,6,brass,1)
  if(player.upgraded){
    box(-57,-48,10,28,dark,2)
    for(let j=0;j<3;j++)box(-56,-44+j*8,8,3,brass)
  }
  box(20,-73,12,34,dark)
  box(16,-76,20,8,dark,2)
  box(18,-69,16,4,brass)
  box(0,-56,13,14,brass,5)
  box(-12,-49,58,33,dark,13)
  box(-8,-45,48,19,'#326169',8)
  box(-6,-43,43,4,'#65a093',2)
  for(const x of [-5,13,32])box(x,-49,4,31,brass)
  dot(45,-32,7,brass);dot(47,-32,4,cream)
  box(-54,-23,108,11,dark,3)
  box(-52,-22,104,5,red)
  for(const x of [-30,30]){
    ctx.save();ctx.translate(x,-14);ctx.rotate(car.x*20/14)
    dot(0,0,15,dark);dot(0,0,12,brass);dot(0,0,10,'#743e2c')
    for(let j=0;j<5;j++){ctx.rotate(Math.PI/5);box(-10,-1,20,2,'#ec8940')}
    dot(0,0,5,dark);dot(0,0,3,cream);ctx.restore()
  }
  box(-30,-17,60,4,'#dbe4c7',2)
}

const el=id=>document.getElementById(id)
const result=el('result')
el('skip').onclick=skip
let impact=-1e5,victory=-1e5
const menu=el('menu')
const eras=[...menu.querySelectorAll('nav button')]
function showMenu(){
  reset()
  menu.hidden=false
  const current=car.ufo?2:car.jet?1:0
  menu.style.setProperty('--accent',['#ffb34d','#79efff','#83ffce'][current])
  el('chapter').textContent='ДОРОГА ЭПОХ   /   КРУГ '+player.cycle
  el('play').textContent=player.seen?'Продолжить ▶':'Играть ▶'
  el('rule').textContent=matchMedia('(pointer: coarse)').matches?
    ['Удерживайте газ. Тормозите перед барьерами.','Держите газ и жмите BOOST за 30 м до барьера.','Ведите НЛО кнопками «Вверх» и «Вниз».'][current]:
    ['Держите газ → и тормозите ← перед барьерами.','Газ → и пробел за 30 м до барьера.','Меняйте высоту ↑ ↓ и пролетайте в ворота.'][current]
  eras.forEach((b,i)=>{
    b.disabled=![true,player.unlocked,player.orbit][i]
    b.setAttribute('aria-pressed',i===current)
    b.querySelector('b').textContent='0'+(i+1)+' / '+(b.disabled?'Закрыто':i===current?'Выбрано':'Открыто')
  })
}
eras.forEach((b,i)=>b.onclick=()=>{
  player.jet=i===1
  player.ufo=i===2
  save()
  showMenu()
})
el('play').onclick=()=>{menu.hidden=true;reset()}
el('shop').onclick=()=>{menu.hidden=true;openGarage(false)}
el('home').onclick=showMenu
el('again').onclick=reset
showMenu()
el('orbit').onclick=()=>{
  if(result.hidden || !player.orbit)return
  if(car.ufo){
    if(!rewind(player,car))return
    movie=0
  }else{
    player.ufo=true
    player.jet=false
  }
  save()
  reset()
}


el('boost').onpointerdown=e=>{e.preventDefault();launch(car)}
el('boost').onclick=e=>{if(e.detail===0)launch(car)}
el('switch').onclick=()=>{
  if(!player.unlocked || result.hidden)return
  player.jet=!player.jet
  player.ufo=false
  save()
  reset()
}
function refresh(){
  const cleared=car.ufo && car.status==='won'
  el('orbit').hidden=!player.orbit || car.ufo && !cleared
  el('orbit').textContent=cleared?'В разлом · круг '+(player.cycle+1)+' →':'Эра 03 · НЛО →'
  el('again').hidden=cleared
  el('home').hidden=cleared
  el('part').classList.toggle('installed',player.upgraded)
  el('confirm').hidden=true
  el('buy').hidden=false
  el('switch').hidden=!player.unlocked || cleared
  el('switch').textContent=car.jet?'← Эра пара':'Эра 02 · RIFT GT →'
  el('part').hidden=car.jet || car.ufo
  result.querySelector('small').textContent=car.ufo?'ГАРАЖ / 03':car.jet?'ГАРАЖ / 02':'ГАРАЖ / 01'

  const buy=el('buy'), missing=price-player.coins
  el('balance').textContent='● '+player.coins+' мон.'
  el('garage').textContent='Гараж  ·  ● '+player.coins
  buy.disabled=player.upgraded || missing>0
  buy.textContent=player.upgraded?'✓ Установлен · 140 угля':missing>0?
    'Цена '+price+' · не хватает '+missing:'Купить за '+price+' мон.'
}
function openGarage(ended){
  release()
  result.hidden=false
  el('distance').hidden=!ended
  el('distance').firstElementChild.style.width=(100*car.x/finish)+'%'
  el('income').hidden=!ended
  result.querySelector('h2').textContent=!ended?'Паровая повозка':car.status==='won'?'Финиш!':'Уголь закончился'
  el('details').textContent=ended?Math.floor(car.x)+' из '+finish+' м · Ударов: '+car.hits:'За каждый полный метр вы получите монету.'
  if(car.jet){
    result.querySelector('h2').textContent=({crash:'Удар о барьер',won:'Финиш! RIFT GT',empty:'Заряд исчерпан'})[car.status] || 'RIFT GT'
    if(car.status!=='won')el('details').textContent=(ended?Math.floor(car.x)+' м · ':'')+'Держите газ и нажмите BOOST за 30 м до барьера.'
  }
  if(car.ufo){
    result.querySelector('h2').textContent=({crash:'Столкновение',won:'Разлом открыт',empty:'Заряд исчерпан'})[car.status] || 'НЛО'
    el('details').textContent=car.status==='won'?'330 м · Круг '+player.cycle+' пройден. Бункер и монеты сохранятся.':(ended?Math.floor(car.x)+' м · ':'')+'Ведите НЛО через просветы. Отпустите кнопку, чтобы удержать высоту.'
  }
  if(ended){
    el('reward').textContent='+'+settle(player,car)+' мон.'
    save()
  }
  refresh()
  el('again').textContent=ended?'Новый заезд →':'На старт →'
  const target=car.status==='won'?(car.jet||car.ufo?'orbit':'switch'):car.ufo || car.jet || el('buy').disabled?'again':'buy'
  el(target).focus()
}
el('garage').onclick=()=>{if(car.status==='ready')openGarage(false)}
el('buy').onclick=()=>{
  el('buy').hidden=true
  el('confirm').hidden=false
  el('cancel').focus()
}
el('cancel').onclick=()=>{refresh();el('buy').focus()}
el('yes').onclick=()=>{
  if(el('confirm').hidden)return
  if(result.hidden || !purchase(player))return
  save()
  refresh()
  el('again').focus()
}
refresh()
function indicators(){
  document.body.classList.toggle('jet',car.jet || car.ufo)
  document.body.classList.toggle('ship',car.ufo)
  el('gas').textContent=car.ufo?'ВВЕРХ ▲':'ГАЗ  ▶'
  el('brake').textContent=car.ufo?'▼ ВНИЗ':'◀  ТОРМОЗ'
  document.querySelector('header small').textContent=(car.ufo?'03 / НЛО':car.jet?'02 / RIFT GT':'01 / ЭРА ПАРА')+' · КРУГ '+player.cycle
  el('boost').hidden=!car.jet
  el('boost').disabled=car.cool>0
  el('boost').textContent=car.cool>0?'↻ '+car.cool.toFixed(1)+' с':w>760?'BOOST · пробел':'BOOST'
  el('fuel').textContent=(car.jet||car.ufo?'ЗАРЯД  ':'УГОЛЬ  ')+Math.ceil(car.fuel)+' / '+car.capacity
  el('coal').style.width=100*car.fuel/car.capacity+'%'
  el('coal').style.background=car.fuel<20?'#ff6941':car.jet?'#56ffff':brass
  const gap=hazards[car.next]-car.x
  const ended=['empty','won','crash'].includes(car.status)
  el('signal').textContent=ended?'':car.timer>0?car.notice:
    gap<=18?'⚠  '+Math.ceil(gap)+' м  ·  до '+Math.floor(safeSpeed*3.6)+' км/ч':
    finish-car.x<25?'Финиш через '+Math.ceil(finish-car.x)+' м':''
  if(car.jet){
    const left=gates[car.next]-car.x
    el('signal').textContent=ended?'':car.status==='ready'?'Газ + BOOST за 30 м до барьера':
      car.z>0?'Высота '+car.z.toFixed(1)+' м':car.timer>0?car.notice:
      left<=45 && car.cool<=0?'↑ BOOST сейчас · '+Math.max(0,Math.ceil(left))+' м':
      left<=75?'Барьер через '+Math.ceil(left)+' м':finish-car.x<40?'Финиш через '+Math.ceil(finish-car.x)+' м':''
  }
  if(car.ufo){
    const gate=rings[car.next]
    el('signal').textContent=ended?'':car.status==='ready'?'Удерживайте ▲ для взлёта':!gate?'Разлом · '+Math.ceil(finish-car.x)+' м':
      (gate.z===7?'▲ Вверх':'▼ Вниз')+' · '+Math.max(0,Math.ceil(gate.x-car.x))+' м'
    el('coal').style.background=car.fuel<20?'#ff6941':'#77ffe0'
  }
  el('garage').hidden=car.status!=='ready'
  if(ended && result.hidden)openGarage(true)
}
function markers(anchor,road){
  for(const d of [...(car.jet?gates:hazards).slice(car.next),finish]){
    const x=anchor+(d-car.x)*m
    if(x>w+4*m)continue
    ctx.save();ctx.translate(x,road(x));ctx.scale(m,m)
    if(d===finish){
      box(-.07,-5,.14,5,dark)
      for(let i=0;i<8;i++)for(let j=0;j<4;j++)box(i*.4,-5+j*.4,.41,.41,(i+j)%2?cream:dark)
      dot(0,-5.1,.14,brass)
    }else if(car.jet){
      ctx.shadowColor='#ff2876';ctx.shadowBlur=16
      for(let j=0;j<6;j++)box(-.45,-3+j*.5,.9,.35,'#ff3474',.08)
      box(-.55,-3,1.1,.12,'#fff')
      box(-.65,-.3,1.3,.3,'#442349')
    }else{
      ctx.rotate(-angle(d))
      box(-.5,-1.45,.22,1.45,dark)
      box(.5,-1.45,.22,1.45,dark)
      box(-.8,-1.55,1.8,.85,dark,.08)
      for(let i=-.75;i<.6;i+=.56)poly(brass,i,-.78,i+.28,-.78,i+.57,-1.47,i+.29,-1.47)
      dot(.1,-1.85,.26,red);dot(.1,-1.85,.14,cream)
    }
    ctx.restore()
  }
}
function draw(t){
  if(car.ufo){
    space(t,car.x)
    course(t)
    indicators()
    hud.textContent=Math.floor(car.x)+' м · '+car.z.toFixed(1)+' м ↑'
    return
  }
  car.jet?city(t):sky()
  const anchor=w*.32, y=h*.67
  const axle=(height(car.x-1.5)+height(car.x+1.5))/2
  const road=x=>car.jet?y:y+m*(axle-height(car.x+(x-anchor)/m))
  for(const [offset,color] of car.jet?[[0,"#68fbff"],[.12,"#2751a1"],[.36,"#101431"]]:[[0,'#ffcf72'],[.15,'#bc6338'],[.42,'#653e35'],[.78,'#212e34']]){
    ctx.beginPath();ctx.moveTo(0,h)
    for(let x=0;x<=w+4;x+=4)ctx.lineTo(x,road(x)+m*offset)
    ctx.lineTo(w,h);fill(color)
  }
  if(car.jet){
  for(let i=0;i<17;i++){
    const a=i/16
    poly('#363174',w*a,h*.67,w*a+1,h*.67,w*(a*3-1)+3,h,w*(a*3-1),h)
  }
  for(let i=1;i<9;i++)box(0,h*(.67+.006*i*i),w,1,'#353675')
  }else for(let i=Math.floor(car.x-anchor/m);i<car.x+w/m;i++){
    const x=anchor+(i-car.x)*m
    box(x,road(x)+m*(1.2+.45*Math.sin(i*41)),m*.35,m*.095,'#674438',2)
    if(!car.jet && i>0 && i<finish && i%25===0 && hazards.every(d=>Math.abs(d-i)>5)){
      box(x,road(x)-2*m,m*.12,2*m,dark)
      box(x-m*.64,road(x)-2.2*m,m*1.4,m*.8,cream,3)
      ctx.fillStyle=dark;ctx.font='bold '+m*.54+'px system-ui';ctx.textAlign='center'
      ctx.fillText(i,x,road(x)-1.61*m)
    }
  }
  markers(anchor,road);indicators()
  if(car.jet){
    ctx.save();ctx.translate(anchor,y)
    box(-2.9*m,0,5.8*m,.2*m,'#100e2e99',5)
    ctx.translate(0,-car.z*m);ctx.rotate(-car.vz*.019);ctx.scale(m/20,m/20)
    roadster(t);ctx.restore()
  }else{
    ctx.save();ctx.translate(anchor,y);ctx.rotate(-angle(car.x));ctx.scale(m/20,m/20)
    wagon(t);ctx.restore()
  }
  hud.textContent=Math.floor(car.x)+' м   ·   '+Math.round(car.v*3.6)+' км/ч'
}
let last=performance.now(),acc=0
const dt=1/120
function frame(t){
  acc+=Math.min(.1,(t-last)/1000);last=t
  if(!menu.hidden || !result.hidden){
    acc=0
    showroom(t,!menu.hidden)
    requestAnimationFrame(frame)
    return
  }
  if(movie>=0){
    movie+=acc
    acc=0
    cinema(movie)
    if(movie>=3.6)skip()
    requestAnimationFrame(frame)
    return
  }
  for(const id of Object.keys(inputs))document.getElementById(id).classList.toggle('on',!!inputs[id].size)
  const hits=car.hits,previous=car.status
  while(acc>=dt){(car.ufo?glide:car.jet?fly:update)(car,inputs.gas.size,inputs.brake.size,dt);acc-=dt}
  if(hits<car.hits)impact=t
  if(previous==='running' && car.status==='won')victory=t
  draw(t)
  effects(t)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

function city(t){
  const u=Math.min(w,h),g=ctx.createLinearGradient(0,0,0,h*.68)
  g.addColorStop(0,'#090f32');g.addColorStop(.55,'#633e99');g.addColorStop(1,'#ff7195')
  box(0,0,w,h,g)
  for(let i=0;i<85;i++)dot((i*347)%w,(i*i*73)%(h*.46),i%3*.5,'#c4eaff')
  const sun=w*.77,top=h*.34,r=u*.119
  ctx.save()
  ctx.shadowBlur=55;ctx.shadowColor='#ff628a'
  dot(sun,top,r,'#ffab8d');ctx.shadowBlur=0;ctx.clip()
  for(let i=0;i<9;i++)box(sun-r,top+i*r/9,2*r,1+i*.85,'#934d95')
  ctx.restore()
  for(let layer=0;layer<3;layer++){
    const size=u*(.048+.024*layer),shift=car.x*m*(.07+layer*.14)
    const color=['#573d87','#302b66','#15193f'][layer]
    for(let i=Math.floor(shift/size);i*size-shift<w;i++){
      const x=i*size-shift,y=h*(.42+layer*.07)+u*.11*Math.sin(i*71+layer*37)
      box(x,y,size*.94,h,color)
      box(x+size*.2,y-size*.2,size*.55,size,color)
      if(i%4===0){
        box(x+size*.44,y-size*.9,2,size,color)
        dot(x+size*.44,y-size*.9,2,'#ff82ae')
      }
      const neon=i%3?'#60cfff':'#ff5aaf'
      if(layer>0){
        box(x,y,2,size*.8,neon)
        for(let j=0;j<7;j++)box(x+size*.2,y+size*(j*.14+.1),size*.45,2,neon+'77')
      }
    }
  }

}
function roadster(t){
  const ice='#84ffff',ink='#100f29'
  for(let i=0;i<4;i++){
    const y=-26+i*5,x=-53-Math.abs(1.5-i)*2
    box(x-5,y-2.5,13,5,'#383552',1)
    box(x-6,y-2,3,4,ice)
    if(car.z>0){
      const len=44+12*Math.cos(t*.05+i)+i*4
      ctx.shadowBlur=12;ctx.shadowColor='#2cedff'
      poly('#00c8ff',x-6,y-3,x-len,y,x-6,y+3)
      poly('#edffff',x-6,y-2,x-len*.7,y,x-6,y+2)
      ctx.shadowBlur=0
    }
  }
  poly(ink,-52,-30,-18,-41,8,-41,32,-28,52,-24,62,-12,56,-7,-48,-7)
  poly('#ed2544',-54,-29,-23,-36,-15,-41,9,-41,32,-28,55,-22,60,-14,44,-11,-49,-12)
  poly('#42183c',-47,-13,22,-25,12,-13)
  poly('#142049',-27,-29,-13,-39,6,-39,28,-28)
  poly('#66eeff',-8,-38,6,-38,25,-29,19,-29)
  poly('#fa8465',-55,-30,28,-28,53,-23,20,-25)
  poly(ice,39,-24,55,-22,58,-18,46,-20)
  box(-55,-35,20,4,'#ff3855',1);box(-50,-33,4,7,ink)
  box(-23,-10,46,2,ice)
  for(const x of [-34,35]){
    ctx.save();ctx.translate(x,-11);ctx.rotate(car.x*20/11)
    dot(0,0,12,ink);dot(0,0,8.5,ice);dot(0,0,7,ink)
    for(let j=0;j<3;j++){ctx.rotate(Math.PI/3);box(-6,-.85,12,1.7,'#998cdc')}
    dot(0,0,2.5,'#ff4359');ctx.restore()
  }
}

function oval(x,y,a,b,color,rotation=0){
  ctx.beginPath()
  ctx.ellipse(x,y,a,b,rotation,0,Math.PI*2)
  fill(color)
}
function space(t,x){
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#050e28')
  bg.addColorStop(.55,'#15405a')
  bg.addColorStop(1,'#44266e')
  box(0,0,w,h,bg)
  for(let i=1;i<=180;i++){
    const k=i%4+1
    dot(((i*739-x*k*.8)%w+w)%w,(i*i*107)%h,k*.33,'#cefff5aa')
  }
  const r=Math.min(w,h)*.145,px=w*.74-x*.11,py=h*.39
  oval(px,py,r*1.75,r*.31,'#8ee5ef77',-.32)
  const g=ctx.createLinearGradient(px-r,py-r,px+r*.5,py+r*.5)
  g.addColorStop(0,'#eff8ce');g.addColorStop(.45,'#50d0bf');g.addColorStop(1,'#20316b')
  dot(px,py,r,g)
  ctx.beginPath();ctx.ellipse(px,py,r*1.68,r*.23,-.32,0,Math.PI)
  ctx.strokeStyle='#b8fff2bb';ctx.lineWidth=r*.075;ctx.stroke()
  for(let j=0;j<2;j++){
    ctx.beginPath();ctx.moveTo(0,h)
    for(let i=0;i<w+10;i+=9){
      const s=(i+x*(j+1)*2)/h
      ctx.lineTo(i,h*(.795+j*.09+.045*Math.sin(s*12)+.014*Math.sin(s*49)))
    }
    ctx.lineTo(w,h);fill(j?'#080f29':'#192548')
  }
}
function saucer(x,y,s,tilt,t){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(s,s)
  ctx.shadowColor='#4dffed';ctx.shadowBlur=14
  oval(0,10,24,5,'#5cffe5')
  ctx.shadowBlur=0
  oval(0,1,47,12,'#121636')
  oval(0,-6,43,12,'#82a5d3')
  oval(0,-10,24,16,'#1d416e')
  oval(-2,-12,20,13,'#6befe9')
  oval(-9,-17,8,4,'#effffa',-.4)
  oval(0,-3,49,6,'#e8eeff')
  oval(0,0,49,5,'#536494')
  for(let j=-3;j<=3;j++)dot(j*13,1-j*j*.25,2.6,Math.sin(t*.006+j)>0?'#94ffdf':'#ffc66f')
  ctx.restore()
}
function portal(x,y,r,t){
  ctx.save();ctx.translate(x,y);ctx.scale(.43,1)
  oval(0,0,r,r,'#09072c')
  ctx.shadowBlur=13;ctx.shadowColor='#51ffee'
  for(let j=0;j<8;j++){
    ctx.beginPath()
    const a=t*.003+j*2
    ctx.arc(0,0,r*(.52+j*.068),a,a+4.6)
    ctx.lineWidth=r*.044;ctx.strokeStyle=j%2?'#a585ff':'#94ffe5';ctx.stroke()
  }
  ctx.restore()
}
function course(t){
  const scale=Math.min(h/21,w/18),cx=w*.28,base=h*.74
  const project=z=>base-z*scale
  for(const gate of rings){
    const x=cx+(gate.x-car.x)*scale
    if(x < -scale || x>w+scale)continue
    const half=tolerance(car)+1
    const a=project(gate.z+half),b=project(gate.z-half)
    for(const [top,end] of [[0,a],[b,h]]){
      box(x-.45*scale,top,.9*scale,end-top,'#101329')
      box(x-.09*scale,top,.18*scale,end-top,'#f54d8a')
      for(let y=top;y<end-5;y+=16)box(x-.36*scale,y,.72*scale,3,'#693a71')
    }
    for(const y of [a,b]){
      box(x-.72*scale,y-5,1.44*scale,10,'#ff6489',4)
      box(x-.58*scale,y-2,1.16*scale,4,'#fff4d6',2)
    }
    oval(x,project(gate.z),scale*.24,scale*.24,'#80ffcc')
  }
  if(finish-car.x<w/scale)portal(cx+(finish-car.x)*scale,project(4.5),scale*5,t)
  saucer(cx,project(car.z),scale/24,-car.vz*.026,t)
}
function cinema(s){
  document.body.classList.add('cinema')
  el('skip').hidden=false
  const u=Math.min(w,h)
  if(s<1.75){
    space(s*1000,s*s*34)
    portal(w*.75,h*.52,u*.29,s*1000)
    saucer(w*(.08+.67*(s/1.75)**2),h*.52,u/340*Math.min(1,(1.75-s)*4),-.09,s*1000)
  }else{
    sky()
    const p=Math.min(1,(s-1.75)/1.15)
    box(0,h*.72,w,h,'#183439')
    saucer(w*(.16+.41*p),h*(.2+.52*p*p),u/340,p*.5,s*1000)
    if(s>2.9){
      const k=Math.min(1,(s-2.9)/.7)
      for(let i=0;i<35;i++)dot(.57*w+u*k*Math.sin(i*18)*.28,h*.72+u*(.19*k*k-k*(.15+i%7*.04)),u*(1-k)*.026,i%2?brass:cream)
    }
  }
  ctx.fillStyle=s<1.75?cream:dark;ctx.textAlign='center'
  ctx.font='900 '+Math.min(34,w/15)+'px system-ui'
  ctx.fillText(s<1.75?'Временной разлом':'Эра пара · круг '+player.cycle,w*.5,h*.14)
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function showroom(t,title){
  if(reduced.matches)t=0
  const tall=w/h<=.8
  const stacked=!title && w<=760 && h>=770
  const x=stacked?w*.5:w*(title?(tall?.52:.735):.29)
  const y=stacked?h*.273:h*(title?(tall?.667:.646):.67)
  const size=stacked?Math.min(w*.5,h*.2):title?(tall?Math.min(w*.45,h*.255):Math.min(w*.31,h*.5)):Math.min(w*.32,h*.44)
  const tint=car.jet?'#78f6ff':car.ufo?'#91ffd6':'#ffb453'
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#071628')
  bg.addColorStop(.45,car.jet?'#603375':car.ufo?'#145165':'#216075')
  bg.addColorStop(.72,car.jet?'#ef528f':car.ufo?'#34ada0':'#ff9351')
  bg.addColorStop(1,'#112734')
  box(0,0,w,h,bg)
  for(let i=1;i<140;i++)dot((i*757)%w,(i*i*27)%(h*.47),.4+i%3*.45,'#dcffff85')
  const r=size*.57,cy=y-size*.48
  ctx.save()
  ctx.shadowColor=tint;ctx.shadowBlur=52
  dot(x,cy,r,tint);ctx.shadowBlur=0;ctx.clip()
  const sun=ctx.createLinearGradient(0,cy-r,0,cy+r)
  sun.addColorStop(0,'#fff1bb');sun.addColorStop(1,car.jet?'#ff4da9':car.ufo?'#3da4bb':'#ff6235')
  box(x-r,cy-r,r*2,r*2,sun)
  for(let j=1;j<10;j++)box(x-r,cy+r*(j/10-.16),2*r,r*j*.003,'#18354b77')
  ctx.restore()
  for(let i=0;i<3;i++){
    ctx.beginPath();ctx.arc(x,cy,r*(1.09+i*.09),i*.35,Math.PI*1.87+i*.35)
    ctx.lineWidth=1;ctx.strokeStyle='#fff1c365';ctx.stroke()
    const a=t*.00018+i*2
    dot(x+Math.cos(a)*r*(1.09+i*.09),cy+Math.sin(a)*r*(1.09+i*.09),3,tint)
  }
  for(let j=0;j<3;j++){
    const c=['#83465c','#343452','#152b40'][j]
    ctx.beginPath();ctx.moveTo(0,h)
    for(let i=0;i<=w+10;i+=10){
      const v=i/w
      ctx.lineTo(i,y-size*(.24-j*.086+.07*Math.cos(v*21+j*2)+.04*Math.sin(v*52)+.02*Math.cos(v*73)))
    }
    ctx.lineTo(w,h);fill(c)
    if(j===1)for(let i=0;i<40;i++){
      const xx=(i*97)%w,hh=size*(.12+.22*Math.sin(i*31)**2)
      if(Math.abs(xx-x)<size*.41)continue
      box(xx,y-hh,size*.046,hh,c)
      box(xx+size*.02,y-hh*1.19,2,hh*.22,c)
      for(let a=1;a<5;a++)box(xx+4,y-hh+6*a,size*.02,2,tint)
    }
  }
  const shade=ctx.createLinearGradient(0,0,w,0)
  shade.addColorStop(0,'#071924');shade.addColorStop(.39,'#091c2ad9');shade.addColorStop(.73,'#11203000')
  if(!tall && title)box(0,0,w,h,shade)
  ctx.save()
  ctx.translate(x,y);ctx.rotate(title?-.083:0)
  box(-2*w,0,w*4,h,'#091a28')
  box(-2*w,0,w*4,4,tint)
  for(let i=-30;i<30;i++)box(i*60,12,32,2,'#ffffff30')
  if(car.ufo)saucer(0,-size*.33+4*Math.cos(t*.003),size/95,0,t)
  else{
    ctx.scale(size/(car.jet?123:110),size/(car.jet?123:110))
    if(car.jet)roadster(t)
    else wagon(t)
  }
  ctx.restore()
  if(!title){
    if(stacked)box(0,y+6,w,h,"#081825")
    else if(w<=760)box(0,0,w,h,'#07101ba6')
    else{
      ctx.textAlign='center';ctx.font='italic 900 '+Math.min(w*.034,38)+'px Arial'
      ctx.fillStyle=tint;ctx.fillText(car.jet?'RIFT GT':car.ufo?'НЛО':'ЭРА ПАРА',x,h*.79)
    }
    effects(t,true)
  }
}
function effects(t,garage=false){
  if(reduced.matches)return
  const a=(t-impact)/650
  const x=w*(car.ufo?.28:.32),y=car.ufo?h*.74-car.z*Math.min(h/21,w/18):h*.67-car.z*m
  ctx.save()
  if(!garage && car.v>2){
    for(let i=0;i<19;i++){
      const f=(t*.0017+i*.373)%1
      ctx.globalAlpha=(1-f)*.64
      if(car.jet || car.ufo){
        box(x-(2.6+f*6)*m,y+m*(Math.sin(i*131)*.87-(car.jet?.85:0)),m*(.3+f),2,'#70ffff')
      }else{
        dot(x-(1.5+f*car.v*.35)*m,y-m*(.08+f*(.5+.4*Math.sin(i*31))),m*(.04+f*.16),'#ffcd85')
      }
    }
  }
  if(a>=0 && a<1){
    ctx.globalAlpha=.18*(1-a)
    box(0,0,w,h,'#ff7043')
    ctx.globalAlpha=1-a
    for(let i=0;i<36;i++){
      const theta=i*2.4
      const d=m*a*(3+i%7)
      const px=x+m*1.6+d*Math.cos(theta),py=y-m*.6-Math.abs(d*Math.sin(theta))+m*a*a*3
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+m*.35*Math.cos(theta),py-m*.35*Math.abs(Math.sin(theta)))
      ctx.lineWidth=3;ctx.strokeStyle=i%3?'#ffbf50':'#fff5ca';ctx.stroke()
    }
  }
  const p=(t-victory)/1700
  if(p>=0 && p<1)for(let j=0;j<80;j++){
    ctx.globalAlpha=1-p
    const xx=w*((j*.618)%1),yy=h*(p*1.5-(j%10)/14)
    box(xx,yy,4,10,['#ffc463','#78ffdb','#ff778c'][j%3])
  }
  ctx.restore()
}
