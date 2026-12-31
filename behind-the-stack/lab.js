const el = id=>document.getElementById(id)
const num = id=>Number(el(id).value)
let paint=()=>{}
let trial=0
function update() {
  const f=num('front'), b=num('back'), a=num('angle')
  const {difference:d, threshold:t}=geometry(f,b,a)
  const visible=el('counts').checked
  for (const id of ['key','heights']) el(id).hidden=!visible
  el('deg').textContent=a+'°'
  el('nf').textContent=f
  el('nb').textContent=b
  el('frontkey').textContent='Front · '+f
  el('backkey').textContent='Rear · '+b
  el('verdict').textContent=d>0?'The rear edge clears the front':'The rear pile is hidden'
  el('distance').textContent='Rear edge '+Math.abs(d).toFixed(3)+' projected units '+(d>0?'above':'below')+' the front edge.'
  el('math').textContent=t>0?'Crossing angle for this pair: '+t.toFixed(2)+'°. Above that angle the rear edge rises into view.':'The rear edge clears the front throughout the slider range.'
  if (trial) {trial++;el('sample').disabled=false;el('timing').textContent='Scene changed. Start a new measurement.'}
  paint(f,b,a)
}
for (const n of document.querySelectorAll('input')) n.oninput=update
function angle(v){el('angle').value=v;update()}
el('low').onclick=()=>angle(10)
el('high').onclick=()=>angle(72)
el('edge').onclick=()=>angle(geometry(num('front'),num('back'),0).step)
el('reset').onclick=()=>{for(const n of document.querySelectorAll('input')){
  if (n.type==='checkbox') n.checked=false
  else n.value=n.defaultValue
}update()}
update()
function setupScene(){
  const B=window.BABYLON, canvas=el('scene')
  try {
    const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true})
    const scene=new B.Scene(engine)
    const v=(x,y,z)=>new B.Vector3(x,y,z)
    scene.clearColor=B.Color4.FromHexString('#102e32ff')
    const camera=new B.FreeCamera('projection',v(0,3,-10),scene)
    camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA
    const light=new B.DirectionalLight('key',v(1,-2,1),scene)
    light.intensity=1.2
    new B.HemisphericLight('fill',v(0,1,0),scene).intensity=0.63
    const material=(hex)=>{
      const m=new B.StandardMaterial(hex,scene)
      m.diffuseColor=B.Color3.FromHexString(hex)
      m.specularColor=new B.Color3(.16,.16,.16)
      return m
    }
    const base=B.MeshBuilder.CreateBox('table',{height:.18,width:5.7,depth:5.62},scene)
    base.position.y=-.09
    base.material=material('#265359')
    const piles=[['#dc6136',-1.225],['#79debf',1.225]].map(([c,z])=>{
      const mat=material(c)
      return Array.from({length:8},(_,i)=>{
        const mesh=B.MeshBuilder.CreateCylinder('disc',{height:.32,diameter:2,tessellation:96},scene)
        mesh.position.set(0,i*.32+.16,z)
        mesh.material=mat
        const ring=(radius,colour,y)=>{
          const points=Array.from({length:97},(_,j)=>v(radius*Math.cos(j*Math.PI/48),y,radius*Math.sin(j*Math.PI/48)))
          const rim=B.MeshBuilder.CreateLines('rim',{points},scene)
          rim.color=B.Color3.FromHexString(colour)
          rim.parent=mesh
          return rim
        }
        ring(1.001,'#193839',.156)
        const edge=ring(1.003,'#fffada',.161)
        return {mesh,edge}
      })
    })
    let last
    const draw=()=>scene.render()
    paint=(f,b,a)=>{
      last=[f,b,a]
      const theta=a*Math.PI/180
      camera.position.set(0,1.08+12*Math.sin(theta),-12*Math.cos(theta))
      camera.setTarget(v(0,1.08,0))
      const half=2.62+.72*Math.sin(theta)
      camera.orthoTop=half;camera.orthoBottom=-half
      camera.orthoRight=half*canvas.width/canvas.height;camera.orthoLeft=-camera.orthoRight
      light.direction=v(num('lamp')/4,-2,1)
      piles.forEach((pile,k)=>pile.forEach(({mesh,edge},i)=>{
        mesh.setEnabled(i<(k?b:f))
        edge.setEnabled(el('outline').checked)
      }))
      draw()
    }
    scene.executeWhenReady(()=>{
      if(last)paint(...last)
      el('graphics').textContent=''
      el('sample').disabled=false
    })
    new ResizeObserver(()=>{engine.resize();if(last)paint(...last)}).observe(canvas)
    update()
    el('sample').onclick=()=>{
      const generation=++trial
      el('timing').textContent='Warming up…';el('sample').disabled=true
      let warm=12,prior=0
      const values=[]
      const tick=time=>{
        if(generation!==trial)return
        if(document.hidden){el('timing').textContent='Tab hidden. Measure again.';el('sample').disabled=false;return}
        draw()
        if(warm>0)warm--
        else values.push(time-prior)
        prior=time
        if(values.length<120){requestAnimationFrame(tick);return}
        values.sort((a,b)=>a-b)
        el('timing').textContent='120 intervals · median '+((values[59]+values[60])/2).toFixed(1)+' ms · p95 '+values[113].toFixed(1)+' ms · canvas '+canvas.width+' × '+canvas.height
        el('sample').disabled=false
      }
      requestAnimationFrame(tick)
    }
  } catch {el('graphics').textContent='3D unavailable. Use the controls and computed edge positions above.'}
}
