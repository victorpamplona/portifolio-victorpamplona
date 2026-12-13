// Extruded VX silhouette in the artwork's original coordinate system.
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
uniform vec3 spin;
uniform float spread;
out float layer;
out vec3 n;
out vec3 pos;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 turn(vec3 v){
  float shift=smoothstep(.0,.95,spread);
  float fan=sin(shift*3.14159265);
  v.xy=rot(layer*fan*.15)*v.xy;
  v.xz=rot(mix(.48+.32*sin(spin.x*.73)+spin.y,1.46,shift))*v.xz;
  v.yz=rot(mix(-.46+.21*sin(spin.x*.81)+spin.z,-.24,shift))*v.yz;
  v.xy=rot(mix(.05+.13*sin(spin.x*.64),-1.4,shift))*v.xy;
  return v;
}
void main(){
  layer=5.-float(gl_InstanceID);
  vec3 p=point;
  p.z=p.z*.21+layer*(.133+spread*.15+.018*sin(spin.x*1.3));
  pos=turn(p);
  n=turn(normal);
  gl_Position=vec4(pos.xy*(.431-.055*sin(spread*3.14159)),-pos.z*.2,1.-pos.z*.056);
}`
const fragment = `#version 300 es
precision highp float;
in vec3 n;
in vec3 pos;
in float layer;

