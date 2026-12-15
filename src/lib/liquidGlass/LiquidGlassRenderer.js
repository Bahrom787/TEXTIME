/*
 * Liquid glass renderer for TEXTIME.
 *
 * The refraction shader (shape distance fields, edge / rim / base refraction,
 * corner boost, ripple and Gaussian blur) is adapted from liquid-glass-js:
 *   https://github.com/dashersw/liquid-glass-js
 *   Copyright (c) 2025 Armagan Amcalar. MIT License (see ./LICENSE).
 *
 * Changes from the original:
 * - The original samples one html2canvas snapshot of the whole page, which goes stale
 *   when the theme, language or animations change and costs hundreds of milliseconds.
 *   Here the texture is a live, downscaled copy of the hero's shader canvas.
 * - One WebGL context draws every glass shape in the hero (one viewport per shape)
 *   instead of one context per element, so the page stays far from the browser's
 *   context limit.
 * - The 13x13 blur runs on a quarter-size texture with a 7x7 kernel, and the per-pixel
 *   colour-sampling loop (660 texture reads per pixel) is replaced by five reads.
 * - The tint colour follows the site theme.
 */

const VERTEX = `
attribute vec2 a_position;
attribute vec2 a_texcoord;
varying vec2 v_texcoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texcoord = a_texcoord;
}
`

const FRAGMENT = `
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
`

const compile = (gl, type, source) => {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(`Liquid glass shader failed to compile: ${log}`)
  }
  return shader
}

export default class LiquidGlassRenderer {
  constructor(canvas) {
    this.canvas = canvas
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
    if (!gl || gl.isContextLost()) throw new Error('WebGL is not available')
    this.gl = gl
    try {
      this.init(gl)
    } catch (error) {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      this.gl = null
      throw error
    }
  }

  init(gl) {
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Liquid glass program failed to link: ${gl.getProgramInfoLog(program)}`)
    }
    this.program = program
    this.shaders = [vs, fs]
    gl.useProgram(program)

    this.positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    const positionLoc = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(positionLoc)
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0)

    this.texcoordBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texcoordBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0]), gl.STATIC_DRAW)
    const texcoordLoc = gl.getAttribLocation(program, 'a_texcoord')
    gl.enableVertexAttribArray(texcoordLoc)
    gl.vertexAttribPointer(texcoordLoc, 2, gl.FLOAT, false, 0, 0)

    this.texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    this.loc = Object.fromEntries(
      ['u_image', 'u_resolution', 'u_textureSize', 'u_center', 'u_borderRadius', 'u_warp', 'u_blurRadius', 'u_tintOpacity', 'u_tint']
        .map(name => [name, gl.getUniformLocation(program, name)]),
    )
    gl.uniform1i(this.loc.u_image, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
  }

  // source: a canvas (or image) holding what lies behind the glass, at any scale.
  setSource(source) {
    const { gl } = this
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  }

  // shapes: [{ x, y, width, height, radius, warp }] in CSS px relative to the area.
  draw({ width, height, dpr, shapes, tint, tintOpacity, blurRadius = 3 }) {
    const { gl, canvas, loc } = this
    const pixelWidth = Math.max(1, Math.round(width * dpr))
    const pixelHeight = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    }

    gl.viewport(0, 0, pixelWidth, pixelHeight)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(loc.u_textureSize, width, height)
    gl.uniform3f(loc.u_tint, tint[0], tint[1], tint[2])
    gl.uniform1f(loc.u_tintOpacity, tintOpacity)
    gl.uniform1f(loc.u_blurRadius, blurRadius)

    for (const shape of shapes) {
      if (shape.width < 2 || shape.height < 2) continue
      const x = Math.round(shape.x * dpr)
      const w = Math.round(shape.width * dpr)
      const h = Math.round(shape.height * dpr)
      const y = pixelHeight - Math.round(shape.y * dpr) - h
      gl.viewport(x, y, w, h)
      gl.uniform2f(loc.u_resolution, shape.width, shape.height)
      gl.uniform2f(loc.u_center, shape.x + shape.width / 2, shape.y + shape.height / 2)
      gl.uniform1f(loc.u_borderRadius, Math.min(shape.radius, shape.height / 2, shape.width / 2))
      gl.uniform1f(loc.u_warp, shape.warp ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
  }

  dispose() {
    const { gl } = this
    if (!gl) return
    gl.deleteTexture(this.texture)
    gl.deleteBuffer(this.positionBuffer)
    gl.deleteBuffer(this.texcoordBuffer)
    this.shaders.forEach(shader => gl.deleteShader(shader))
    gl.deleteProgram(this.program)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    this.gl = null
  }
}
