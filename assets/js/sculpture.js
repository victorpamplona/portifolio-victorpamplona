// Parametric trefoil. The vertex grid stays on the GPU throughout the animation.
const vertex = `#version 300 es
precision highp float;
uniform vec3 turn;
out vec3 pos;
out vec3 normal;
out float along;
mat2 rotate(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
vec3 curve(float t) {
  return vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-1.15*sin(3.*t));
}
vec3 surface(float t,float a){
  vec3 d=normalize(curve(t+.002)-curve(t-.002));
  vec3 n=normalize(cross(d,vec3(0,0,1)));
  vec3 b=cross(n,d);
  vec2 s=rotate(1.5*t+turn.z*.55)*vec2(.99*cos(a),.55*sin(a));
  return curve(t)+s.x*n+s.y*b;
}
vec3 transform(vec3 p){
  p.yz=rotate(turn.x)*p.yz;
  p.xz=rotate(turn.y)*p.xz;
  p.xy=rotate(turn.z)*p.xy;
  return p;
}
void main(){
  int i=gl_VertexID/81;
  float t=float(i)*6.2831853/480.;
  float a=float(gl_VertexID%81)*6.2831853/80.;
  along=t;
  pos=transform(surface(t,a));
  vec3 dt=surface(t+.003,a)-surface(t-.003,a);
  vec3 da=surface(t,a+.004)-surface(t,a-.004);
  normal=normalize(transform(cross(dt,da)));
  gl_Position=vec4(pos.xy*.247,-pos.z*.16,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 pos;
in vec3 normal;
in float along;
out vec4 color;
float band(float x,float center,float width) {
  return exp(-pow(abs(x-center)/width,2.));
}
void main(){
  vec3 n=normalize(normal);
  vec3 view=normalize(vec3(-pos.xy*.04,1.));
  float phase=along*280.;
  float aa=1.-smoothstep(1.,4.,fwidth(phase));
  vec3 tangent=dFdx(pos)*dFdx(along)+dFdy(pos)*dFdy(along);
  n=normalize(n+normalize(tangent)*(.042*sin(phase)*aa));
  vec3 r=reflect(-view,n);
  float edge=pow(1.-max(dot(n,view),0.),3.);
  float l=dot(r,normalize(vec3(-.44,.85,.3)));
  float k=dot(r,normalize(vec3(.78,.3,-.52)));
  float v=.19+.43*(n.y*.5+.5)+.34*band(l,.38,.46)+.24*band(k,.34,.27);
  vec3 base=mix(vec3(.002,.009,.13),vec3(.018,.25,1.),smoothstep(.28,.94,v));
  base+=vec3(.20,.42,.64)*band(l,.62,.21)+vec3(.13,.34,.7)*band(k,.78,.12);
  base+=vec3(.84,.92,1.)*(band(l,.68,.055)*.94+band(k,.84,.039)*.8+band(r.y,-.66,.038)*.47);
  base+=vec3(.55,.78,1.)*edge*.85;
  base*=1.-aa*.46*pow(.5+.5*cos(phase),4.);
  base*=smoothstep(-4.,.6,pos.z)*.54+.46;
  color=vec4(base,1.);
}`;

function mount(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl) return;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const indices=new Uint16Array(480*80*6);
  for(let i=0;i<480;i++) for(let j=0;j<80;j++){
    const a=i*81+j;
    indices.set([a,a+1,a+81,a+1,a+82,a+81],(i*80+j)*6);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  const turn=gl.getUniformLocation(program,'turn');
  const button=document.querySelector('.pause');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let x=0,y=0,tx=0,ty=0,phase=0,last=0,frame=0,visible=true,paused=false;
  function render(time){
    frame=0;
    if(!visible||document.hidden||paused) return;
    frame=requestAnimationFrame(render);
    if(time-last<30) return;
    phase+=Math.min(50,time-last)*.001;
    last=time;
    x+=(tx-x)*.08;
    y+=(ty-y)*.08;
    gl.uniform3f(turn,.56+.29*Math.sin(phase*.56)+y,-.39+.34*Math.sin(phase*.4)+x,-1.25+phase*.115+scrollY*.001);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    if(!canvas.classList.contains('live')) canvas.classList.add('live');
  }
  function sync(){
    if(frame && (paused || !visible || document.hidden)) {
      cancelAnimationFrame(frame);
      frame=0;
    }
    button.setAttribute('aria-pressed',String(paused));
    button.setAttribute('aria-label',paused?button.dataset.play:button.dataset.pause);
    if(!frame&&!paused&&visible&&!document.hidden) frame=requestAnimationFrame(render);
  }
  new ResizeObserver(()=>{
    const size=Math.min(1150,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,canvas.clientWidth<500?1.45:1.6)));
    if (size===canvas.width && size===canvas.height) return;
    if(paused) canvas.classList.remove('live');
    canvas.width=canvas.height=size;
    gl.viewport(0,0,size,size);
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  canvas.addEventListener('webglcontextlost',()=>{paused=true;canvas.classList.remove("live");sync();button.hidden=true});
  canvas.closest('.hero').addEventListener('pointermove',e=>{
    tx=(e.clientX/innerWidth-.5)*.85;
    ty=(e.clientY/innerHeight-.5)*.7;
  });
  media.addEventListener('change',()=>{paused=media.matches;sync()});
  button.hidden=false;
  button.onclick=()=>{paused=!paused;sync()};
  sync();
}
mount(document.querySelector('canvas'));
