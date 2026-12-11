// 五门武器各自采样体积光；时序和装饰层由主题生命周期管理。
export function createFreedomEnergyRenderer(document, canvas, reportError) {
  const view = document.defaultView;
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) throw new Error("自由高达动效需要 WebGL2");
  const shaders = [];
  let program = null, buffer = null, texture = null;
  let failed = false, errorReported = false;
  const report = message => {
    if (errorReported) return;
    errorReported = true;
    reportError(message);
  };
  const release = () => {
    if (buffer) gl.deleteBuffer(buffer);
    if (texture) gl.deleteTexture(texture);
    if (program) gl.deleteProgram(program);
    for (const shader of shaders) gl.deleteShader(shader);
  };
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  };
  try {
    const vertex = compile(gl.VERTEX_SHADER, `#version 300 es
in vec2 position;
void main(){gl_Position=vec4(position,0.0,1.0);}`);
    const fragment = compile(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
precision highp sampler3D;
uniform vec2 resolution;
uniform vec2 viewport;
uniform vec4 hero;
uniform float time;
uniform float stage;
uniform float dark;
uniform sampler3D noiseVolume;
out vec4 color;

// 坐标以展开姿态图的完整方形画布为准，肩炮、腰炮和步枪分别校准。
const vec3 MUZZLES[5]=vec3[5](
  vec3(0.175,0.236,0.0),vec3(0.542,0.262,0.0),
  vec3(0.279,0.514,0.0),vec3(0.466,0.588,0.0),vec3(0.026,0.342,0.0)
);
// 按抬炮后的枪管方向向前射击，五炮朝同一前方半空间。
const vec3 TARGETS[5]=vec3[5](
  vec3(-1.025,-0.124,1.10),vec3(-0.508,-0.518,1.25),
  vec3(-0.871,0.254,1.15),vec3(-0.684,0.868,1.25),vec3(-1.174,0.102,1.30)
);
float noise3(vec3 p){return texture(noiseVolume,p).r;}
float turbulence(vec3 p){return noise3(p)*0.65+noise3(p*2.17+0.19)*0.35;}
vec3 gunColor(int gun){
  // 经典自由：背部等离子炮红、腰部轨道炮黄、单支步枪绿。
  if(gun<2)return vec3(1.0,0.025,0.09);
  if(gun<4)return vec3(1.0,0.76,0.025);
  return vec3(0.09,1.0,0.16);
}
float beamDistance2(vec2 p,vec2 origin,vec2 direction){
  vec2 end=origin+direction;
  float along=clamp(dot(p-origin,direction)/dot(direction,direction),0.0,1.0);
  return length(p-mix(origin,end,along));
}
// 解析光芯补足离散体积采样，保留传播前沿、锥形扩散和流动亮度。
vec3 projectedCore(vec2 point,int gun,float age){
  vec3 axis=normalize(TARGETS[gun]-MUZZLES[gun]);
  float projectedScale=length(axis.xy);
  vec2 direction=axis.xy/projectedScale;
  vec2 delta=point-MUZZLES[gun].xy;
  float along=dot(delta,direction)/projectedScale;
  float reach=stage<2.5?mix(0.035,2.15,smoothstep(0.0,0.25,age)):2.15;
  float front=smoothstep(-0.015,0.018,along)*(1.0-smoothstep(reach-0.18,reach,along));
  float tail=1.0-smoothstep(1.2,2.15,along);
  float spread=clamp(along/1.8,0.0,1.0);
  float across=dot(delta,vec2(-direction.y,direction.x));
  float flow=noise3(vec3(along*0.75-age*0.9,float(gun)*0.137,0.51));
  float radius=(0.0038+spread*0.005)*(0.88+flow*0.24);
  float core=exp(-across*across/(radius*radius));
  float sheathRadius=0.013+spread*0.02;
  float sheath=exp(-across*across/(sheathRadius*sheathRadius));
  float haloRadius=0.028+spread*0.045;
  float halo=exp(-across*across/(haloRadius*haloRadius));
  float pulse=0.84+0.16*sin(along*34.0-age*28.0+float(gun));
  vec3 light=mix(vec3(1.0),gunColor(gun),0.08)*core*pulse*0.85;
  light+=gunColor(gun)*(sheath*(0.25+flow*0.2)+halo*0.055);
  if(gun==2||gun==3){
    float tracer=pow(max(0.0,cos(along*28.0-age*32.0+float(gun)*1.7)),6.0);
    light*=0.12+tracer*0.88;
  }
  if(stage>2.5)light=gunColor(gun)*(sheath*0.055+halo*0.035)*(1.0-smoothstep(0.0,1.0,age));
  return light*front*tail;
}
vec3 beamVolume(vec3 p,int gun,float age){
  vec3 origin=MUZZLES[gun];
  vec3 axis=normalize(TARGETS[gun]-origin);
  vec3 local=p-origin;
  float along=dot(local,axis);
  float reach=stage<2.5?mix(0.035,2.15,smoothstep(0.0,0.25,age)):2.15;
  if(along<0.0||along>reach)return vec3(0.0);
  vec3 radial=local-axis*along;
  float radius=length(radial);
  float spread=clamp(along/1.8,0.0,1.0);
  float shellRadius=0.022+spread*0.055;
  if(radius>shellRadius*3.6)return vec3(0.0);
  vec3 flow=radial*3.6+vec3(float(gun)*0.19,along*1.7-age*1.65,age*0.18);
  float cloud=turbulence(flow);
  float disturbed=radius+(cloud-0.5)*shellRadius*0.58;
  float coreRadius=0.0035+spread*0.006;
  float core=exp(-disturbed*disturbed/(coreRadius*coreRadius));
  float sheath=exp(-disturbed*disturbed/(shellRadius*shellRadius*0.24));
  float fog=exp(-disturbed*disturbed/(shellRadius*shellRadius*2.1));
  float filaments=0.38+pow(cloud,2.0)*1.45;
  float grain=pow(noise3(flow*4.1+vec3(0.0,-age*2.0,0.0)),17.0)*28.0*fog;
  float ringProgress=fract(along*2.6-age*2.9+float(gun)*0.17);
  float ring=exp(-pow((ringProgress-0.5)/0.06,2.0))*exp(-pow((radius-shellRadius*1.55)/(shellRadius*0.38),2.0));
  float head=1.0-smoothstep(reach-0.12,reach,along);
  float lengthFade=1.0-smoothstep(1.25,2.15,along);
  float intensity=core*7.0+sheath*filaments*1.45+fog*filaments*0.25+grain*0.7+ring*0.65;
  vec3 hue=mix(gunColor(gun),mix(vec3(1.0),gunColor(gun),0.08),clamp(core*1.3+sheath*0.16,0.0,1.0));
  if(gun==2||gun==3){
    float tracer=pow(max(0.0,cos(along*28.0-age*32.0+float(gun)*1.7)),6.0);
    intensity*=0.16+tracer*0.84;
  }
  if(stage>2.5){
    intensity=(fog*0.26+grain*0.45+ring*0.1)*(1.0-smoothstep(0.0,1.0,age));
    hue=mix(gunColor(gun),vec3(1.0),0.12);
  }
  return hue*intensity*head*lengthFade;
}
vec3 muzzleLight(vec2 point,int gun,float age){
  vec2 delta=point-MUZZLES[gun].xy;
  float d2=dot(delta,delta);
  float charge=stage<1.5?smoothstep(0.0,1.2,age):1.0;
  float flash=stage>1.5&&stage<2.5?exp(-pow((age-0.16)/0.18,2.0))*2.3:0.0;
  float radius=mix(0.008,0.025,charge);
  float core=exp(-d2/(radius*radius));
  float halo=exp(-d2/(radius*radius*12.0));
  float spike=exp(-abs(delta.y)/0.0025)/(1.0+delta.x*delta.x*800.0);
  float outer=length(delta);
  float shockAge=stage<2.5?age:age+0.6;
  float shockRadius=0.015+shockAge*0.23;
  float shock=exp(-pow((outer-shockRadius)/0.005,2.0))*exp(-shockAge*2.6);
  vec3 hue=gunColor(gun);
  vec3 light=hue*(halo*(0.3+charge*0.7+flash)+shock*0.35);
  light+=mix(vec3(1.0),hue,0.08)*(core*(1.0+flash)+spike*(0.08+flash*0.2));
  if(stage<1.5){
    for(int particle=0;particle<7;particle++){
      float seed=float(particle)*0.618+float(gun)*0.173;
      float travel=fract(age*0.83+seed);
      float angle=seed*6.283185+age*0.24;
      vec2 direction=vec2(cos(angle),sin(angle));
      vec2 center=direction*mix(0.16,0.012,travel);
      vec2 dust=delta-center;
      float parallel=dot(dust,direction),across=dot(dust,vec2(-direction.y,direction.x));
      float trail=exp(-parallel*parallel/0.00016-across*across/0.000009);
      light+=mix(hue,vec3(1.0),0.55)*trail*sin(travel*3.14159)*0.75;
    }
    light*=0.35+charge*0.65;
  }
  if(stage>2.5)light*=exp(-age*4.6)*0.5;
  return light;
}
void main(){
  vec2 pixel=vec2(gl_FragCoord.x/resolution.x*viewport.x,(1.0-gl_FragCoord.y/resolution.y)*viewport.y);
  vec2 point=(pixel-hero.xy)/hero.zw;
  vec3 total=vec3(0.0);
  float age=time;
  float fade=stage<1.5?1.0:(stage<2.5?smoothstep(0.0,0.07,age)*(1.0-smoothstep(2.7,3.6,age)):1.0);
  for(int gun=0;gun<5;gun++){
    vec2 origin=MUZZLES[gun].xy;
    vec2 projected=normalize(TARGETS[gun]-MUZZLES[gun]).xy*2.15;
    if(stage>1.5&&beamDistance2(point,origin,projected)<0.23){
      vec3 volume=vec3(0.0);
      for(int stepIndex=0;stepIndex<16;stepIndex++){
        float z=-0.28+(float(stepIndex)+0.5)*0.0825;
        volume+=beamVolume(vec3(point,z),gun,age)*0.0825;
      }
      total+=(volume+projectedCore(point,gun,age))*fade;
    }
    if(distance(point,origin)<0.36)total+=muzzleLight(point,gun,age)*fade;
  }
  vec3 light=vec3(1.0)-exp(-total*mix(3.7,4.6,dark));
  float peak=max(light.r,max(light.g,light.b));
  float alpha=peak*mix(0.94,1.0,dark);
  color=vec4(light/max(peak,0.0001)*alpha,alpha);
}`);
    program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, texture);
    const noise = new Uint8Array(32 * 32 * 32);
    let seed = 10071;
    for (let index = 0; index < noise.length; index += 1) { seed = (seed * 1664525 + 1013904223) >>> 0; noise[index] = seed >>> 24; }
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 32, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, noise);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, axis, gl.REPEAT);
    gl.uniform1i(gl.getUniformLocation(program, "noiseVolume"), 0);
  } catch (error) {
    release();
    report(error.message);
    throw error;
  }

  const uniforms = Object.fromEntries(["resolution", "viewport", "hero", "time", "stage", "dark"].map(name => [name, gl.getUniformLocation(program, name)]));
  const durations = { charge: 1200, fullburst: 3600, cooldown: 1000 };
  const stageIds = { charge: 1, fullburst: 2, cooldown: 3 };
  let phase = "standby", paused = false, running = false, disposed = false;
  let raf = 0, elapsed = 0, started = 0, lastFrame = -Infinity, frames = 0, draws = 0, checkedDraw = false;
  let firstDraw = 0, lastDraw = 0, maxGap = 0, width = 0, height = 0;
  const active = () => phase === "charge" || phase === "fullburst" || phase === "cooldown";
  const age = () => elapsed + (running ? view.performance.now() - started : 0);
  const stop = () => {
    if (running) elapsed += view.performance.now() - started;
    running = false;
    if (raf) view.cancelAnimationFrame(raf);
    raf = 0;
  };
  const fail = message => {
    stop();
    failed = true;
    canvas.dataset.heigeFreedomRenderer = "failed";
    report(message);
  };
  const paint = now => {
    gl.uniform1f(uniforms.time, age() / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!checkedDraw) {
      checkedDraw = true;
      const error = gl.getError();
      if (error !== gl.NO_ERROR) throw new Error("自由高达 GPU 绘制失败：" + error);
    }
    if (frames === 0) firstDraw = now;
    else maxGap = Math.max(maxGap, now - lastDraw);
    lastDraw = now;
    frames += 1;
    draws += 1;
  };
  const render = now => {
    if (!running) return;
    if (age() >= durations[phase]) { gl.clear(gl.COLOR_BUFFER_BIT); stop(); return; }
    try {
      if (now - lastFrame >= 1000 / 30 - 0.5) { paint(now); lastFrame = now; }
    } catch (error) {
      fail(error.message);
      return;
    }
    raf = view.requestAnimationFrame(render);
  };
  const start = () => {
    if (!active() || paused || running || disposed || failed || width === 0 || age() >= durations[phase]) return;
    running = true;
    started = view.performance.now();
    lastFrame = -Infinity;
    raf = view.requestAnimationFrame(render);
  };
  const onLost = event => {
    event.preventDefault();
    fail("自由高达图形上下文已中断");
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.dataset.heigeFreedomRenderer = "webgl2-volume";
  gl.uniform1f(uniforms.dark, document.documentElement.getAttribute("data-theme") === "dark" ? 1 : 0);
  return {
    resize(mainWidth, mainHeight, left, top, heroWidth, heroHeight) {
      const ratio = Math.min(view.devicePixelRatio, 1.5, 760 / mainWidth, 620 / mainHeight);
      const nextWidth = Math.max(1, Math.round(mainWidth * ratio)), nextHeight = Math.max(1, Math.round(mainHeight * ratio));
      if (width !== nextWidth || height !== nextHeight) {
        width = nextWidth; height = nextHeight;
        canvas.width = width; canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(uniforms.resolution, width, height);
      gl.uniform2f(uniforms.viewport, mainWidth, mainHeight);
      gl.uniform4f(uniforms.hero, left, top, heroWidth, heroHeight);
      start();
    },
    setPhase(next, elapsedMs = 0) {
      stop();
      phase = next;
      elapsed = active() ? elapsedMs : 0;
      frames = 0; firstDraw = 0; lastDraw = 0; maxGap = 0;
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (active()) gl.uniform1f(uniforms.stage, stageIds[phase]);
      if (active() && width > 0 && !failed && !paused) {
        try { paint(view.performance.now()); }
        catch (error) { fail(error.message); }
      }
      start();
    },
    setPaused(value) { paused = value; if (paused) stop(); else start(); },
    setDark(value) { gl.uniform1f(uniforms.dark, value ? 1 : 0); },
    status() {
      return { kind: "webgl2-volume", phase, paused, running, disposed, failed, frames, draws, elapsedMs: age(), width, height, drawSpanMs: lastDraw - firstDraw, maxFrameGapMs: maxGap };
    },
    dispose() {
      stop();
      disposed = true;
      canvas.removeEventListener("webglcontextlost", onLost);
      release();
      canvas.dataset.heigeFreedomRenderer = "disposed";
    },
  };
}