out vec4 color;
float band(float x,float center,float width){
  float d=(x-center)/width;
  return exp(-d*d);
}
void main(){
  vec3 view=normalize(vec3(-pos.xy*.14,1.));
  vec3 N=normalize(n+vec3(.13*pos.x,.24*pos.y+.18*sin(2.*pos.x+pos.y),0.));
  vec3 r=reflect(-view,N);
  float x=dot(r,normalize(vec3(.34,1.,-.18)));
  float y=dot(r,normalize(vec3(-1.,.25,-.32)));
  float rim=1.-max(dot(N,view),0.);
  float fresnel=rim*rim*rim;
  vec3 blue=mix(vec3(.008,.025,.25),vec3(.07,.29,1.),smoothstep(-.61,.5,x));
  blue+=vec3(.33,.56,1.)*band(x,.57,.24);
  blue*=1.-.55*band(y,-.2,.11);
  blue+=vec3(.49,.65,1.)*(band(y,.69,.052)+band(x,-.68,.06));
  blue+=vec3(.13,.17,.26)*band(y,.39,.08);
  blue=mix(blue,vec3(.67,.82,1.),fresnel*.76);
  blue+=vec3(.55,.68,.92)*(band(x,.79,.034)+.5*band(y,-.64,.018));
  blue+=vec3(.1,.16,.5)*band(x,-.13,.21);
  blue*=.77+.23*step(4.9,layer);
  blue+=vec3(.005,.016,.052)*sin(layer*3.);
  color=vec4(blue,1.);
}`


function geometry(){
  const outline=[[0,0],[78,0],[157,105],[232,8],[241,2],[249,0],[282,0],[297,3],[308,14],
    [346,61],[402,0],[482,0],[383,108],[460,204],[385,204],[343,150],[294,204],[214,204],[307,103],[272,59],[157,204]]
  const data=[],indices=[]
  const edges=outline.map(([x,y],i)=>{
    const [u,v]=outline[(i+1)%outline.length],len=Math.hypot(u-x,v-y)
    return [(v-y)/len,(x-u)/len]
  })
  // Offset neighboring edges along their shared bisector for a continuous bevel.
  const inset=outline.map((_,i)=>{
    const [a,b]=edges[(i+edges.length-1)%edges.length],[c,d]=edges[i]
    const k=5/(1+a*c+b*d)
    return [(a+c)*k,(b+d)*k]
  })
  function vertex(i,angle,edge,side){
    const [x,y]=outline[i],[u,v]=inset[i],[a,b]=edges[edge]
    const r=1-Math.cos(angle)
    data.push((x-u*r-241)/126,(102-y+v*r)/126,side*(.19+.04*Math.sin(angle)),
      a*Math.cos(angle),-b*Math.cos(angle),side*Math.sin(angle))
  }
  // Triangulate each horizontal strip of the concave front and back faces.
  const face=outline.map(([x,y],i)=>[x-inset[i][0],y-inset[i][1]])
  const levels=[...new Set(face.map(p=>p[1]))].sort((a,b)=>a-b)
  // Keep both halves wound outwards so WebGL can discard back faces.
  function quad(f,side){
    if(side>0)indices.push(f,f+2,f+1,f+2,f+3,f+1)
    else indices.push(f,f+1,f+2,f+2,f+1,f+3)
  }
  for(const side of [1,-1]){
    for(let k=1;k<levels.length;k++){
      const lo=levels[k-1],hi=levels[k],mid=(lo+hi)/2
      const spans=[]
      face.forEach(([x,y],i)=>{
        const [u,v]=face[(i+1)%face.length]
        if((y>mid)===(v>mid))return
        spans.push(h=>x+(u-x)*(h-y)/(v-y))
      })
      spans.sort((a,b)=>a(mid)-b(mid))
      for(let j=0;j<spans.length;j+=2){
        const f=data.length/6
        for(const h of [lo,hi])for(const x of [spans[j](h),spans[j+1](h)])
          data.push((x-241)/126,(102-h)/126,.23*side,0,0,side)
        quad(f,side)
      }
    }
    edges.forEach((_,i)=>{
      for(let j=-1;j<=6;j++){
        const f=data.length/6
        for(const p of [i,(i+1)%edges.length]){
          vertex(p,Math.max(0,j)*Math.PI/12,i,side)
          if(j<0)data[data.length-4]=0
        }
        if(j<6)quad(f,side)
      }
    })
  }
  return {points:new Float32Array(data),indices:new Uint16Array(indices)}
}
function init(canvas,button){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
  if(!gl){button.hidden=true;return}
  const program=gl.createProgram()
  for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(kind)
    gl.shaderSource(shader,code);gl.compileShader(shader)
    gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  const {points,indices}=geometry()
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
  for(let i=0;i<2;i++){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
  const spin=gl.getUniformLocation(program,'spin')
  const spread=gl.getUniformLocation(program,'spread')
  let travel=-1,phase=0,x=0,y=0,tx=0,ty=0,frame=0,last=0,visible=false,paused=false
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  function draw(){
    gl.uniform3f(spin,phase,x,y)
    const progress=Math.min(1,Math.max(0,scrollY/(innerHeight*.64)))
    if(travel!==progress){
      travel=progress
      gl.uniform1f(spread,progress)
      canvas.style.translate='0 '+Math.round(progress*Math.min(innerHeight*.18,canvas.width*.12))+'px'
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,11)
  }
  function tick(now){
    frame=requestAnimationFrame(tick)
    // Preserve the same rotation speed and pointer response at any refresh rate.
    const dt=last?Math.min(64,now-last):0
    last=now
    phase+=dt*.001
    const ease=1-Math.exp(-dt/375)
    x+=(tx-x)*ease;y+=(ty-y)*ease
    draw()
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=0
    if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(tick)
    button.setAttribute('aria-label',paused?button.dataset.play:button.dataset.pause)
    button.setAttribute('aria-pressed',String(paused))
  }
  const size=new ResizeObserver(()=>{
    const px=Math.min(1240,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.65)))
    if(px<1)return
    canvas.width=canvas.height=px
    gl.viewport(0,0,px,px)
    travel=-1
    draw()
    canvas.classList.add('live')
  })
  size.observe(canvas)
  const watcher=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  watcher.observe(canvas)
  const controller=new AbortController(),options={signal:controller.signal}
  document.addEventListener('visibilitychange',sync,options)
  media.addEventListener('change',()=>{paused=media.matches;sync()},options)
  const hero=canvas.closest('.hero')
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return
    tx=(e.clientX/innerWidth-.5)*.9;ty=(e.clientY/innerHeight-.5)*.68
  },options)
  hero.addEventListener('pointerleave',()=>{tx=ty=0},options)
  button.hidden=false
  button.addEventListener('click',()=>{paused=!paused;sync()},options)
  function dispose(){
    controller.abort();size.disconnect();watcher.disconnect();cancelAnimationFrame(frame)
    canvas.classList.remove('live');button.hidden=true
  }
  canvas.addEventListener('webglcontextlost',dispose,options)
  sync()
}
init(document.querySelector('.art canvas'),document.querySelector('.pause'))
