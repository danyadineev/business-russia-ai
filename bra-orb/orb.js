/* Business Russia AI | portable animated hero */
(()=>{
"use strict";
const INLINE_MEDIA={};
const ORB_CSS=":host{display:block;position:relative;isolation:isolate;color-scheme:dark;background:#000;color:#efefed;--orb-intro-height:100vh;--orb-intro-height:100dvh;--orb-header-height:clamp(210px,42svh,380px)}\n:host([hidden]){display:none}\n*,*::before,*::after{box-sizing:border-box}\n.stage{position:relative;width:100%;height:var(--orb-intro-height);overflow:hidden;background:#000;isolation:isolate;opacity:1;transition:opacity 240ms cubic-bezier(.42,0,.58,1)}\n:host([data-restarting]) .stage{opacity:0}\n.end-measure{position:absolute;width:var(--orb-side-limit,0px);height:var(--orb-header-height);visibility:hidden;pointer-events:none}\n.orb{position:absolute;left:50%;top:50%;width:min(90%,82svh,770px);aspect-ratio:1;transform:translate(-50%,-50%);transform-origin:center;pointer-events:none}\n.incoming,.media-layer{position:absolute;inset:0;pointer-events:none;opacity:0}\n.incoming{mix-blend-mode:screen}\n.incoming.ready .media-layer{opacity:1}\n.shell.aperture{\n  --shell-alpha:0;--title-alpha:0;\n  --shell-mask:radial-gradient(circle closest-side at center,rgba(0,0,0,var(--title-alpha)) 46%,rgba(0,0,0,var(--shell-alpha)) 79%);\n  -webkit-mask-image:var(--shell-mask);mask-image:var(--shell-mask);\n}\n.shell.aperture.revealed{-webkit-mask-image:none;mask-image:none}\n.orb img,.orb video{position:absolute;display:block;margin:0;padding:0;object-fit:contain;max-width:none;max-height:none;inset:0;width:100%;height:100%}\n.film{object-fit:fill;opacity:0;transition:opacity 360ms cubic-bezier(.42,0,.58,1)}\n.skin{\n  position:absolute;inset:0;width:100%;height:100%;pointer-events:none;\n  /* The unwarped core retains the original video samples of the wordmark. */\n  --sides:linear-gradient(to right,#000 29%,transparent 32%,transparent 68%,#000 71%);\n  --caps:linear-gradient(to bottom,#000 37.5%,transparent 40.3%,transparent 59.7%,#000 62.5%);\n  -webkit-mask-image:var(--sides),var(--caps);mask-image:var(--sides),var(--caps);\n}\n/* Both particle passes cover the stage in front of the square media texture. */\n.dust,.flow{position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none}\n.skin[hidden],.dust[hidden]{display:none}\n.scatter{position:absolute;left:50%;transform:translate(-50%,-50%);aspect-ratio:1;border:0;padding:0;border-radius:50%;background:transparent;appearance:none;cursor:pointer;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent}\n.scatter:disabled{visibility:hidden}\n.scatter:focus-visible{outline:1px dashed #93b0bf;outline-offset:4px}\n.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n@media(max-height:500px){:host{--orb-header-height:clamp(132px,41svh,205px)}}\n@media(prefers-reduced-motion:reduce){.stage,.film{transition:none}}\n";
// Resting positions and harmonic coefficients shared by intro and interaction.
function buildParticleShell(divisions, orientations = 16) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const corners = [];
  for (const a of [-1, 1]) for (const b of [-phi, phi]) {
    corners.push([0, a, b], [a, b, 0], [b, 0, a]);
  }
  const adjacent = (a, b) => a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0) < 4.001;
  const unique = new Set();
  const result = [];
  let rng = 60127;
  const random = () => ((rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < corners.length; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) {
    const [a, b, c] = [corners[i], corners[j], corners[k]];
    if (!adjacent(a, b) || !adjacent(b, c) || !adjacent(a, c)) continue;
    for (let s = 0; s <= divisions; s++) for (let q = 0; q <= divisions - s; q++) {
      const v = a.map((coord, d) => (coord * (divisions - s - q) + b[d] * s + c[d] * q) / divisions);
      const key = v.map(x => Math.round(x * 1e5)).join('/');
      if (unique.has(key)) continue;
      unique.add(key);
      const length = Math.hypot(...v);
      const [u, h, w] = v.map(x => x / length);
      const yy = .95824 * h + .28596 * w;
      const x = .918 * u - .3966 * yy;
      const y = .3966 * u + .918 * yy;
      const z = -.28596 * h + .95824 * w;
      const wa = 4.7 * x + 1.4 * y - 2.9 * z;
      const wb = 2.4 * x - 4.3 * y + 3.1 * z;
      const wc = 1.8 * x + 5.7 * y + 3.4 * z;
      const wd = 1.7 * wb + 1.15 * wa;
      const radius = 1 + .036 * Math.sin(-.3) + .036 * Math.sin(wa) + .029 * Math.sin(wb)
        + .016 * Math.sin(wc) + .009 * Math.sin(wd);
      const twist = .032 * Math.sin(2.6 * y) + .017 * Math.sin(3 * z);
      const rx = x * Math.cos(twist) - z * Math.sin(twist);
      const rz = x * Math.sin(twist) + z * Math.cos(twist);
      const project = .39 * radius / (1 - .105 * rz * radius);
      const angle = Math.atan2(y, rx);
      const rim = (1 - Math.min(1, Math.abs(rz - .105))) ** .84;
      const lamp = (lx, ly, lz, concentration) => Math.exp(-concentration * ((rx - lx) ** 2 + (y - ly) ** 2 + .68 * (rz - lz) ** 2));
      const edgeLight = .9 * lamp(-.92, -.025, .16, 6.6) + .94 * lamp(-.415, .9, .13, 7)
        + .85 * lamp(.87, .47, .27, 6.8) + .53 * lamp(.19, -.86, .3, 6.1);
      const faceLight = .73 * lamp(-.68, -.08, .67, 10) + .67 * lamp(.60, .52, .70, 11)
        + .49 * lamp(.04, -.70, .63, 14);
      const brightness = (.055 + .42 * rim + .41 * edgeLight + .43 * faceLight) * (rz < 0 ? .50 : 1);
      const field = Math.sin(angle * 3 + .8 * z);
      const arrival = .56 + .27 * random() + .055 * (1 + field) / 2;
      result.push({
        x, y, z, projectedX: rx * project, projectedY: y * project, depth: rz,
        // Cached spatial coefficients of the periodic motion in the movie.
        radiusCos: .036 * Math.sin(-.3) + .036 * Math.sin(wa) + .029 * Math.sin(wb) + .009 * Math.sin(wd),
        radiusSin: .036 * Math.cos(-.3) + .036 * Math.cos(wa) - .029 * Math.cos(wb) - .009 * Math.cos(wd),
        radiusCos2: .016 * Math.sin(wc), radiusSin2: .016 * Math.cos(wc),
        twistCos: twist, twistSin: .032 * Math.cos(2.6 * y) - .017 * Math.cos(3 * z),
        angle, fromAngle: angle + .42 * field + .56 * (random() - .5),
        bend: .08 * field + .052 * (random() - .5), distance: 1.05 + .22 * random(),
        start: arrival - .46 - .12 * random(), end: arrival, rim,
        brightness: .285 + .68 * Math.min(1, brightness),
        direction: ((Math.round(angle * orientations / Math.PI) % orientations) + orientations) % orientations
      });
    }
  }
  return result.sort((a, b) => a.depth - b.depth);
}

// Canvas opening sequence. The resting positions are sampled from the same
// geodesic shell, camera and wave field as the first frame of the loop.
function createParticleIntro(canvas) {
  const context = canvas.getContext('2d', { alpha: true });
  const orientations = 16;
  const tile = 24;
  let geometryKey = '';
  let resolution = 0;
  let shell = [];
  let paths = [];
  let atlas;
  const shellShift = new Float32Array(2);

  function makeAtlas() {
    const sheet = canvas.ownerDocument.createElement('canvas');
    sheet.width = orientations * tile;
    sheet.height = tile;
    const brush = sheet.getContext('2d');
    // One continuous falloff per direction. Incoming light is translucency,
    // not a sequence of differently coloured sprites.
    for (let direction = 0; direction < orientations; direction++) {
      brush.save();
      brush.translate(tile * (direction + .5), tile * .5);
      brush.rotate(direction * Math.PI / orientations);
      brush.scale(1, .57);
      const glow = brush.createRadialGradient(0, 0, 0, 0, 0, tile / 2);
      glow.addColorStop(0, 'rgba(144,173,184,.91)');
      glow.addColorStop(.38, 'rgba(128,160,174,.74)');
      glow.addColorStop(.64, 'rgba(110,145,160,.32)');
      glow.addColorStop(1, 'rgba(110,145,160,0)');
      brush.fillStyle = glow;
      brush.fillRect(-tile / 2, -tile / 2, tile, tile);
      brush.restore();
    }
    return sheet;
  }

  function layout(cx, cy, side, width, height) {
    const divisions = Math.min(width, height) < 520 ? 16 : 22;
    if (divisions !== resolution) {
      shell = buildParticleShell(divisions, orientations);
      resolution = divisions;
    }
    paths = shell.map(p => {
      const dx = Math.cos(p.fromAngle), dy = Math.sin(p.fromAngle);
      const toEdgeX = (dx >= 0 ? width - cx : cx) / Math.max(.001, Math.abs(dx));
      const toEdgeY = (dy >= 0 ? height - cy : cy) / Math.max(.001, Math.abs(dy));
      const reach = (Math.min(toEdgeX, toEdgeY) + .035 * side) * p.distance;
      const x0 = cx + dx * reach, y0 = cy + dy * reach;
      const x1 = cx + p.projectedX * side, y1 = cy + p.projectedY * side;
      const travel = Math.hypot(x1 - x0, y1 - y0);
      return { p, x0, y0,
        bendX: -dy * travel * p.bend, bendY: dx * travel * p.bend,
        diameter: Math.max(1.35, side * (.0025 + .0067 * p.rim))
      };
    });
  }

  function clear() {
    if (!context) return;
    context.globalAlpha = 1;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  // wavePhase is radians: 0 is the first frame; one movie loop is 2π.
  function draw(progress, centerX, centerY, orbSide, width, height, dpr, wavePhase = (progress - 1) * 1.1, brush, membrane, shellReveal=0) {
    if (!context || width <= 0 || height <= 0 || orbSide <= 0) return;
    const ratio = Math.min(2, Math.max(1, dpr || 1));
    const pixelWidth = Math.round(width * ratio), pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    clear();
    if (progress <= 0) return;
    if (!atlas) atlas = makeAtlas();
    const key = [centerX, centerY, orbSide, width, height].join('/');
    if (key !== geometryKey) {
      geometryKey = key;
      layout(centerX, centerY, orbSide, width, height);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const c = Math.cos(wavePhase), s = Math.sin(wavePhase);
    const c2 = c * c - s * s, s2 = 2 * s * c;
    for (const path of paths) {
      const {p, x0, y0, diameter} = path;
      if (progress <= p.start) continue;
      const t = Math.min(1, (progress - p.start) / (p.end - p.start));
      // Zero velocity and acceleration at both ends, relative to a target
      // that is already moving with the shell rather than freezing on arrival.
      const ease = t * t * t * (10 + t * (-15 + 6 * t));
      const arc = 4 * ease * (1 - ease);
      const radius = 1 + p.radiusCos * c + p.radiusSin * s + p.radiusCos2 * c2 + p.radiusSin2 * s2;
      const twist = p.twistCos * c + p.twistSin * s;
      const twistCos = Math.cos(twist), twistSin = Math.sin(twist);
      const rx = p.x * twistCos - p.z * twistSin;
      const rz = p.x * twistSin + p.z * twistCos;
      const projection = .39 * orbSide * radius / (1 - .105 * rz * radius);
      const x1 = centerX + rx * projection, y1 = centerY + p.y * projection;
      let x = x0 + (x1 - x0) * ease + path.bendX * arc;
      let y = y0 + (y1 - y0) * ease + path.bendY * arc;
      if (membrane) {
        membrane.offset((x1-centerX)/orbSide,(y1-centerY)/orbSide,shellShift);
        x+=shellShift[0]*orbSide*ease;
        y+=shellShift[1]*orbSide*ease;
      }
      if (brush && brush.strength>.001) {
        const dx=(x-centerX)/orbSide-brush.x, dy=(y-centerY)/orbSide-brush.y;
        const weight=Math.max(0,1-(dx*dx+dy*dy)/.0225);
        const push=weight*weight*brush.strength*orbSide*(1-ease);
        x+=(dx*1.35-dy*.48)*push;
        y+=(dy*1.35+dx*.48)*push;
      }
      // Larger foreground motes make the approach visible on narrow screens.
      // They settle back to the size of the beads in the loop at the shell.
      const size = diameter * (.91 + .09 * ease + .72 * arc * p.distance);
      if (x + size < 0 || x - size > width || y + size < 0 || y - size > height) continue;
      const appear = Math.min(1, t / .22);
      const light = p.brightness + (1 - p.brightness) * .55 * arc;
      // Hand a bead over to the filmed shell according to its own arrival.
      // Flying beads keep their light all the way across the media boundary.
      context.globalAlpha = light * appear * appear * (3 - 2 * appear) * (1-ease*shellReveal);
      context.drawImage(atlas, p.direction * tile, 0, tile, tile,
        x - size / 2, y - size / 2, size, size);
    }
    context.globalAlpha = 1;
  }
  return { draw, clear };
}

// A damped elastic ring drives the actual silhouette. Both the video mesh and
// the detached particle layer sample the same forward displacement in media units.
function createMembrane() {
  const count=96, grid=65, span=1.28, half=span/2, indexScale=(grid-1)/span;
  const normals=new Float32Array(count), shear=new Float32Array(count);
  const radialSpeed=new Float32Array(count), shearSpeed=new Float32Array(count);
  const cos=new Float32Array(count),sin=new Float32Array(count);
  const radialGoal=new Float32Array(count),shearGoal=new Float32Array(count);
  // Cache angular coordinates and letter protection once. Per-particle sampling
  // then only interpolates four cells and allocates no objects.
  const cells=grid*grid, dxMap=new Float32Array(cells),dyMap=new Float32Array(cells);
  const bin=new Uint8Array(cells),blend=new Float32Array(cells),nx=new Float32Array(cells),ny=new Float32Array(cells);
  const gain=new Float32Array(cells),glass=new Float32Array(cells);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
  for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count;
    cos[i]=Math.cos(a);sin[i]=Math.sin(a);
  }
  for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
    const k=j*grid+i,x=i/indexScale-half,y=j/indexScale-half,r=Math.hypot(x,y);
    const a=((Math.atan2(y,x)/(2*Math.PI)+1)%1)*count;
    bin[k]=Math.floor(a)%count;blend[k]=a-Math.floor(a);
    nx[k]=r?x/r:0;ny[k]=r?y/r:0;
    // The title occupies ±.166 by ±.084 media units including its defocus.
    const letterGap=Math.hypot(Math.max(0,Math.abs(x)-.178),Math.max(0,Math.abs(y)-.095));
    const protect=smooth(letterGap/.077);
    glass[k]=protect*(1-smooth((r-.41)/.16));
    gain[k]=glass[k]*smooth((r-.105)/.27);
  }

  let tx=0,ty=0,cx=0,cy=0,dragX=0,dragY=0,pressure=0,pressureV=0;
  let held=false,alive=false,waveAge=Infinity,chirality=-1,displacement=0,waveStrength=1;

  function move(x,y) {
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    if(!alive){cx=x;cy=y;dragX=dragY=0;}
    tx=x;ty=y;
    held=Math.hypot(x,y)<.59;
    if(held)alive=true;
  }
  function leave() {held=false;}
  function burst(strength=1, immediate=false){
    waveAge=0;waveStrength=strength;chirality*=-1;alive=true;
    if(immediate) {
      // Give the rim a small head start; keep the rest of the wave at touch speed.
      for(let i=0;i<count;i++){
        const d=cos[i]*Math.cos(.45)+sin[i]*Math.sin(.45);
        const edge=Math.exp(-2.9*(1-d))-.21;
        normals[i]+=.010*strength*edge;
        radialSpeed[i]+=.16*strength*edge;
      }
    }
  }
  function clear(){
    for(const a of [normals,shear,radialSpeed,shearSpeed,dxMap,dyMap])a.fill(0);
    pressure=pressureV=dragX=dragY=displacement=0;
    held=alive=false;waveAge=Infinity;chirality=-1;
  }

  function updateGoals(dt) {
    const follow=-Math.expm1(-dt/.062),track=-Math.expm1(-dt/.075);
    const mx=(tx-cx)*follow,my=(ty-cy)*follow;
    cx+=mx;cy+=my;
    dragX+=(Math.max(-2.2,Math.min(2.2,mx/dt))-dragX)*track;
    dragY+=(Math.max(-2.2,Math.min(2.2,my/dt))-dragY)*track;
    const distance=Math.hypot(cx,cy),force=held?1-smooth((distance-.435)/.145):0;
    pressureV+=((force-pressure)*150-pressureV*23)*dt;
    pressure+=pressureV*dt;
    const dirX=cx/(distance||1),dirY=cy/(distance||1);
    const rim=smooth((distance-.065)/.30);
    const tangent=dragY*dirX-dragX*dirY;
    const wave=waveAge<.71 ? Math.sin(Math.PI*waveAge/.71)**2*waveStrength : 0;
    const front=.45+chirality*waveAge*5.2;
    const wx=wave?Math.cos(front):0, wy=wave?Math.sin(front):0;
    for(let i=0;i<count;i++){
      const direction=cos[i]*dirX+sin[i]*dirY;
      const cross=dirX*sin[i]-dirY*cos[i];
      // von Mises pressure footprint and a lower, broader shoulder on both sides.
      // Near the front pole the angular term fades into a gentle radial response.
      const dip=Math.exp(-5.4*(1-direction)),shoulder=Math.exp(-1.85*(1-direction));
      radialGoal[i]=pressure*(-.008*(1-rim)+rim*(-.115*dip+.028*shoulder));
      shearGoal[i]=pressure*rim*(.026*Math.tanh(tangent*1.35)*shoulder+.019*cross*shoulder);
      radialGoal[i]+=pressure*.011*rim*(dragX*cos[i]+dragY*sin[i])*shoulder;
      if(wave) {
        const aligned=cos[i]*wx+sin[i]*wy;
        const stripe=Math.exp(-2.9*(1-aligned));
        radialGoal[i]+=wave*(.052*stripe-.013);
        shearGoal[i]+=chirality*.021*wave*stripe;
      }
    }
    waveAge+=dt;
  }

  function integrate(dt) {
    updateGoals(dt);
    // Compute all velocities from the same old positions, then integrate them.
    for(let i=0;i<count;i++){
      const left=(i+count-1)%count,right=(i+1)%count;
      const bend=normals[left]-2*normals[i]+normals[right];
      const twist=shear[left]-2*shear[i]+shear[right];
      radialSpeed[i]+=dt*(98*(radialGoal[i]-normals[i])+1270*bend-10.1*radialSpeed[i]);
      shearSpeed[i]+=dt*(84*(shearGoal[i]-shear[i])+1490*twist-9.6*shearSpeed[i]);
    }
    let energy=0;
    for(let i=0;i<count;i++){
      normals[i]+=dt*radialSpeed[i];
      shear[i]+=dt*shearSpeed[i];
      energy=Math.max(energy,Math.abs(normals[i])+Math.abs(shear[i])+.08*(Math.abs(radialSpeed[i])+Math.abs(shearSpeed[i])));
    }
    return energy;
  }

  function bake(presentation) {
    displacement=0;
    for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
      const k=j*grid+i;
      if(glass[k]===0)continue;
      const a=bin[k],b=(a+1)%count,f=blend[k];
      const radial=normals[a]+(normals[b]-normals[a])*f;
      const tangential=shear[a]+(shear[b]-shear[a])*f;
      // Front-face indentation spreads material to either side of the cursor.
      // This remains available on a centre pass where the rim load is small.
      const ex=i/indexScale-half-cx,ey=j/indexScale-half-cy;
      const patch=glass[k]*pressure*Math.exp(-(ex*ex+ey*ey)/.052);
      const x=gain[k]*(nx[k]*radial-ny[k]*tangential)+patch*(.20*ex+.020*dragX);
      const y=gain[k]*(ny[k]*radial+nx[k]*tangential)+patch*(.20*ey+.020*dragY);
      const length=Math.hypot(x,y);
      const cap=Math.min(1,.083/(length||1))*presentation;
      displacement=Math.max(displacement,length*cap);
      dxMap[k]=x*cap;dyMap[k]=y*cap;
    }
  }
  function step(dt,presentation=1) {
    if(!alive)return false;
    const seconds=Math.min(.07,Math.max(1/300,dt||1/60)),steps=Math.ceil(seconds*150);
    let energy=0;
    for(let i=0;i<steps;i++)energy=integrate(seconds/steps);
    if(!held && waveAge>.71 && energy<.00015 && Math.abs(pressure)+.05*Math.abs(pressureV)<.001){
      clear();return false;
    }
    bake(presentation);return true;
  }
  function offset(x,y,out) {
    if(!alive||Math.abs(x)>=half||Math.abs(y)>=half||(Math.abs(x)<=.175 && Math.abs(y)<=.092)){
      out[0]=out[1]=0;return out;
    }
    const u=(x+half)*indexScale,v=(y+half)*indexScale;
    const i=Math.min(grid-2,Math.floor(u)),j=Math.min(grid-2,Math.floor(v)),a=j*grid+i,b=a+grid;
    const f=u-i,g=v-j;
    out[0]=(1-g)*(dxMap[a]+(dxMap[a+1]-dxMap[a])*f)+g*(dxMap[b]+(dxMap[b+1]-dxMap[b])*f);
    out[1]=(1-g)*(dyMap[a]+(dyMap[a+1]-dyMap[a])*f)+g*(dyMap[b]+(dyMap[b+1]-dyMap[b])*f);
    return out;
  }
  return {move,leave,burst,clear,step,offset,get displacement(){return displacement;}};
}

