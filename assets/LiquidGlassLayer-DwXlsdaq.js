import{a as B,j as H}from"./index-DPgtQZfn.js";const $=`
attribute vec2 a_position;
attribute vec2 a_texcoord;
varying vec2 v_texcoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texcoord = a_texcoord;
}
`,K=`
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_resolution;      // shape size, CSS px
uniform vec2 u_textureSize;     // hero size, CSS px
uniform vec2 u_center;          // shape centre inside the hero, CSS px
uniform float u_borderRadius;
uniform float u_warp;
uniform float u_blurRadius;
uniform float u_tintOpacity;
uniform vec3 u_tint;
varying vec2 v_texcoord;

const float EDGE_INTENSITY = 0.01;
const float RIM_INTENSITY = 0.05;
const float BASE_INTENSITY = 0.01;
const float EDGE_DISTANCE = 0.15;
const float RIM_DISTANCE = 0.8;
const float BASE_DISTANCE = 0.1;
const float CORNER_BOOST = 0.02;
const float RIPPLE = 0.1;

float roundedRectDistance(vec2 coord, vec2 size, float radius) {
  vec2 center = size * 0.5;
  vec2 pixelCoord = coord * size;
  vec2 toCorner = abs(pixelCoord - center) - (center - radius);
  float outsideCorner = length(max(toCorner, 0.0));
  float insideCorner = min(max(toCorner.x, toCorner.y), 0.0);
  return outsideCorner + insideCorner - radius;
}

float pillDistance(vec2 coord, vec2 size, float radius) {
  vec2 pixelCoord = coord * size;
  vec2 a = vec2(radius, size.y * 0.5);
  vec2 b = vec2(size.x - radius, size.y * 0.5);
  vec2 axis = b - a;
  float lenSq = dot(axis, axis);
  if (lenSq <= 0.0) return length(pixelCoord - size * 0.5) - radius;
  float t = clamp(dot(pixelCoord - a, axis) / lenSq, 0.0, 1.0);
  return length(pixelCoord - (a + t * axis)) - radius;
}

bool isPill(vec2 size, float radius) {
  return abs(radius - size.y * 0.5) < 2.0 && size.x > size.y + 4.0;
}

vec2 pillNormal(vec2 coord, vec2 size, float radius) {
  vec2 pixelCoord = coord * size;
  vec2 a = vec2(radius, size.y * 0.5);
  vec2 b = vec2(size.x - radius, size.y * 0.5);
  vec2 axis = b - a;
  float t = clamp(dot(pixelCoord - a, axis) / max(dot(axis, axis), 0.0001), 0.0, 1.0);
  vec2 dir = pixelCoord - (a + t * axis);
  return length(dir) > 0.0 ? normalize(dir) : vec2(0.0, 1.0);
}

void main() {
  vec2 coord = v_texcoord;
  vec2 size = u_resolution;
  bool pill = isPill(size, u_borderRadius);

  float shapeDist = pill ? pillDistance(coord, size, u_borderRadius) : roundedRectDistance(coord, size, u_borderRadius);
  vec2 normal = pill ? pillNormal(coord, size, u_borderRadius) : normalize(coord - 0.5 + 0.0001);

  float inside = max(-shapeDist, 0.0);
  float baseI = 1.0 - exp(-inside * BASE_DISTANCE);
  float edgeI = exp(-inside * EDGE_DISTANCE);
  float rimI = exp(-inside * RIM_DISTANCE);
  float total = (u_warp > 0.5 ? baseI * BASE_INTENSITY : 0.0) + edgeI * EDGE_INTENSITY + rimI * RIM_INTENSITY;

  float cornerX = min(coord.x, 1.0 - coord.x);
  float cornerY = min(coord.y, 1.0 - coord.y);
  float cornerPx = max(cornerX, cornerY) * min(size.x, size.y);
  vec2 refraction = normal * total + normal * exp(-cornerPx * 0.3) * CORNER_BOOST;
  vec2 perpendicular = vec2(-normal.y, normal.x);
  refraction += perpendicular * sin(inside / min(size.x, size.y) * 25.0) * RIPPLE * rimI;

  vec2 pagePixel = u_center + (coord - 0.5) * size;
  vec2 uv = pagePixel / u_textureSize + refraction;

  vec2 texel = 1.0 / u_textureSize;
  float sigma = max(u_blurRadius * 0.5, 0.5);
  vec4 color = vec4(0.0);
  float weightSum = 0.0;
  for (float i = -3.0; i <= 3.0; i += 1.0) {
    for (float j = -3.0; j <= 3.0; j += 1.0) {
      float d = length(vec2(i, j));
      if (d > 3.0) continue;
      float w = exp(-(d * d) / (2.0 * sigma * sigma));
      color += texture2D(u_image, uv + vec2(i, j) * texel * sigma * 2.0) * w;
      weightSum += w;
    }
  }
  color /= weightSum;

  // Cheap stand-in for the original's sampled vertical gradient: five reads across the shape.
  vec2 c = u_center / u_textureSize;
  vec2 halfSpan = size * 0.4 / u_textureSize;
  vec3 ambient = (
    texture2D(u_image, c).rgb +
    texture2D(u_image, c + vec2(-halfSpan.x, -halfSpan.y)).rgb +
    texture2D(u_image, c + vec2(halfSpan.x, -halfSpan.y)).rgb +
    texture2D(u_image, c + vec2(-halfSpan.x, halfSpan.y)).rgb +
    texture2D(u_image, c + vec2(halfSpan.x, halfSpan.y)).rgb
  ) / 5.0;

  vec3 shade = mix(u_tint, u_tint * 0.82, coord.y);
  vec3 rgb = mix(color.rgb, shade, u_tintOpacity);
  rgb = mix(rgb, ambient, u_tintOpacity * 0.3);
  // Specular rim along the top edge, the cue that reads as "glass".
  rgb += vec3(0.16) * rimI * smoothstep(0.55, 0.0, coord.y);

  float mask = 1.0 - smoothstep(-1.0, 1.0, shapeDist);
  gl_FragColor = vec4(rgb * mask, mask);
}
`,q=(u,e,t)=>{const i=u.createShader(e);if(u.shaderSource(i,t),u.compileShader(i),!u.getShaderParameter(i,u.COMPILE_STATUS)){const s=u.getShaderInfoLog(i);throw u.deleteShader(i),new Error(`Liquid glass shader failed to compile: ${s}`)}return i};class J{constructor(e){this.canvas=e;const t=e.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!t||t.isContextLost())throw new Error("WebGL is not available");this.gl=t;try{this.init(t)}catch(i){throw t.getExtension("WEBGL_lose_context")?.loseContext(),this.gl=null,i}}init(e){const t=q(e,e.VERTEX_SHADER,$),i=q(e,e.FRAGMENT_SHADER,K),s=e.createProgram();if(e.attachShader(s,t),e.attachShader(s,i),e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))throw new Error(`Liquid glass program failed to link: ${e.getProgramInfoLog(s)}`);this.program=s,this.shaders=[t,i],e.useProgram(s),this.positionBuffer=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.positionBuffer),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const n=e.getAttribLocation(s,"a_position");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),this.texcoordBuffer=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.texcoordBuffer),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,1,1,1,0,0,0,0,1,1,1,0]),e.STATIC_DRAW);const h=e.getAttribLocation(s,"a_texcoord");e.enableVertexAttribArray(h),e.vertexAttribPointer(h,2,e.FLOAT,!1,0,0),this.texture=e.createTexture(),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.texture),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=Object.fromEntries(["u_image","u_resolution","u_textureSize","u_center","u_borderRadius","u_warp","u_blurRadius","u_tintOpacity","u_tint"].map(l=>[l,e.getUniformLocation(s,l)])),e.uniform1i(this.loc.u_image,0),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0)}setSource(e){const{gl:t}=this;t.bindTexture(t.TEXTURE_2D,this.texture),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e)}draw({width:e,height:t,dpr:i,shapes:s,tint:n,tintOpacity:h,blurRadius:l=3}){const{gl:a,canvas:d,loc:f}=this,m=Math.max(1,Math.round(e*i)),x=Math.max(1,Math.round(t*i));(d.width!==m||d.height!==x)&&(d.width=m,d.height=x),a.viewport(0,0,m,x),a.clear(a.COLOR_BUFFER_BIT),a.uniform2f(f.u_textureSize,e,t),a.uniform3f(f.u_tint,n[0],n[1],n[2]),a.uniform1f(f.u_tintOpacity,h),a.uniform1f(f.u_blurRadius,l);for(const o of s){if(o.width<2||o.height<2)continue;const T=Math.round(o.x*i),b=Math.round(o.width*i),p=Math.round(o.height*i),E=x-Math.round(o.y*i)-p;a.viewport(T,E,b,p),a.uniform2f(f.u_resolution,o.width,o.height),a.uniform2f(f.u_center,o.x+o.width/2,o.y+o.height/2),a.uniform1f(f.u_borderRadius,Math.min(o.radius,o.height/2,o.width/2)),a.uniform1f(f.u_warp,o.warp?1:0),a.drawArrays(a.TRIANGLES,0,6)}}dispose(){const{gl:e}=this;e&&(e.deleteTexture(this.texture),e.deleteBuffer(this.positionBuffer),e.deleteBuffer(this.texcoordBuffer),this.shaders.forEach(t=>e.deleteShader(t)),e.deleteProgram(this.program),e.getExtension("WEBGL_lose_context")?.loseContext(),this.gl=null)}}const X=1e3/30,Y=.25,Q=3,k={dark:{tint:[.07,.06,.1],opacity:.42},light:{tint:[1,1,1],opacity:.5}},Z=u=>parseFloat(getComputedStyle(u).borderTopLeftRadius)||0,te=({areaRef:u,sourceSelector:e,theme:t="dark"})=>{const i=B.useRef(null),s=B.useRef(t);return s.current=t,B.useEffect(()=>{const n=u.current,h=i.current;if(!n||!h)return;const l=document.createElement("canvas");h.appendChild(l);let a;try{a=new J(l)}catch{l.remove();return}const d=document.createElement("canvas"),f=d.getContext("2d",{alpha:!1}),m=new WeakMap,x=new WeakSet;let o=0,T=0,b=!1,p=!1,E=!1,R=[],g=[],I=null,C=0;const L=r=>{g.forEach(c=>{r.includes(c)||c.classList.remove("is-liquid")}),r.forEach(c=>c.classList.add("is-liquid")),g=r},D=()=>{g.length&&L([]),h.style.opacity="0"},A=r=>{const c=r.target instanceof Element?r.target.closest("[data-liquid-glass]"):null;c&&(r.type==="pointerover"?x.add(c):c.contains(r.relatedTarget)||x.delete(c))};n.addEventListener("pointerover",A),n.addEventListener("pointerout",A);const z=new ResizeObserver(r=>{r.forEach(c=>m.delete(c.target))}),M=()=>{R.forEach(r=>z.unobserve(r)),R=Array.from(n.querySelectorAll("[data-liquid-glass]")),R.forEach(r=>z.observe(r))};M();const F=new MutationObserver(M);F.observe(n,{childList:!0,subtree:!0});const O=r=>{o=requestAnimationFrame(O);const c=r-T;if(c<X)return;T=r-c%X;const S=n.querySelector(e),_=n.getBoundingClientRect();if(!S||!S.width||!_.width){I=null,D();return}if(S!==I&&(I=S,C=Q),C>0){C-=1,D();return}const N=Math.max(1,Math.round(_.width*Y)),P=Math.max(1,Math.round(_.height*Y));(d.width!==N||d.height!==P)&&(d.width=N,d.height=P),f.drawImage(S,0,0,N,P),a.setSource(d);const W=R.map(v=>{m.has(v)||m.set(v,Z(v));const y=v.getBoundingClientRect();return{x:y.left-_.left,y:y.top-_.top,width:y.width,height:y.height,radius:m.get(v),warp:x.has(v)}}),{tint:j,opacity:V}=k[s.current]||k.dark;a.draw({width:_.width,height:_.height,dpr:Math.min(window.devicePixelRatio||1,1.5),shapes:W,tint:j,tintOpacity:V}),h.style.opacity="1",L(R)},w=()=>{const r=b&&!document.hidden&&!E;r&&!p?(p=!0,o=requestAnimationFrame(O)):!r&&p&&(p=!1,cancelAnimationFrame(o))},U=new IntersectionObserver(([r])=>{b=r.isIntersecting,w()});U.observe(n),document.addEventListener("visibilitychange",w);const G=r=>{r.preventDefault(),E=!0,D(),w()};return l.addEventListener("webglcontextlost",G),()=>{E=!0,cancelAnimationFrame(o),U.disconnect(),z.disconnect(),F.disconnect(),document.removeEventListener("visibilitychange",w),n.removeEventListener("pointerover",A),n.removeEventListener("pointerout",A),l.removeEventListener("webglcontextlost",G),L([]),h.style.opacity="0",a.dispose(),l.remove(),d.width=0,d.height=0}},[u,e]),H.jsx("div",{ref:i,className:"liquid-glass-layer","aria-hidden":"true"})};export{te as default};
