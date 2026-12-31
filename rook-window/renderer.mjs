try {
  const pc=await import('https://cdn.jsdelivr.net/npm/playcanvas@2.25.0/build/playcanvas.min.mjs')
  const canvas=document.querySelector('#scene')
  const app=new pc.Application(canvas,{graphicsDeviceOptions:{antialias:true,preserveDrawingBuffer:true}})
  app.autoRender=false
  app.start()
  const colour=s=>new pc.Color().fromString(s)
  app.scene.ambientLight=colour('#9eabc1')
  function entity(name){
    const e=new pc.Entity(name)
    app.root.addChild(e)
    return e
  }
  const camera=entity('Projection')
  camera.addComponent('camera',{clearColor:colour('#1a2844'),projection:pc.PROJECTION_ORTHOGRAPHIC,orthoHeight:4.53})
  camera.setPosition(0,13,7.1)
  camera.lookAt(0,.15,0)
  const key=entity('Key')
  key.addComponent('light',{type:'directional',intensity:1.09})
  key.setEulerAngles(45,28,0)
  const mats=new Map()
  function material(hex){
    if (!mats.has(hex)){
      const mat=new pc.StandardMaterial()
      mat.diffuse=colour(hex)
      mat.update()
      mats.set(hex,mat)
    }
    return mats.get(hex)
  }
  function shape(type,scale,pos,mat,parent){
    const e=new pc.Entity(type)
    parent.addChild(e)
    e.addComponent('render',{type})
    e.render.material=mat
    e.setLocalScale(...scale)
    e.setLocalPosition(...pos)
    return e
  }
  const board=new Map()
  const floor=entity('Squares')
  for(let x=0;x<8;x++)for(let y=0;y<8;y++){
    const base=material((x+y)%2?'#e1c59b':'#426679')
    const tile=shape('box',[.976,.12,.976],[x-3.5,-.06,3.5-y],base,floor)
    board.set('abcdefgh'[x]+(y+1),{base,tile})
  }
  const rook=entity('Rook'), pawns=[entity('Friendly'),entity('Rival')]
  const white=material('#f2ddb5'),red=material('#dd573f'),mark=material('#58cd95')
  function disk(parent,diameter,h,y,colour){
    return shape('cylinder',[diameter,h,diameter],[0,y,0],colour,parent)
  }
  disk(rook,.8,.14,.07,white)
  disk(rook,.62,.15,.19,white)
  disk(rook,.47,.55,.49,white)
  disk(rook,.72,.18,.81,white)
  disk(rook,.43,.018,.904,material('#835442'))
  disk(rook,.51,.04,.62,material('#9f7640'))
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    shape('box',[.16,.19,.15],[.28*Math.cos(a),.97,.28*Math.sin(a)],white,rook).setLocalEulerAngles(0,-i*60,0)
  }
  pawns.forEach((p,i)=>{
    const col=i?red:white
    disk(p,.72,.16,.08,col)
    disk(p,.45,.32,.28,col)
    shape('sphere',[.5,.5,.5],[0,.57,0],col,p)
  })
  function place(e,s){
    const p=board.get(s).tile.getPosition()
    e.setPosition(p.x,0,p.z)
  }
  let w=0
  function redraw(){
    const width=Math.round(Math.min(1100,canvas.clientWidth*(window.devicePixelRatio||1)))
    if(!width) return
    if(w!==width){w=width;app.graphicsDevice.resizeCanvas(width,Math.round(width/1.1))}
    app.renderNextFrame=true
  }
  new ResizeObserver(redraw).observe(canvas)
  canvas.addEventListener('webglcontextlost',window.no3D)
  window.attach3D(({origin,blocker,kind,marked})=>{
    place(rook,origin)
    pawns.forEach((p,i)=>{
      p.enabled=!!blocker && (kind==='friend'?0:1)===i
      if(p.enabled)place(p,blocker)
    })
    for(const [s,{base,tile}] of board)tile.render.material=marked.includes(s)?mark:base
    redraw()
  })
} catch { window.no3D() }
