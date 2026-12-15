const v=`
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`,x=`
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform sampler2D u_logo;
uniform vec3 u_shadow;
uniform vec3 u_mid;
uniform vec3 u_light;

const float SPEED = 0.4;
const float SCALE = 3.12;
const float DOT_FACTOR = 0.04;
const float DOT_MULTIPLIER = 0.21;
const float V_OFFSET = 5.1;
const float INTENSITY = 0.07;
const float EXP_FACTOR = 0.2;
const vec3 COLOR_FACTORS = vec3(1.1, 0.7, 0.9);
const float COLOR_SHIFT = 0.9;
const float NOISE_INTENSITY = 0.5;
const float INTERACT = 0.4;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float detectEdges(vec2 uv) {
  vec2 d = 1.0 / u_resolution;
  vec4 c = texture2D(u_logo, uv);
  float diff = length(c - texture2D(u_logo, uv - vec2(d.x, 0.0)))
    + length(c - texture2D(u_logo, uv + vec2(d.x, 0.0)))
    + length(c - texture2D(u_logo, uv - vec2(0.0, d.y)))
    + length(c - texture2D(u_logo, uv + vec2(0.0, d.y)));
  return smoothstep(0.0, 0.2, diff);
}

void main() {
  vec2 r = u_resolution;
  vec2 fc = gl_FragCoord.xy;
  float time = u_time * SPEED;
  vec2 uv = fc / r;
  vec2 logoUV = vec2(uv.x, 1.0 - uv.y);
  float alpha = texture2D(u_logo, logoUV).a;
  if (alpha < 0.02) discard;

  float edge = detectEdges(logoUV) * INTERACT;
  vec2 p = (fc * 2.0 - r) / r.y;
  p += (u_pointer - 0.5) * vec2(r.x / r.y, 1.0) * 0.35;
  float lx = abs(DOT_FACTOR - dot(p, p)) * DOT_MULTIPLIER;
  vec2 v = p * (1.0 - lx) / SCALE;
  v += vec2(sin(edge * 10.0), cos(edge * 8.0)) * edge * 20.0;
  float flow = snoise(vec3(p * 2.0, time * 0.15)) * NOISE_INTENSITY;
  v += vec2(flow, flow * 0.7);

  vec4 o = vec4(0.0);
  for (float i = 0.0; i < 15.0; i++) {
    float idx = i + 1.0;
    vec2 offset = cos(v.yx * idx + vec2(0.0, idx) + time) / idx + V_OFFSET;
    if (edge > 0.1) offset *= 1.0 + edge * 4.0;
    v += offset;
    o += (sin(vec4(v.x, v.y, v.y, v.x)) + 1.0) * abs(v.x - v.y) * INTENSITY;
  }
  o = o.wxyz * COLOR_SHIFT + o * (1.0 - COLOR_SHIFT);
  vec4 ratio = exp(p.y * vec4(COLOR_FACTORS, 0.0)) * exp(-EXP_FACTOR * lx) / o;
  vec4 e2 = exp(2.0 * ratio);
  o = (e2 - 1.0) / (e2 + 1.0);

  // Brand mapping: brightness of the metal drives a bronze -> gold -> champagne ramp.
  float lum = clamp(dot(o.rgb, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
  vec3 metal = lum < 0.5 ? mix(u_shadow, u_mid, lum * 2.0) : mix(u_mid, u_light, (lum - 0.5) * 2.0);
  metal += pow(edge * 1.2, 4.0) * vec3(0.35, 0.3, 0.22);
  gl_FragColor = vec4(clamp(metal, 0.0, 1.0) * alpha, alpha);
}
`,n=(i,e,t)=>{const o=i.createShader(e);if(i.shaderSource(o,t),i.compileShader(o),!i.getShaderParameter(o,i.COMPILE_STATUS)){const r=i.getShaderInfoLog(o);throw i.deleteShader(o),new Error(`Liquid logo shader failed to compile: ${r}`)}return o},a=i=>{const e=parseInt(i.replace("#",""),16);return[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255]};class u{constructor(e){this.canvas=e;const t=e.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!0});if(!t||t.isContextLost())throw new Error("WebGL is not available");this.gl=t;try{this.init(t)}catch(o){throw t.getExtension("WEBGL_lose_context")?.loseContext(),this.gl=null,o}}init(e){const t=n(e,e.VERTEX_SHADER,v),o=n(e,e.FRAGMENT_SHADER,x),r=e.createProgram();if(e.attachShader(r,t),e.attachShader(r,o),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(`Liquid logo program failed to link: ${e.getProgramInfoLog(r)}`);this.program=r,this.shaders=[t,o],e.useProgram(r),this.buffer=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.buffer),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const c=e.getAttribLocation(r,"a_position");e.enableVertexAttribArray(c),e.vertexAttribPointer(c,2,e.FLOAT,!1,0,0),this.texture=e.createTexture(),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.texture),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.loc=Object.fromEntries(["u_resolution","u_time","u_pointer","u_logo","u_shadow","u_mid","u_light"].map(s=>[s,e.getUniformLocation(r,s)])),e.uniform1i(this.loc.u_logo,0),e.clearColor(0,0,0,0)}setMask(e){const{gl:t,canvas:o}=this;o.width=e.width,o.height=e.height,t.viewport(0,0,o.width,o.height),t.bindTexture(t.TEXTURE_2D,this.texture),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e)}setPalette({shadow:e,mid:t,light:o}){const{gl:r,loc:c}=this;r.uniform3fv(c.u_shadow,a(e)),r.uniform3fv(c.u_mid,a(t)),r.uniform3fv(c.u_light,a(o))}draw(e,t=[.5,.5]){const{gl:o,canvas:r,loc:c}=this;o.uniform2f(c.u_resolution,r.width,r.height),o.uniform1f(c.u_time,e),o.uniform2f(c.u_pointer,t[0],t[1]),o.clear(o.COLOR_BUFFER_BIT),o.drawArrays(o.TRIANGLES,0,6)}dispose(){const{gl:e}=this;e&&(e.deleteTexture(this.texture),e.deleteBuffer(this.buffer),this.shaders.forEach(t=>e.deleteShader(t)),e.deleteProgram(this.program),e.getExtension("WEBGL_lose_context")?.loseContext(),this.gl=null)}}export{u as default};
