// Wind for a still drawing: the picture stays fixed inside an ellipse and sways
// more the further it is from it, so hair, coats and tails move while faces hold.
const VERT = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D s;uniform vec4 rigid;uniform vec4 wind;uniform vec2 px;
void main(){vec2 d=(v-rigid.xy)/rigid.zw;float k=smoothstep(1.,2.4,length(d));float a=wind.x*k,t=wind.y;
float r=sin(v.x*9.+v.y*6.-t*wind.z)+.45*sin(v.x*21.-v.y*13.-t*wind.z*1.7);
vec2 o=vec2(r*.55+k*.35,r*.35+.25*sin(t*wind.z*.6+v.x*14.))*a;gl_FragColor=texture2D(s,v-o);}`;
let gl = null, canvas = null, at = null, failed = false;
const textures = new WeakMap();
function setup() {
  canvas = document.createElement("canvas"); gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) { failed = true; return; }
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { failed = true; return; }
  gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  at = Object.fromEntries(["rigid", "wind"].map(n => [n, gl.getUniformLocation(program, n)]));
  canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); failed = true; });
}
// Returns something drawable of the same shape as `image`. Draw it before the next call.
export function sway(image, t, { rigid = [.5, .5, .2, .2], amount = .008, speed = 4, size = 1400 } = {}) {
  if (!gl && !failed) setup();
  if (failed) return image;
  const scale = Math.min(1, size / Math.max(image.width, image.height)), w = Math.round(image.width * scale), h = Math.round(image.height * scale);
  let texture = textures.get(image);
  if (!texture) {
    texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    textures.set(image, texture);
  }
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform4fv(at.rigid, rigid); gl.uniform4f(at.wind, amount, t, speed, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  return canvas;
}
