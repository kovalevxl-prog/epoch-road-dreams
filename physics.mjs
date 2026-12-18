export const height = x => 2.7*Math.sin(x/10-1.5)+1.1*Math.sin(x/4.5)+0.32*Math.cos(x/2.2)
export const angle = x => Math.atan((height(x+1.5)-height(x-1.5))/3)
export function step(car,gas,brake,dt){
  const slope = angle(car.x)
  const drive = brake ? -10 : gas ? 5.5 : 0
  const acceleration = drive - 9.81*Math.sin(slope) - 0.6 - 0.04*car.v*car.v
  car.v = Math.max(0,car.v+acceleration*dt)
  car.x += car.v*Math.cos(slope)*dt
}

export const finish=330, hazards=[70,155,240], safeSpeed=8
export const burn=3.4, largeTank=140
export function newRun(capacity=100){
  return {paid:false,x:0,v:0,capacity,fuel:capacity,status:'ready',next:0,hits:0,notice:'',timer:0}
}
export function update(car,gas,brake,dt){
  if(car.status==='ready' && gas && !brake)car.status='running'
  if(car.status!=='running')return
  car.timer-=dt
  step(car,gas,brake,dt)
  car.fuel-=(gas && !brake?burn:0.65)*dt*rate(car)
  if(car.x>=hazards[car.next]){
    car.next++
    const hard=car.v>safeSpeed
    if(hard){
      car.hits++
      car.v*=0.65
      car.fuel-=2
    }
    car.notice=hard?'Удар  −2 угля':'Чистый проезд'
    car.timer=1
  }
  car.fuel=Math.max(0,car.fuel)
  if(car.x>=finish){car.x=finish;car.status='won'}
  else if(car.fuel<=0)car.status='empty'
  if(car.status!=='running')car.v=0
}

export const price=200
export function profile(data){
  if(Number.isSafeInteger(data?.coins) && data.coins>=0 && typeof data.upgraded==='boolean'){
    const orbit=data.orbit===true && data.unlocked===true
    const cycle=Number.isSafeInteger(data.cycle) && data.cycle>0?data.cycle:1
    return {cycle,orbit,ufo:orbit && data.ufo===true,seen:data.seen===true,coins:data.coins,upgraded:data.upgraded,unlocked:data.unlocked===true,jet:data.jet===true && data.unlocked===true}
  }
  return {cycle:1,orbit:false,ufo:false,seen:false,coins:0,upgraded:false,unlocked:false,jet:false}
}
export function settle(player,run){
  if(run.paid || !['empty','won','crash'].includes(run.status))return 0
  run.paid=true
  if(run.status==='won' && !run.ufo){
    player.unlocked=true
    if(run.jet)player.orbit=true
  }
  const reward=Math.floor(run.x)
  player.coins+=reward
  return reward
}
export function purchase(player){
  if(player.upgraded || player.coins<price)return false
  player.coins-=price
  player.upgraded=true
  return true
}

export const gates=[95,245]
export function newJet(){
  return {...newRun(),jet:true,z:0,vz:0,cool:0}
}
export function launch(c){
  if(!c.jet || c.status!=='running' || c.cool>0 || c.z>0)return
  c.vz=12
  c.v=Math.min(30,c.v+8)
  c.cool=4
}
// Flat expressway. Check clearance across the length of the vehicle.
export function fly(c,gas,brake,dt){
  if(c.status==='ready' && gas && !brake)c.status='running'
  if(c.status!=='running')return
  c.timer-=dt
  c.cool=Math.max(0,c.cool-dt)
  c.z=Math.max(0,c.z+c.vz*dt-4.905*dt*dt)
  c.vz=c.z>0?c.vz-9.81*dt:0
  const throttle=gas && !brake
  const drive=brake?-15:throttle?10:0
  c.v=Math.max(0,Math.min(30,c.v+(drive-1-.016*c.v*c.v)*dt))
  c.x+=c.v*dt
  c.fuel=Math.max(0,c.fuel-dt*rate(c)*(c.z>0?9:throttle?3:.7))
  const gap=gates[c.next]-c.x
  if(Math.abs(gap)<=3 && c.z<3){
    c.hits++
    c.status='crash'
  }else if(gap < -3){
    c.next++
    c.timer=.8
    c.notice='Барьер пройден'
  }
  if(c.x>=finish){c.x=finish;c.status='won'}
  else if(!c.fuel)c.status='empty'
  if(c.status!=='running')c.v=0
}

export const rings=[{x:65,z:7},{x:135,z:2},{x:205,z:7},{x:275,z:2}]
const level=c=>Math.min(4,(c.cycle||1)-1)
export const rate=c=>1+.02*level(c)
export const tolerance=c=>2.1-.2*level(c)
export function newShip(){
  return {...newRun(),jet:false,ufo:true,z:4.5,vz:0,cool:0}
}
export function glide(c,up,down,dt){
  if(c.status==='ready' && (up||down))c.status='running'
  if(c.status!=='running')return
  c.v=Math.min(18,c.v+12*dt)
  c.x+=c.v*dt
  const target=(Number(!!up)-Number(!!down))*5
  c.vz+=(target-c.vz)*Math.min(1,dt*9)
  c.z=Math.max(1,Math.min(8,c.z+c.vz*dt))
  c.fuel=Math.max(0,c.fuel-dt*rate(c)*(up||down?4.5:3))
  const gate=rings[c.next]
  if(gate && Math.abs(c.x-gate.x)<=2.5 && Math.abs(c.z-gate.z)>tolerance(c)){
    c.status='crash'
    c.hits++
  }
  if(gate && c.x>gate.x+2.5)c.next++
  if(c.x>=finish){c.x=finish;c.status='won'}
  else if(!c.fuel)c.status='empty'
  if(c.status!=='running')c.v=0
}
export function rewind(player,c){
  if(!c.ufo || c.status!=='won' || !c.paid || !player.ufo)return false
  player.cycle++
  player.unlocked=player.jet=player.orbit=player.ufo=false
  return true
}
