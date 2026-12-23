import {
  DoubleSide, LatheGeometry, Mesh, PerspectiveCamera, Scene,
  ShaderMaterial, Vector2, Vector3, Matrix4, WebGLRenderer
} from 'three'

// Revolve a recessed face and a rounded, raised lip around the coin axis.
function mint(){
  const profile = [
    [0,.136],[.87,.136],[.9,.139],[.915,.15],[.923,.175],
    [.94,.19],[.966,.19],[.988,.181],[1,.157],[1,.12]
  ]
  const underside = profile.map(([r,y])=>[r,-y])
  return new LatheGeometry([...underside,...profile.reverse()].map(([r,y])=>new Vector2(r,y)),96)
    .rotateX(Math.PI/2)
}

// Procedural studio reflections keep the glass transparent to the page
// without a second render pass or an environment texture.
function glass(){
  return new ShaderMaterial({
    transparent:true, depthWrite:false, side:DoubleSide,
    uniforms:{night:{value:0}},
    vertexShader:`
      varying vec3 normalV, pointV, local;
      void main(){
        local = position;
        normalV = normalMatrix * normal;
        vec4 p = modelViewMatrix * vec4(position,1.);
        pointV = p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader:`
      uniform float night;
      varying vec3 normalV, pointV, local;
      float band(float t,float w){
        return 1.-smoothstep(w,w+.035,abs(t));
      }
      void main(){
        vec3 v = normalize(-pointV);
        float radius = length(local.xy);
        vec3 n = normalize(normalV)*(gl_FrontFacing?1.:-1.);
        vec3 planar = normalize(cross(dFdx(pointV),dFdy(pointV)));
        if(radius<.87) n=planar;
        float f = pow(1.-abs(dot(n,v)),2.);
        float rim = smoothstep(.89,.94,radius);
        vec3 r = reflect(-v,n);
        float t = dot(r,vec3(.55,.84,.14)) + dot(local.xy,vec2(.18,.26));
        float strip = .48*band(t-.45,.16)+.85*band(t+.42,.044)+.33*band(t+.62,.08);
        float glint = pow(max(0.,1.-abs(r.x-.3)),6.);
        float light = clamp(strip + .27*glint+.46*f+.22*rim,0.,1.);
        vec3 tint = mix(vec3(.63,.24,.12),vec3(.64,.245,.075),night);
        vec3 edge = mix(vec3(1.,.63,.35),vec3(1.,.56,.20),night);
        vec3 c = mix(tint,edge,light);
        float bevel = band(radius-.95,.005) + smoothstep(.99,1.,radius)*smoothstep(.11,.17,abs(local.z));
        c = mix(c,vec3(1.,.97,.85),clamp(.7*bevel+strip*rim+.4*f,0.,1.));
        float a = .19+.28*strip+.24*f+.61*rim;
        if(!gl_FrontFacing) a *= .64;
        gl_FragColor = vec4(c,a);
      }`
  })
}

// Project the same 3D rims into a 2D canvas on browsers without WebGL 2.
function softwareRenderer(canvas){
  const ctx=canvas.getContext('2d')
  const matrix=new Matrix4(), point=new Vector3()
  const ring=Array.from({length:64},(_,i)=>[Math.cos(i*Math.PI/32),Math.sin(i*Math.PI/32)])
  let scale=1
  return {
    setPixelRatio(value){scale=value},
    setSize(w,h){canvas.width=w*scale;canvas.height=h*scale},
    render(scene,camera){
      camera.updateMatrixWorld()
      scene.updateMatrixWorld()
      const w=canvas.width, h=canvas.height
      ctx.clearRect(0,0,w,h)
      for(const coin of scene.children){
        if(!coin.visible)continue
        matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(coin.matrixWorld)
        const night=coin.material.uniforms.night.value
        const project=(x,y,z)=>{
          point.set(x,y,z).applyMatrix4(matrix)
          return [(1+point.x)*w/2,(1-point.y)*h/2]
        }
        const [cx,cy]=project(0,0,0)
        const radius=coin.scale.x*h/4
        const shade=night?'#cb6022':'#bf5828'
        const gleam=night?'#ffc880':'#fffaf2'
        const edge=ctx.createLinearGradient(cx-radius*.45,cy-radius,cx+radius*.45,cy+radius)
        const shift=.09*Math.sin(coin.rotation.y*2)
        for(const [stop,c] of [[0,shade],[.13,gleam],[.18,shade],[.37+shift,gleam],[.46+shift,shade],[.7,gleam],[.75,shade],[.94,gleam],[1,shade]])edge.addColorStop(stop,c)
        const face=ctx.createLinearGradient(cx-radius,cy-radius*.7,cx+radius,cy+radius*.7)
        face.addColorStop(0,shade+'95')
        face.addColorStop(.28+shift,gleam+'ad')
        face.addColorStop(.3+shift,shade+'65')
        face.addColorStop(.7+shift,shade+'33')
        face.addColorStop(.72+shift,gleam+'75')
        face.addColorStop(1,shade+'6e')
        const sides=[-.19,.19].map(z=>ring.map(([x,y])=>project(x,y,z)))
        const depth=z=>point.set(0,0,z).applyMatrix4(matrix).z
        if(depth(.19)>depth(-.19))sides.reverse()
        function polygon(points,fill,stroke){
          ctx.beginPath()
          for(const p of points)ctx.lineTo(...p)
          ctx.closePath()
          ctx.fillStyle=fill
          ctx.fill()
          if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
        }
        ctx.lineWidth=radius*.048
        polygon(sides[0],shade+'22',edge)
        ctx.beginPath()
        for(let i=0;i<64;i++){
          const j=(i+1)%64
          ctx.moveTo(...sides[0][i])
          ctx.lineTo(...sides[0][j])
          ctx.lineTo(...sides[1][j])
          ctx.lineTo(...sides[1][i])
          ctx.closePath()
        }
        ctx.globalAlpha=.76
        ctx.fillStyle=edge
        ctx.fill()
        ctx.globalAlpha=1
        polygon(sides[1],face,edge)
        ctx.lineWidth=radius*.015
        polygon(sides[1].map(([x,y])=>[x*.94+cx*.06,y*.94+cy*.06]),'transparent',gleam)
      }
    }
  }
}

export function mountGlass(host){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  const renderer=context ? new WebGLRenderer({canvas,context,alpha:true,antialias:true}) : softwareRenderer(canvas)
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  host.append(canvas)
  const scene=new Scene()
  const camera=new PerspectiveCamera(32,1,.1,100)
  const geometry=mint(), material=glass()
  const coins=Array.from({length:8},()=>{
    const coin=new Mesh(geometry,material)
    scene.add(coin)
    return coin
  })
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0, elapsed=0
  const epoch=performance.now()
  function draw(){
    const aspect=camera.aspect
    const portrait=aspect<1.65
    const count=portrait?6:8
    const height=4, width=height*aspect
    const radius=Math.min(.89, width/(count-1)*.54)
    coins.forEach((coin,i)=>{
      coin.visible=i<count
      if(!coin.visible)return
      const p=((i+.38)/count+elapsed/18)%1
      const phase=p*Math.PI*2
      const depth=Math.cos(phase*2-.5)*.55
      const x=(p-.5)*(width+radius*2.9)
      const y=(.5-p)*(portrait?5.8:3.05)+.39*Math.sin(phase*1.6-.8)
        +.14*Math.sin(phase*2+elapsed*1.3)
      coin.position.set(x,y,depth)
      coin.scale.setScalar(radius)
      coin.rotation.set(.21*Math.sin(phase+elapsed*.8),
        phase*1.65+elapsed*.96+i*.31, -.38+.11*Math.cos(phase),'ZXY')
    })
    renderer.render(scene,camera)
  }
  function sync(){
    cancelAnimationFrame(frame)
    const bounds=host.getBoundingClientRect()
    if(bounds.top>=innerHeight || bounds.bottom<=0)return
    material.uniforms.night.value=document.documentElement.dataset.theme==='night'?1:0
    if(motion.matches)draw()
    else tick()
  }
  function tick(){
    frame=requestAnimationFrame(tick)
    elapsed=(performance.now()-epoch)/1000
    draw()
  }
  new ResizeObserver(([{contentRect:{width,height}}])=>{
    if(!width || !height)return
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.position.z=2/Math.tan(camera.fov*Math.PI/360)
    camera.updateProjectionMatrix()
    sync()
  }).observe(host)
  new IntersectionObserver(sync).observe(host)
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  motion.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('pageshow',sync)
  window.addEventListener('focus',sync)
  canvas.addEventListener('webglcontextrestored',sync)
}
