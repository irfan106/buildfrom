/** Draws a ribbon of silk in blue, coral and amber on a white page. */

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;

vec3 ribbon(float x) {
  vec3 blue = vec3(.11, .30, 1.), sky = vec3(.42, .73, 1.), cream = vec3(1., .90, .78);
  vec3 amber = vec3(1., .70, .26), coral = vec3(1., .36, .28);
  x = clamp(x, 0., 1.) * 4.;
  return x < 1. ? mix(blue, sky, x) : x < 2. ? mix(sky, cream, x - 1.)
    : x < 3. ? mix(cream, amber, x - 2.) : mix(amber, coral, x - 3.);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float x = uv.x * 2.2, t = time * .12;

  // The ribbon climbs from the lower middle to the upper right, and sways.
  float sway = sin(x * 1.7 + t * 2.) * .10 + sin(x * 3.3 - t * 1.6) * .045;
  float center = .10 + .80 * smoothstep(.12, 1.05, uv.x) + sway;
  float width = .17 + .15 * uv.x + .05 * sin(x * 2.4 + t * 2.3);
  float s = (uv.y - center) / width;

  // Folds bend the color bands, then sheen and fine threads sit on top.
  float fold = sin(s * 2.6 + x * 2.1 - t * 2.) + .5 * sin(s * 5.1 - x * 3. + t * 3.);
  vec3 color = ribbon(s * .42 + .5 + fold * .13);
  color = mix(color, vec3(1.), pow(.5 + .5 * sin(s * 7. + fold * 2.4 + x * 1.3), 5.) * .34);
  color += (.5 * sin((s + fold * .10) * 150.)) * .045;
  color *= .90 + .14 * (.5 + .5 * sin(s * 4. + fold * 1.7));

  float edge = smoothstep(1., .62, abs(s)) * smoothstep(.02, .42, uv.x) * smoothstep(0., .10, uv.y);
  gl_FragColor = vec4(mix(vec3(1.), color, edge), 1.);
}`;

/** Any moment works for a still frame; this one has a good fold. */
const STILL_FRAME = 8;

/** Starts drawing and returns a function that stops it. Does nothing where WebGL is missing. */
export function drawSilk(canvas: HTMLCanvasElement, moving: boolean): () => void {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return () => {};

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return () => {};
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);

  // One triangle that covers the whole canvas
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const sizeUniform = gl.getUniformLocation(program, "size");
  const timeUniform = gl.getUniformLocation(program, "time");

  let time = STILL_FRAME;
  let frame = 0;
  function paint() {
    gl!.uniform2f(sizeUniform, canvas.width, canvas.height);
    gl!.uniform1f(timeUniform, time);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }
  function loop(now: number) {
    time = STILL_FRAME + now / 1000;
    if (window.scrollY < canvas.clientHeight) paint();
    frame = requestAnimationFrame(loop);
  }

  // Runs once straight away, then again whenever the canvas changes size
  const observer = new ResizeObserver(() => {
    const density = Math.min(window.devicePixelRatio, 1.5);
    canvas.width = Math.max(1, canvas.clientWidth * density);
    canvas.height = Math.max(1, canvas.clientHeight * density);
    gl.viewport(0, 0, canvas.width, canvas.height);
    paint();
  });
  observer.observe(canvas);
  if (moving) frame = requestAnimationFrame(loop);

  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