// Warp the decoded movie itself. Coordinates for membrane.offset are measured in
// media widths, with (0,0) at its center and positive y toward the bottom.
function createDeformedSurface(canvas, membrane) {
  const view = canvas.ownerDocument;
  const display = canvas.getContext('2d', {alpha: false});
  const offset = new Float32Array(2);
  let disposed = false;
  let gpu;
  let gpuTried = false;
  let cpu;
  let backingSize = 0;
  let mesh = null;
  let contextLost = false;
  const blockedSources = new WeakMap();
  canvas.hidden = true;

  function squareFor(side, ratio) {
    const demand = Math.min(1280, Math.max(128, side * Math.min(2.5, ratio || 1)));
    // During docking the CSS square changes every frame. Grow in buckets and
    // retain some supersampling on the way down instead of reallocating constantly.
    if (!backingSize || demand > backingSize || demand < backingSize * .72) {
      backingSize = Math.ceil(demand / 64) * 64;
    }
    return backingSize;
  }

  function newMesh(n) {
    const count = (n + 1) * (n + 1);
    const uv = new Float32Array(count * 2);
    const positions = new Float32Array(count * 2);
    const indices = new Uint16Array(n * n * 6);
    let at = 0;
    for (let row = 0; row <= n; row++) {
      for (let col = 0; col <= n; col++) {
        const a = row * (n + 1) + col;
        uv[2*a] = col / n;
        uv[2*a+1] = row / n;
        if (row === n || col === n) continue;
        const b = a + 1, c = a + n + 1, d = c + 1;
        indices.set([a, b, c, b, d, c], at);
        at += 6;
      }
    }
    return {n, uv, positions, indices, shifted: new Uint8Array(count)};
  }

  function positionMesh(n) {
    if (!mesh || mesh.n !== n) mesh = newMesh(n);
    const {uv, positions, shifted} = mesh;
    let moving = false;
    for (let i = 0; i < uv.length; i += 2) {
      const u = uv[i], v = uv[i+1];
      membrane.offset(u - .5, v - .5, offset);
      const dx = offset[0], dy = offset[1];
      positions[i] = u + dx;
      positions[i+1] = v + dy;
      shifted[i/2] = Math.abs(dx) + Math.abs(dy) > .000006;
      if (shifted[i/2]) moving = true;
    }
    return moving;
  }

  const vertexSource = `
    attribute vec2 a_screen;
    attribute vec2 a_uv;
    varying vec2 uv;
    void main() {
      uv = a_uv;
      gl_Position = vec4(a_screen.x * 2.0 - 1.0, 1.0 - a_screen.y * 2.0, 0.0, 1.0);
    }
  `;
  const fragmentSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec2 uv;
    uniform sampler2D film;
    uniform vec2 footprint;
    void main() {
      vec3 color;
      if (footprint.x > 0.0) {
        vec2 crossAxis = vec2(footprint.x, -footprint.y);
        color = 0.25 * (texture2D(film, uv-footprint).rgb + texture2D(film, uv+footprint).rgb
          + texture2D(film, uv-crossAxis).rgb + texture2D(film, uv+crossAxis).rgb);
      } else {
        color = texture2D(film, uv).rgb;
      }
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  function makeProgram(gl) {
    const program = gl.createProgram();
    const shaders = [];
    let linked = false;
    try {
      for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
        const shader = gl.createShader(type);
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      linked = gl.getProgramParameter(program, gl.LINK_STATUS);
      return linked ? program : null;
    } finally {
      for (const shader of shaders) gl.deleteShader(shader);
      if (!linked) gl.deleteProgram(program);
    }
  }

  function initResources(gl) {
    const program = makeProgram(gl);
    if (!program) return null;
    const geometry = newMesh(48);
    const uvBuffer = gl.createBuffer();
    const positionBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    const texture = gl.createTexture();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, geometry.uv, gl.STATIC_DRAW);
    const uvAttr = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(uvAttr);
    gl.vertexAttribPointer(uvAttr, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, geometry.positions.byteLength, gl.DYNAMIC_DRAW);
    const posAttr = gl.getAttribLocation(program, 'a_screen');
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geometry.indices, gl.STATIC_DRAW);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.uniform1i(gl.getUniformLocation(program, 'film'), 0);
    gl.clearColor(0, 0, 0, 1);
    return {program, uvBuffer, positionBuffer, indexBuffer, texture,
      footprint: gl.getUniformLocation(program, 'footprint'),
      count: geometry.indices.length, source: null, stamp: -1, url: ''};
  }

  function onLost(event) {
    event.preventDefault();
    contextLost = true;
    if (gpu) gpu.resources = null;
  }

  function onRestored() {
    contextLost = false;
    if (gpu && !disposed) gpu.resources = initResources(gpu.gl);
  }

  function createGPU() {
    gpuTried = true;
    const buffer = view.createElement('canvas');
    let gl;
    try {
      gl = buffer.getContext('webgl', {
        alpha: false, antialias: false, depth: false, stencil: false,
        preserveDrawingBuffer: false, powerPreference: 'low-power'
      });
    } catch { return; }
    if (!gl) return;
    gpu = {buffer, gl, resources: null};
    buffer.addEventListener('webglcontextlost', onLost);
    buffer.addEventListener('webglcontextrestored', onRestored);
    gpu.resources = initResources(gl);
  }

  function paintGPU(source, size, sourceKey) {
    const {gl, buffer, resources: res} = gpu;
    if (!res || contextLost || gl.isContextLost()) return false;
    if (buffer.width !== size || buffer.height !== size) {
      buffer.width = buffer.height = size;
    }
    gl.viewport(0, 0, size, size);
    const same = res.source === source && res.url === sourceKey;
    const stamp = source.videoWidth ? source.currentTime : 0;
    if (!same || stamp !== res.stamp) {
      // Only a DOM source upload crosses the WebGL origin boundary. If the
      // browser refuses a local file, switch that source to 2D for its lifetime.
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      } catch (error) {
        if (error.name === 'SecurityError') blockedSources.set(source, sourceKey);
        return false;
      }
      if (!same && gl.getError() !== gl.NO_ERROR) {
        if (!gl.isContextLost()) blockedSources.set(source, sourceKey);
        return false;
      }
      res.source = source;
      res.url = sourceKey;
      // A seek can expose the new currentTime before its decoded frame exists.
      // Re-upload on the first frame after seeked, even while the video is paused.
      res.stamp = source.seeking ? -1 : stamp;
    }
    const sourceWidth = source.videoWidth || source.naturalWidth || source.width;
    const samplingOffset = sourceWidth > 1.38 * size ? .25 / size : 0;
    gl.uniform2f(res.footprint, samplingOffset, samplingOffset);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, res.positionBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.positions);
    gl.drawElements(gl.TRIANGLES, res.count, gl.UNSIGNED_SHORT, 0);
    // Copy immediately while the WebGL drawing buffer is valid. Both paths use
    // the same visible canvas, including after context loss or a CORS fallback.
    display.drawImage(buffer, 0, 0, size, size);
    return true;
  }

  // Draw one affine triangle from a padded patch of the cached source. A small
  // overlap across shared edges covers clip antialiasing without dark grid seams.
  function triangle(ctx, texture, dims, a, b, c, originX, originY, ux, uy, vx, vy) {
    const [ax, ay] = a, [bx, by] = b, [cx, cy] = c;
    const twiceArea = Math.abs((bx-ax)*(cy-ay) - (by-ay)*(cx-ax));
    if (twiceArea < .01) return;
    const longest = Math.max(Math.hypot(ax-bx, ay-by), Math.hypot(ax-cx, ay-cy), Math.hypot(bx-cx, by-cy));
    const expand = 1 + Math.min(.60, 3 * longest / twiceArea);
    const mx = (ax+bx+cx)/3, my = (ay+by+cy)/3;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mx + (ax-mx)*expand, my + (ay-my)*expand);
    ctx.lineTo(mx + (bx-mx)*expand, my + (by-my)*expand);
    ctx.lineTo(mx + (cx-mx)*expand, my + (cy-my)*expand);
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(ux, uy, vx, vy, originX, originY);
    // Texture corners are in cell-local UV coordinates, including the gutter.
    ctx.drawImage(texture, ...dims);
    ctx.restore();
  }

  function paintCPU(source, size) {
    if (!cpu) {
      const buffer = view.createElement('canvas');
      const ctx = buffer.getContext('2d', {alpha: false});
      if (!ctx) return false;
      cpu = {buffer, ctx};
    }
    if (cpu.buffer.width !== size || cpu.buffer.height !== size) {
      cpu.buffer.width = cpu.buffer.height = size;
      cpu.ctx.imageSmoothingEnabled = true;
      cpu.ctx.imageSmoothingQuality = 'high';
    }
    cpu.ctx.drawImage(source, 0, 0, size, size);
    const {positions, shifted, n} = mesh, cell = size/n;
    const points = [];
    for (let index = 0; index < positions.length; index += 2) {
      points.push([positions[index]*size, positions[index+1]*size]);
    }
    display.fillStyle = '#000';
    display.fillRect(0, 0, size, size);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y*(n+1)+x, a = points[i], b = points[i+1], c = points[i+n+1], d = points[i+n+2];
      const sx = x*cell, sy = y*cell;
      // The mesh outside the local disturbance is almost stationary. Draw intact
      // cells without clipping, sharing the same exact grid boundaries.
      if (!(shifted[i] || shifted[i+1] || shifted[i+n+1] || shifted[i+n+2])) {
        let run = 1;
        while (x+run < n && !shifted[i+run+1] && !shifted[i+n+run+2]) run++;
        const width = run * cell;
        display.drawImage(cpu.buffer, sx, sy, width, cell, sx, sy, width, cell);
        x += run-1;
        continue;
      }
      const pad = Math.max(3, cell*.16);
      const x0 = Math.max(0, sx-pad), y0 = Math.max(0, sy-pad);
      const x1 = Math.min(size, sx+cell+pad), y1 = Math.min(size, sy+cell+pad);
      const w = x1-x0, h = y1-y0;
      const dims = [x0, y0, w, h, (x0-sx)/cell, (y0-sy)/cell, w/cell, h/cell];
      triangle(display, cpu.buffer, dims, a,b,c, a[0],a[1],b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1]);
      triangle(display, cpu.buffer, dims, b,d,c, b[0]+c[0]-d[0],b[1]+c[1]-d[1],d[0]-c[0],d[1]-c[1],d[0]-b[0],d[1]-b[1]);
    }
    return true;
  }

  function render(source, side, ratio, warm) {
    if (disposed || !display || !source || !(side > 0)) return false;
    if ('videoWidth' in source && (source.readyState < 2 || !source.videoWidth)) return false;
    if ('naturalWidth' in source && !source.naturalWidth) return false;
    const size = squareFor(side, ratio);
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = canvas.height = size;
      display.imageSmoothingEnabled = true;
      display.imageSmoothingQuality = 'high';
    }
    try {
      if (!gpuTried) createGPU();
      const key = source.currentSrc || source.src || '';
      const canGPU = gpu && gpu.resources && !contextLost && blockedSources.get(source) !== key;
      const moving = positionMesh(canGPU ? 48 : (size >= 640 ? 24 : 16));
      if (!moving && !warm) {
        display.drawImage(source, 0, 0, size, size);
      } else if (!canGPU || !paintGPU(source, size, key)) {
        if (canGPU) positionMesh(size >= 640 ? 24 : 16);
        if (!paintCPU(source, size)) return false;
      }
    } catch (error) {
      return false;
    }
    if (!warm && canvas.hidden) canvas.hidden = false;
    return true;
  }

  function clear() { if (!canvas.hidden) canvas.hidden = true; }

  function dispose() {
    clear();
    disposed = true;
    if (gpu) {
      gpu.buffer.removeEventListener('webglcontextlost', onLost);
      gpu.buffer.removeEventListener('webglcontextrestored', onRestored);
      const {gl, resources} = gpu;
      if (resources && !gl.isContextLost()) {
        gl.deleteBuffer(resources.uvBuffer);
        gl.deleteBuffer(resources.positionBuffer);
        gl.deleteBuffer(resources.indexBuffer);
        gl.deleteTexture(resources.texture);
        gl.deleteProgram(resources.program);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    if (cpu) cpu.buffer.width = cpu.buffer.height = 1;
    gpu = cpu = mesh = null;
  }

  return {
    draw(source, displayedSide, dpr) {
      const painted = render(source, displayedSide, dpr, false);
      if (!painted) clear();
      return painted;
    },
    prepare(source, displayedSide, dpr) { return canvas.hidden && render(source, displayedSide, dpr, true); },
    clear, dispose
  };
}


// A gesture lifts beads from the same three-dimensional geodesic shell that
// supplies the opening animation. All positions are in units of media width.
function createShellInteraction(canvas,membrane) {
  const context = canvas.getContext('2d', {alpha:true});
  const stamps = 16, tile = 24;
  const maxSegments = 12;
  let particles = [], atlas, lastPointer = null, segments = [], active = false;
  let elapsed = 0;
  let waveAge = Infinity, waveDirection = -1, waveStrength=1;
  const waveEnd = .48;
  const fieldSample=new Float32Array(2);
  function ease(t) {
    const u=Math.max(0,Math.min(1,t));
    return u*u*u*(10+u*(-15+6*u));
  }

  function makeAtlas() {
    const sheet = canvas.ownerDocument.createElement('canvas');
    sheet.width = (stamps+1)*tile; sheet.height = tile;
    const brush = sheet.getContext('2d');
    for (let i=0; i<=stamps; i++) {
      brush.save();
      brush.translate((i+.5)*tile,tile/2);
      if(i<stamps) {
        brush.rotate(i*Math.PI/stamps);
        brush.scale(1,.66);
      }
      const gradient=brush.createRadialGradient(0,0,0,0,0,tile/2);
      if(i===stamps) {
        gradient.addColorStop(0,'rgba(0,0,0,.92)');
        gradient.addColorStop(.4,'rgba(0,0,0,.70)');
        gradient.addColorStop(1,'rgba(0,0,0,0)');
      } else {
        gradient.addColorStop(0,'rgba(231,239,239,.99)');
        gradient.addColorStop(.30,'rgba(198,213,218,.95)');
        gradient.addColorStop(.60,'rgba(139,160,169,.65)');
        gradient.addColorStop(1,'rgba(110,131,141,0)');
      }
      brush.fillStyle=gradient;
      brush.fillRect(-tile/2,-tile/2,tile,tile);
      brush.restore();
    }
    return sheet;
  }

  function ensureShell(side) {
    if(particles.length) return;
    // At small sizes fewer samples still cover the surface at display density.
    const divisions=side<400 ? 17 : 22;
    particles=buildParticleShell(divisions).map((home,i)=>({
      home, seed:Math.sin(i*53.47)*.5+.5,
      loose:ease((((i*.61803398875)%1)-.915)/.075),flight:0,
      ax:0,ay:0,az:0,screenX:0,screenY:0,
      ox:0,oy:0,oz:0,vx:0,vy:0,vz:0,spin:0,heat:0,light:0,awake:false,
      pushX:0,pushY:0,pushZ:0,pushHeat:0,pushSpin:0
    }));
    atlas=makeAtlas();
  }
  function prepare(side){if(context && Number.isFinite(side) && side>0)ensureShell(side);}

  function remember(segment) {
    // At high pointer sample rates combine adjacent short segments, retaining
    // the full swept path instead of applying an impulse for every hardware tick.
    if(segments.length>=maxSegments) {
      const oldest=segments.shift(), next=segments[0];
      next.x0=oldest.x0; next.y0=oldest.y0;
      next.speed=Math.max(next.speed,oldest.speed);
    }
    segments.push(segment);
  }

  function move(x,y) {
    if(!context || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const now=performance.now()/1000;
    if(!lastPointer || now-lastPointer.time>.24) {
      const entered=!lastPointer;
      lastPointer={x,y,time:now,dx:0,dy:0,speed:0,turn:0};
      if(entered && Math.hypot(x,y)<.59) remember({x0:x,y0:y,x1:x,y1:y,speed:0,turn:0,entry:true});
      return;
    }
    const dx=x-lastPointer.x,dy=y-lastPointer.y,length=Math.hypot(dx,dy);
    if(length<.00075) return;
    const dirX=dx/length, dirY=dy/length;
    const dt=Math.max(1/300,now-lastPointer.time), follow=-Math.expm1(-dt/.043);
    const turn=lastPointer.turn+follow*((lastPointer.dx*dirY-lastPointer.dy*dirX)-lastPointer.turn);
    const speed=lastPointer.speed+follow*(Math.min(5,length/dt)-lastPointer.speed);
    remember({x0:lastPointer.x,y0:lastPointer.y,x1:x,y1:y,speed,turn,entry:false});
    lastPointer={x,y,time:now,dx:lastPointer.dx+follow*(dirX-lastPointer.dx),
      dy:lastPointer.dy+follow*(dirY-lastPointer.dy),speed,turn};
  }
  function leave() { lastPointer=null; }
  // The host calls this only on an explicit activation, independently of hover.
  function burst(strength=1) {
    if(!context)return;
    waveAge=0;waveStrength=strength;
    waveDirection*=-1;
  }

  function erase() {
    if(!context) return;
    context.globalAlpha=1;
    context.setTransform(1,0,0,1,0,0);
    context.clearRect(0,0,canvas.width,canvas.height);
  }
  function clear() {
    erase(); leave(); active=false; elapsed=0; segments.length=0;
    waveAge=Infinity; waveDirection=-1;
    for(const p of particles) {
      p.ox=p.oy=p.oz=p.vx=p.vy=p.vz=p.spin=p.heat=p.light=0;
      p.flight=0;
      p.pushX=p.pushY=p.pushZ=p.pushHeat=p.pushSpin=0;
      p.awake=false;
    }
  }

  function updateAnchors(phase) {
    const c=Math.cos(phase),s=Math.sin(phase),c2=c*c-s*s,s2=2*c*s;
    for(const p of particles) {
      const h=p.home;
      const radius=.39*(1+h.radiusCos*c+h.radiusSin*s+h.radiusCos2*c2+h.radiusSin2*s2);
      const twist=h.twistCos*c+h.twistSin*s,ct=Math.cos(twist),st=Math.sin(twist);
      p.ax=(h.x*ct-h.z*st)*radius; p.ay=h.y*radius; p.az=(h.x*st+h.z*ct)*radius;
      const projection=1/(1-(.105/.39)*p.az);
      p.screenX=p.ax*projection; p.screenY=p.ay*projection;
      if(membrane) {
        membrane.offset(p.screenX,p.screenY,fieldSample);
        p.screenX+=fieldSample[0]; p.screenY+=fieldSample[1];
      }
    }
  }

  function applyStroke(stroke) {
    const dx=stroke.x1-stroke.x0,dy=stroke.y1-stroke.y0;
    const len=Math.hypot(dx,dy), ux=dx/(len||1),uy=dy/(len||1);
    const speed=1-Math.exp(-.82*stroke.speed);
    const radius=.118+.126*speed+.021*Math.abs(stroke.turn);
    const invRadius=1/radius;
    const base=stroke.entry ? .28 : (3.15+15*speed)*Math.min(len,.25);
    for(const p of particles) {
      // Include part of the current displacement so a second sweep can catch a
      // moving knot of particles before their springs return them to the surface.
      const px=p.screenX+.66*p.ox, py=p.screenY+.66*p.oy;
      const u=len ? Math.max(0,Math.min(1,((px-stroke.x0)*ux+(py-stroke.y0)*uy)/len)) : 0;
      const rx=px-stroke.x0-u*dx,ry=py-stroke.y0-u*dy;
      const d2=(rx*rx+ry*ry)*invRadius*invRadius;
      if(d2>=1) continue;
      const depth=.56+.44*Math.min(1,Math.max(0,(p.az/.39+.2)/.85));
      const weight=(1-d2)**2*depth;
      const impulse=base*weight;
      if(impulse<.0005) continue;
      const invD=1/Math.max(.014,Math.hypot(rx,ry));
      const outwardX=rx*invD,outwardY=ry*invD;
      const side=(-uy*rx+ux*ry)*invRadius;
      const eddy=Math.sin(19*p.ax-12*p.ay+8*p.az+.78*elapsed);
      const roll=Math.tanh(3.4*side+.58*stroke.turn+.3*eddy);
      const wind=stroke.entry ? 0 : .70+.65*speed;
      const fan=stroke.entry ? 1 : .22+.24*speed;
      const lift=.17+.22*speed;
      const fx=wind*ux-.65*uy*roll+fan*outwardX+lift*p.home.x;
      const fy=wind*uy+.65*ux*roll+fan*outwardY+lift*p.home.y;
      const fz=.36+.52*eddy+.38*roll+.24*stroke.turn;
      // Project most of the wind into the local tangent plane. Retain the
      // normal component that sends the fastest beads beyond the silhouette.
      const normalDot=.65*(fx*p.home.x+fy*p.home.y+fz*p.home.z);
      const spread=.76+.46*p.seed;
      // Only a few loosely bound beads are carried past the main wake.
      // Without a fast stroke they follow the same spring as the rest.
      const release=p.loose*ease((speed-.43)/.44);
      // Accumulate momentum from every swept segment, then release it over
      // several simulation steps instead of snapping velocity to each event.
      p.pushX+=impulse*spread*(fx-normalDot*p.home.x);
      p.pushY+=impulse*spread*(fy-normalDot*p.home.y);
      p.pushZ+=impulse*spread*(fz-normalDot*p.home.z);
      if(release>0) {
        const gust=impulse*release;
        p.pushX+=gust*(1.55*ux+.58*p.home.x-.37*uy*roll);
        p.pushY+=gust*(1.55*uy+.58*p.home.y+.37*ux*roll);
        p.pushZ+=gust*(.48*p.home.z+.23*eddy);
        p.flight=Math.min(1,p.flight+gust*1.6);
      }
      p.pushHeat+=impulse*.69;
      p.pushSpin+=impulse*(4.4*roll+3.4*stroke.turn);
      p.awake=true;
    }
  }

  function driveWave(start,end) {
    // A diagonal front lifts successive rows of the sphere. Integrating a
    // smoothstep over each frame keeps its impulse independent of frame rate.
    for(const p of particles) {
      const h=p.home;
      const latitude=.50+.31*h.y+.19*waveDirection*h.x-.17*h.z+
        .062*Math.sin(3*h.y+2*h.x+.4*h.z);
      const delay=.014+.285*Math.max(0,Math.min(1,latitude));
      const duration=.166;
      if(end<=delay || start>=delay+duration)continue;
      const packet=(ease((end-delay)/duration)-ease((start-delay)/duration))*waveStrength;
      const energy=packet*(.63+.69*p.seed);
      // Tangential roll around an oblique axis, plus a lift through depth.
      // The irregular spacing of the fronts leaves translucent gaps in flight.
      const swirl=waveDirection*(.64+.27*h.rim);
      const outward=.78+.12*Math.sin(3*h.x-2*h.z);
      const plume=energy*p.loose*4.85;
      p.vx+=energy*(outward*h.x+swirl*(-.79*h.z-.53*h.y));
      p.vy+=energy*(outward*h.y+swirl*(.53*h.x-.25*h.z));
      p.vz+=energy*(outward*h.z+swirl*(.25*h.y+.79*h.x)+.16);
      p.vx+=plume*(h.x+.34*swirl*(-.79*h.z-.53*h.y));
      p.vy+=plume*(h.y+.34*swirl*(.53*h.x-.25*h.z));
      p.vz+=plume*(.55*h.z+.18*swirl*(.25*h.y+.79*h.x));
      p.flight=Math.min(1,p.flight+1.6*packet*p.loose);
      p.heat=Math.min(1,p.heat+energy*.68);
      p.spin=Math.max(-7,Math.min(7,p.spin+energy*waveDirection*(1.9+1.4*h.rim)));
      p.awake=true;
    }
  }

  function step(p,dt,release) {
    // An underdamped spring plus local angular momentum carries a curl past
    // the cursor; nearby anchors remain coherent while the disturbance relaxes.
    p.vx+=p.pushX*release;p.vy+=p.pushY*release;p.vz+=p.pushZ*release;
    p.heat=Math.min(1,p.heat+p.pushHeat*release);
    p.spin=Math.max(-7,Math.min(7,p.spin+p.pushSpin*release));
    const pending=1-release;
    p.pushX*=pending;p.pushY*=pending;p.pushZ*=pending;p.pushHeat*=pending;p.pushSpin*=pending;
    const speed=Math.hypot(p.vx,p.vy,p.vz);
    const cap=Math.min(1,(2.76+3.1*p.flight)/(speed||1));
    const vx=p.vx*cap,vy=p.vy*cap,vz=p.vz*cap;
    const spring=(26+5*p.seed)*(1-.44*p.flight);
    const drag=(6.9+.8*p.seed)*(1-.50*p.flight);
    p.vx=vx+dt*(-spring*p.ox-drag*vx-p.spin*vy);
    p.vy=vy+dt*(-spring*p.oy-drag*vy+p.spin*vx);
    p.vz=vz+dt*(-spring*p.oz-drag*vz);
    p.ox+=dt*p.vx; p.oy+=dt*p.vy; p.oz+=dt*p.vz;
    p.spin*=Math.exp(-2.2*dt); p.heat*=Math.exp(-2.8*dt);
    p.flight*=Math.exp(-1.25*dt);
  }

  function frame(dt,phase,side,dpr,width=canvas.clientWidth||side,height=canvas.clientHeight||side,
    centerX=width/2,centerY=height/2,presentation=1) {
    if(!context || !(side>0) || (!active && !segments.length && waveAge>=waveEnd)) return false;
    if(!(width>0 && height>0))return false;
    ensureShell(side);
    // The full stage is the drawing surface; the media side only defines the
    // physical units. Bound backing-store cost on very large high-DPI screens.
    const ratio=Math.min(Math.max(1,dpr||1),2,Math.sqrt(6000000/(width*height)));
    const pxWidth=Math.max(1,Math.round(width*ratio)),pxHeight=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==pxWidth)canvas.width=pxWidth;
    if(canvas.height!==pxHeight)canvas.height=pxHeight;
    erase();
    const seconds=Math.min(.07,Math.max(1/300,dt||1/60));
    elapsed+=seconds;
    updateAnchors(phase||0);
    if(waveAge<waveEnd) driveWave(waveAge,waveAge+seconds);
    waveAge+=seconds;
    const wholeShell=1-ease((waveAge-waveEnd)/1.05);
    for(const stroke of segments) applyStroke(stroke);
    segments.length=0;
    const steps=Math.ceil(seconds*100);
    const delta=seconds/steps;
    const release=-Math.expm1(-delta/.043);
    const lightAttack=-Math.expm1(-seconds/.060),lightRelease=-Math.expm1(-seconds/.085);
    const scaleX=pxWidth/width,scaleY=pxHeight/height;
    context.setTransform(scaleX,0,0,scaleY,centerX*scaleX,centerY*scaleY);
    active=false;
    for(const p of particles) {
      if(!p.awake)continue;
      for(let i=0;i<steps;i++)step(p,delta,release);
      const radius=Math.hypot(p.ox,p.oy,p.oz), velocity=Math.hypot(p.vx,p.vy,p.vz);
      if(radius<.0007 && velocity<.004 && p.heat<.012 && p.pushHeat<.002 && p.light<.020) {
        p.awake=false; p.ox=p.oy=p.oz=p.vx=p.vy=p.vz=p.heat=p.spin=p.light=p.flight=0;
        p.pushX=p.pushY=p.pushZ=p.pushHeat=p.pushSpin=0;continue;
      }
      active=true;
      const targetLight=Math.min(1,radius*10+velocity*.19+p.heat*.43);
      p.light+=(targetLight-p.light)*(targetLight>p.light?lightAttack:lightRelease);
      p.velocity=velocity;
      // Darken the actual release zone. Softly exclude the two text lines, so
      // lettering keeps its original luminosity when swept at the front pole.
      const textDistance=(p.screenX/.188)**4+(p.screenY/.103)**4;
      const protection=Math.min(1,Math.max(0,(textDistance-.5)*1.25));
      const shade=Math.min(.81,radius*7.4)*protection*(1-.18*wholeShell)*presentation;
      if(shade>.005) {
        const w=Math.max(3,side*(.014+.008*p.home.rim));
        context.globalAlpha=shade;
        context.drawImage(atlas,stamps*tile,0,tile,tile,p.screenX*side-w/2,p.screenY*side-w/2,w,w);
      }
    }
    // Second pass keeps evacuated patches behind all flying beads.
    for(const p of particles) {
      if(!p.awake)continue;
      const projection=1/(1-(.105/.39)*(p.az+p.oz*presentation));
      let u=(p.ax+p.ox*presentation)*projection,v=(p.ay+p.oy*presentation)*projection;
      if(membrane) {
        membrane.offset(u,v,fieldSample);u+=fieldSample[0];v+=fieldSample[1];
      }
      const x=u*side,y=v*side;
      const light=p.light,fast=Math.min(1,p.velocity*.9);
      const n=p.home.direction;
      const size=Math.max(1.65,side*(.0040+.0046*p.home.rim+.0043*fast))*(.84+.25*p.seed);
      const nearText=wholeShell ? Math.exp(-((x/(side*.19))**4+(y/(side*.1))**4)) : 0;
      // Cull only outside the real stage. Allow the sprite and its velocity
      // trail to cross the previous media boundary at full natural intensity.
      const pad=size+side*.025*p.velocity;
      if(x+centerX < -pad || y+centerY < -pad || x+centerX > width+pad || y+centerY > height+pad)continue;
      const intensity=Math.min(.91,light*(.34+.42*fast+.24*p.home.brightness))*
        (1-wholeShell*(.12+.48*nearText))*presentation;
      if(intensity<.002)continue;
      const trail=ease((fast-.055)/.20)*ease((p.seed+.56*(1-wholeShell)-.44)/.16);
      if(trail>.002) {
        // A brief, soft exposure of the bead's own trajectory; no connecting
        // lines are drawn between particles.
        const tailX=p.vx*side*.021*projection*presentation,tailY=p.vy*side*.021*projection*presentation;
        context.globalAlpha=intensity*.26*fast*trail;
        context.drawImage(atlas,n*tile,0,tile,tile,x-tailX-size*.46,y-tailY-size*.46,size*.92,size*.92);
        context.globalAlpha=intensity*.43*fast*trail;
        context.drawImage(atlas,n*tile,0,tile,tile,x-tailX*.44-size*.5,y-tailY*.44-size*.5,size,size);
      }
      context.globalAlpha=intensity;
      context.drawImage(atlas,n*tile,0,tile,tile,x-size/2,y-size/2,size,size);
    }
    context.globalAlpha=1;
    return active || waveAge<waveEnd;
  }

  return {prepare,move,leave,burst,frame,clear};
}

// The build inserts the stylesheet and the optional inline media before this file.
// The script URL is captured here so media also resolve on nested pages and file://.
const scriptUrl = document.currentScript?.src || document.baseURI;
const mediaUrl = name => INLINE_MEDIA[name] || new URL('assets/' + name, scriptUrl).href;
const clamp = t => Math.max(0, Math.min(1, t));
// Continuous velocity and acceleration at both ends of a transition.
const smooth = t => { const p = clamp(t); return p*p*p*(10+p*(-15+6*p)); };

class BusinessRussiaOrb extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode:'open'});
    root.innerHTML = '<style>' + ORB_CSS + '</style>' +
      '<div class="end-measure"></div>' +
      '<div class="stage"><span class="sr" role="img" aria-label="Business Russia AI"></span>' +
      '<div class="orb imprint" aria-hidden="true"><img class="wordmark" alt=""></div>' +
      '<div class="incoming" aria-hidden="true"><div class="media-layer"><div class="orb shell"><img class="poster" alt=""><video class="film" muted playsinline loop preload="auto"></video><canvas class="skin" hidden></canvas></div></div></div>' +
      '<canvas class="dust" aria-hidden="true"></canvas><canvas class="flow" aria-hidden="true"></canvas>' +
      '<button class="scatter" type="button" aria-label="Рассеять частицы сферы" disabled></button></div>';
    this.el = Object.fromEntries(['stage','imprint','shell','incoming','poster','film','skin','wordmark','dust','flow','scatter'].map(k => [k,root.querySelector('.'+k)]));
    this.aperture=CSS.supports('mask-image','linear-gradient(black,transparent)') ||
      CSS.supports('-webkit-mask-image','linear-gradient(black,transparent)');
    this.el.shell.classList.toggle('aperture', this.aperture);
    this.small = root.querySelector('.end-measure');
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.membrane = createMembrane();
    this.intro = createParticleIntro(this.el.dust);
    this.interaction = createShellInteraction(this.el.flow,this.membrane);
    this.brush = {x:0,y:0,targetX:0,targetY:0,inside:false,strength:0};
    this.el.scatter.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button===0) {
        this.tap={id:event.pointerId,x:event.clientX,y:event.clientY};
        this.dispatchEvent(new CustomEvent('orb-engaged',{bubbles:true,detail:{pointerId:event.pointerId,pointerType:event.pointerType}}));
      }
    });
    this.el.scatter.addEventListener('click', event => {
      if (!this.exitMotion && !this.exitFrozen && (!event.detail || this.tap) && this.scatter() && !event.detail)
        this.dispatchEvent(new Event('orb-engaged',{bubbles:true}));
      this.tap=null;
    });
    for (const type of ['pointermove','pointerdown']) {
      this.el.stage.addEventListener(type, event => this.trackPointer(event), {passive:true});
    }
    for (const type of ['pointerleave','pointercancel','pointerup']) {
      this.el.stage.addEventListener(type, event => {
        // A touch pointer may leave after release but before its native click.
        if ((type==='pointercancel' || (type==='pointerleave' && event.buttons)) && this.tap?.id===event.pointerId) this.tap=null;
        if (event.isPrimary && (type !== 'pointerup' || event.pointerType !== 'mouse')) this.releasePointer();
      }, {passive:true});
    }
    this.el.film.muted = true;
    this.el.film.defaultMuted = true;
    this.el.poster.addEventListener('load', () => this.mediaReady());
    this.el.film.addEventListener('loadeddata', () => this.mediaReady());
    this.el.wordmark.src = mediaUrl('title-first.png');
    this.el.poster.src = mediaUrl('orb-poster.webp');
    this.el.film.src = mediaUrl('orb-loop.mp4');
    this.el.film.addEventListener('playing', () => {
      if (this.active) { this.el.film.style.opacity = '1'; this.mediaReady(); }
    });
    this.el.film.addEventListener('error', () => {
      this.el.film.style.opacity = '0';
    });
    this.onVisibility = () => this.visibility();
    this.onMotionChange = () => {
      this.paused = this.mq.matches;
      if (this.mq.matches) this.elapsed = this.duration;
      this.layout();
      this.visibility();
    };
  }
  connectedCallback() {
    this.surface=createDeformedSurface(this.el.skin,this.membrane);
    this.active = true;
    this.visible = true;
    this.paused = this.mq.matches;
    const setting = Number(this.getAttribute('intro-ms'));
    this.introDuration = setting > 0 ? Math.max(1800, Math.min(setting, 12000)) : 5600;
    this.duration = this.introDuration;
    this.elapsed = this.mq.matches ? this.duration : 0;
    this.blend = 0;
    this.last = null;
    this.filmRequested = false;
    this.ready = this.el.poster.naturalWidth > 0 || this.el.film.readyState >= 2;
    this.el.incoming.classList.toggle('ready', this.ready);
    this.removeAttribute('data-restarting');
    this.dataset.state = 'intro';
    this.refreshMetrics();
    this.resize = new ResizeObserver(() => { this.refreshMetrics(); this.layout(); });
    this.resize.observe(this.el.stage); this.resize.observe(this.small); this.resize.observe(this);
    if (this.hasAttribute('full-bleed')) this.resize.observe(document.documentElement);
    this.view = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (entry.intersectionRatio < .01) this.exitFrozen = false;
      this.visibility();
    }, {threshold:[0,.01]});
    this.view.observe(this.el.stage);
    this.mq.addEventListener('change', this.onMotionChange);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.layout();
    this.visibility();
    this.warmup=window.requestIdleCallback ? window.requestIdleCallback(()=>this.prepareSurface(),{timeout:1000}) :
      setTimeout(()=>this.prepareSurface(),250);
  }
  surfaceSource() {
    const {film,poster}=this.el;
    return film.readyState>=2 && !film.error && film.style.opacity==='1' ? film : poster.naturalWidth ? poster : null;
  }
  prepareSurface() {
    if (!this.active || !this.visible || this.mq.matches || this.fieldAwake || document.hidden) return;
    this.interaction.prepare(this.endSide);
    const source=this.surfaceSource();
    if (source) this.surface.prepare(source,this.endSide,window.devicePixelRatio);
  }
  disconnectedCallback() {
    this.active = false;
    if (window.cancelIdleCallback) window.cancelIdleCallback(this.warmup); else clearTimeout(this.warmup);
    this.clearInteraction();
    this.surface.dispose();
    clearTimeout(this.replayTimer);
    cancelAnimationFrame(this.raf); this.raf = 0;
    this.view.disconnect(); this.resize.disconnect();
    this.mq.removeEventListener('change', this.onMotionChange);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.el.film.pause();
  }
  refreshMetrics() {
    const stage=this.el.stage;
    if (this.hasAttribute('full-bleed')) {
      // The zero-width measuring element stays at the column's original left edge.
      // clientWidth excludes an ordinary browser scrollbar.
      stage.style.width=document.documentElement.clientWidth+'px';
      stage.style.marginLeft=-this.small.getBoundingClientRect().left+'px';
    } else { stage.style.width=''; stage.style.marginLeft=''; }
    this.width=stage.clientWidth;
    this.startH=stage.clientHeight || window.innerHeight;
    const target=this.small.getBoundingClientRect();
    this.endH = Math.min(this.startH, target.height || 280);
    this.startSide = Math.min(this.width*.94, this.startH*.87, 790);
    this.endSide = Math.min(this.width*.76, this.endH*.98, target.width || 495, 495);
    this.el.imprint.style.width=this.el.shell.style.width=this.startSide+'px';
  }
  mediaReady() {
    if (!this.active || this.ready) return;
    this.ready=true;
    this.el.incoming.classList.add('ready');
    this.layout();
  }
  scatter(strength=1, immediate=false) {
    if (!this.active || !this.visible || document.hidden || this.el.scatter.disabled) return false;
    this.membrane.burst(strength, immediate);
    this.interaction.burst(strength);
    this.fieldAwake=true;
    this.requestFrame();
    return true;
  }
  playExit() {
    if (!this.active || !this.visible || this.paused || this.mq.matches || document.hidden)
      return Promise.resolve(false);
    if (this.exitMotion) return this.exitMotion.promise;
    this.exitFrozen=false;
    this.clearInteraction();
    let resolve;
    const promise=new Promise(done=>{resolve=done;});
    this.exitMotion={promise,resolve,started:false,time:0,phase:0,recovery:0};
    this.syncFilm();
    if (!this.scatter(.83,true)) {
      this.finishExit(false);
      return promise;
    }
    this.dispatchEvent(new Event("orb-exit-start",{bubbles:true}));
    return promise;
  }
  finishExit(settled) {
    const exit=this.exitMotion;
    if (!exit) return;
    this.exitMotion=null;
    this.exitFrozen=settled;
    if (settled) this.syncFilm();
    else if (exit.started) this.restoreExitLayers();
    exit.resolve(settled);
  }
  restoreExitLayers() {
    this.el.shell.style.removeProperty("opacity");
    this.intro.clear();
    this.el.dust.hidden=true;
    this.layout();
  }
  resumeAfterExit() {
    this.exitFrozen=false;
    this.restoreExitLayers();
    this.syncFilm();
    if(this.elapsed<this.duration)this.visibility();
    this.dispatchEvent(new Event("orb-audio-return",{bubbles:true}));
  }
  drawExit(delta) {
    const exit=this.exitMotion, e=this.el;
    if (!exit.started) {
      exit.started=true;
      const film=e.film;
      exit.phase=this.surfaceSource()===film ? film.currentTime*Math.PI*2/4.8 : 0;
      film.pause();
      e.scatter.disabled=true;
      this.dispatchEvent(new Event("orb-flight-start",{bubbles:true}));
    }
    exit.time+=delta;
    const p=clamp(exit.time/1480);
    this.dispatchEvent(new CustomEvent("orb-flight-progress",{detail:p}));
    const keep=1-smooth(p/.28);
    e.shell.style.opacity=String(keep);
    e.imprint.style.opacity=this.ready?"0":String(keep);
    e.dust.hidden=false;
    e.dust.style.opacity="1";
    this.intro.draw(1-p,this.width/2,this.centerY,this.orbSide,this.width,this.startH,window.devicePixelRatio,
      exit.phase,undefined,undefined,keep);
    if (p===1) {
      e.dust.hidden=true;
      this.finishExit(true);
    }
  }
  syncFilm() {
    const film = this.el.film;
    if (!this.active || document.hidden || !this.visible || this.paused || this.exitFrozen || !this.filmRequested) {
      film.pause(); return;
    }
    if (!film.error && film.paused) film.play()?.catch(() => {});
  }
  trackPointer(event) {
    if (!event.isPrimary || !this.active || !this.visible || this.paused || this.exitMotion || this.exitFrozen || this.mq.matches || document.hidden) return;
    if (this.tap?.id===event.pointerId && Math.hypot(event.clientX-this.tap.x,event.clientY-this.tap.y)>9) this.tap=null;
    if (this.hasAttribute('data-restarting')) { this.releasePointer(); return; }
    if (event.type==='pointerdown' && this.el.film.paused) this.syncFilm();
    this.pointerClientX=event.clientX; this.pointerClientY=event.clientY;
    this.placePointer();
    if (event.type==="pointermove" && event.pointerType==="mouse" && this.hasAttribute("data-mouse-mode")) {
      const {targetX:x,targetY:y}=this.brush;
      if(!this.el.scatter.disabled && x*x+y*y<.46*.46) {
        this.mouseOver=true;
        this.dispatchEvent(new CustomEvent("orb-mouse-motion",{detail:{x,y}}));
      } else this.endMouseHover();
    }
  }
  endMouseHover() {
    if(!this.mouseOver)return;
    this.mouseOver=false;
    this.dispatchEvent(new Event("orb-mouse-leave"));
  }
  placePointer() {
    const box=this.el.shell.getBoundingClientRect();
    if (!box.width) return;
    const x=(this.pointerClientX-box.left)/box.width-.5, y=(this.pointerClientY-box.top)/box.height-.5;
    if (this.brush.inside && this.brush.targetX===x && this.brush.targetY===y) return;
    if (!this.brush.inside && this.brush.strength<.001) { this.brush.x=x; this.brush.y=y; }
    this.brush.targetX=x; this.brush.targetY=y; this.brush.inside=true;
    const near=x*x+y*y<.57*.57;
    if (near) this.membrane.move(x,y); else this.membrane.leave();
    if (near || this.fieldAwake) {
      this.interaction.move(x,y);
      this.fieldAwake=true; this.requestFrame();
    } else this.interaction.leave();
  }
  releasePointer() {
    this.endMouseHover();
    if (!this.brush.inside) return;
    this.brush.inside=false;
    this.membrane.leave();
    this.interaction.leave();
    this.fieldAwake=true;
    this.requestFrame();
  }
  clearInteraction() {
    this.endMouseHover();
    this.brush.inside=false; this.brush.strength=0; this.fieldAwake=false; this.tap=null;
    this.membrane.clear();
    this.surface.clear();
    this.interaction.clear();
    this.finishExit(false);
  }
  requestFrame() {
    if (!this.raf && this.active && this.visible && !document.hidden && !this.hasAttribute("data-await-start"))
      this.raf=requestAnimationFrame(t=>this.tick(t));
  }
  visibility() {
    if (!this.active) return;
    cancelAnimationFrame(this.raf); this.raf = 0; this.last = null;
    if (!this.visible || document.hidden || this.paused || this.mq.matches) this.clearInteraction();
    this.syncFilm();
    if (this.elapsed<this.duration || this.fieldAwake || this.exitMotion) this.requestFrame();
  }
  replay() {
    if (!this.active || this.mq.matches || this.hasAttribute('data-restarting')) return;
    const reset=()=>{
      this.clearInteraction();
      this.el.film.pause();
      this.el.film.style.opacity='0';
      try { this.el.film.currentTime=0; } catch {}
      this.elapsed=0; this.filmRequested=false; this.last=null;
      this.removeAttribute('data-rising');
      this.dataset.state='intro'; this.layout(); this.visibility();
      this.removeAttribute('data-restarting');
    };
    if (this.dataset.state==='intro' && this.elapsed<this.duration*.1) {reset();return;}
    this.setAttribute('data-restarting','');
    this.replayTimer=setTimeout(reset,240);
  }
  tick(t) {
    this.raf=0;
    if (!this.active || !this.visible || document.hidden) return;
    const delta=this.last===null?0:Math.max(0,Math.min(64,t-this.last));
    this.last=t;
    const animatingField=this.fieldAwake && !this.paused && !this.mq.matches;
    const recovering=this.exitMotion && !this.exitMotion.started;
    // Keep the first wave at touch speed. Rejoin the resting frame smoothly
    // instead of waiting for sub-pixel physics to run all the way to zero.
    const presentation=recovering ? 1-smooth(((this.exitMotion.recovery+=delta)-480)/520) : 1;
    const deforming=animatingField && this.membrane.step(delta/1000,presentation);
    if (this.elapsed<this.duration && !this.exitMotion) {
      const follow=1-Math.exp(-delta/95), brush=this.brush;
      brush.strength+=((brush.inside?1:0)-brush.strength)*follow;
      brush.x+=(brush.targetX-brush.x)*follow; brush.y+=(brush.targetY-brush.y)*follow;
      this.elapsed=Math.min(this.duration,this.elapsed+delta);
      this.layout();
    }
    if (animatingField) {
      const source=this.surfaceSource();
      const phase=source===this.el.film ? source.currentTime*Math.PI*2/4.8 : 0;
      // Hand over to the live mesh while both edges still coincide to within
      // one CSS pixel. The same envelope runs backwards when the field settles.
      const coverage=smooth(this.membrane.displacement*this.orbSide);
      if (deforming && source && this.blend>0 && coverage>0 && this.surface.draw(source,this.orbSide,window.devicePixelRatio)) {
        this.el.skin.style.opacity=String(coverage);
      } else this.surface.clear();
      const drifting=this.interaction.frame(delta/1000,phase,this.orbSide,window.devicePixelRatio,this.width,this.startH,this.width/2,this.centerY,presentation);
      this.fieldAwake=deforming || drifting;
    }
    if (recovering && presentation===0) {
      this.membrane.clear();
      this.interaction.clear();
      this.surface.clear();
      this.fieldAwake=false;
    }
    if (this.exitMotion && !this.fieldAwake) {
      // Begin dispersal on the same frame the restored shape is reached.
      this.drawExit(delta);
    }
    if ((!this.exitFrozen && this.elapsed<this.duration) || this.exitMotion || (this.fieldAwake && !this.paused)) this.requestFrame(); else this.last=null;
  }
  layout() {
    if (!this.active || !this.width || this.exitFrozen || this.exitMotion?.started) return;
    const p=clamp(this.elapsed/this.introDuration), e=this.el;
    const arrival=clamp(p/.54);
    const shellReveal=smooth((p-.115)/.43);
    const titleReveal=smooth((p-.285)/.335);
    const dock=smooth((p-.58)/.42);
    if (dock>0 && !this.hasAttribute('data-rising')) {
      this.setAttribute('data-rising','');
      this.dispatchEvent(new Event('orb-rise',{bubbles:true}));
    }
    const previousDock=this.dockProgress;
    this.dockProgress=dock;
    const height=this.startH+(this.endH-this.startH)*dock;
    const zoom=(this.endSide/this.startSide)**dock;
    const transform='translate(-50%,-50%) scale('+zoom+')';
    this.centerY=height*.5;
    e.imprint.style.top=e.shell.style.top=this.centerY+'px';
    e.imprint.style.transform=e.shell.style.transform=transform;
    this.orbSide=this.startSide*zoom;
    e.flow.style.opacity=String(shellReveal);
    if (dock>0 && dock!==previousDock)
      this.dispatchEvent(new CustomEvent('orb-dock-progress',{bubbles:true,detail:dock}));
    e.scatter.style.top=this.centerY+'px';
    e.scatter.style.width=this.orbSide*.82+'px';
    e.scatter.disabled=shellReveal<.65 || this.paused || this.mq.matches;
    if (this.brush.inside) this.placePointer();
    this.blend=shellReveal;
    // Reveal the rim first and the optically softened type inside it next.
    // Both belong to the same moving frame, including during the upward dock.
    e.incoming.style.opacity=this.aperture?'1':String(titleReveal);
    e.imprint.style.opacity=this.ready?'0':String(titleReveal);
    e.shell.style.setProperty('--shell-alpha',String(shellReveal));
    e.shell.style.setProperty('--title-alpha',String(titleReveal));
    e.shell.classList.toggle('revealed',titleReveal===1);
    if (!this.filmRequested) {
      this.filmRequested=true; this.syncFilm();
    }
    const sourceTime=this.surfaceSource()===e.film ? e.film.currentTime : 0;
    if (arrival>0 && titleReveal<1) {
      e.dust.hidden=false;
      e.dust.style.opacity=String(1-titleReveal);
      this.intro.draw(arrival,this.width/2,this.centerY,this.orbSide,this.width,this.startH,window.devicePixelRatio,
        sourceTime/4.8*Math.PI*2,this.brush,this.fieldAwake?this.membrane:null,shellReveal);
    } else if (!e.dust.hidden) {
      this.intro.clear(); e.dust.hidden=true;
    }
    if (p>=1 && this.dataset.state!=='docked') {
      this.dataset.state='docked';
      this.dispatchEvent(new CustomEvent('orb-ready',{bubbles:true,composed:true}));
    }
  }
}
if (!customElements.get('business-russia-orb')) customElements.define('business-russia-orb',BusinessRussiaOrb);

})();
