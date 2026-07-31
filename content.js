/*
 * Phaser AE v2.1.1
 * Copyright © 2026 Phaser Studio Inc. All rights reserved. https://phaser.io
 *
 * You MAY NOT extract, isolate, copy, modify, reverse-engineer or otherwise
 * reuse the engine, in whole or in part, separately from a game built with it.
 */
var Nf=Object.defineProperty;var te=(t,e,s)=>()=>{if(s)throw s[0];try{return t&&(e=t(t=0)),e}catch(i){throw s=[i],i}};var Ka=(t,e)=>{for(var s in e)Nf(t,s,{get:e[s],enumerable:!0})};function $(t,e,s){let i=t.createShaderModule({code:e,label:s});return i.getCompilationInfo().then(a=>{for(let r of a.messages)r.type==="error"&&console.error(`${s} WGSL ${r.lineNum}:${r.linePos} ${r.message}`)}),i}function wn(){if(typeof document>"u")return()=>{};let t=null,e=s=>{t||(t=document.createElement("div"),t.style.cssText="position:fixed;bottom:10px;left:10px;right:10px;max-height:45vh;overflow:auto;color:#ff8080;font:12px/1.4 monospace;background:rgba(20,0,0,.85);padding:8px 12px;border-radius:6px;white-space:pre-wrap;z-index:20",document.body.appendChild(t)),t.textContent+=s+`
`};return window.addEventListener("error",s=>e(String(s.message))),window.addEventListener("unhandledrejection",s=>e(String(s.reason))),e}function B(t){let e=yn.get(t);if(e)return e;let s=t.startsWith("#")?t.slice(1):t;s.length===3&&(s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2]);let i=parseInt(s.length===6?s+"ff":s,16);return Number.isNaN(i)||s.length!==6&&s.length!==8?e=Ii:e=[(i>>>24&255)/255,(i>>>16&255)/255,(i>>>8&255)/255,(i&255)/255],yn.set(t,e),e}var b,xn,Ge,Ct,Y,Wf,us,yn,Ii,ne=te(()=>{"use strict";b={MAP_READ:1,COPY_SRC:4,COPY_DST:8,INDIRECT:256,VERTEX:32,UNIFORM:64,STORAGE:128,TEXTURE_BINDING:4,RENDER_ATTACHMENT:16,STAGE_VERTEX:1,STAGE_FRAGMENT:2,STAGE_COMPUTE:4};xn=class bn{device;context;format;canvas;opts;rebuildFns=new Set;lostForever=!1;destroyed=!1;dirty=!0;ro=null;dprMql=null;onDprChange=null;constructor(e,s,i,a,r){this.device=e,this.context=s,this.format=i,this.canvas=a,this.opts=r}static async init(e,s={}){let i=navigator.gpu;if(!i)return null;let a=await i.requestAdapter({powerPreference:"high-performance"});if(!a)return null;let r=await a.requestDevice(),o=e.getContext("webgpu");if(!o)return null;let n=i.getPreferredCanvasFormat(),l=new bn(r,o,n,e,s);return l.adopt(r),o.configure({device:r,format:n,alphaMode:"premultiplied"}),l.fit(),l.watchSize(),l}watchSize(){if(typeof window>"u")return;typeof ResizeObserver<"u"&&(this.ro=new ResizeObserver(()=>{this.dirty=!0}),this.ro.observe(this.canvas));let e=()=>{let s=window.devicePixelRatio||1;this.dprMql=window.matchMedia(`(resolution: ${s}dppx)`),this.onDprChange=()=>{this.dirty=!0,e()},this.dprMql.addEventListener("change",this.onDprChange,{once:!0})};e()}markDirty(){this.dirty=!0}onRebuild(e){return this.rebuildFns.add(e),()=>this.rebuildFns.delete(e)}fit(){if(!this.dirty)return!1;this.dirty=!1;let e=Math.min(this.opts.dprCap??1,typeof window<"u"&&window.devicePixelRatio||1),s=Math.max(1,Math.floor((this.canvas.clientWidth||window.innerWidth)*e)),i=Math.max(1,Math.floor((this.canvas.clientHeight||window.innerHeight)*e));return s===this.canvas.width&&i===this.canvas.height?!1:(this.canvas.width=s,this.canvas.height=i,!0)}get dead(){return this.lostForever}destroy(){if(!this.destroyed){this.destroyed=!0,this.ro?.disconnect(),this.ro=null,this.dprMql&&this.onDprChange&&this.dprMql.removeEventListener("change",this.onDprChange),this.dprMql=null,this.onDprChange=null,this.rebuildFns.clear();try{this.device.destroy()}catch{}}}adopt(e){this.device=e,e.addEventListener("uncapturederror",s=>{this.opts.onError?.(`WebGPU: ${s.error?.message??"unknown error"}`)}),e.lost.then(s=>{s.reason!=="destroyed"&&(this.opts.onError?.(`WebGPU device lost (${s.reason||"unknown"}) \u2014 rebuilding\u2026`),this.recover())})}async recover(){if(!this.destroyed)try{let e=navigator.gpu,s=e&&await e.requestAdapter({powerPreference:"high-performance"});if(!s)throw new Error("no adapter");let i=await s.requestDevice();this.adopt(i),this.context.configure({device:i,format:this.format,alphaMode:"premultiplied"});for(let a of this.rebuildFns)a(i);this.opts.onError?.("WebGPU device rebuilt.")}catch(e){this.lostForever=!0,this.opts.onError?.(`WebGPU device could not be rebuilt: ${String(e)}`)}}};Ge=20,Ct=1<<20,Y="depth24plus",Wf=t=>`
const BLOCKY = ${t};
struct U { view: vec4f }                    // world rect mapped to the canvas: x, y, w, h
// misc: x = rotation (rad), y = mode, z = flipX (sprites) or thickness fraction
// (rings), w = depth (z / Z_RANGE, 0..1, bigger = in front).
// Modes: 0 textured sprite, 1 SDF circle, 2 SDF ring, 3 solid rect.
// tile: xy = uv scroll (frame-fractions), zw = uv repeat counts (1 = normal).
// Tiling wraps with fract() INSIDE the frame's atlas rect in the fragment
// stage (atlas sub-regions can't use hardware sampler repeat) \u2014 any sprite
// can scroll/repeat its texture; no TileSprite object exists.
struct Inst { posSize: vec4f, misc: vec4f, color: vec4f, uv: vec4f, tile: vec4f }
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) t01: vec2f,
  @location(1) color: vec4f,
  @location(2) local: vec2f,
  @location(3) modeThick: vec2f,
  @location(4) uvRect: vec4f,
}

@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  let centre = d.posSize.xy + d.posSize.zw * 0.5;
  let off = (c01 - 0.5) * d.posSize.zw;
  let sn = sin(d.misc.x);
  let cn = cos(d.misc.x);
  let world = centre + vec2f(off.x * cn - off.y * sn, off.x * sn + off.y * cn);
  let ndc = (world - u.view.xy) / u.view.zw * 2.0 - 1.0;
  var ux = c01.x;
  if (d.misc.y < 0.5 && d.misc.z > 0.5) { ux = 1.0 - ux; } // flipX: sprites only
  var out: VSOut;
  out.pos = vec4f(ndc.x, -ndc.y, 1.0 - d.misc.w, 1.0);    // bigger z = closer
  out.t01 = vec2f(ux, c01.y) * d.tile.zw + d.tile.xy;     // frame fractions
  out.uvRect = d.uv;
  out.color = d.color;
  out.local = c01;
  out.modeThick = vec2f(d.misc.y, d.misc.z);
  return out;
}

// Shared shape/alpha evaluation. Sample unconditionally (textureSample
// requires uniform control flow), then select by mode.
fn shade(in: VSOut) -> vec4f {
  // Wrap in frame fractions (identity when repeat 1 / scroll 0 \u2014 fragment
  // centres interpolate strictly inside [0,1)), then map over the frame's
  // FULL texel extent. Stored uvRect is half-texel INSET (bleed guard) \u2014
  // mapping over the inset rect would squeeze each repeat by one texel and
  // distort the wrap seam, so un-inset for the mapping and clamp the result
  // back into the inset rect (edge texels clamp; neighbours never bleed).
  let texRes = vec2f(textureDimensions(tex));
  let ht = 0.5 / texRes;                       // the baked half-texel inset
  let lo = in.uvRect.xy - ht;
  let hi = in.uvRect.zw + ht;
  let f = fract(in.t01);
  var uv = clamp(vec2f(mix(lo.x, hi.x, f.x), mix(lo.y, hi.y, f.y)), in.uvRect.xy, in.uvRect.zw);
  if (BLOCKY) {
    // Texel-snap with a derivative-wide AA seam (the Phaser 4 Blocky trick).
    // Derivatives come from the UNWRAPPED coords \u2014 fract() breaks them at
    // wrap columns; the wrapped/unwrapped coords differ only by constants.
    let cont = in.t01 * (hi - lo) * texRes;
    let dd = max(vec2f(
      length(vec2f(dpdx(cont.x), dpdy(cont.x))),
      length(vec2f(dpdx(cont.y), dpdy(cont.y)))), vec2f(1e-6));
    let tc = uv * texRes;
    let seam = floor(tc + 0.5);
    let snapped = clamp((tc - seam) / dd + seam, seam - 0.5, seam + 0.5);
    uv = clamp(snapped / texRes, in.uvRect.xy, in.uvRect.zw);
  }
  let t = textureSample(tex, samp, uv);
  let dist = length(in.local - vec2f(0.5)) * 2.0;   // 0 centre -> 1 quad edge
  let aa = max(fwidth(dist), 0.0001);
  let circleA = 1.0 - smoothstep(1.0 - aa, 1.0, dist);
  let inner = 1.0 - max(in.modeThick.y, 0.02);
  let ringA = min(circleA, smoothstep(inner - aa, inner, dist));
  let mode = in.modeThick.x;
  var rgb = t.rgb;
  var a = t.a;
  if (mode > 0.5) { rgb = vec3f(1.0); a = 1.0; }
  if (mode > 0.5 && mode < 1.5) { a = circleA; }
  if (mode > 1.5 && mode < 2.5) { a = ringA; }
  return vec4f(rgb * in.color.rgb, a * in.color.a);
}

@fragment
fn fs_blend(in: VSOut) -> @location(0) vec4f {
  let s = shade(in);
  return vec4f(s.rgb * s.a, s.a);                   // premultiplied out
}

@fragment
fn fs_cutout(in: VSOut) -> @location(0) vec4f {
  let s = shade(in);
  if (s.a < 0.5) { discard; }                       // alpha test \u2014 opaque write
  return vec4f(s.rgb, 1.0);
}
`,us=class{format;data;count=0;capacity;cutout;depthTest;additive;blocky;filter;uniformData=new Float32Array(4);device;pipeline;layout;sampler;uniforms;instances;textureView=null;bind=null;constructor(t,e,s={}){this.format=e,this.capacity=s.capacity??16384,this.cutout=s.cutout??!1,this.depthTest=s.depthTest??!0,this.additive=s.blend==="add",this.blocky=s.blocky??!1,this.filter=this.blocky?"linear":s.filter??"linear",this.data=new Float32Array(this.capacity*Ge),this.rebuild(t)}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}}]});let e=t.createShaderModule({code:Wf(this.blocky)});e.getCompilationInfo().then(s=>{for(let i of s.messages)i.type==="error"&&console.error(`QuadBatch WGSL ${i.lineNum}:${i.linePos} ${i.message}`)}),this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:this.cutout?"fs_cutout":"fs_blend",targets:[{format:this.format,blend:this.cutout?void 0:this.additive?{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:this.cutout&&this.depthTest,depthCompare:this.depthTest?"less-equal":"always"},primitive:{topology:"triangle-strip"}}),this.sampler=t.createSampler({magFilter:this.filter,minFilter:this.filter}),this.uniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.instances=t.createBuffer({size:this.capacity*Ge*4,usage:b.STORAGE|b.COPY_DST}),this.bind=null,this.textureView=null}setTexture(t){this.textureView=t,this.makeBind()}makeBind(){this.textureView&&(this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.instances}},{binding:2,resource:this.sampler},{binding:3,resource:this.textureView}]}))}begin(t,e,s,i){this.count=0,this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i}push(t,e,s,i,a,r,o,n,l,c,h,f,u,p=0,d=0,m=1,v=1){this.count===this.capacity&&this.grow();let g=this.count*Ge,y=this.data;y[g]=t,y[g+1]=e,y[g+2]=s,y[g+3]=i,y[g+4]=o,y[g+5]=r,y[g+6]=n,y[g+7]=l/Ct,y[g+8]=c,y[g+9]=h,y[g+10]=f,y[g+11]=u,y[g+12]=a.u0,y[g+13]=a.v0,y[g+14]=a.u1,y[g+15]=a.v1,y[g+16]=p,y[g+17]=d,y[g+18]=m,y[g+19]=v,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*Ge);t.set(this.data),this.data=t,this.instances.destroy(),this.instances=this.device.createBuffer({size:this.capacity*Ge*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind()}flush(t){return this.count===0||!this.bind?0:(this.device.queue.writeBuffer(this.uniforms,0,this.uniformData),this.device.queue.writeBuffer(this.instances,0,this.data.buffer,0,this.count*Ge*4),t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(4,this.count),this.count)}},yn=new Map,Ii=[1,1,1,1]});function En(t,e=1024,s=2){let i=[],a=s,r=s,o=0,n=0;for(let l of t)a+l.w+s>e&&a>s&&(a=s,r+=o+s,o=0),i.push({x:a,y:r}),a+=l.w+s,o=Math.max(o,l.h),n=Math.max(n,a);return{boxes:i,width:Math.max(n,s*2+1),height:r+o+s}}function Qa(t,e){let s=t.createTexture({size:{width:e.width,height:e.height},format:"rgba8unorm",usage:22});return t.queue.copyExternalImageToTexture({source:e},{texture:s},{width:e.width,height:e.height}),s}function zn(t,e){let s=e?.font??"bold 28px monospace",i=e?.color??"#ffffff",a=e?.pad??2,r=document.createElement("canvas"),o=r.getContext("2d");o.font=s;let n=o.measureText(t);return r.width=Math.ceil(n.width)+a*2,r.height=Math.ceil((n.actualBoundingBoxAscent||20)+(n.actualBoundingBoxDescent||8))+a*2,o.font=s,o.fillStyle=i,o.textBaseline="top",o.fillText(t,a,a),r}function Ja(t=!1){return`
const STAMP = ${t};
struct U { view: vec4f }
// seg:   ax, ay, bx, by                  (shape-local endpoints)
// style: coreHalf, stampHalf, z, shapeIdx (world units; z 0..1) \u2014 stampHalf
//        is the glow-stamp half-width (the blurred halo's source thickness)
// extra: dash period, glow intensity, capped (width >= 1), 0
// c0/c1: rgba at endpoint a / endpoint b (gradient along the line)
//
// JOINTS: every segment end is a round cap and adjacent caps simply
// OVERLAP. At alpha 1 that is invisible (src-over of an identical colour
// is a no-op), and the glow stamps MAX-blend so overlaps cannot knot \u2014
// hard planar cuts were tried first and notched every corner wider than
// a couple of pixels. EXCEPT HAIRLINES: a width < 1 core is AA-limited
// (its peak alpha never reaches 1), so overlapping caps double-blend
// into spiky dots at every joint \u2014 sub-1 widths cut flat at the
// endpoints instead (the notch a cut leaves is sub-pixel at that scale).
struct Inst { seg: vec4f, style: vec4f, extra: vec4f, c0: vec4f, c1: vec4f }
// Transform slot: x, y, rot, scale | alphaMul, glowMul, 0, 0. Slot 0 is
// the identity \u2014 immediate segments live there.
struct XF { pos: vec4f, mods: vec4f }
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) local: vec2f,        // capsule space: along (world u), across
  @location(1) len: f32,
  @location(2) width: vec2f,        // coreHalf, haloW
  @location(3) c0: vec4f,
  @location(4) c1: vec4f,
  @location(5) extra: vec2f,        // dash, glow (already \xD7 glowMul)
  @location(6) capped: f32,         // 1 = round caps; 0 = hairline flat cut
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var<storage, read> xf: array<XF>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let t = xf[u32(d.style.w)];
  // Shape transform: scale, rotate, translate the endpoints.
  let cr = cos(t.pos.z);
  let sr = sin(t.pos.z);
  let s = t.pos.w;
  let a = t.pos.xy + vec2f(
    (d.seg.x * cr - d.seg.y * sr) * s,
    (d.seg.x * sr + d.seg.y * cr) * s,
  );
  let b = t.pos.xy + vec2f(
    (d.seg.z * cr - d.seg.w * sr) * s,
    (d.seg.z * sr + d.seg.w * cr) * s,
  );
  let ab = b - a;
  let len = max(1e-5, length(ab));
  let dir = ab / len;
  let n = vec2f(-dir.y, dir.x);
  // The quad covers the core (or the stamp width) + AA margin + round caps.
  var reach = d.style.x + 2.0;
  if (STAMP) { reach = d.style.y + 2.0; }
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  let along = mix(-reach, len + reach, c01.x);
  let across = (c01.y - 0.5) * 2.0 * reach;
  let world = a + dir * along + n * across;
  let ndc = (world - u.view.xy) / u.view.zw * 2.0 - 1.0;
  var out: VSOut;
  out.pos = vec4f(ndc.x, -ndc.y, 1.0 - d.style.z, 1.0);
  out.local = vec2f(along, across);
  out.len = len;
  out.width = vec2f(d.style.x, d.style.y);
  out.c0 = vec4f(d.c0.rgb, d.c0.a * t.mods.x);
  out.c1 = vec4f(d.c1.rgb, d.c1.a * t.mods.x);
  out.extra = vec2f(d.extra.x, d.extra.y * t.mods.y);
  out.capped = d.extra.z;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  // Capsule SDF in local space: distance to the segment [0, len] on the axis.
  let q = vec2f(in.local.x - clamp(in.local.x, 0.0, in.len), in.local.y);
  let d = length(q);
  let aa = max(fwidth(d), 1e-4);
  // Hairline mode (scene only): cut flat at the endpoints \u2014 see the JOINTS
  // note above. The glow stamp keeps its soft caps (MAX blend absorbs them).
  if (!STAMP && in.capped < 0.5 && (in.local.x < 0.0 || in.local.x > in.len)) {
    discard;
  }
  let tt = clamp(in.local.x / in.len, 0.0, 1.0);
  var col = mix(in.c0, in.c1, tt);
  // Dash: a smooth on/off gate along the axis (period in world units, half
  // duty).
  var gate = 1.0;
  if (in.extra.x > 0.0) {
    let ph = fract(in.local.x / in.extra.x);
    let waa = aa / in.extra.x;
    gate = 1.0 - smoothstep(0.5 - waa, 0.5 + waa, abs(ph - 0.5) * 2.0);
  }
  if (STAMP) {
    // The glow-pass stamp: a SOFT tinted core (triangle falloff to the
    // stamp width), brightness = glow \xD7 the shape's live glowMul. The
    // shared half-res gaussian blur turns this into the phosphor halo \u2014
    // and because it blurs the FINISHED line image, joints join perfectly
    // (the in-shader halo could not: hard joint cuts left notched wedges
    // at every corner \u2014 Rich's screenshot).
    let soft = (1.0 - smoothstep(0.0, max(in.width.y, 1e-4), d)) * gate;
    let g = soft * col.a * in.extra.y;
    return vec4f(col.rgb * g, g);              // additive-summed in the target
  }
  // The scene line: a crisp AA core, nothing else \u2014 glow 0 IS this look.
  let core = (1.0 - smoothstep(in.width.x - aa, in.width.x + aa, d)) * gate;
  let aCore = core * col.a;
  return vec4f(col.rgb * aCore, aCore);        // premultiplied out
}
`}function Ue(t,e=!1){let s=[];for(let i=1;i<t.length;i++)s.push([t[i-1],t[i]]);return e&&t.length>2&&s.push([t[t.length-1],t[0]]),s}function Vi(t,e,s,i,a,r){let o=a.speed??60,n=.6+r()*.8;return{x:t,y:e,rot:0,scale:1,vx:s*o*n+(r()-.5)*o*.3,vy:i*o*n+(r()-.5)*o*.3,spin:(r()-.5)*2*(a.spin??3),age:0,life:Math.max(.05,(a.life??1.2)*(.7+r()*.6))}}function Ui(t,e,s=.4){if(t.age+=e,t.age>=t.life)return!1;let i=Math.max(0,1-s*e);return t.vx*=i,t.vy*=i,t.x+=t.vx*e,t.y+=t.vy*e,t.rot+=t.spin*e,!0}function Oi(t,e){let s=Math.min(1,t/Math.max(1e-5,e));return s<.6?1:1-(s-.6)/.4}function Gi(t){let e=t.width??2,s=t.glow??.5,i=B(t.color??"#ffffff"),a=t.color2?B(t.color2):i,r=t.alpha??1;return{coreHalf:e/2,stampHalf:s>0?e/2+1+s*2:0,z:(t.z??1048576*.5)/Ct,dash:t.dash??0,glow:s,capped:e>=1?1:0,c0:[i[0],i[1],i[2],i[3]*r],c1:[a[0],a[1],a[2],a[3]*r]}}function Za(t,e,s,i,a,r,o,n){t[e]=s,t[e+1]=i,t[e+2]=a,t[e+3]=r,t[e+4]=o.coreHalf,t[e+5]=o.stampHalf,t[e+6]=o.z,t[e+7]=n,t[e+8]=o.dash,t[e+9]=o.glow,t[e+10]=o.capped,t[e+11]=0,t[e+12]=o.c0[0],t[e+13]=o.c0[1],t[e+14]=o.c0[2],t[e+15]=o.c0[3],t[e+16]=o.c1[0],t[e+17]=o.c1[1],t[e+18]=o.c1[2],t[e+19]=o.c1[3]}function Tn(t){let e=1024;for(;e<t;)e*=2;return e}function Sn(t,e,s,i,a,r,o,n){let l=o-a,c=n-r,h=s*c-i*l;if(Math.abs(h)<Ve)return null;let f=((a-t)*i-(r-e)*s)/h;if(f<0||f>1)return null;let u=((a-t)*c-(r-e)*l)/h;return u>=0?u:null}function Xf(t,e,s,i,a,r,o,n){let l=s-t,c=i-e,h=o-a,f=n-r,u=l*f-c*h;if(Math.abs(u)<Ve)return!1;let p=((a-t)*f-(r-e)*h)/u,d=((a-t)*c-(r-e)*l)/u;return p>Ve&&p<1-Ve&&d>Ve&&d<1-Ve}function kn(t){let e=Object.keys(t.params??{});if(e.length>8)throw new Error(`effect '${t.name}': max 8 params`);return`
struct U { res: vec4f, p0: vec4f, p1: vec4f }   // res: xy = size, z = time
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var src: texture_2d<f32>;
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var out: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  out.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2f(x, y);
  return out;
}

fn tex(p: vec2f) -> vec4f {
  return textureSample(src, samp, clamp(p, vec2f(0.0), vec2f(1.0)));
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let uv = in.uv;
  let time = u.res.z;
  let texel = vec2f(1.0) / u.res.xy;
${e.map((s,i)=>`  let ${s} = u.${i<4?"p0":"p1"}.${"xyzw"[i%4]};`).join(`
`)}
  var color = tex(uv);
  {
${t.code}
  }
  return color;
}
`}function Oe(t){let e=new Array(8).fill(0);return Object.values(t.params??{}).forEach((s,i)=>{e[i]=s}),e}function tr(t,e){return Object.keys(t.params??{}).indexOf(e)}function Cn(t){let e=Object.keys(t.params??{});if(e.length>8)throw new Error(`backdrop '${t.name}': max 8 params`);return`
const TAU = 6.28318530718;
struct U { res: vec4f, view: vec4f, p0: vec4f, p1: vec4f, c0: vec4f, c1: vec4f }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var bgTex: texture_2d<f32>;
@group(0) @binding(2) var bgSamp: sampler;
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var out: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  out.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2f(x, y);
  return out;
}

fn hash21(p: vec2f) -> f32 {
  var q = fract(p * vec2f(123.34, 456.21));
  q += dot(q, q + 45.32);
  return fract(q.x * q.y);
}

fn noise2(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let s = f * f * (3.0 - 2.0 * f);
  let a = hash21(i);
  let b = hash21(i + vec2f(1.0, 0.0));
  let c = hash21(i + vec2f(0.0, 1.0));
  let d = hash21(i + vec2f(1.0, 1.0));
  return mix(mix(a, b, s.x), mix(c, d, s.x), s.y);
}

fn fbm2(p: vec2f) -> f32 {
  var v = 0.0;
  var amp = 0.5;
  var q = p;
  for (var i = 0u; i < 4u; i++) {
    v += noise2(q) * amp;
    q = q * 2.03 + vec2f(17.0, 9.0);
    amp *= 0.5;
  }
  return v;
}

// Sample the background image at a 0..1 coordinate (y DOWN, matching uv). Returns
// transparent black when no background is set (u.res.w is the has-background flag).
fn bgAt(p: vec2f) -> vec4f {
  if (u.res.w < 0.5) { return vec4f(0.0, 0.0, 0.0, 0.0); }
  return textureSampleLevel(bgTex, bgSamp, p, 0.0);
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let uv = in.uv;
  let px = uv * u.res.xy;
  let time = u.res.z;
  let view = u.view;
  let c0 = u.c0;
  let c1 = u.c1;
  let bg = bgAt(uv);
${e.map((s,i)=>`  let ${s} = u.${i<4?"p0":"p1"}.${"xyzw"[i%4]};`).join(`
`)}
  var color = vec4f(0.0, 0.0, 0.0, 1.0);
  {
${t.code}
  }
  return vec4f(color.rgb * color.a, color.a);   // premultiplied out
}
`}function Nt(t){return t<=0?0:t>=255?255:t+.5|0}function Wt(t,e){let s=t>>16&255,i=t>>8&255,a=t&255;return((e<=0?0:e>=1?255:e*255|0)<<24|a<<16|i<<8|s)>>>0}function qi(t,e,s,i){let a=Nt(t*255+128),r=a>Mn?Mn:a,o=Nt(e*255),n=Nt(s*510);return(Nt(i*255)<<24|n<<16|o<<8|r)>>>0}function Bn(t,e,s){return(Nt(s*255)<<24|Nt(e*255)<<16|Nt(t*255)<<8|255)>>>0}function In(t,e,s){return(Nt(s*255)<<24|Nt(e*255)<<16|Nt(t*255)<<8|254)>>>0}var Pn,Ni,An,Ve,Wi,fs,er,Xi,_n,Rn,ds,sr,Hf,Hi,Ln,Fn,qf,Dn,Mn,ir=te(()=>{"use strict";ne();Pn=class{maxW;pad;cells=[];dirty=!0;generation=0;frames=[];canvas=null;constructor(t=1024,e=2){this.maxW=t,this.pad=e}add(t,e){let s=this.cells.length+1,i=e??t.width;for(let a=0;a+1<=t.width;a+=i)this.cells.push({src:t,sx:a,w:Math.min(i,t.width-a),h:t.height});return this.dirty=!0,s}static count(t,e){return Math.max(1,Math.ceil(t/e))}build(){let e=En([{w:4,h:4},...this.cells.map(l=>({w:l.w,h:l.h}))],this.maxW,this.pad),s=document.createElement("canvas");s.width=e.width,s.height=e.height;let i=s.getContext("2d");i.imageSmoothingEnabled=!1;let a=.5/s.width,r=.5/s.height,o=[],n=(l,c,h,f)=>{o.push({u0:l/s.width+a,v0:c/s.height+r,u1:(l+h)/s.width-a,v1:(c+f)/s.height-r,w:h,h:f})};return i.fillStyle="#fff",i.fillRect(e.boxes[0].x,e.boxes[0].y,4,4),n(e.boxes[0].x,e.boxes[0].y,4,4),this.cells.forEach((l,c)=>{let h=e.boxes[c+1];i.drawImage(l.src,l.sx,0,l.w,l.h,h.x,h.y,l.w,l.h),n(h.x,h.y,l.w,l.h)}),this.canvas=s,this.frames=o,this.dirty=!1,this.generation++,{canvas:s,frames:o}}};Ni=class{x;y;rot;scale;alpha=1;glowMul=1;dead=!1;segs;style;raw;layer;constructor(t,e,s){this.layer=t,this.x=s.x??0,this.y=s.y??0,this.rot=s.rot??0,this.scale=s.scale??1,this.segs=Ue(e,s.closed??!0),this.raw={...s},this.style=Gi(this.raw)}restyle(t){Object.assign(this.raw,t),this.style=Gi(this.raw),this.layer.dirty=!0}setPoints(t,e=!0){this.segs=Ue(t,e),this.layer.dirty=!0}shatter(t={}){this.layer.shatterShape(this,t)}kill(){this.dead||(this.dead=!0,this.layer.dirty=!0)}},An=class{format;dirty=!1;shapes=[];fragments=[];rng=Math.random;staticData=new Float32Array(1024*20);staticCount=0;dynData=new Float32Array(1024*20);dynCount=0;dynGlow=0;xformData=new Float32Array(256*8);uniformData=new Float32Array(4);device;pipeline;stampPipeline;layout;uniforms;staticBuf;dynBuf;xformBuf;staticBind;dynBind;constructor(t,e){this.format=e,this.rebuild(t)}get counts(){let t=this.dynCount;for(let e of this.shapes)e.dead||(t+=e.segs.length);return t+=this.fragments.length,{shapes:this.shapes.filter(e=>!e.dead).length,fragments:this.fragments.length,segments:t}}shape(t,e={}){let s=new Ni(this,t,e);return this.shapes.push(s),this.dirty=!0,s}seg(t,e,s,i,a={}){let r=Gi(a);r.glow>0&&(this.dynGlow=Math.max(this.dynGlow,r.stampHalf)),this.pushDyn(t,e,s,i,r,0)}poly(t,e={},s=!1){let i=Gi(e);i.glow>0&&(this.dynGlow=Math.max(this.dynGlow,i.stampHalf));for(let[a,r]of Ue(t,s))this.pushDyn(a.x,a.y,r.x,r.y,i,0)}setRng(t){this.rng=t}shatterShape(t,e){if(t.dead)return;let s=Math.cos(t.rot),i=Math.sin(t.rot),a=t.scale,r=o=>({x:t.x+(o.x*s-o.y*i)*a,y:t.y+(o.x*i+o.y*s)*a});for(let o of t.segs){let n=r(o[0]),l=r(o[1]),c={x:(n.x+l.x)/2,y:(n.y+l.y)/2},h=c.x-t.x,f=c.y-t.y,u=Math.hypot(h,f)||1,p=Vi(c.x,c.y,h/u,f/u,e,this.rng);p.seg=[{x:n.x-c.x,y:n.y-c.y},{x:l.x-c.x,y:l.y-c.y}],p.style=t.style,p.drag=e.drag??.4,p.glowMul=t.glowMul,this.fragments.push(p)}t.kill()}update(t){let e=!1;for(let s=this.fragments.length-1;s>=0;s--)Ui(this.fragments[s],t,this.fragments[s].drag)||(this.fragments.splice(s,1),e=!0);e&&(this.dirty=!0)}begin(t,e,s,i){this.dynCount=0,this.dynGlow=0,this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i}glowSize=0;prepare(){this.dirty&&(this.shapes=this.shapes.filter(a=>!a.dead),this.repackStatic(),this.dirty=!1);let t=1+this.shapes.length+this.fragments.length;t*8>this.xformData.length&&(this.xformData=new Float32Array(Tn(t)*8),this.xformBuf.destroy(),this.xformBuf=this.device.createBuffer({size:this.xformData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.makeBinds());let e=this.xformData;e[0]=0,e[1]=0,e[2]=0,e[3]=1,e[4]=1,e[5]=1,e[6]=0,e[7]=0;let s=1;for(let a of this.shapes){let r=s*8;e[r]=a.x,e[r+1]=a.y,e[r+2]=a.rot,e[r+3]=a.scale,e[r+4]=a.alpha,e[r+5]=a.glowMul,e[r+6]=0,e[r+7]=0,s++}for(let a of this.fragments){let r=s*8;e[r]=a.x,e[r+1]=a.y,e[r+2]=a.rot,e[r+3]=a.scale,e[r+4]=Oi(a.age,a.life),e[r+5]=a.glowMul,e[r+6]=0,e[r+7]=0,s++}this.device.queue.writeBuffer(this.xformBuf,0,e.buffer,0,t*8*4),this.device.queue.writeBuffer(this.uniforms,0,this.uniformData),this.dynCount>0&&this.device.queue.writeBuffer(this.dynBuf,0,this.dynData.buffer,0,this.dynCount*20*4);let i=0;for(let a of this.shapes)a.style.glow>0&&a.glowMul>0&&(i=Math.max(i,a.style.stampHalf*Math.min(2,a.glowMul)));for(let a of this.fragments)a.style.glow>0&&a.glowMul>0&&(i=Math.max(i,a.style.stampHalf*Math.min(2,a.glowMul)));this.dynGlow>0&&(i=Math.max(i,this.dynGlow)),this.glowSize=i}draw(t){this.staticCount>0&&(t.setPipeline(this.pipeline),t.setBindGroup(0,this.staticBind),t.draw(4,this.staticCount)),this.dynCount>0&&(t.setPipeline(this.pipeline),t.setBindGroup(0,this.dynBind),t.draw(4,this.dynCount))}stampGlow(t){this.staticCount>0&&(t.setPipeline(this.stampPipeline),t.setBindGroup(0,this.staticBind),t.draw(4,this.staticCount)),this.dynCount>0&&(t.setPipeline(this.stampPipeline),t.setBindGroup(0,this.dynBind),t.draw(4,this.dynCount))}clear(){this.shapes=[],this.fragments=[],this.dirty=!0}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let e=$(t,Ja(!1),"VectorLayer");this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-strip"}});let s=$(t,Ja(!0),"VectorLayer stamp");this.stampPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:s,entryPoint:"vs"},fragment:{module:s,entryPoint:"fs",targets:[{format:this.format,blend:{color:{operation:"max",srcFactor:"one",dstFactor:"one"},alpha:{operation:"max",srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-strip"}}),this.uniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.staticBuf=t.createBuffer({size:this.staticData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.dynBuf=t.createBuffer({size:this.dynData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.xformBuf=t.createBuffer({size:this.xformData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.makeBinds(),this.dirty=!0}makeBinds(){let t=e=>this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:e}},{binding:2,resource:{buffer:this.xformBuf}}]});this.staticBind=t(this.staticBuf),this.dynBind=t(this.dynBuf)}pushDyn(t,e,s,i,a,r){if((this.dynCount+1)*20>this.dynData.length){let o=new Float32Array(this.dynData.length*2);o.set(this.dynData),this.dynData=o,this.dynBuf.destroy(),this.dynBuf=this.device.createBuffer({size:this.dynData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.makeBinds()}Za(this.dynData,this.dynCount*20,t,e,s,i,a,r),this.dynCount++}repackStatic(){let t=0;for(let i of this.shapes)t+=i.segs.length;t+=this.fragments.length,t*20>this.staticData.length&&(this.staticData=new Float32Array(Tn(t)*20),this.staticBuf.destroy(),this.staticBuf=this.device.createBuffer({size:this.staticData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.makeBinds());let e=0,s=1;for(let i of this.shapes){for(let[a,r]of i.segs)Za(this.staticData,e*20,a.x,a.y,r.x,r.y,i.style,s),e++;s++}for(let i of this.fragments)Za(this.staticData,e*20,i.seg[0].x,i.seg[0].y,i.seg[1].x,i.seg[1].y,i.style,s),e++,s++;this.staticCount=e,e>0&&this.device.queue.writeBuffer(this.staticBuf,0,this.staticData.buffer,0,e*20*4)}};Ve=1e-9,Wi=class{segments=[];bx=0;by=0;bw=0;bh=0;hasBounds=!1;constructor(t){t&&this.setBounds(t.x,t.y,t.w,t.h)}setBounds(t,e,s,i){this.bx=t,this.by=e,this.bw=s,this.bh=i,this.hasBounds=!0}addSegment(t,e,s,i){let a={x1:t,y1:e,x2:s,y2:i};return this.segments.push(a),a}addRect(t,e,s,i){this.addSegment(t,e,t+s,e),this.addSegment(t+s,e,t+s,e+i),this.addSegment(t+s,e+i,t,e+i),this.addSegment(t,e+i,t,e)}addPoly(t,e=!0){let s=typeof t[0]=="number"?Array.from({length:t.length/2},(i,a)=>({x:t[a*2],y:t[a*2+1]})):t;for(let i=0;i<s.length-1;i++)this.addSegment(s[i].x,s[i].y,s[i+1].x,s[i+1].y);e&&s.length>2&&this.addSegment(s[s.length-1].x,s[s.length-1].y,s[0].x,s[0].y)}clear(){this.segments.length=0}_forEach(t){for(let e of this.segments)t(e.x1,e.y1,e.x2,e.y2);if(this.hasBounds){let{bx:e,by:s,bw:i,bh:a}=this;t(e,s,e+i,s),t(e+i,s,e+i,s+a),t(e+i,s+a,e,s+a),t(e,s+a,e,s)}}visibility(t,e,s=1/0){let i=[],a=s;for(let n of this.segments)a<1/0&&(Math.max(n.x1,n.x2)<t-a||Math.min(n.x1,n.x2)>t+a||Math.max(n.y1,n.y2)<e-a||Math.min(n.y1,n.y2)>e+a)||i.push(n.x1,n.y1,n.x2,n.y2);if(this.hasBounds){let{bx:n,by:l,bw:c,bh:h}=this;i.push(n,l,n+c,l,n+c,l,n+c,l+h,n+c,l+h,n,l+h,n,l+h,n,l)}let r=[];for(let n=0;n<i.length;n+=4){let l=Math.atan2(i[n+1]-e,i[n]-t),c=Math.atan2(i[n+3]-e,i[n+2]-t);r.push(l-5e-5,l,l+5e-5,c-5e-5,c,c+5e-5)}let o=[];for(let n of r){let l=Math.cos(n),c=Math.sin(n),h=s,f=s<1/0;for(let u=0;u<i.length;u+=4){let p=Sn(t,e,l,c,i[u],i[u+1],i[u+2],i[u+3]);p!==null&&p<h&&(h=p,f=!0)}f&&o.push({a:n,x:t+l*h,y:e+c*h})}return o.sort((n,l)=>n.a-l.a),o.map(n=>({x:n.x,y:n.y}))}canSee(t,e,s,i,a=1/0){let r=s-t,o=i-e;if(r*r+o*o>a*a)return!1;for(let n of this.segments)if(Xf(t,e,s,i,n.x1,n.y1,n.x2,n.y2))return!1;return!0}raycast(t,e,s,i,a=1/0){let r=Math.hypot(s,i)||1,o=s/r,n=i/r,l=a,c=!1;return this._forEach((h,f,u,p)=>{let d=Sn(t,e,o,n,h,f,u,p);d!==null&&d<l&&(l=d,c=!0)}),c?{x:t+o*l,y:e+n*l,dist:l}:null}};fs={pixelate:{name:"pixelate",params:{size:4},code:`
    let px = max(1.0, size);
    let centre = px * floor(uv * u.res.xy / px) + px * 0.5;
    color = tex(centre / u.res.xy) * 0.4
      + tex((centre + px * vec2f(-0.5, -0.5)) / u.res.xy) * 0.15
      + tex((centre + px * vec2f( 0.5, -0.5)) / u.res.xy) * 0.15
      + tex((centre + px * vec2f( 0.5,  0.5)) / u.res.xy) * 0.15
      + tex((centre + px * vec2f(-0.5,  0.5)) / u.res.xy) * 0.15;`},vignette:{name:"vignette",params:{strength:.45},code:`
    let c = uv * 2.0 - 1.0;
    color = vec4f(color.rgb * (1.0 - strength * dot(c, c) * 0.7), color.a);`},bloom:{name:"bloom",params:{threshold:.55,strength:.9,radius:2.5},code:`
    // Soft additive bloom: pixels above threshold bleed into a halo. Two
    // concentric rings of 8 taps (16 total), staggered per ring and GAUSSIAN-
    // weighted so the outer taps fade out. Dense + weighted means a small
    // bright orb spreads into a smooth glow instead of dropping a discrete
    // ghost copy at each tap (the old sparse 12-tap kernel did exactly that --
    // visible plus/box ghosts around tiny bright sources). The /wsum*2.0
    // normalisation preserves the old brightness on a uniform bright region
    // for any tap count, so ring count is a pure cost/spread knob.
    var glow = vec3f(0.0);
    var wsum = 0.0;
    for (var ring = 1u; ring <= 2u; ring++) {
      let rad = f32(ring) * radius * texel;
      let w = exp(-f32(ring * ring) * 0.28);
      for (var k = 0u; k < 8u; k++) {
        let ang = (f32(k) + f32(ring) * 0.5) * 0.7853982;   // 2pi/8, ring-staggered
        let s = tex(uv + vec2f(cos(ang), sin(ang)) * rad).rgb;
        glow += max(vec3f(0.0), s - vec3f(threshold)) * w;
        wsum += w;
      }
    }
    color = vec4f(color.rgb + glow / wsum * strength * 2.0, color.a);`}},er={crt:{name:"crt",params:{curve:.12,scan:.25,vig:.35},code:`
    let c = uv * 2.0 - 1.0;
    let r2 = dot(c, c);
    let cuv = (c * (1.0 + curve * r2) + 1.0) * 0.5;
    color = tex(cuv);
    let sl = 1.0 - scan * (0.5 + 0.5 * sin(cuv.y * u.res.y * 3.14159));
    var rgb = color.rgb * sl * (1.0 - vig * r2);
    let inside = step(0.0, cuv.x) * step(cuv.x, 1.0) * step(0.0, cuv.y) * step(cuv.y, 1.0);
    color = vec4f(rgb * inside, color.a);`},scanlines:{name:"scanlines",params:{strength:.3,size:2},code:`
    let row = floor(uv.y * u.res.y / max(1.0, size));
    let k = 1.0 - strength * f32(u32(row) % 2u);
    color = vec4f(color.rgb * k, color.a);`},posterize:{name:"posterize",params:{levels:5},code:`
    let n = max(2.0, levels);
    color = vec4f(floor(color.rgb * n + vec3f(0.5)) / n, color.a);`},grayscale:{name:"grayscale",params:{amount:1},code:`
    let g = dot(color.rgb, vec3f(0.299, 0.587, 0.114));
    color = vec4f(mix(color.rgb, vec3f(g), clamp(amount, 0.0, 1.0)), color.a);`},wave:{name:"wave",params:{amp:.004,freq:18,speed:2},code:`
    let w = vec2f(sin(uv.y * freq + time * speed), cos(uv.x * freq * 0.8 + time * speed)) * amp;
    color = tex(uv + w);`},chroma:{name:"chroma",params:{shift:8},code:`
    let off = uv - vec2f(0.5);
    let d = off * (0.5 + dot(off, off) * 3.0) * shift * texel;
    color = vec4f(tex(uv + d).r, color.g, tex(uv - d).b, color.a);`}},Xi=class{def;data;chain;constructor(t,e,s){this.def=t,this.data=e,this.chain=s}set(t,e){let s=tr(this.def,t);return s>=0&&(this.data[4+s]=e),this}remove(){this.chain.drop(this)}},_n=class{format;passes=[];pipelines=new Map;layout;sampler;device;targets=null;constructor(t,e){this.format=e,this.rebuild(t)}get active(){return this.passes.length>0}add(t,e){let s=typeof t=="string"?fs[t]:t;if(!s)throw new Error(`unknown post effect '${String(t)}' \u2014 built-ins: ${Object.keys(fs).join(", ")}`);let i=new Float32Array(12);i.set(Oe(s),4);let a=new Xi(s,i,this);for(let[r,o]of Object.entries(e??{}))a.set(r,o);return this.passes.push({handle:a,pipeline:this.pipelineFor(s),uniforms:this.device.createBuffer({size:i.byteLength,usage:b.UNIFORM|b.COPY_DST})}),a}drop(t){let e=this.passes.findIndex(s=>s.handle===t);e>=0&&(this.passes[e].uniforms.destroy(),this.passes.splice(e,1))}clear(){for(let t of this.passes)t.uniforms.destroy();this.passes=[]}sceneView(t,e){if(!this.targets||this.targets[0].width!==t||this.targets[0].height!==e){this.targets?.forEach(i=>i.destroy());let s=()=>this.device.createTexture({size:{width:t,height:e},format:this.format,usage:b.RENDER_ATTACHMENT|b.TEXTURE_BINDING});this.targets=[s(),s()]}return this.targets[0].createView()}run(t,e,s){if(!this.targets)return;let i=0;this.passes.forEach((a,r)=>{let o=r===this.passes.length-1;a.handle.data[0]=this.targets[i].width,a.handle.data[1]=this.targets[i].height,a.handle.data[2]=s,this.device.queue.writeBuffer(a.uniforms,0,a.handle.data);let n=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:a.uniforms}},{binding:1,resource:this.sampler},{binding:2,resource:this.targets[i].createView()}]}),l=t.beginRenderPass({colorAttachments:[{view:o?e:this.targets[1-i].createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});l.setPipeline(a.pipeline),l.setBindGroup(0,n),l.draw(3),l.end(),i=1-i})}rebuild(t){this.device=t,this.pipelines.clear(),this.targets=null,this.sampler=t.createSampler({magFilter:"linear",minFilter:"linear"}),this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:2,visibility:b.STAGE_FRAGMENT,texture:{}}]}),this.passes=this.passes.map(e=>({handle:e.handle,pipeline:this.pipelineFor(e.handle.def),uniforms:t.createBuffer({size:e.handle.data.byteLength,usage:b.UNIFORM|b.COPY_DST})}))}pipelineFor(t){let e=this.pipelines.get(t.name);if(e)return e;let s=this.device.createShaderModule({code:kn(t)});return s.getCompilationInfo().then(i=>{for(let a of i.messages)a.type==="error"&&console.error(`post '${t.name}' WGSL ${a.lineNum}:${a.linePos} ${a.message}`)}),e=this.device.createRenderPipeline({layout:this.device.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:s,entryPoint:"vs"},fragment:{module:s,entryPoint:"fs",targets:[{format:this.format}]},primitive:{topology:"triangle-list"}}),this.pipelines.set(t.name,e),e}},Rn=class{chain;constructor(t){this.chain=t}add(t,e){return this.chain().add(t,e)}clear(){this.chain().clear()}};ds={sky:{name:"sky",params:{curve:1},colors:{top:"#0b0e1a",bottom:"#2a3f6e"},code:`
    color = vec4f(mix(c0.rgb, c1.rgb, pow(clamp(uv.y, 0.0, 1.0), max(curve, 0.01))), 1.0);`},stars:{name:"stars",params:{density:1,twinkle:1,drift:0},colors:{tint:"#ffffff"},code:`
    var acc = 0.0;
    for (var l = 0u; l < 3u; l++) {
      let fl = f32(l);
      let cell = 26.0 - fl * 7.0;                       // nearer layers: sparser, bigger
      let par = 0.15 + fl * 0.25;                       // nearer layers drift more
      let p = (px + view.xy * par + vec2f(time * drift * (fl + 1.0) * 8.0, 0.0)) / cell;
      let id = floor(p);
      let rnd = hash21(id + fl * 91.7);
      let keep = step(1.0 - 0.12 * density, rnd);       // a fraction of cells hold a star
      let centre = vec2f(hash21(id + 3.1), hash21(id + 7.7));
      let d = length(fract(p) - centre);
      let core = smoothstep(0.14 + 0.08 * fl, 0.0, d);
      // Twinkle needs its OWN hash: rnd survives the keep threshold, so it
      // only spans [1-0.12*density, 1] \u2014 phase and frequency derived from
      // it are nearly identical and EVERY star fades in unison (Rich:
      // "looks nuts"). Real stars mostly hold steady; a subset glints.
      let twr = hash21(id + 13.7 + fl * 5.3);
      let tw = 0.9 + 0.1 * sin(time * (0.4 + twr * 1.2) * twinkle + twr * TAU * 7.0);
      let glint = step(0.72, twr) * pow(max(sin(time * (0.5 + twr * 1.3) * twinkle + twr * 47.0), 0.0), 24.0) * 0.7;
      acc += keep * core * (tw + glint) * (0.45 + 0.55 * rnd);
    }
    color = vec4f(c0.rgb * acc, acc);`}},sr={aurora:{name:"aurora",params:{amount:1,speed:1},colors:{a:"#37ff9e",b:"#7a5cff"},code:`
    var acc = vec3f(0.0);
    for (var i = 0u; i < 3u; i++) {
      let fi = f32(i);
      let wave = sin(uv.x * (4.0 + fi * 2.3) + time * speed * (0.35 + fi * 0.2) + fi * 2.1)
               * (0.08 + 0.04 * fi);
      let band = 0.22 + fi * 0.15 + wave;
      let d = abs(uv.y - band);
      let glow = exp(-d * (26.0 - fi * 6.0)) * (0.8 - fi * 0.2);
      let sway = 0.5 + 0.5 * sin(uv.x * 3.0 - time * speed * 0.5 + fi);
      acc += mix(c0.rgb, c1.rgb, sway) * glow;
    }
    let a = clamp(acc.g * 1.4, 0.0, 1.0) * amount;
    color = vec4f(acc * amount, a);`},nebula:{name:"nebula",params:{scale:3,speed:.02},colors:{a:"#1a1440",b:"#8a3a6e"},code:`
    let p = uv * scale + view.xy * 0.0004 + vec2f(time * speed, 0.0);
    let n = fbm2(p);
    let m = fbm2(p * 1.8 + n * 2.2);
    let cloud = smoothstep(0.25, 0.85, n * 0.6 + m * 0.5);
    color = vec4f(mix(c0.rgb, c1.rgb, m) * cloud + c0.rgb * 0.25, 1.0);`},sunset:{name:"sunset",params:{sunY:.62,sunSize:.16},colors:{sky:"#2a1445",sun:"#ff9a3d"},code:`
    let grad = mix(c0.rgb, c1.rgb * 0.55, pow(clamp(uv.y, 0.0, 1.0), 1.6));
    let ar = u.res.x / max(u.res.y, 1.0);
    let d = length(vec2f((uv.x - 0.5) * ar, uv.y - sunY));
    var sun = smoothstep(sunSize, sunSize * 0.92, d);
    // haze bands slice the lower half of the disc
    let band = step(0.5, fract(uv.y * 70.0 + time * 0.4)) * step(sunY, uv.y);
    sun *= 1.0 - band * 0.85;
    let halo = exp(-d * 5.0) * 0.35;
    color = vec4f(grad + c1.rgb * (sun + halo), 1.0);`}},Hf=`
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
@group(0) @binding(0) var t: texture_2d<f32>;
@group(0) @binding(1) var s: sampler;
@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var o: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  o.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  o.uv = vec2f(x, y);
  return o;
}
@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  return vec4f(textureSampleLevel(t, s, in.uv, 0.0).rgb, 1.0);
}
`,Hi=class{def;data;chain;constructor(t,e,s){this.def=t,this.data=e,this.chain=s}set(t,e){let s=tr(this.def,t);return s>=0&&(this.data[8+s]=e),this}setColor(t,e){let s=Object.keys(this.def.colors??{}).indexOf(t);return s>=0&&this.data.set(B(e),16+s*4),this}remove(){this.chain.drop(this)}},Ln=class{format;layers=[];pipelines=new Map;layout;device;sampler;defaultTex;bgTex=null;hasBg=!1;bgLayout;bgPipelines=new Map;bgBind=null;bgBindTex=null;constructor(t,e){this.format=e,this.rebuild(t)}setBackground(t){t?t instanceof GPUTexture?(this.bgTex=t,this.hasBg=!0):(this.bgTex=Qa(this.device,t),this.hasBg=!0):(this.bgTex=null,this.hasBg=!1),this.bgBind=null;for(let e of this.layers)e.binds.clear()}get active(){return this.layers.length>0||this.hasBg}add(t,e){let s=typeof t=="string"?ds[t]:t;if(!s)throw new Error(`unknown backdrop '${String(t)}' \u2014 built-ins: ${Object.keys(ds).join(", ")}`);let i=new Float32Array(24);i.set(Oe(s),8);let a=Object.values(s.colors??{});i.set(B(a[0]??"#ffffff"),16),i.set(B(a[1]??"#ffffff"),20);let r=new Hi(s,i,this);for(let[o,n]of Object.entries(e??{}))r.set(o,n);return this.layers.push({handle:r,uniforms:this.device.createBuffer({size:i.byteLength,usage:b.UNIFORM|b.COPY_DST}),binds:new Map}),r}drop(t){let e=this.layers.findIndex(s=>s.handle===t);e>=0&&(this.layers[e].uniforms.destroy(),this.layers.splice(e,1))}clear(){for(let t of this.layers)t.uniforms.destroy();this.layers=[]}frame(t,e,s,i){for(let a of this.layers){let r=a.handle.data;r[0]=t,r[1]=e,r[2]=s,r[3]=this.hasBg?1:0,r[4]=i.x,r[5]=i.y,r[6]=i.w,r[7]=i.h,this.device.queue.writeBuffer(a.uniforms,0,r)}}bgView(){return(this.bgTex??this.defaultTex).createView()}draw(t,e){this.hasBg&&(t.setPipeline(this.bgPipelineFor(e)),(!this.bgBind||this.bgBindTex!==this.bgTex)&&(this.bgBind=this.device.createBindGroup({layout:this.bgLayout,entries:[{binding:0,resource:this.bgView()},{binding:1,resource:this.sampler}]}),this.bgBindTex=this.bgTex),t.setBindGroup(0,this.bgBind),t.draw(3));for(let s of this.layers){t.setPipeline(this.pipelineFor(s.handle.def,e));let i=s.binds.get(e);i||(i=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:s.uniforms}},{binding:1,resource:this.bgView()},{binding:2,resource:this.sampler}]}),s.binds.set(e,i)),t.setBindGroup(0,i),t.draw(3)}}rebuild(t){this.device=t,this.pipelines.clear(),this.bgPipelines.clear(),this.bgBind=null,this.bgBindTex=null,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{type:"filtering"}}]}),this.bgLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:b.STAGE_FRAGMENT,sampler:{type:"filtering"}}]}),this.sampler=t.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.defaultTex=t.createTexture({size:{width:1,height:1},format:"rgba8unorm",usage:6}),t.queue.writeTexture({texture:this.defaultTex},new Uint8Array([0,0,0,0]),{bytesPerRow:4,rowsPerImage:1},{width:1,height:1}),this.bgTex=null,this.hasBg=!1,this.layers=this.layers.map(e=>({handle:e.handle,uniforms:t.createBuffer({size:e.handle.data.byteLength,usage:b.UNIFORM|b.COPY_DST}),binds:new Map}))}bgPipelineFor(t){let e=this.bgPipelines.get(t);if(e)return e;let s=this.device.createShaderModule({code:Hf});return e=this.device.createRenderPipeline({layout:this.device.createPipelineLayout({bindGroupLayouts:[this.bgLayout]}),vertex:{module:s,entryPoint:"vs"},fragment:{module:s,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},multisample:t>1?{count:t}:void 0,primitive:{topology:"triangle-list"}}),this.bgPipelines.set(t,e),e}pipelineFor(t,e){let s=`${t.name}@${e}`,i=this.pipelines.get(s);if(i)return i;let a=this.device.createShaderModule({code:Cn(t)});return a.getCompilationInfo().then(r=>{for(let o of r.messages)o.type==="error"&&console.error(`backdrop '${t.name}' WGSL ${o.lineNum}:${o.linePos} ${o.message}`)}),i=this.device.createRenderPipeline({layout:this.device.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:a,entryPoint:"vs"},fragment:{module:a,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},multisample:e>1?{count:e}:void 0,primitive:{topology:"triangle-list"}}),this.pipelines.set(s,i),i}},Fn=class{chain;constructor(t){this.chain=t}add(t,e){return this.chain().add(t,e)}clear(){this.chain().clear()}background(t){this.chain().setBackground(t)}},qf=`
struct Inst {
  pos: array<vec2f, 4>,
  uv: vec4f,
  col: array<u32, 4>,
  outl: array<u32, 4>,
  par: array<u32, 4>,
  mv: vec4f,
}
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) col: vec4f,
  @location(2) outl: vec4f,
  @location(3) par: vec4f,
  @location(4) unit: vec2f,
}

@group(0) @binding(0) var<uniform> view: vec4f;      // world rect: x, y, w, h
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

fn unpackRGBA(v: u32) -> vec4f {
  return vec4f(f32(v & 0xffu), f32((v >> 8u) & 0xffu), f32((v >> 16u) & 0xffu), f32((v >> 24u) & 0xffu)) / 255.0;
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let world = d.pos[vi];
  let ndc = (world - view.xy) / view.zw * 2.0 - 1.0;
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  var o: VSOut;
  o.pos = vec4f(ndc.x, -ndc.y, 1.0 - d.mv.z, 1.0);
  o.uv = vec2f(mix(d.uv.x, d.uv.z, c01.x), mix(d.uv.y, d.uv.w, c01.y));
  o.col = unpackRGBA(d.col[vi]);
  o.outl = unpackRGBA(d.outl[vi]);
  o.par = unpackRGBA(d.par[vi]);
  o.unit = d.mv.xy;
  return o;
}

fn median3(r: f32, g: f32, b: f32) -> f32 { return max(min(r, g), min(max(r, g), b)); }

// Exact signed distance to a rounded box centred on the origin, negative inside.
fn roundedBox(p: vec2f, extent: vec2f, r: f32) -> f32 {
  let q = abs(p) - (extent - r);
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let texel = textureSample(tex, samp, in.uv);
  let msdf = median3(texel.r, texel.g, texel.b);
  let tsdf = texel.a;                            // true SDF \u2014 meaningful on MTSDF only

  // Screen size (px) of this quad's UV box, from the true gradient magnitude of
  // each coord (not fwidth, which overestimates under rotation). Serves both
  // lanes: a glyph's AA width, and a rect's own width/height for the box SDF.
  let duvdx = dpdx(in.uv);
  let duvdy = dpdy(in.uv);
  let texGrad = vec2f(length(vec2f(duvdx.x, duvdy.x)), length(vec2f(duvdx.y, duvdy.y)));
  let screenTexSize = vec2f(1.0) / max(texGrad, vec2f(1e-8));

  let softNorm = in.par.a;
  let softStep = step(0.5 / 255.0, softNorm);

  var fillCoverage = 0.0;
  var outlineCoverage = 0.0;
  var tone = 0.0;
  var fade = 1.0;

  // par.r >= 253/255 is the solid-rect sentinel (glyphs clip to 252/255). A rect
  // writes it to all four corners, so the branch is uniform per primitive.
  if (in.par.r >= 253.0 / 255.0) {
    // \u2500\u2500 Solid lane: rounded box \u2500\u2500
    var halfSize = 0.5 * screenTexSize;
    var boxCoord = (in.uv - vec2f(0.5)) * screenTexSize;
    var borderNorm = in.par.b;

    if (in.par.r < 254.5 / 255.0) {              // 254 = dashed: fold U into one cell
      boxCoord.x = (fract(in.uv.x) - 0.5) * screenTexSize.x;
      halfSize.x = halfSize.x * borderNorm;      // borderNorm is the duty cycle here
      borderNorm = 0.0;
    }

    let unit = min(halfSize.x, halfSize.y);
    let boxDist = roundedBox(boxCoord, halfSize, in.par.g * unit);
    let borderPx = borderNorm * unit;
    let softPx = in.par.a * unit;
    let sDepth = -boxDist;                        // positive inside the pill
    let sHalfSoft = 0.5 * softPx;
    let sSoft = max(softPx, 1.0);
    fillCoverage = clamp((sDepth - borderPx - sHalfSoft) / sSoft + 0.5, 0.0, 1.0);
    outlineCoverage = clamp((sDepth - sHalfSoft) / sSoft + 0.5, 0.0, 1.0);
    tone = clamp(sDepth / max(max(borderPx, softPx), 1.0), 0.0, 1.0);
    fade = 1.0;
  } else {
    // \u2500\u2500 Glyph lane: distance field \u2500\u2500
    let px = max(0.5 * dot(in.unit, screenTexSize), 1.0);
    let weight = in.par.r - (128.0 / 255.0);      // signed; 128 neutral
    let rounded = in.par.g;
    let widthNorm = in.par.b * 0.5;               // byte spans [0, 0.5]
    let halfSoft = 0.5 * softNorm;

    let fillEdge = 0.5 - weight;                   // fill keeps median(rgb): sharp corners
    let outlineEdge = fillEdge - widthNorm;
    let outlineDist = mix(msdf, tsdf, rounded);    // outline/shadow may round off the true SDF
    let gDepth = outlineDist - outlineEdge;
    let gAA = 1.0 / px;

    fillCoverage = clamp((msdf - fillEdge) * px + 0.5, 0.0, 1.0);
    outlineCoverage = clamp(gDepth / max(softNorm, gAA) + 0.5, 0.0, 1.0);
    tone = clamp((gDepth + halfSoft) / max(widthNorm + halfSoft, gAA), 0.0, 1.0);
    // Suppress background haze at extreme minification; soft glows survive it.
    fade = max(smoothstep(0.0, 0.2, outlineDist), softStep);
  }

  // \u2500\u2500 One composite (shared) \u2500\u2500
  tone = mix(tone, tone * tone, softStep);         // hold outer hue through a soft halo
  let twoTone = 1.0 - step(0.5 / 255.0, in.col.a); // fill alpha 0 => col.rgb is the inner colour
  let outlineRgb = mix(in.outl.rgb, in.col.rgb, tone * twoTone);

  let af = fillCoverage * in.col.a;
  let ao = outlineCoverage * in.outl.a * fade;
  let a = af + ao * (1.0 - af);
  let rgb = in.col.rgb * af + outlineRgb * (ao * (1.0 - af));
  return vec4f(rgb, a);                            // premultiplied
}
`,Dn=class{format;capacity;buffer;f32;u32;count=0;runs=[];viewData=new Float32Array(4);device;pipeline;layout;sampler;uniforms;instances;binds=new Map;constructor(t,e,s=4096){this.format=e,this.capacity=s,this.buffer=new ArrayBuffer(s*28*4),this.f32=new Float32Array(this.buffer),this.u32=new Uint32Array(this.buffer),this.rebuild(t)}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}}]});let e=t.createShaderModule({code:qf});e.getCompilationInfo().then(s=>{for(let i of s.messages)i.type==="error"&&console.error(`MSDF WGSL ${i.lineNum}:${i.linePos} ${i.message}`)}),this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-strip"}}),this.sampler=t.createSampler({magFilter:"linear",minFilter:"linear"}),this.uniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.instances=t.createBuffer({size:this.capacity*28*4,usage:b.STORAGE|b.COPY_DST}),this.binds.clear()}bindFor(t){let e=this.binds.get(t);return e||(e=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.instances}},{binding:2,resource:this.sampler},{binding:3,resource:t}]}),this.binds.set(t,e)),e}begin(t,e,s,i){this.count=0,this.runs.length=0,this.viewData[0]=t,this.viewData[1]=e,this.viewData[2]=s,this.viewData[3]=i}alloc(t){this.count===this.capacity&&this.grow();let e=this.runs[this.runs.length-1];return e&&e.view===t?e.n++:this.runs.push({view:t,first:this.count,n:1}),this.count++*28}grow(){this.capacity*=2;let t=new ArrayBuffer(this.capacity*28*4);new Float32Array(t).set(this.f32),this.buffer=t,this.f32=new Float32Array(t),this.u32=new Uint32Array(t),this.instances.destroy(),this.instances=this.device.createBuffer({size:this.capacity*28*4,usage:b.STORAGE|b.COPY_DST}),this.binds.clear()}flush(t){if(this.count===0)return 0;this.device.queue.writeBuffer(this.uniforms,0,this.viewData),this.device.queue.writeBuffer(this.instances,0,this.buffer,0,this.count*28*4),t.setPipeline(this.pipeline);for(let e of this.runs)t.setBindGroup(0,this.bindFor(e.view)),t.draw(4,e.n,0,e.first);return this.count}};Mn=252});function Xn(t){or.set(t.name,t)}function ce(t){let e=typeof t=="string"?or.get(t):t;if(!e)throw new Error(`unknown vfx '${String(t)}' \u2014 registered: ${[...or.keys()].join(", ")}`);return e}function Xe(t){return((Array.isArray(t)?t:Yn[t])??["#ffffff"]).map(e=>B(e))}function Yf(){return{x:0,y:0,vx:0,vy:0,age:0,life:1,size:1,rot:0,spin:0,r:1,g:1,b:1,a:1,gravity:0,drag:0,sway:0,swayFreq:1.5,seed:0,twinkle:0,ramp:null,fade:!0,endSize:0,add:!1,frame:-1}}function $n(t){return We.get(t)?.settled??!1}function Kn(t){return ur.has(t)}function Zn(t){ur.add(t)}function Jn(t){let e=We.get(t);return e&&e.settled&&e.ok?e.img:null}function Xt(t){let e=We.get(t);if(e)return e.promise;if(typeof Image>"u"){let a={img:null,ok:!1,settled:!0,promise:Promise.resolve(null)};return We.set(t,a),a.promise}let s=new Image;s.crossOrigin="anonymous",s.src=t;let i={img:s,ok:!1,settled:!1,promise:s.decode().then(()=>(i.ok=!0,i.settled=!0,s),()=>(i.settled=!0,s))};return We.set(t,i),i.promise}function fr(t){return Yi.has(t)}async function he(t){let e=Yi.get(t);if(e!==void 0)return e;if(typeof fetch>"u")return"";try{let s=await(await fetch(t)).text();return Yi.set(t,s),s}catch{return""}}async function dr(t){let e=await he(t);return e?JSON.parse(e):null}function Qn(t){return ji.has(t)}async function He(t){let e=ji.get(t);if(e!==void 0)return e;if(typeof fetch>"u")return new ArrayBuffer(0);let s="empty response";for(let i=0;i<2;i++)try{let a=await fetch(t);if(!a.ok){s=`HTTP ${a.status}`;continue}let r=await a.arrayBuffer();if(r.byteLength>0)return ji.set(t,r),r}catch(a){s=a}throw new Error(`loadBinary: '${t}' failed after retry (${String(s)})`)}function el(t){return tl.has(t)}function sl(t){let e=typeof document<"u"?document.fonts:void 0;if(!e?.check)return!0;try{return e.check(t)}catch{return!0}}function il(t,e,s){let i=`${t}|${e}`,a=Vn.get(i);if(a)return a;let r=typeof FontFace>"u"||typeof document>"u"||!document.fonts?Promise.resolve(!1):new FontFace(t,`url(${e})`,s).load().then(o=>(document.fonts.add(o),tl.add(t),!0),o=>(console.warn(`Phaser AE: web font '${t}' failed to load from ${e} \u2014`,o),!1));return Vn.set(i,r),r}function al(){let t=typeof document<"u"?document.fonts:void 0;return t?.ready?t.ready.then(()=>{},()=>{}):Promise.resolve()}function ol(t){rl.add(t)}function nl(){We.clear(),Yi.clear(),ji.clear(),ur.clear();for(let t of rl)t()}function le(t,e,s){let i=Math.cos(t/2),a=-Math.sin(t/2),r=Math.cos(e/2),o=Math.sin(e/2),n=Math.cos(s/2),l=Math.sin(s/2);return[o*i*n+r*a*l,a*r*n-i*o*l,i*r*l-a*o*n,i*r*n+a*o*l]}function ll(t,e){return[t[3]*e[0]+t[0]*e[3]+t[1]*e[2]-t[2]*e[1],t[3]*e[1]-t[0]*e[2]+t[1]*e[3]+t[2]*e[0],t[3]*e[2]+t[0]*e[1]-t[1]*e[0]+t[2]*e[3],t[3]*e[3]-t[0]*e[0]-t[1]*e[1]-t[2]*e[2]]}function Ht(t,e,s,i){let[a,r,o,n]=t,l=2*(r*i-o*s),c=2*(o*e-a*i),h=2*(a*s-r*e);return[e+n*l+r*h-o*c,s+n*c+o*l-a*h,i+n*h+a*c-r*l]}function cl(t){let[e,s,i,a]=t,r=2*(a*e-s*i);return Math.abs(r)>.99999?[-Math.atan2(Math.sign(r)*2*(e*s-a*i),1-2*(s*s+i*i)),r>0?Math.PI/2:-Math.PI/2,0]:[-Math.atan2(2*(e*i+a*s),1-2*(e*e+s*s)),Math.asin(r),Math.atan2(2*(e*s+a*i),1-2*(e*e+i*i))]}function ee(t,e,s,i,a,r,o){let n=t,l=e,c=s,h=le(i,a,r),f=1,u=o??null,p=0;for(;u&&p++<32;){let g=u.scale??1,y=le(u.yaw,u.pitch,u.roll),[T,w,E]=Ht(y,n*g,l*g,c*g);n=u.x+T,l=u.y+w,c=u.z+E,h=ll(y,h),f*=g,u=u.parent??null}let[d,m,v]=cl(h);return{x:n,y:l,z:c,yaw:d,pitch:m,roll:v,scale:f}}function we(t,e,s,i,a,r){let o=i-t,n=a-e,l=r-s,c=Math.hypot(o,n,l)||1;return{yaw:Math.atan2(-o,l),pitch:-Math.asin(n/c)}}function ps(t,e=0){let s=Math.cos(e);return{x:-s*Math.sin(t),y:-Math.sin(e),z:s*Math.cos(t)}}function hl(t=0,e=0,s=0){return{x:t,y:e,z:s}}function ms(t,e,s,i){let a=1/Math.tan(t*Math.PI/360),r=new Float32Array(16);return r[0]=a/Math.max(1e-4,e),r[5]=a,r[10]=i/(s-i),r[11]=-1,r[14]=s*i/(s-i),r}function vs(t,e,s,i,a,r){let o=new Float32Array(16);return o[0]=2/(e-t),o[5]=2/(i-s),o[10]=1/(a-r),o[12]=(t+e)/(t-e),o[13]=(s+i)/(s-i),o[14]=a/(a-r),o[15]=1,o}function Te(t,e,s=hl(0,1,0)){let i=nr(pr(t,e)),a=nr(Un(s,i)),r=Un(i,a),o=new Float32Array(16);return o[0]=a.x,o[1]=r.x,o[2]=i.x,o[4]=a.y,o[5]=r.y,o[6]=i.y,o[8]=a.z,o[9]=r.z,o[10]=i.z,o[12]=-ar(a,t),o[13]=-ar(r,t),o[14]=-ar(i,t),o[15]=1,o}function Se(t,e){let s=new Float32Array(16);for(let i=0;i<4;i++)for(let a=0;a<4;a++)s[i*4+a]=t[a]*e[i*4]+t[4+a]*e[i*4+1]+t[8+a]*e[i*4+2]+t[12+a]*e[i*4+3];return s}function gs(t,e){let s=t[0]*e.x+t[4]*e.y+t[8]*e.z+t[12],i=t[1]*e.x+t[5]*e.y+t[9]*e.z+t[13],a=t[2]*e.x+t[6]*e.y+t[10]*e.z+t[14],r=t[3]*e.x+t[7]*e.y+t[11]*e.z+t[15]||1;return{x:s/r,y:i/r,z:a/r}}function qt(t){let e=new Float32Array(16);e[0]=t[5]*t[10]*t[15]-t[5]*t[11]*t[14]-t[9]*t[6]*t[15]+t[9]*t[7]*t[14]+t[13]*t[6]*t[11]-t[13]*t[7]*t[10],e[4]=-t[4]*t[10]*t[15]+t[4]*t[11]*t[14]+t[8]*t[6]*t[15]-t[8]*t[7]*t[14]-t[12]*t[6]*t[11]+t[12]*t[7]*t[10],e[8]=t[4]*t[9]*t[15]-t[4]*t[11]*t[13]-t[8]*t[5]*t[15]+t[8]*t[7]*t[13]+t[12]*t[5]*t[11]-t[12]*t[7]*t[9],e[12]=-t[4]*t[9]*t[14]+t[4]*t[10]*t[13]+t[8]*t[5]*t[14]-t[8]*t[6]*t[13]-t[12]*t[5]*t[10]+t[12]*t[6]*t[9],e[1]=-t[1]*t[10]*t[15]+t[1]*t[11]*t[14]+t[9]*t[2]*t[15]-t[9]*t[3]*t[14]-t[13]*t[2]*t[11]+t[13]*t[3]*t[10],e[5]=t[0]*t[10]*t[15]-t[0]*t[11]*t[14]-t[8]*t[2]*t[15]+t[8]*t[3]*t[14]+t[12]*t[2]*t[11]-t[12]*t[3]*t[10],e[9]=-t[0]*t[9]*t[15]+t[0]*t[11]*t[13]+t[8]*t[1]*t[15]-t[8]*t[3]*t[13]-t[12]*t[1]*t[11]+t[12]*t[3]*t[9],e[13]=t[0]*t[9]*t[14]-t[0]*t[10]*t[13]-t[8]*t[1]*t[14]+t[8]*t[2]*t[13]+t[12]*t[1]*t[10]-t[12]*t[2]*t[9],e[2]=t[1]*t[6]*t[15]-t[1]*t[7]*t[14]-t[5]*t[2]*t[15]+t[5]*t[3]*t[14]+t[13]*t[2]*t[7]-t[13]*t[3]*t[6],e[6]=-t[0]*t[6]*t[15]+t[0]*t[7]*t[14]+t[4]*t[2]*t[15]-t[4]*t[3]*t[14]-t[12]*t[2]*t[7]+t[12]*t[3]*t[6],e[10]=t[0]*t[5]*t[15]-t[0]*t[7]*t[13]-t[4]*t[1]*t[15]+t[4]*t[3]*t[13]+t[12]*t[1]*t[7]-t[12]*t[3]*t[5],e[14]=-t[0]*t[5]*t[14]+t[0]*t[6]*t[13]+t[4]*t[1]*t[14]-t[4]*t[2]*t[13]-t[12]*t[1]*t[6]+t[12]*t[2]*t[5],e[3]=-t[1]*t[6]*t[11]+t[1]*t[7]*t[10]+t[5]*t[2]*t[11]-t[5]*t[3]*t[10]-t[9]*t[2]*t[7]+t[9]*t[3]*t[6],e[7]=t[0]*t[6]*t[11]-t[0]*t[7]*t[10]-t[4]*t[2]*t[11]+t[4]*t[3]*t[10]+t[8]*t[2]*t[7]-t[8]*t[3]*t[6],e[11]=-t[0]*t[5]*t[11]+t[0]*t[7]*t[9]+t[4]*t[1]*t[11]-t[4]*t[3]*t[9]-t[8]*t[1]*t[7]+t[8]*t[3]*t[5],e[15]=t[0]*t[5]*t[10]-t[0]*t[6]*t[9]-t[4]*t[1]*t[10]+t[4]*t[2]*t[9]+t[8]*t[1]*t[6]-t[8]*t[2]*t[5];let s=t[0]*e[0]+t[1]*e[4]+t[2]*e[8]+t[3]*e[12];if(!s||!Number.isFinite(s)){let a=new Float32Array(16);return a[0]=a[5]=a[10]=a[15]=1,a}let i=1/s;for(let a=0;a<16;a++)e[a]*=i;return e}function ys(t){return{right:{x:t[0],y:t[4],z:t[8]},up:{x:t[1],y:t[5],z:t[9]}}}function pr(t,e){return{x:t.x-e.x,y:t.y-e.y,z:t.z-e.z}}function Un(t,e){return{x:t.y*e.z-t.z*e.y,y:t.z*e.x-t.x*e.z,z:t.x*e.y-t.y*e.x}}function ar(t,e){return t.x*e.x+t.y*e.y+t.z*e.z}function nr(t){let e=Math.hypot(t.x,t.y,t.z)||1;return{x:t.x/e,y:t.y/e,z:t.z/e}}function ue(t){let e=new Float32Array(24),s=(w,E,z,P,k)=>{let M=Math.hypot(E,z,P)||1;e[w]=E/M,e[w+1]=z/M,e[w+2]=P/M,e[w+3]=k/M},i=w=>[t[w],t[4+w],t[8+w],t[12+w]],[a,r,o,n]=i(0),[l,c,h,f]=i(1),[u,p,d,m]=i(2),[v,g,y,T]=i(3);return s(0,v+a,g+r,y+o,T+n),s(4,v-a,g-r,y-o,T-n),s(8,v+l,g+c,y+h,T+f),s(12,v-l,g-c,y-h,T-f),s(16,u,p,d,m),s(20,v-u,g-p,y-d,T-m),e}function se(t,e,s,i,a){for(let r=0;r<24;r+=4)if(t[r]*e+t[r+1]*s+t[r+2]*i+t[r+3]<-a)return!1;return!0}function xs(t,e,s){let i=r=>{let o=t[0]*e+t[4]*s+t[8]*r+t[12],n=t[1]*e+t[5]*s+t[9]*r+t[13],l=t[2]*e+t[6]*s+t[10]*r+t[14],c=t[3]*e+t[7]*s+t[11]*r+t[15]||1;return{x:o/c,y:n/c,z:l/c}},a=i(0);return{origin:a,dir:nr(pr(i(.999),a))}}function bs(t,e,s){if(Math.abs(e.y)<1e-9)return null;let i=(s-t.y)/e.y;return i<=1e-6?null:{x:t.x+e.x*i,y:s,z:t.z+e.z*i}}function lr(t,e,s,i,a,r,o){let n=u=>{let{x:p,y:d,z:m}=u,v=Math.cos(a),g=Math.sin(a);[p,m]=[p*v+m*g,-p*g+m*v];let y=Math.cos(-r),T=Math.sin(-r);[d,m]=[d*y-m*T,d*T+m*y];let w=Math.cos(-o),E=Math.sin(-o);return[p,d]=[p*w-d*E,p*E+d*w],{x:p,y:d,z:m}},l=n(pr(t,s)),c=n(e),h=-1/0,f=1/0;for(let[u,p,d]of[[l.x,c.x,i.x],[l.y,c.y,i.y],[l.z,c.z,i.z]]){if(Math.abs(p)<1e-12){if(Math.abs(u)>d)return null;continue}let m=(-d-u)/p,v=(d-u)/p;if(h=Math.max(h,Math.min(m,v)),f=Math.min(f,Math.max(m,v)),h>f)return null}return f<=1e-6?null:h>1e-6?h:f}function mr(t,e,s,i,a,r,o,n){if(!n)return lr(t,e,s,{x:i.x/2,y:i.y/2,z:i.z/2},a,r,o);let l=n.cx*i.x,c=n.cy*i.y,h=n.cz*i.z,f=Math.cos(o),u=Math.sin(o);[l,c]=[l*f-c*u,l*u+c*f];let p=Math.cos(r),d=Math.sin(r);[c,h]=[c*p-h*d,c*d+h*p];let m=Math.cos(a),v=Math.sin(a);return[l,h]=[l*m-h*v,l*v+h*m],lr(t,e,{x:s.x+l,y:s.y+c,z:s.z+h},{x:n.hx*i.x,y:n.hy*i.y,z:n.hz*i.z},a,r,o)}function vr(t,e,s,i,a,r,o,n,l){let c=t*a+e*r+s*o+i*n;c<0&&(a=-a,r=-r,o=-o,n=-n,c=-c);let h,f;if(c>.9995)h=1-l,f=l;else{let g=Math.acos(Math.min(1,c)),y=Math.sin(g);h=Math.sin((1-l)*g)/y,f=Math.sin(l*g)/y}let u=h*t+f*a,p=h*e+f*r,d=h*s+f*o,m=h*i+f*n,v=Math.hypot(u,p,d,m)||1;return u/=v,p/=v,d/=v,m/=v,[u,p,d,m]}function gr(t,e,s,i,a,r){for(let o=0;o<4;o++){let n=s[i+o*4],l=s[i+o*4+1],c=s[i+o*4+2],h=s[i+o*4+3];for(let f=0;f<4;f++)a[r+o*4+f]=t[e+f]*n+t[e+4+f]*l+t[e+8+f]*c+t[e+12+f]*h}}function qe(t,e,s){gr(t,0,e,0,s,0)}function ul(t,e,s){let i=t.path==="rotation"?4:3,a=t.interpolation==="CUBICSPLINE",r=a?i*3:i,o=a?i:0,n=t.times,l=t.values,c=n.length,h=(y,T,w)=>{let E=y*r+o;for(let z=0;z<i;z++)T[w+z]=l[E+z]};if(c===0)return;if(e<=n[0]||c===1){h(0,s,0);return}if(e>=n[c-1]){h(c-1,s,0);return}let f=0,u=c-1;for(;u-f>1;){let y=f+u>>1;n[y]<=e?f=y:u=y}if(t.interpolation==="STEP"){h(f,s,0);return}let p=n[f],d=n[u],m=d>p?(e-p)/(d-p):0,v=f*r+o,g=u*r+o;if(t.path==="rotation"){let y=vr(l[v],l[v+1],l[v+2],l[v+3],l[g],l[g+1],l[g+2],l[g+3],m);s[0]=y[0],s[1]=y[1],s[2]=y[2],s[3]=y[3]}else for(let y=0;y<i;y++)s[y]=l[v+y]+(l[g+y]-l[v+y])*m}function cr(t,e,s){let i=t.length;Ne.length<i?Ne=new Uint8Array(i):Ne.fill(0,0,i);let a=i;for(;a>0;){let r=a;for(let o=0;o<i;o++){if(Ne[o])continue;let n=t[o];if(n<0)s.set(e.subarray(o*16,o*16+16),o*16);else if(Ne[n])gr(s,n*16,e,o*16,s,o*16);else continue;Ne[o]=1,a--}if(a===r)break}}function yr(t,e,s){let i=t.joints,a=t.inverseBind;for(let r=0;r<i.length;r++)gr(e,i[r]*16,a,r*16,s,r*16)}function xr(t){let e=[t[12],t[13],t[14]],s=Math.hypot(t[0],t[1],t[2]),i=Math.hypot(t[4],t[5],t[6]),a=Math.hypot(t[8],t[9],t[10]);t[0]*(t[5]*t[10]-t[6]*t[9])-t[4]*(t[1]*t[10]-t[2]*t[9])+t[8]*(t[1]*t[6]-t[2]*t[5])<0&&(a=-a);let r=s?1/s:0,o=i?1/i:0,n=a?1/a:0,l=Math.max(-1,Math.min(1,-t[9]*n)),c,h,f;return Math.abs(l)>.99999?(h=l>0?Math.PI/2:-Math.PI/2,f=0,c=-Math.atan2(Math.sign(l)*t[4]*o,t[0]*r)):(h=Math.asin(l),c=-Math.atan2(t[8]*n,t[10]*n),f=Math.atan2(t[1]*r,t[5]*o)),{t:e,e:[c,h,f],s:[s,i,a]}}function Ye(t){let e=t>>>0;return()=>{e=e+1831565813>>>0;let s=e;return s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296}}function Me(t=1){let e=Ye(t),s=new Uint8Array(512);for(let i=0;i<256;i++)s[i]=i;for(let i=255;i>0;i--){let a=Math.floor(e()*(i+1)),r=s[i];s[i]=s[a],s[a]=r}for(let i=0;i<256;i++)s[256+i]=s[i];return s}function fe(t,e,s,i=0){let a=Math.floor(t),r=Math.floor(e),o=t-a,n=e-r,l=u=>(i>0?(u%i+i)%i:u)&255,c=(u,p,d,m)=>{let[v,g]=jf[s[s[l(u)]+l(p)&255]&7];return v*d+g*m},h=On(o),f=On(n);return rr(rr(c(a,r,o,n),c(a+1,r,o-1,n),h),rr(c(a,r+1,o,n-1),c(a+1,r+1,o-1,n-1),h),f)*1.4142}function Yt(t,e,s,i={}){let{octaves:a=4,lacunarity:r=2,gain:o=.5,period:n=0}=i,l=1,c=1,h=0,f=0;for(let u=0;u<a;u++)h+=l*fe(t*c,e*c,s,n>0?Math.round(n*c):0),f+=l,l*=o,c*=r;return h/f}function fl(t={}){let e=Math.max(8,Math.round(t.size??256)),s=Math.max(2,Math.round(t.cell??e/4)),i=t.octaves??4,a=t.tile??!0,r=Me(t.seed??1),o=a?Math.max(1,Math.round(e/s)):0,n=(a?o:e/s)/e,l=new Float32Array(e*e),c={octaves:i,lacunarity:t.lacunarity??2,gain:t.gain??.5,period:o};for(let h=0;h<e;h++)for(let f=0;f<e;f++)l[h*e+f]=Math.min(1,Math.max(0,Yt(f*n,h*n,r,c)*.5+.5));return{data:l,size:e}}function ws(t={}){let{data:e,size:s}=fl(t),i=document.createElement("canvas");i.width=s,i.height=s;let a=i.getContext("2d");if(!a)throw new Error("noiseCanvas: no 2d context");let r=a.createImageData(s,s),o=s/2;for(let n=0;n<e.length;n++){let l=e[n];if(t.mask==="radial"){let h=(n%s+.5-o)/o,f=(Math.floor(n/s)+.5-o)/o,u=Math.max(0,1-Math.hypot(h,f));l*=u*u*(3-2*u)}let c=Math.round(l*255);t.alpha?(r.data[n*4]=255,r.data[n*4+1]=255,r.data[n*4+2]=255,r.data[n*4+3]=c):(r.data[n*4]=c,r.data[n*4+1]=c,r.data[n*4+2]=c,r.data[n*4+3]=255)}return a.putImageData(r,0,0),i}function hr(t,e,s,i,a){let r=(v,g,y)=>y+Math.max(1e-6,Math.sqrt(Math.hypot(g[0]-v[0],g[1]-v[1],g[2]-v[2]))),n=r(t,e,0),l=r(e,s,n),c=r(s,i,l),h=n+(l-n)*a,f=(v,g,y,T)=>{let w=(h-y)/(T-y);return[v[0]+(g[0]-v[0])*w,v[1]+(g[1]-v[1])*w,v[2]+(g[2]-v[2])*w]},u=f(t,e,0,n),p=f(e,s,n,l),d=f(s,i,l,c),m=f(f(u,p,0,l),f(p,d,n,c),n,l);return[m[0],m[1],m[2]]}var Nn,Wn,or,Gn,Hn,qn,Yn,jn,We,ur,Yi,ji,Vn,tl,rl,Ne,be,br,jf,On,rr,wr,Ts=te(()=>{"use strict";ne();Nn={trail:{name:"trail",trail:{width:8,life:.45,colors:["#ffffff"],taper:!0,alpha:.6}},impact:{name:"impact",burst:[{flash:{radius:26,time:.12,color:"#ffffff"}},{ring:{to:54,time:.3,width:3,color:"#ffffff"}},{emit:{count:14,speed:170,speedVar:80,life:.4,size:2.5,colors:["#ffd147","#ff9a3d"],add:!0,drag:2}}]}},Wn={flameTrail:{name:"flameTrail",trail:{width:14,life:.5,colors:["#fff3c4","#ffd147","#ff7a2d","#b3223a"],add:!0,alpha:.9,turbulence:.5,erode:.7,core:.8}},sparkTrail:{name:"sparkTrail",trail:{width:4,life:.22,colors:["#eaf6ff","#7fd4ff","#3a6ea5"],add:!0,alpha:1,turbulence:.2,erode:.35,core:1}},smokeTrail:{name:"smokeTrail",trail:{width:16,life:1.1,colors:["#c9d1ee","#6a7194","#2a2f4a"],alpha:.35,turbulence:.8,erode:.85,core:0}},rainbowTrail:{name:"rainbowTrail",trail:{width:10,life:.7,colors:["#ff4040","#ff9d2e","#ffe14d","#5ee85e","#3ec8ff","#4f6dff","#9b5bff","#e05bff"],add:!0,alpha:.8,turbulence:.3,erode:.25,core:.5}},lightTrail:{name:"lightTrail",trail:{width:8,life:1.4,colors:["#eafffe","#7df9ff","#18c9db"],add:!0,alpha:1,taper:!1,turbulence:0,erode:0,core:.9,fiber:0,hard:.85}},emberTrail:{name:"emberTrail",trail:{width:12,life:.45,colors:["#fff3c4","#ffd147","#ff7a2d","#b3223a"],add:!0,alpha:.85,turbulence:.45,erode:.7,core:.7,sparks:{per:.3,speed:22,life:.7,size:1.8,ramp:"ember",gravity:-30,drag:1.2,twinkle:.7}}},stormTrail:{name:"stormTrail",trail:{width:9,life:.55,colors:["#ffffff","#bfe9ff","#5aa7ff","#1c3a8a"],add:!0,alpha:1,turbulence:.35,erode:.5,core:1,crackle:.9,sparks:{per:.5,speed:45,life:.3,size:1.6,ramp:"spark",drag:2.5,twinkle:.8}}},shockwave:{name:"shockwave",burst:[{ring:{to:120,time:.45,width:6,color:"#ffffff",add:!0}},{delay:.06,ring:{to:90,time:.4,width:3,color:"#8ecae6",add:!0}},{emit:{count:22,speed:110,speedVar:60,life:.6,size:2,colors:["#aab4d4","#5a6ea6"]}}]},hitSpark:{name:"hitSpark",burst:[{flash:{radius:16,time:.08,color:"#fff3c4"}},{emit:{count:12,speed:260,speedVar:90,spread:.9,life:.25,size:2.5,colors:["#ffd147","#ffffff"],add:!0,drag:3}}]}},or=new Map(Object.entries({...Nn,...Wn}).map(([,t])=>[t.name,t]));Gn=ce,Hn=class{points=[];dead=!1;fx=null;t;sparks;hx=0;hy=0;hasHead=!1;shedAcc=0;constructor(t){let e=t.trail??{};this.t={width:e.width??8,life:e.life??.5,colors:e.colors??["#ffffff"],add:e.add??!1,taper:e.taper??!0,alpha:e.alpha??.8,spacing:e.spacing??3,turbulence:e.turbulence??.35,erode:e.erode??.55,core:e.core??.5,fiber:e.fiber??1,hard:e.hard??0,crackle:e.crackle??0,facing:e.facing??"view"},this.sparks=e.sparks??null}point(t,e){if(this.sparks&&this.fx&&this.hasHead){let i=this.sparks,a=1/(i.per??.25),r=t-this.hx,o=e-this.hy,n=Math.hypot(r,o);if(n>0){r/=n,o/=n;let l=this.shedAcc+n,c=0;for(;l>=a;)l-=a,c=n-l,this.fx.emit({x:this.hx+r*c,y:this.hy+o*c,count:1,speed:i.speed??30,speedVar:(i.speed??30)*.5,life:i.life??.45,lifeVar:(i.life??.45)*.3,size:i.size??2,sizeVar:(i.size??2)*.4,colors:i.ramp?void 0:i.colors??this.t.colors,ramp:i.ramp,add:i.add??this.t.add,gravity:i.gravity??0,drag:i.drag??1.5,twinkle:i.twinkle??.6});this.shedAcc=l}}this.hx=t,this.hy=e,this.hasHead=!0;let s=this.points[this.points.length-1];s&&Math.hypot(t-s.x,e-s.y)<this.t.spacing||this.points.push({x:t,y:e,age:0})}release(){this.dead=!0}update(t){let e=this.t.life;for(let s of this.points)s.age+=t;for(;this.points.length&&this.points[0].age>=e;)this.points.shift();return this.points.length>0||!this.dead}draw(t){let e=this.points,{width:s,life:i,colors:a,add:r,taper:o,alpha:n}=this.t;for(let l=1;l<e.length;l++){let c=e[l-1],h=e[l],f=1-h.age/i;if(f<=0)continue;let u=s*(o?f:1),p=(1-f)*(a.length-1),d=a[Math.min(a.length-1,Math.round(p))];t.trailSegment(c.x,c.y,h.x,h.y,Math.max(.5,u),d,n*f,r)}}},qn=class{trails=new Set;bound=new Map;bursts=[];particles=null;trail(t){let e=new Hn(Gn(t));return e.fx=this.particles,this.trails.add(e),e}burst(t,e,s,i){let a=Gn(t);a.burst?.length&&this.bursts.push({def:a,x:e,y:s,angle:i?.angle??0,age:0,fired:a.burst.map(()=>!1)})}feed(t,e){let s=this.bound.get(t);s||(s=this.trail(e),this.bound.set(t,s)),s.point(t.centerX,t.centerY)}update(t){for(let e of this.trails)e.update(t)||this.trails.delete(e);for(let[e,s]of this.bound)(e.dead||!e.vfx)&&(s.release(),this.bound.delete(e));for(let e=this.bursts.length-1;e>=0;e--){let s=this.bursts[e];s.age+=t;let i=!0;s.def.burst.forEach((a,r)=>{let o=a.delay??0;!s.fired[r]&&s.age>=o&&(s.fired[r]=!0,a.emit&&this.particles&&this.particles.emit({...a.emit,x:s.x,y:s.y,angle:(a.emit.angle??0)+s.angle}));let n=a.ring?.time??a.flash?.time??0;s.age<o+n&&(i=!1),s.fired[r]||(i=!1)}),i&&this.bursts.splice(e,1)}}drawUnder(t){for(let e of this.trails)e.draw(t)}drawOver(t){for(let e of this.bursts)e.def.burst.forEach((s,i)=>{let a=s.delay??0,r=e.age-a;if(!(r<0||!e.fired[i])){if(s.ring){let o=s.ring,n=Math.min(1,r/o.time);if(n<1){let l=(o.from??6)+(o.to-(o.from??6))*n;t.ring(e.x,e.y,l,(o.width??3)*(1-n*.6),o.color??"#ffffff",(1-n)*(o.add?1:.8))}}if(s.flash){let o=s.flash,n=Math.min(1,r/o.time);n<1&&t.circle(e.x,e.y,o.radius*(.6+.4*n),o.color??"#ffffff",(1-n)*.9)}}})}clear(){this.trails.clear(),this.bound.clear(),this.bursts=[]}},Yn={fire:["#fff7e0","#ffd23f","#ff8c00","#ff2d00","#5c0a00"],spark:["#ffffff","#fff0a8","#ffae00","#ff6a00"],ember:["#ffd166","#ff7b00","#c81e00","#360a00"],smoke:["#d7dde0","#9aa4aa","#5a6066","#2b2f33"],ice:["#ffffff","#b3ecff","#33a1ff","#0a2a66"],magic:["#ffffff","#ff9bf2","#b14dff","#3d0a66"],toxic:["#f0ffd0","#b6f000","#5aa800","#143d00"],rainbow:["#ff2d55","#ff9500","#ffea00","#34c759","#00c7ff","#af52de"]};jn=class{rng;pool=[];alive=0;clock=0;constructor(t=Math.random){this.rng=t}get count(){return this.alive}emit(t){let e=this.rng,s=t.count??12,i=t.speed??90,a=t.speedVar??40,r=t.angle??0,o=t.spread??Math.PI*2,n=t.even??!1,l=t.spawnRadius??0,c=t.life??.7,h=t.lifeVar??.3,f=t.size??4,u=t.sizeVar??2,p=t.alpha??1,d=t.ramp?Xe(t.ramp):null,m=t.colors??[t.color??"#ffffff"],v=typeof t.shrink=="number"?Math.max(0,t.shrink):t.shrink??!0?0:1;for(let g=0;g<s;g++){let y=this.alive<this.pool.length?this.pool[this.alive]:(this.pool.push(Yf()),this.pool[this.alive]);this.alive++;let T=n?r-o/2+o*((g+.5)/s):r+(e()-.5)*o,w=Math.max(0,i+(e()-.5)*2*a);if(y.x=t.x,y.y=t.y,l>0){let z=e()*Math.PI*2,P=Math.sqrt(e())*l;y.x+=Math.cos(z)*P,y.y+=Math.sin(z)*P}y.vx=Math.cos(T)*w,y.vy=Math.sin(T)*w,y.age=0,y.life=Math.max(.05,c+(e()-.5)*2*h),y.size=Math.max(.5,f+(e()-.5)*2*u),y.rot=0,y.spin=(e()-.5)*2*(t.spin??0);let E=d?d[0]:B(m[e()*m.length|0]);y.r=E[0],y.g=E[1],y.b=E[2],y.a=E[3]*p,y.ramp=d,y.gravity=t.gravity??0,y.drag=t.drag??0,y.sway=t.sway??0,y.swayFreq=t.swayFreq??1.5,y.seed=e()*Math.PI*2,y.twinkle=t.twinkle??0,y.fade=t.fade??!0,y.endSize=v,y.add=t.add??!1,y.frame=t.frame??-1}}stream(t){let e=Object.assign({},t,{dead:!1,kill(){this.dead=!0}});return this.streams.push({h:e,acc:0}),e}streams=[];update(t){for(let e=this.streams.length-1;e>=0;e--){let s=this.streams[e];if(s.h.dead){this.streams.splice(e,1);continue}s.acc+=s.h.rate*t;let i=Math.floor(s.acc);s.acc-=i,i>0&&this.emit({...s.h,count:i})}this.clock+=t;for(let e=this.alive-1;e>=0;e--){let s=this.pool[e];if(s.age+=t,s.age>=s.life){this.alive--,this.pool[e]=this.pool[this.alive],this.pool[this.alive]=s;continue}let i=s.drag>0?Math.max(0,1-s.drag*t):1;if(s.vx*=i,s.vy=s.vy*i+s.gravity*t,s.sway){let a=this.clock*s.swayFreq+s.seed;s.vx+=Math.cos(a)*s.sway*t,s.vy+=Math.sin(a*1.3)*s.sway*.35*t}s.x+=s.vx*t,s.y+=s.vy*t,s.rot+=s.spin*t}}draw(t){for(let e=0;e<this.alive;e++){let s=this.pool[e],i=s.age/s.life,a=s.fade?s.a*(1-i):s.a;s.twinkle>0&&(a*=1-s.twinkle*(.5+.5*Math.sin(this.clock*11+s.seed*7)));let r=s.size*(1-(1-s.endSize)*i);if(a<=.004||r<=.05)continue;let o=s.r,n=s.g,l=s.b;if(s.ramp){let c=i*(s.ramp.length-1),h=Math.min(s.ramp.length-1,c|0),f=Math.min(s.ramp.length-1,h+1),u=c-h,p=s.ramp[h],d=s.ramp[f];o=p[0]+(d[0]-p[0])*u,n=p[1]+(d[1]-p[1])*u,l=p[2]+(d[2]-p[2])*u}t.part(s.x,s.y,r,s.rot,s.frame,o,n,l,a,s.add)}}clear(){this.alive=0}};We=new Map;ur=new Set;Yi=new Map;ji=new Map;Vn=new Map,tl=new Set;rl=new Set;Ne=new Uint8Array(0);be=10,br=class{anims;locals;worlds;time=0;playing=!1;done=!1;rig;parents;restPose;poseA;poseB;animated;sampleScratch=new Float32Array(4);current=null;previous=null;fadeTime=0;fadeDuration=0;constructor(t){this.rig=t;let e=t.nodes.length;this.anims=t.anims.map(s=>s.name),this.parents=new Int32Array(e),this.locals=new Float32Array(e*16),this.worlds=new Float32Array(e*16),this.restPose=new Float32Array(e*be),this.poseA=new Float32Array(e*be),this.poseB=new Float32Array(e*be),this.animated=new Uint8Array(e);for(let s of t.anims)for(let i of s.channels)this.animated[i.node]=1;for(let s=0;s<e;s++){let i=t.nodes[s];this.parents[s]=i.parent;let a=s*be;this.restPose[a]=i.t[0],this.restPose[a+1]=i.t[1],this.restPose[a+2]=i.t[2],this.restPose[a+3]=i.r[0],this.restPose[a+4]=i.r[1],this.restPose[a+5]=i.r[2],this.restPose[a+6]=i.r[3],this.restPose[a+7]=i.s[0],this.restPose[a+8]=i.s[1],this.restPose[a+9]=i.s[2],this.bakeLocal(this.restPose,s)}cr(this.parents,this.locals,this.worlds)}play(t,e={}){let s=typeof t=="number"?t:this.anims.indexOf(t);if(s<0||s>=this.rig.anims.length)return;let i=e.fade??.25;this.current&&i>0?(this.previous=this.current,this.fadeTime=0,this.fadeDuration=i):(this.previous=null,this.fadeDuration=0),this.current={index:s,time:0,loop:e.loop??!0},this.time=0,this.playing=!0,this.done=!1}update(t){let e=this.current;if(!e||!this.playing)return;this.advance(e,t),this.time=e.time,!e.loop&&this.time>=this.rig.anims[e.index].duration&&(this.done=!0,this.playing=!1),this.evaluate(e,this.poseA);let s=1;this.previous&&(this.advance(this.previous,t),this.fadeTime+=t,s=this.fadeDuration>0?Math.min(1,this.fadeTime/this.fadeDuration):1,s>=1?this.previous=null:(this.evaluate(this.previous,this.poseB),this.blendPoses(this.poseB,this.poseA,s,this.poseA)));let i=this.rig.nodes.length;for(let a=0;a<i;a++)this.animated[a]&&this.bakeLocal(this.poseA,a);cr(this.parents,this.locals,this.worlds)}advance(t,e){let s=this.rig.anims[t.index].duration;t.time+=e,t.loop&&s>0&&t.time>=s?t.time%=s:!t.loop&&t.time>s&&(t.time=s)}evaluate(t,e){e.set(this.restPose);let s=this.rig.anims[t.index],i=this.sampleScratch;for(let a of s.channels){ul(a,t.time,i);let r=a.node*be;a.path==="translation"?(e[r]=i[0],e[r+1]=i[1],e[r+2]=i[2]):a.path==="rotation"?(e[r+3]=i[0],e[r+4]=i[1],e[r+5]=i[2],e[r+6]=i[3]):(e[r+7]=i[0],e[r+8]=i[1],e[r+9]=i[2])}}blendPoses(t,e,s,i){let a=this.rig.nodes.length;for(let r=0;r<a;r++){let o=r*be;i[o]=t[o]+(e[o]-t[o])*s,i[o+1]=t[o+1]+(e[o+1]-t[o+1])*s,i[o+2]=t[o+2]+(e[o+2]-t[o+2])*s;let n=vr(t[o+3],t[o+4],t[o+5],t[o+6],e[o+3],e[o+4],e[o+5],e[o+6],s);i[o+3]=n[0],i[o+4]=n[1],i[o+5]=n[2],i[o+6]=n[3],i[o+7]=t[o+7]+(e[o+7]-t[o+7])*s,i[o+8]=t[o+8]+(e[o+8]-t[o+8])*s,i[o+9]=t[o+9]+(e[o+9]-t[o+9])*s}}bakeLocal(t,e){let s=e*be,i=this.locals,a=e*16,r=t[s+3],o=t[s+4],n=t[s+5],l=t[s+6],c=r+r,h=o+o,f=n+n,u=r*c,p=r*h,d=r*f,m=o*h,v=o*f,g=n*f,y=l*c,T=l*h,w=l*f,E=t[s+7],z=t[s+8],P=t[s+9];i[a]=(1-(m+g))*E,i[a+1]=(p+w)*E,i[a+2]=(d-T)*E,i[a+3]=0,i[a+4]=(p-w)*z,i[a+5]=(1-(u+g))*z,i[a+6]=(v+y)*z,i[a+7]=0,i[a+8]=(d+T)*P,i[a+9]=(v-y)*P,i[a+10]=(1-(u+m))*P,i[a+11]=0,i[a+12]=t[s],i[a+13]=t[s+1],i[a+14]=t[s+2],i[a+15]=1}};jf=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],On=t=>t*t*t*(t*(t*6-15)+10),rr=(t,e,s)=>t+(e-t)*s;wr=class{length;closed;px;py;pz;tx;ty;tz;nx;ny;nz;cum;n;constructor(t,e={}){let s=t.map(n=>Array.isArray(n)?[n[0],n[1],n[2]]:[n.x,n.y,n.z]);if(s.length<2)throw new Error("Path3d: need at least 2 points");this.closed=e.closed??!1;let i=Math.max(4,Math.floor(e.samplesPerSegment??24)),a=this.closed?s.length:s.length-1,r=this.n=a*i+1;this.px=new Float64Array(r),this.py=new Float64Array(r),this.pz=new Float64Array(r),this.tx=new Float64Array(r),this.ty=new Float64Array(r),this.tz=new Float64Array(r),this.nx=new Float64Array(r),this.ny=new Float64Array(r),this.nz=new Float64Array(r),this.cum=new Float64Array(r);let o=n=>{let l=s.length;return this.closed?s[(n%l+l)%l]:s[Math.min(l-1,Math.max(0,n))]};for(let n=0;n<a;n++)for(let l=0;l<i;l++){let c=n*i+l,[h,f,u]=hr(o(n-1),o(n),o(n+1),o(n+2),l/i);this.px[c]=h,this.py[c]=f,this.pz[c]=u}{let n=this.closed?o(0):o(a),l=this.closed?[this.px[0],this.py[0],this.pz[0]]:hr(o(a-1),o(a),o(a+1),o(a+2),1);this.px[r-1]=this.closed?n[0]:l[0],this.py[r-1]=this.closed?n[1]:l[1],this.pz[r-1]=this.closed?n[2]:l[2]}for(let n=1;n<r;n++)this.cum[n]=this.cum[n-1]+Math.hypot(this.px[n]-this.px[n-1],this.py[n]-this.py[n-1],this.pz[n]-this.pz[n-1]);this.length=this.cum[r-1];for(let n=0;n<r;n++){let l=Math.max(0,n-1),c=Math.min(r-1,n+1),h=this.px[c]-this.px[l],f=this.py[c]-this.py[l],u=this.pz[c]-this.pz[l],p=Math.hypot(h,f,u)||1;this.tx[n]=h/p,this.ty[n]=f/p,this.tz[n]=u/p}{let n=[this.tx[0],this.ty[0],this.tz[0]],l=-n[0]*n[1],c=1-n[1]*n[1],h=-n[2]*n[1],f=Math.hypot(l,c,h);f<1e-4&&(l=1-n[0]*n[0],c=-n[1]*n[0],h=-n[2]*n[0],f=Math.hypot(l,c,h)||1),this.nx[0]=l/f,this.ny[0]=c/f,this.nz[0]=h/f}for(let n=1;n<r;n++){let l=[this.tx[n-1],this.ty[n-1],this.tz[n-1]],c=[this.tx[n],this.ty[n],this.tz[n]],h=l[1]*c[2]-l[2]*c[1],f=l[2]*c[0]-l[0]*c[2],u=l[0]*c[1]-l[1]*c[0],p=Math.hypot(h,f,u);if(p<1e-9){this.nx[n]=this.nx[n-1],this.ny[n]=this.ny[n-1],this.nz[n]=this.nz[n-1];continue}h/=p,f/=p,u/=p;let d=Math.min(1,Math.max(-1,l[0]*c[0]+l[1]*c[1]+l[2]*c[2])),m=Math.acos(d),v=Math.cos(m),g=Math.sin(m),y=[this.nx[n-1],this.ny[n-1],this.nz[n-1]],T=(1-v)*(h*y[0]+f*y[1]+u*y[2]);this.nx[n]=y[0]*v+(f*y[2]-u*y[1])*g+h*T,this.ny[n]=y[1]*v+(u*y[0]-h*y[2])*g+f*T,this.nz[n]=y[2]*v+(h*y[1]-f*y[0])*g+u*T}if(this.closed){let n=[this.nx[r-1],this.ny[r-1],this.nz[r-1]],l=[this.nx[0],this.ny[0],this.nz[0]],c=[this.tx[0],this.ty[0],this.tz[0]],h=[c[1]*l[2]-c[2]*l[1],c[2]*l[0]-c[0]*l[2],c[0]*l[1]-c[1]*l[0]],f=Math.atan2(n[0]*h[0]+n[1]*h[1]+n[2]*h[2],n[0]*l[0]+n[1]*l[1]+n[2]*l[2]);for(let u=1;u<r;u++){let p=-f*(u/(r-1)),d=Math.cos(p),m=Math.sin(p),v=[this.tx[u],this.ty[u],this.tz[u]],g=[this.nx[u],this.ny[u],this.nz[u]],y=(1-d)*(v[0]*g[0]+v[1]*g[1]+v[2]*g[2]);this.nx[u]=g[0]*d+(v[1]*g[2]-v[2]*g[1])*m+v[0]*y,this.ny[u]=g[1]*d+(v[2]*g[0]-v[0]*g[2])*m+v[1]*y,this.nz[u]=g[2]*d+(v[0]*g[1]-v[1]*g[0])*m+v[2]*y}}}locate(t){let e=(this.closed?(t%1+1)%1:Math.min(1,Math.max(0,t)))*this.length,s=0,i=this.n-1;for(;s+1<i;){let r=s+i>>1;this.cum[r]<=e?s=r:i=r}let a=this.cum[i]-this.cum[s];return[s,a>1e-12?(e-this.cum[s])/a:0]}at(t){let[e,s]=this.locate(t);return{x:this.px[e]+(this.px[e+1]-this.px[e])*s,y:this.py[e]+(this.py[e+1]-this.py[e])*s,z:this.pz[e]+(this.pz[e+1]-this.pz[e])*s}}atDist(t){return this.at(this.length>0?t/this.length:0)}frame(t){let[e,s]=this.locate(t),i=u=>u[e]+(u[e+1]-u[e])*s,a=i(this.tx),r=i(this.ty),o=i(this.tz),n=Math.hypot(a,r,o)||1;a/=n,r/=n,o/=n;let l=i(this.nx),c=i(this.ny),h=i(this.nz),f=l*a+c*r+h*o;return l-=a*f,c-=r*f,h-=o*f,n=Math.hypot(l,c,h)||1,l/=n,c/=n,h/=n,{x:i(this.px),y:i(this.py),z:i(this.pz),tx:a,ty:r,tz:o,nx:l,ny:c,nz:h,bx:r*h-o*c,by:o*l-a*h,bz:a*c-r*l}}points(t){let e=[],s=Math.max(2,Math.floor(t));for(let i=0;i<s;i++){let a=this.closed?i/s:i/(s-1),r=this.at(a);e.push([r.x,r.y,r.z])}return e}}});function Ss(t=1){let e=new ct,s=Math.max(1,Math.round(t));for(let[i,a,r]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]]){let o=(n,l)=>[i[0]/2+(a[0]*n+r[0]*l)/2,i[1]/2+(a[1]*n+r[1]*l)/2,i[2]/2+(a[2]*n+r[2]*l)/2,i[0],i[1],i[2]];for(let n=0;n<s;n++)for(let l=0;l<s;l++){let c=n/s*2-1,h=(n+1)/s*2-1,f=l/s*2-1,u=(l+1)/s*2-1;e.quad(o(c,f),o(h,f),o(h,u),o(c,u))}}return e.build()}function Ms(t=28,e=18){let s=new ct,i=(a,r)=>{let o=r/e*Math.PI,n=a/t*Math.PI*2,l=Math.sin(o)*Math.cos(n),c=Math.cos(o),h=Math.sin(o)*Math.sin(n);return[l/2,c/2,h/2,l,c,h,a/t,r/e]};for(let a=0;a<e;a++)for(let r=0;r<t;r++)s.quad(i(r,a),i(r,a+1),i(r+1,a+1),i(r+1,a));return s.build()}function Es(t=32,e=1,s=1,i=!1,a=1){let r=new ct,o=Math.max(0,e)*.5,n=Math.max(0,s)*.5,l=Math.min(1,Math.max(.01,a))*Math.PI*2,c=Math.hypot(1,n-o),h=(u,p,d=1)=>{let m=u/t*l,v=p<0?n:o;return[Math.cos(m)*v,p,Math.sin(m)*v,Math.cos(m)/c*d,(n-o)/c*d,Math.sin(m)/c*d,u/t,.5-p]},f=(u,p,d,m)=>{let v=u/t*l;return[Math.cos(v)*d,p,Math.sin(v)*d,0,m,0]};for(let u=0;u<t;u++)r.quad(h(u,-.5),h(u,.5),h(u+1,.5),h(u+1,-.5)),i?r.quad(h(u,-.5,-1),h(u+1,-.5,-1),h(u+1,.5,-1),h(u,.5,-1)):(o>0&&r.triP([0,.5,0,0,1,0],f(u+1,.5,o,1),f(u,.5,o,1)),n>0&&r.triP([0,-.5,0,0,-1,0],f(u,-.5,n,-1),f(u+1,-.5,n,-1)));if(a<1&&!i){let u=(p,d,m)=>{let v=[d,0,m];r.quad([0,-.5,0,...v],[0,.5,0,...v],[Math.cos(p)*o,.5,Math.sin(p)*o,...v],[Math.cos(p)*n,-.5,Math.sin(p)*n,...v])};u(0,Math.sin(0),-Math.cos(0)),u(l,-Math.sin(l),Math.cos(l))}return r.build()}function Ps(t=.34,e=.16,s=36,i=18,a=1){let r=new ct,o=Math.min(1,Math.max(.01,a))*Math.PI*2,n=(l,c)=>{let h=l/s*o,f=c/i*Math.PI*2,u=Math.cos(h)*t,p=Math.sin(h)*t,d=Math.cos(h)*Math.cos(f),m=Math.sin(f),v=Math.sin(h)*Math.cos(f);return[u+d*e,m*e,p+v*e,d,m,v,l/s,c/i]};for(let l=0;l<s;l++)for(let c=0;c<i;c++)r.quad(n(l,c),n(l+1,c),n(l+1,c+1),n(l,c+1));if(a<1){let l=(c,h)=>{let f=c/s*o,u=[Math.sin(f)*-h,0,Math.cos(f)*h],p=[Math.cos(f)*t,0,Math.sin(f)*t];for(let d=0;d<i;d++){let m=n(c,d),v=n(c,d+1);r.triP([p[0],p[1],p[2],...u],[m[0],m[1],m[2],...u],[v[0],v[1],v[2],...u])}};l(0,-1),l(s,1)}return r.build()}function zs(t=.2,e=7){let s=new ct,i=.5,a=i-Math.min(.5,Math.max(.01,t))*i*2*.5,r=i-a,o=(n,l,c)=>{let h=Math.min(a,Math.max(-a,n)),f=Math.min(a,Math.max(-a,l)),u=Math.min(a,Math.max(-a,c)),p=n-h,d=l-f,m=c-u,v=Math.hypot(p,d,m)||1;return p/=v,d/=v,m/=v,[h+p*r,f+d*r,u+m*r,p,d,m]};for(let[n,l,c]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]]){let h=(f,u)=>o(n[0]*i+(l[0]*f+c[0]*u)*i,n[1]*i+(l[1]*f+c[1]*u)*i,n[2]*i+(l[2]*f+c[2]*u)*i);for(let f=0;f<e;f++)for(let u=0;u<e;u++){let p=f/e*2-1,d=(f+1)/e*2-1,m=u/e*2-1,v=(u+1)/e*2-1;s.quad(h(p,m),h(d,m),h(d,v),h(p,v))}}return s.build()}function As(t=32,e=!1,s=1){let i=new ct,a=Math.min(1,Math.max(.01,s))*Math.PI*2,r=Math.hypot(1,.5),o=(l,c=1)=>{let h=l/t*a;return[Math.cos(h)/2,-.5,Math.sin(h)/2,Math.cos(h)/r*c,.5/r*c,Math.sin(h)/r*c,l/t,1]},n=(l,c=1)=>{let h=(l+.5)/t*a;return[0,.5,0,Math.cos(h)/r*c,.5/r*c,Math.sin(h)/r*c,(l+.5)/t,0]};for(let l=0;l<t;l++)i.triP(o(l),n(l),o(l+1)),e?i.triP(o(l,-1),o(l+1,-1),n(l,-1)):i.triP([0,-.5,0,0,-1,0],[Math.cos(l/t*a)/2,-.5,Math.sin(l/t*a)/2,0,-1,0],[Math.cos((l+1)/t*a)/2,-.5,Math.sin((l+1)/t*a)/2,0,-1,0]);if(s<1&&!e){let l=(c,h,f)=>{let u=[h,0,f];i.triP([0,.5,0,...u],[0,-.5,0,...u],[Math.cos(c)/2,-.5,Math.sin(c)/2,...u])};l(0,Math.sin(0),-Math.cos(0)),l(a,-Math.sin(a),Math.cos(a))}return i.build()}function ks(t=24,e=8,s=.25){let i=new ct,a=Math.min(.5,Math.max(.02,s)),r=.5-a,o=(l,c,h)=>{let f=c/e*(Math.PI/2),u=l/t*Math.PI*2,p=Math.cos(f)*(h?1:-1),d=Math.sin(f)*Math.cos(u),m=Math.sin(f)*Math.sin(u),v=p*a+(h?r:-r);return[d*a,v,m*a,d,p,m,l/t,.5-v]},n=(l,c)=>{let h=l/t*Math.PI*2;return[Math.cos(h)*a,c,Math.sin(h)*a,Math.cos(h),0,Math.sin(h),l/t,.5-c]};for(let l=0;l<t;l++){for(let c=0;c<e;c++)i.quad(o(l,c,!0),o(l,c+1,!0),o(l+1,c+1,!0),o(l+1,c,!0)),i.quad(o(l,c,!1),o(l+1,c,!1),o(l+1,c+1,!1),o(l,c+1,!1));i.quad(n(l,-r),n(l,r),n(l+1,r),n(l+1,-r))}return i.build()}function _s(){let t=new ct,e=Math.SQRT1_2,s=i=>[[-.5,-.5,i,0,0,Math.sign(i)],[.5,-.5,i,0,0,Math.sign(i)],[-.5,.5,i,0,0,Math.sign(i)]];return t.triP(s(.5)[0],s(.5)[1],s(.5)[2]),t.triP(s(-.5)[0],s(-.5)[2],s(-.5)[1]),t.quad([-.5,-.5,-.5,0,-1,0],[.5,-.5,-.5,0,-1,0],[.5,-.5,.5,0,-1,0],[-.5,-.5,.5,0,-1,0]),t.quad([-.5,-.5,-.5,-1,0,0],[-.5,.5,-.5,-1,0,0],[-.5,.5,.5,-1,0,0],[-.5,-.5,.5,-1,0,0]),t.quad([.5,-.5,-.5,e,e,0],[-.5,.5,-.5,e,e,0],[-.5,.5,.5,e,e,0],[.5,-.5,.5,e,e,0]),t.build()}function Rs(t=1){let e=new ct,s=Math.max(1,Math.round(t)),i=(a,r,o)=>[a,0,r,0,o,0];for(let a=0;a<s;a++)for(let r=0;r<s;r++){let o=a/s-.5,n=(a+1)/s-.5,l=r/s-.5,c=(r+1)/s-.5;e.quad(i(o,l,1),i(n,l,1),i(n,c,1),i(o,c,1)),e.quad(i(o,l,-1),i(o,c,-1),i(n,c,-1),i(n,l,-1))}return e.build()}function Cs(t=.35,e=6){let s=new ct,i=Math.min(.49,Math.max(.02,t*.5)),a=.5-i,r=[],o=[{cx:a,cz:a,a0:0},{cx:-a,cz:a,a0:Math.PI/2},{cx:-a,cz:-a,a0:Math.PI},{cx:a,cz:-a,a0:Math.PI*1.5}];for(let{cx:l,cz:c,a0:h}of o)for(let f=0;f<=e;f++){let u=h+f/e*(Math.PI/2);r.push({x:l+Math.cos(u)*i,z:c+Math.sin(u)*i,nx:Math.cos(u),nz:Math.sin(u)})}let n=r.length;for(let l=0;l<n;l++){let c=r[l],h=r[(l+1)%n];s.triP([0,.5,0,0,1,0],[c.x,.5,c.z,0,1,0],[h.x,.5,h.z,0,1,0]),s.triP([0,-.5,0,0,-1,0],[h.x,-.5,h.z,0,-1,0],[c.x,-.5,c.z,0,-1,0]),s.quad([c.x,-.5,c.z,c.nx,0,c.nz],[c.x,.5,c.z,c.nx,0,c.nz],[h.x,.5,h.z,h.nx,0,h.nz],[h.x,-.5,h.z,h.nx,0,h.nz])}return s.build()}function Ls(t=.35,e=40,s=6){let i=new ct,a=.5,r=.5,o=Math.min(.49,Math.max(.02,t))*Math.min(a,r),n=[];n.push([0,r,0,1],[a-o,r,0,1]);for(let c=0;c<=s;c++){let h=c/s*(Math.PI/2);n.push([a-o+Math.sin(h)*o,r-o+Math.cos(h)*o,Math.sin(h),Math.cos(h)])}n.push([a,-(r-o),1,0]);for(let c=0;c<=s;c++){let h=c/s*(Math.PI/2);n.push([a-o+Math.cos(h)*o,-(r-o)-Math.sin(h)*o,Math.cos(h),-Math.sin(h)])}n.push([a-o,-.5,0,-1],[0,-.5,0,-1]);let l=(c,h)=>{let f=h/e*Math.PI*2;return[Math.cos(f)*c[0],c[1],Math.sin(f)*c[0],Math.cos(f)*c[2],c[3],Math.sin(f)*c[2]]};for(let c=0;c<e;c++)for(let h=0;h<n.length-1;h++)i.quad(l(n[h],c),l(n[h],c+1),l(n[h+1],c+1),l(n[h+1],c));return i.build()}function $f(t,e,s,i,a){let r=i[0]-s[0],o=i[1]-s[1],n=i[2]-s[2],l=a[0]-s[0],c=a[1]-s[1],h=a[2]-s[2],f=o*h-n*c,u=n*l-r*h,p=r*c-o*l,d=Math.hypot(f,u,p);if(d<1e-9)return;f/=d,u/=d,p/=d;let m=(s[0]+i[0]+a[0])/3-e[0],v=(s[1]+i[1]+a[1])/3-e[1],g=(s[2]+i[2]+a[2])/3-e[2];f*m+u*v+p*g<0&&(f=-f,u=-u,p=-p),t.triP([s[0],s[1],s[2],f,u,p],[i[0],i[1],i[2],f,u,p],[a[0],a[1],a[2],f,u,p])}function dl(t){let e=1/0,s=-1/0,i=1/0,a=-1/0;for(let[l,c]of t)e=Math.min(e,l),s=Math.max(s,l),i=Math.min(i,c),a=Math.max(a,c);let r=1/Math.max(s-e,a-i,1e-9),o=(e+s)/2,n=(i+a)/2;return t.map(([l,c])=>[(l-o)*r,(c-n)*r])}function pl(t){let e=0;for(let s=0;s<t.length;s++){let[i,a]=t[s],[r,o]=t[(s+1)%t.length];e+=i*o-r*a}return e/2}function Tr(t){let e=t.map((o,n)=>n);pl(t)<0&&e.reverse();let s=[],i=(o,n,l)=>(t[n][0]-t[o][0])*(t[l][1]-t[o][1])-(t[n][1]-t[o][1])*(t[l][0]-t[o][0]),a=(o,n,l,c)=>i(o,n,c)>=-1e-12&&i(n,l,c)>=-1e-12&&i(l,o,c)>=-1e-12,r=e.length*e.length+8;for(;e.length>3&&r-- >0;){let o=!1;for(let n=0;n<e.length;n++){let l=e[(n+e.length-1)%e.length],c=e[n],h=e[(n+1)%e.length];if(i(l,c,h)<=1e-12)continue;let f=!1;for(let u of e)if(!(u===l||u===c||u===h)&&a(l,c,h,u)){f=!0;break}if(!f){s.push([l,c,h]),e.splice(n,1),o=!0;break}}if(!o)break}for(let o=1;o<e.length-1;o++)s.push([e[0],e[o],e[o+1]]);return s}function Fs(t=32,e=1){let s=new ct,i=Math.min(1,Math.max(.01,e))*Math.PI*2,a=(r,o)=>{let n=r/t*i;return[Math.cos(n)/2,0,Math.sin(n)/2,0,o,0]};for(let r=0;r<t;r++)s.triP([0,0,0,0,1,0],a(r+1,1),a(r,1)),s.triP([0,0,0,0,-1,0],a(r,-1),a(r+1,-1));return s.build()}function Ds(t=.5,e=32,s=1){let i=new ct,a=Math.min(.98,Math.max(.02,t))*.5,r=Math.min(1,Math.max(.01,s))*Math.PI*2,o=(n,l,c)=>{let h=n/e*r;return[Math.cos(h)*l,0,Math.sin(h)*l,0,c,0]};for(let n=0;n<e;n++)i.quad(o(n,a,1),o(n+1,a,1),o(n+1,.5,1),o(n,.5,1)),i.quad(o(n,a,-1),o(n,.5,-1),o(n+1,.5,-1),o(n+1,a,-1));return i.build()}function ml(t,e,s,i,a){let r=e.length,o=[];for(let u=0;u<r;u++){let p=e[a?(u+r-1)%r:Math.max(0,u-1)],d=e[a?(u+1)%r:Math.min(r-1,u+1)],m=[d[0]-p[0],d[1]-p[1],d[2]-p[2]],v=Math.hypot(m[0],m[1],m[2])||1;o.push([m[0]/v,m[1]/v,m[2]/v])}let n=[];{let u=o[0],p=Math.abs(u[0])<.9?[1,0,0]:[0,1,0],d=p[1]*u[2]-p[2]*u[1],m=p[2]*u[0]-p[0]*u[2],v=p[0]*u[1]-p[1]*u[0],g=Math.hypot(d,m,v)||1;n.push([d/g,m/g,v/g])}let l=(u,p,d)=>{let[m,v,g]=u,[y,T,w]=p,E=Math.cos(d),z=Math.sin(d),P=(1-E)*(y*m+T*v+w*g);return[m*E+(T*g-w*v)*z+y*P,v*E+(w*m-y*g)*z+T*P,g*E+(y*v-T*m)*z+w*P]};for(let u=1;u<r;u++){let p=o[u-1],d=o[u],m=p[1]*d[2]-p[2]*d[1],v=p[2]*d[0]-p[0]*d[2],g=p[0]*d[1]-p[1]*d[0],y=Math.hypot(m,v,g);if(y<1e-9){n.push(n[u-1].slice());continue}m/=y,v/=y,g/=y;let T=Math.min(1,Math.max(-1,p[0]*d[0]+p[1]*d[1]+p[2]*d[2]));n.push(l(n[u-1],[m,v,g],Math.acos(T)))}let c=0;if(a){let u=o[r-1],p=o[0],d=n[r-1].slice(),m=u[1]*p[2]-u[2]*p[1],v=u[2]*p[0]-u[0]*p[2],g=u[0]*p[1]-u[1]*p[0],y=Math.hypot(m,v,g);if(y>=1e-9){let z=Math.min(1,Math.max(-1,u[0]*p[0]+u[1]*p[1]+u[2]*p[2]));d=l(d,[m/y,v/y,g/y],Math.acos(z))}let T=n[0],w=o[0],E=[w[1]*T[2]-w[2]*T[1],w[2]*T[0]-w[0]*T[2],w[0]*T[1]-w[1]*T[0]];c=Math.atan2(d[0]*E[0]+d[1]*E[1]+d[2]*E[2],d[0]*T[0]+d[1]*T[1]+d[2]*T[2])}let h=a?r:r-1,f=(u,p,d=u)=>{let m=o[u],v=c?l(n[u],m,-c*(u/r)):n[u],g=[m[1]*v[2]-m[2]*v[1],m[2]*v[0]-m[0]*v[2],m[0]*v[1]-m[1]*v[0]],y=p/i*Math.PI*2,T=Math.cos(y)*v[0]+Math.sin(y)*g[0],w=Math.cos(y)*v[1]+Math.sin(y)*g[1],E=Math.cos(y)*v[2]+Math.sin(y)*g[2];return[e[u][0]+T*s,e[u][1]+w*s,e[u][2]+E*s,T,w,E,d/h,p/i]};for(let u=0;u<h;u++){let p=(u+1)%r;for(let d=0;d<i;d++)t.quad(f(u,d),f(p,d,u+1),f(p,d+1,u+1),f(u,d+1))}if(!a)for(let u=0;u<i;u++){let p=o[0],d=o[r-1];t.triP([e[0][0],e[0][1],e[0][2],-p[0],-p[1],-p[2]],[...f(0,u).slice(0,3),-p[0],-p[1],-p[2]],[...f(0,u+1).slice(0,3),-p[0],-p[1],-p[2]]),t.triP([e[r-1][0],e[r-1][1],e[r-1][2],d[0],d[1],d[2]],[...f(r-1,u+1).slice(0,3),d[0],d[1],d[2]],[...f(r-1,u).slice(0,3),d[0],d[1],d[2]])}}function vl(t,e){let s=1/0,i=-1/0,a=1/0,r=-1/0,o=1/0,n=-1/0;for(let[h,f,u]of t)s=Math.min(s,h),i=Math.max(i,h),a=Math.min(a,f),r=Math.max(r,f),o=Math.min(o,u),n=Math.max(n,u);let l=(1-2*e)/Math.max(i-s,r-a,n-o,1e-9),c=[(s+i)/2,(a+r)/2,(o+n)/2];return t.map(([h,f,u])=>[(h-c[0])*l,(f-c[1])*l,(u-c[2])*l])}function Bs(t,e=.16,s=12,i=!1){let a=new ct,r=Math.min(.45,Math.max(.01,e))*.5;return ml(a,vl(t,r),r,Math.max(3,Math.round(s)),i),a.build()}function Is(t=2,e=3,s=96,i=10,a=.24){let r=[];for(let l=0;l<s;l++){let c=l/s*Math.PI*2,h=2+Math.cos(e*c);r.push([h*Math.cos(t*c),Math.sin(e*c),h*Math.sin(t*c)])}let o=new ct,n=Math.min(.45,Math.max(.01,a))*.5;return ml(o,vl(r,n),n,Math.max(3,Math.round(i)),!0),o.build()}function Lt(t,e=0){let{v:s,f:i}=Kf[t],a=new ct,r=.5,o=l=>{let c=Math.hypot(l[0],l[1],l[2])||1;return[l[0]/c*r,l[1]/c*r,l[2]/c*r]},n=(l,c,h,f)=>{if(f<=0){$f(a,[0,0,0],l,c,h);return}let u=(v,g)=>o([(v[0]+g[0])/2,(v[1]+g[1])/2,(v[2]+g[2])/2]),p=u(l,c),d=u(c,h),m=u(h,l);n(l,p,m,f-1),n(p,c,d,f-1),n(m,d,h,f-1),n(p,d,m,f-1)};for(let l of i)n(o(s[l[0]]),o(s[l[1]]),o(s[l[2]]),Math.max(0,Math.min(4,Math.round(e))));return a.build()}function Gs(t,e=32,s=1){let i=new ct,a=1e-9,r=1/0,o=-1/0;for(let[d,m]of t)a=Math.max(a,d),r=Math.min(r,m),o=Math.max(o,m);let n=Math.min(.5/a,1/Math.max(o-r,1e-9)),l=(r+o)/2,c=t.map(([d,m])=>[d*n,(m-l)*n]);c[0][0]>1e-5&&c.unshift([0,c[0][1]]),c[c.length-1][0]>1e-5&&c.push([0,c[c.length-1][1]]);let h=[];for(let d=0;d<c.length-1;d++){let m=c[d+1][0]-c[d][0],v=c[d+1][1]-c[d][1],g=Math.hypot(m,v)||1;h.push([v/g,-m/g])}let f=c.map((d,m)=>{let v=h[Math.max(0,m-1)],g=h[Math.min(h.length-1,m)],y=v[0]+g[0],T=v[1]+g[1],w=Math.hypot(y,T)||1;return[y/w,T/w]}),u=Math.min(1,Math.max(.01,s))*Math.PI*2,p=(d,m)=>{let v=m/e*u,[g,y]=c[d],[T,w]=f[d];return[Math.cos(v)*g,y,Math.sin(v)*g,Math.cos(v)*T,w,Math.sin(v)*T,m/e,1-d/(c.length-1)]};for(let d=0;d<e;d++)for(let m=0;m<c.length-1;m++)i.quad(p(m,d),p(m,d+1),p(m+1,d+1),p(m+1,d));return i.build()}function Vs(t){let e=new ct,s=dl(t);for(let[i,a,r]of Tr(s))e.triP([s[i][0],0,s[i][1],0,1,0],[s[a][0],0,s[a][1],0,1,0],[s[r][0],0,s[r][1],0,1,0]),e.triP([s[i][0],0,s[i][1],0,-1,0],[s[r][0],0,s[r][1],0,-1,0],[s[a][0],0,s[a][1],0,-1,0]);return e.build()}function Us(t,e=0,s=3){let i=new ct,a=dl(t);pl(a)<0&&(a=a.slice().reverse());let r=a.length,o=Math.min(.45,Math.max(0,e*.5)),n=o>0?Math.max(1,Math.round(s)):0,l=[];for(let p=0;p<r;p++){let d=a[(p+r-1)%r],m=a[p],v=a[(p+1)%r],g=[m[1]-d[1],-(m[0]-d[0])],y=[v[1]-m[1],-(v[0]-m[0])],T=Math.hypot(g[0],g[1])||1,w=Math.hypot(y[0],y[1])||1,E=g[0]/T+y[0]/w,z=g[1]/T+y[1]/w,P=Math.hypot(E,z)||1;l.push([E/P,z/P])}let c=(p,d,m,v)=>a.map(([g,y],T)=>{let[w,E]=l[T],z=Math.cos(m),P=Math.sin(m)*v;return[g-w*p,d,y-E*p,w*z,P,E*z]}),h=(p,d)=>{for(let m=0;m<r;m++){let v=(m+1)%r;i.quad(p[m],p[v],d[v],d[m])}},f=.5-o;h(c(0,-f,0,0),c(0,f,0,0));for(let p=0;p<n;p++){let d=p/n*(Math.PI/2),m=(p+1)/n*(Math.PI/2),v=y=>o*(1-Math.cos(y)),g=y=>f+o*Math.sin(y);h(c(v(d),g(d),d,1),c(v(m),g(m),m,1)),h(c(v(m),-g(m),m,-1),c(v(d),-g(d),d,-1))}let u=a.map(([p,d],m)=>[p-l[m][0]*o,d-l[m][1]*o]);for(let[p,d,m]of Tr(u))i.triP([u[p][0],.5,u[p][1],0,1,0],[u[d][0],.5,u[d][1],0,1,0],[u[m][0],.5,u[m][1],0,1,0]),i.triP([u[p][0],-.5,u[p][1],0,-1,0],[u[m][0],-.5,u[m][1],0,-1,0],[u[d][0],-.5,u[d][1],0,-1,0]);return i.build()}var ct,K,Kf,$i=te(()=>{"use strict";ct=class{data=[];triP(t,e,s){let i=(e[1]-t[1])*(s[2]-t[2])-(e[2]-t[2])*(s[1]-t[1]),a=(e[2]-t[2])*(s[0]-t[0])-(e[0]-t[0])*(s[2]-t[2]),r=(e[0]-t[0])*(s[1]-t[1])-(e[1]-t[1])*(s[0]-t[0]),o=t[3]+e[3]+s[3],n=t[4]+e[4]+s[4],l=t[5]+e[5]+s[5];if(i*o+a*n+r*l<0){let u=e;e=s,s=u}let c=Math.abs(i),h=Math.abs(a),f=Math.abs(r);for(let u of[t,e,s]){let p,d;u.length>=8?(p=u[6],d=u[7]):h>=c&&h>=f?(p=u[0]+.5,d=u[2]+.5):c>=f?(p=u[2]+.5,d=.5-u[1]):(p=u[0]+.5,d=.5-u[1]),this.data.push(u[0],u[1],u[2],u[3],u[4],u[5],p,d)}}quad(t,e,s,i){this.triP(t,e,s),this.triP(t,s,i)}build(){return new Float32Array(this.data)}};K=(1+Math.sqrt(5))/2,Kf={tetrahedron:{v:[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]],f:[[2,1,0],[0,3,2],[1,3,0],[2,3,1]]},octahedron:{v:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],f:[[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,2,5],[1,5,3],[1,3,4],[1,4,2]]},icosahedron:{v:[[-1,K,0],[1,K,0],[-1,-K,0],[1,-K,0],[0,-1,K],[0,1,K],[0,-1,-K],[0,1,-K],[K,0,-1],[K,0,1],[-K,0,-1],[-K,0,1]],f:[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]},dodecahedron:{v:[[-1,-1,-1],[-1,-1,1],[-1,1,-1],[-1,1,1],[1,-1,-1],[1,-1,1],[1,1,-1],[1,1,1],[0,-1/K,-K],[0,-1/K,K],[0,1/K,-K],[0,1/K,K],[-1/K,-K,0],[-1/K,K,0],[1/K,-K,0],[1/K,K,0],[-K,0,-1/K],[K,0,-1/K],[-K,0,1/K],[K,0,1/K]],f:[[3,11,7],[3,7,15],[3,15,13],[7,19,17],[7,17,6],[7,6,15],[17,4,8],[17,8,10],[17,10,6],[8,0,16],[8,16,2],[8,2,10],[0,12,1],[0,1,18],[0,18,16],[6,10,2],[6,2,13],[6,13,15],[2,16,18],[2,18,3],[2,3,13],[18,1,9],[18,9,11],[18,11,3],[4,14,12],[4,12,0],[4,0,8],[11,9,5],[11,5,19],[11,19,7],[19,5,14],[19,14,4],[19,4,17],[1,12,14],[1,14,5],[1,5,9]]}}});function et(t,e,s,i){let a=(l,c,h)=>{let f=t.createShader(l);if(!f)return null;if(t.shaderSource(f,c),t.compileShader(f),!t.getShaderParameter(f,t.COMPILE_STATUS)&&!t.isContextLost()){let u=t.getShaderInfoLog(f)??"unknown error",p=c.split(`
`).map((d,m)=>`${m+1}: ${d}`).join(`
`);return console.error(`${i} ${h} GLSL error:
${u}
${p}`),t.deleteShader(f),null}return f},r=a(t.VERTEX_SHADER,e,"vertex"),o=a(t.FRAGMENT_SHADER,s,"fragment");if(!r||!o)return null;let n=t.createProgram();return n?(t.attachShader(n,r),t.attachShader(n,o),t.linkProgram(n),t.deleteShader(r),t.deleteShader(o),!t.getProgramParameter(n,t.LINK_STATUS)&&!t.isContextLost()?(console.error(`${i} GLSL link error: ${t.getProgramInfoLog(n)??"unknown"}`),t.deleteProgram(n),null):n):null}function at(t,e,s){let i=s*16;for(let a=0;a<s;a++){let r=e+a;t.enableVertexAttribArray(r),t.vertexAttribPointer(r,4,t.FLOAT,!1,i,a*16),t.vertexAttribDivisor(r,1)}}function je(t,e,s={}){let i=t.createTexture();t.bindTexture(t.TEXTURE_2D,i),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiply??!1),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,t.NONE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e);let a=s.filter==="nearest"?t.NEAREST:t.LINEAR;return t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i}var Z,j,st,Sr=te(()=>{"use strict";Z=`#version 300 es
`,j=`#version 300 es
precision highp float;
precision highp int;
`;st=class{gl;vbo=null;byteCapacity=0;constructor(t){this.gl=t}upload(t,e){let s=this.gl;this.vbo||(this.vbo=s.createBuffer(),this.byteCapacity=0),s.bindBuffer(s.ARRAY_BUFFER,this.vbo);let i=t.byteLength;return i>this.byteCapacity&&(s.bufferData(s.ARRAY_BUFFER,t.byteLength,s.DYNAMIC_DRAW),this.byteCapacity=i),s.bufferSubData(s.ARRAY_BUFFER,0,t,0,e),this.vbo}reset(t){this.gl=t,this.vbo=null,this.byteCapacity=0}}});var tc={};Ka(tc,{BG_BLIT_FS_GLSL:()=>ql,GLSL_BACKDROP_SNIPPETS:()=>kr,GLSL_EFFECT_SNIPPETS:()=>Nl,GLSL_FRAG_HEADER:()=>j,GLSL_HEADER:()=>Z,GlBackdropChain:()=>Yl,GlContext:()=>bl,GlFxBatch:()=>Cl,GlGlowPass:()=>Ol,GlGridBatch:()=>Dl,GlLights2d:()=>Jl,GlMsdfRenderer:()=>kl,GlPostChain:()=>Xl,GlQuadBatch:()=>Os,GlRenderer:()=>ud,GlTriBatch:()=>Pl,GlVectorLayer:()=>Bl,InstanceBuffer:()=>st,POST_VS_GLSL:()=>ea,buildAmbientFragGLSL:()=>Zl,buildAmbientVertGLSL:()=>Kl,buildBackdropGLSL:()=>Hl,buildEffectGLSL:()=>Wl,buildFullscreenVertGLSL:()=>Ar,buildFxFragGLSL:()=>Rl,buildFxVertGLSL:()=>_l,buildGlowBlurFragGLSL:()=>Vl,buildGlowCompositeFragGLSL:()=>Ul,buildGlowStampFragGLSL:()=>Gl,buildGlowStampVertGLSL:()=>Il,buildGridFragGLSL:()=>Fl,buildGridVertGLSL:()=>Ll,buildLightFragGLSL:()=>$l,buildLightVertGLSL:()=>jl,buildLineFragGLSL:()=>zr,buildLineVertGLSL:()=>Pr,buildMsdfFragGLSL:()=>Al,buildMsdfVertGLSL:()=>zl,buildQuadFragGLSL:()=>Sl,buildQuadVertGLSL:()=>Tl,buildTriFragGLSL:()=>El,buildTriVertGLSL:()=>Ml,compileProgram:()=>et,instanceVec4Attribs:()=>at,textureFromSource:()=>je});function gl(t){let e=t.width??2,s=t.glow??.5,i=B(t.color??"#ffffff"),a=t.color2?B(t.color2):i,r=t.alpha??1;return{coreHalf:e/2,stampHalf:s>0?e/2+1+s*2:0,z:(t.z??1048576*.5)/Ct,dash:t.dash??0,glow:s,capped:e>=1?1:0,c0:[i[0],i[1],i[2],i[3]*r],c1:[a[0],a[1],a[2],a[3]*r]}}function Er(t,e,s,i,a,r,o,n){t[e]=s,t[e+1]=i,t[e+2]=a,t[e+3]=r,t[e+4]=o.coreHalf,t[e+5]=o.stampHalf,t[e+6]=o.z,t[e+7]=n,t[e+8]=o.dash,t[e+9]=o.glow,t[e+10]=o.capped,t[e+11]=0,t[e+12]=o.c0[0],t[e+13]=o.c0[1],t[e+14]=o.c0[2],t[e+15]=o.c0[3],t[e+16]=o.c1[0],t[e+17]=o.c1[1],t[e+18]=o.c1[2],t[e+19]=o.c1[3]}function yl(t){let e=1024;for(;e<t;)e*=2;return e}function Wl(t,e){let s=Object.keys(t.params??{});if(s.length>8)throw new Error(`effect '${t.name}': max 8 params`);return j+`
struct U { vec4 res; vec4 p0; vec4 p1; };   // res: xy = size, z = time
uniform vec4 uRes;
uniform vec4 uP0;
uniform vec4 uP1;
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
U u;

// Sample the source frame at a top-down uv (flip to the FBO's bottom-up rows).
vec4 tex(vec2 p) {
  vec2 q = clamp(p, vec2(0.0), vec2(1.0));
  return texture(uSrc, vec2(q.x, 1.0 - q.y));
}

void main() {
  u = U(uRes, uP0, uP1);
  vec2 uv = vUv;
  float time = u.res.z;
  vec2 texel = vec2(1.0) / u.res.xy;
${s.map((i,a)=>`  float ${i} = u.${a<4?"p0":"p1"}.${"xyzw"[a%4]};`).join(`
`)}
  vec4 color = tex(uv);
  {
${e}
  }
  outColor = color;
}
`}function Hl(t,e){let s=Object.keys(t.params??{});if(s.length>8)throw new Error(`backdrop '${t.name}': max 8 params`);return j+`
#define TAU 6.28318530718
struct U { vec4 res; vec4 view; vec4 p0; vec4 p1; vec4 c0; vec4 c1; };
uniform vec4 uRes;   // xy = size, z = time, w = has-background flag
uniform vec4 uView;  // world rect: x, y, w, h (parallax)
uniform vec4 uP0;
uniform vec4 uP1;
uniform vec4 uC0;
uniform vec4 uC1;
uniform sampler2D uBg;
in vec2 vUv;
out vec4 outColor;
U u;

float hash21(vec2 p) {
  vec2 q = fract(p * vec2(123.34, 456.21));
  q += dot(q, q + 45.32);
  return fract(q.x * q.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 s = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, s.x), mix(c, d, s.x), s.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  vec2 q = p;
  for (int i = 0; i < 4; i++) {
    v += noise2(q) * amp;
    q = q * 2.03 + vec2(17.0, 9.0);
    amp *= 0.5;
  }
  return v;
}

// Sample the background image at a 0..1 coordinate (y DOWN, matching uv \u2014 the
// upload keeps row 0 = image top, so no flip). Transparent black when unset.
vec4 bgAt(vec2 p) {
  if (u.res.w < 0.5) { return vec4(0.0, 0.0, 0.0, 0.0); }
  return textureLod(uBg, p, 0.0);
}

void main() {
  u = U(uRes, uView, uP0, uP1, uC0, uC1);
  vec2 uv = vUv;
  vec2 px = uv * u.res.xy;
  float time = u.res.z;
  vec4 view = u.view;
  vec4 c0 = u.c0;
  vec4 c1 = u.c1;
  vec4 bg = bgAt(uv);
${s.map((i,a)=>`  float ${i} = u.${a<4?"p0":"p1"}.${"xyzw"[a%4]};`).join(`
`)}
  vec4 color = vec4(0.0, 0.0, 0.0, 1.0);
  {
${e}
  }
  outColor = vec4(color.rgb * color.a, color.a);   // premultiplied out
}
`}var bl,Ki,Tl,Sl,Os,Zi,Ml,El,Pl,Mr,zl,Al,kl,Ji,Zf,Jf,Qf,td,ed,sd,id,ad,rd,_l,Rl,Cl,od,nd,Ws,ld,Qi,Ll,Fl,Dl,Pr,zr,Bl,ta,Il,Gl,Ar,Vl,Ul,Ol,Nl,ea,Xl,kr,ql,Yl,Ns,xl,cd,hd,jl,$l,Kl,Zl,Jl,ud,ec=te(()=>{"use strict";ne();ir();Sr();bl=class wl{gl;canvas;opts;rebuildFns=new Set;lostForever=!1;destroyed=!1;dirty=!0;ro=null;dprMql=null;onDprChange=null;constructor(e,s,i){this.gl=e,this.canvas=s,this.opts=i}static init(e,s={}){if(typeof e.getContext!="function")return null;let i=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!0,depth:!0,stencil:!1,powerPreference:"high-performance"});if(!i)return null;let a=new wl(i,e,s);return e.addEventListener("webglcontextlost",r=>{r.preventDefault(),a.opts.onError?.("WebGL context lost \u2014 waiting for restore\u2026")}),e.addEventListener("webglcontextrestored",()=>{if(!a.destroyed){for(let r of a.rebuildFns)r(a.gl);a.opts.onError?.("WebGL context restored.")}}),a.fit(),a.watchSize(),a}watchSize(){if(typeof window>"u")return;typeof ResizeObserver<"u"&&(this.ro=new ResizeObserver(()=>{this.dirty=!0}),this.ro.observe(this.canvas));let e=()=>{let s=window.devicePixelRatio||1;this.dprMql=window.matchMedia(`(resolution: ${s}dppx)`),this.onDprChange=()=>{this.dirty=!0,e()},this.dprMql.addEventListener("change",this.onDprChange,{once:!0})};e()}markDirty(){this.dirty=!0}onRebuild(e){return this.rebuildFns.add(e),()=>this.rebuildFns.delete(e)}fit(){if(!this.dirty)return!1;this.dirty=!1;let e=Math.min(this.opts.dprCap??1,typeof window<"u"&&window.devicePixelRatio||1),s=Math.max(1,Math.floor((this.canvas.clientWidth||window.innerWidth)*e)),i=Math.max(1,Math.floor((this.canvas.clientHeight||window.innerHeight)*e));return s===this.canvas.width&&i===this.canvas.height?!1:(this.canvas.width=s,this.canvas.height=i,!0)}get dead(){return this.lostForever||this.gl.isContextLost()&&this.destroyed}destroy(){this.destroyed||(this.destroyed=!0,this.ro?.disconnect(),this.ro=null,this.dprMql&&this.onDprChange&&this.dprMql.removeEventListener("change",this.onDprChange),this.dprMql=null,this.onDprChange=null,this.rebuildFns.clear(),this.gl.getExtension("WEBGL_lose_context")?.loseContext(),this.lostForever=!0)}},Ki=20,Tl=()=>Z+`
layout(location=0) in vec4 iPosSize;
layout(location=1) in vec4 iMisc;   // rot, mode, flipOrThick, z01
layout(location=2) in vec4 iColor;
layout(location=3) in vec4 iUv;     // atlas rect (half-texel inset)
layout(location=4) in vec4 iTile;   // uv scroll xy, repeat zw
uniform vec4 uView;                 // world rect: x, y, w, h
out vec2 vT01;
out vec4 vColor;
out vec2 vLocal;
out vec2 vModeThick;
out vec4 vUvRect;
void main() {
  vec2 c01 = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 centre = iPosSize.xy + iPosSize.zw * 0.5;
  vec2 off = (c01 - 0.5) * iPosSize.zw;
  float sn = sin(iMisc.x);
  float cn = cos(iMisc.x);
  vec2 world = centre + vec2(off.x * cn - off.y * sn, off.x * sn + off.y * cn);
  vec2 ndc = (world - uView.xy) / uView.zw * 2.0 - 1.0;
  float ux = c01.x;
  if (iMisc.y < 0.5 && iMisc.z > 0.5) { ux = 1.0 - ux; } // flipX: sprites only
  float z01 = 1.0 - iMisc.w;                             // bigger engine z = closer
  gl_Position = vec4(ndc.x, -ndc.y, z01 * 2.0 - 1.0, 1.0);
  vT01 = vec2(ux, c01.y) * iTile.zw + iTile.xy;
  vUvRect = iUv;
  vColor = iColor;
  vLocal = c01;
  vModeThick = vec2(iMisc.y, iMisc.z);
}
`,Sl=(t,e)=>j+`
#define BLOCKY ${t?1:0}
in vec2 vT01;
in vec4 vColor;
in vec2 vLocal;
in vec2 vModeThick;
in vec4 vUvRect;
uniform sampler2D uTex;
out vec4 outColor;
vec4 shade() {
  vec2 texRes = vec2(textureSize(uTex, 0));
  vec2 ht = 0.5 / texRes;                      // the baked half-texel inset
  vec2 lo = vUvRect.xy - ht;
  vec2 hi = vUvRect.zw + ht;
  vec2 f = fract(vT01);
  vec2 uv = clamp(mix(lo, hi, f), vUvRect.xy, vUvRect.zw);
#if BLOCKY
  // Texel-snap with a derivative-wide AA seam (see batch.ts).
  vec2 cont = vT01 * (hi - lo) * texRes;
  vec2 dd = max(vec2(
    length(vec2(dFdx(cont.x), dFdy(cont.x))),
    length(vec2(dFdx(cont.y), dFdy(cont.y)))), vec2(1e-6));
  vec2 tc = uv * texRes;
  vec2 seam = floor(tc + 0.5);
  vec2 snapped = clamp((tc - seam) / dd + seam, seam - 0.5, seam + 0.5);
  uv = clamp(snapped / texRes, vUvRect.xy, vUvRect.zw);
#endif
  vec4 t = texture(uTex, uv);
  float dist = length(vLocal - vec2(0.5)) * 2.0;
  float aa = max(fwidth(dist), 0.0001);
  float circleA = 1.0 - smoothstep(1.0 - aa, 1.0, dist);
  float inner = 1.0 - max(vModeThick.y, 0.02);
  float ringA = min(circleA, smoothstep(inner - aa, inner, dist));
  float mode = vModeThick.x;
  vec3 rgb = t.rgb;
  float a = t.a;
  if (mode > 0.5) { rgb = vec3(1.0); a = 1.0; }
  if (mode > 0.5 && mode < 1.5) { a = circleA; }
  if (mode > 1.5 && mode < 2.5) { a = ringA; }
  return vec4(rgb * vColor.rgb, a * vColor.a);
}
void main() {
  vec4 s = shade();
${e?`  if (s.a < 0.5) { discard; }
  outColor = vec4(s.rgb, 1.0);`:"  outColor = vec4(s.rgb * s.a, s.a);"}
}
`,Os=class{data;count=0;capacity;cutout;depthTest;additive;blocky;filter;uniformData=new Float32Array(4);gl;program=null;vao=null;instances;uViewLoc=null;texture=null;constructor(t,e={}){this.capacity=e.capacity??16384,this.cutout=e.cutout??!1,this.depthTest=e.depthTest??!0,this.additive=e.blend==="add",this.blocky=e.blocky??!1,this.filter=this.blocky?"linear":e.filter==="nearest"?"nearest":"linear",this.data=new Float32Array(this.capacity*Ki),this.rebuild(t)}rebuild(t){this.gl=t,this.program=et(t,Tl(),Sl(this.blocky,this.cutout),"GlQuadBatch"),this.uViewLoc=this.program?t.getUniformLocation(this.program,"uView"):null,this.instances=new st(t),this.vao=null,this.texture=null}setTexture(t){this.texture=t}begin(t,e,s,i){this.count=0,this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i}push(t,e,s,i,a,r,o,n,l,c,h,f,u,p=0,d=0,m=1,v=1){this.count===this.capacity&&this.grow();let g=this.count*Ki,y=this.data;y[g]=t,y[g+1]=e,y[g+2]=s,y[g+3]=i,y[g+4]=o,y[g+5]=r,y[g+6]=n,y[g+7]=l/Ct,y[g+8]=c,y[g+9]=h,y[g+10]=f,y[g+11]=u,y[g+12]=a.u0,y[g+13]=a.v0,y[g+14]=a.u1,y[g+15]=a.v1,y[g+16]=p,y[g+17]=d,y[g+18]=m,y[g+19]=v,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*Ki);t.set(this.data),this.data=t}flush(t){let e=this.gl;if(this.count===0||!this.program||!this.texture)return 0;e.useProgram(this.program),e.uniform4fv(this.uViewLoc,this.uniformData),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),this.instances.upload(this.data,this.count*Ki),at(e,0,5),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.texture);let s=this.filter==="nearest"?e.NEAREST:e.LINEAR;return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,s),this.cutout?e.disable(e.BLEND):(e.enable(e.BLEND),this.additive?e.blendFunc(e.ONE,e.ONE):e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA)),this.depthTest?(e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(this.cutout)):(e.disable(e.DEPTH_TEST),e.depthMask(!1)),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,this.count),e.bindVertexArray(null),this.count}},Zi=12,Ml=()=>Z+`
layout(location=0) in vec4 iTri;   // ax, ay, bx, by
layout(location=1) in vec4 iC;     // cx, cy, _, _
layout(location=2) in vec4 iColor;
uniform vec4 uView;
out vec4 vColor;
void main() {
  vec2 p = iC.xy;
  if (gl_VertexID == 0) { p = iTri.xy; } else if (gl_VertexID == 1) { p = iTri.zw; }
  vec2 ndc = (p - uView.xy) / uView.zw * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  vColor = iColor;
}
`,El=()=>j+`
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vec4(vColor.rgb * vColor.a, vColor.a);   // premultiplied
}
`,Pl=class{data;count=0;capacity=2048;uniformData=new Float32Array(4);gl;program=null;vao=null;instances;uViewLoc=null;constructor(t){this.data=new Float32Array(this.capacity*Zi),this.rebuild(t)}rebuild(t){this.gl=t,this.program=et(t,Ml(),El(),"GlTriBatch"),this.uViewLoc=this.program?t.getUniformLocation(this.program,"uView"):null,this.instances=new st(t),this.vao=null}begin(t,e,s,i){this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i,this.count=0}push(t,e,s,i,a,r,o,n,l,c){this.count>=this.capacity&&this.grow();let h=this.count*Zi,f=this.data;f[h]=t,f[h+1]=e,f[h+2]=s,f[h+3]=i,f[h+4]=a,f[h+5]=r,f[h+6]=0,f[h+7]=0,f[h+8]=o,f[h+9]=n,f[h+10]=l,f[h+11]=c,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*Zi);t.set(this.data),this.data=t}flush(t){let e=this.gl;this.count===0||!this.program||(e.useProgram(this.program),e.uniform4fv(this.uViewLoc,this.uniformData),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),this.instances.upload(this.data,this.count*Zi),at(e,0,3),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.disable(e.DEPTH_TEST),e.depthMask(!1),e.drawArraysInstanced(e.TRIANGLES,0,3,this.count),e.bindVertexArray(null))}},Mr=112,zl=()=>Z+`
layout(location=0) in vec4 iPosA;   // corner TL.xy, TR.xy
layout(location=1) in vec4 iPosB;   // corner BL.xy, BR.xy
layout(location=2) in vec4 iUv;     // uMin, vTop, uMax, vBottom
layout(location=3) in uvec4 iCol;   // packed ABGR fill / corner
layout(location=4) in uvec4 iOutl;  // packed ABGR outline (or shadow) / corner
layout(location=5) in uvec4 iPar;   // packed weight,rounded,width,softness / corner
layout(location=6) in vec4 iMv;     // unitRangeX, unitRangeY, depth, pad
uniform vec4 uView;                 // world rect: x, y, w, h
out vec2 vUv;
out vec4 vCol;
out vec4 vOutl;
out vec4 vPar;
out vec2 vUnit;
vec4 unpackRGBA(uint v) {
  return vec4(float(v & 0xffu), float((v >> 8u) & 0xffu), float((v >> 16u) & 0xffu), float((v >> 24u) & 0xffu)) / 255.0;
}
void main() {
  int vi = gl_VertexID;
  vec2 world = vi == 0 ? iPosA.xy : vi == 1 ? iPosA.zw : vi == 2 ? iPosB.xy : iPosB.zw;
  vec2 ndc = (world - uView.xy) / uView.zw * 2.0 - 1.0;
  vec2 c01 = vec2(float(vi & 1), float(vi >> 1));
  gl_Position = vec4(ndc.x, -ndc.y, (1.0 - iMv.z) * 2.0 - 1.0, 1.0);
  vUv = vec2(mix(iUv.x, iUv.z, c01.x), mix(iUv.y, iUv.w, c01.y));
  vCol = unpackRGBA(iCol[vi]);
  vOutl = unpackRGBA(iOutl[vi]);
  vPar = unpackRGBA(iPar[vi]);
  vUnit = iMv.xy;
}
`,Al=()=>j+`
in vec2 vUv;
in vec4 vCol;
in vec4 vOutl;
in vec4 vPar;
in vec2 vUnit;
uniform sampler2D uTex;
out vec4 outColor;

float median3(float r, float g, float b) { return max(min(r, g), min(max(r, g), b)); }

// Exact signed distance to a rounded box centred on the origin, negative inside.
float roundedBox(vec2 p, vec2 extent, float r) {
  vec2 q = abs(p) - (extent - r);
  return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec4 texel = texture(uTex, vUv);
  float msdf = median3(texel.r, texel.g, texel.b);
  float tsdf = texel.a;                          // true SDF \u2014 meaningful on MTSDF only

  // Screen size (px) of this quad's UV box, from the true gradient magnitude of
  // each coord (not fwidth, which overestimates under rotation). Serves both
  // lanes: a glyph's AA width, and a rect's own width/height for the box SDF.
  vec2 duvdx = dFdx(vUv);
  vec2 duvdy = dFdy(vUv);
  vec2 texGrad = vec2(length(vec2(duvdx.x, duvdy.x)), length(vec2(duvdx.y, duvdy.y)));
  vec2 screenTexSize = vec2(1.0) / max(texGrad, vec2(1e-8));

  float softNorm = vPar.a;
  float softStep = step(0.5 / 255.0, softNorm);

  float fillCoverage = 0.0;
  float outlineCoverage = 0.0;
  float tone = 0.0;
  float fade = 1.0;

  // par.r >= 253/255 is the solid-rect sentinel (glyphs clip to 252/255). A rect
  // writes it to all four corners, so the branch is uniform per primitive.
  if (vPar.r >= 253.0 / 255.0) {
    // \u2500\u2500 Solid lane: rounded box \u2500\u2500
    vec2 halfSize = 0.5 * screenTexSize;
    vec2 boxCoord = (vUv - vec2(0.5)) * screenTexSize;
    float borderNorm = vPar.b;

    if (vPar.r < 254.5 / 255.0) {                // 254 = dashed: fold U into one cell
      boxCoord.x = (fract(vUv.x) - 0.5) * screenTexSize.x;
      halfSize.x = halfSize.x * borderNorm;      // borderNorm is the duty cycle here
      borderNorm = 0.0;
    }

    float unit = min(halfSize.x, halfSize.y);
    float boxDist = roundedBox(boxCoord, halfSize, vPar.g * unit);
    float borderPx = borderNorm * unit;
    float softPx = vPar.a * unit;
    float sDepth = -boxDist;                     // positive inside the pill
    float sHalfSoft = 0.5 * softPx;
    float sSoft = max(softPx, 1.0);
    fillCoverage = clamp((sDepth - borderPx - sHalfSoft) / sSoft + 0.5, 0.0, 1.0);
    outlineCoverage = clamp((sDepth - sHalfSoft) / sSoft + 0.5, 0.0, 1.0);
    tone = clamp(sDepth / max(max(borderPx, softPx), 1.0), 0.0, 1.0);
    fade = 1.0;
  } else {
    // \u2500\u2500 Glyph lane: distance field \u2500\u2500
    float px = max(0.5 * dot(vUnit, screenTexSize), 1.0);
    float weight = vPar.r - (128.0 / 255.0);     // signed; 128 neutral
    float rounded = vPar.g;
    float widthNorm = vPar.b * 0.5;              // byte spans [0, 0.5]
    float halfSoft = 0.5 * softNorm;

    float fillEdge = 0.5 - weight;               // fill keeps median(rgb): sharp corners
    float outlineEdge = fillEdge - widthNorm;
    float outlineDist = mix(msdf, tsdf, rounded); // outline/shadow may round off the true SDF
    float gDepth = outlineDist - outlineEdge;
    float gAA = 1.0 / px;

    fillCoverage = clamp((msdf - fillEdge) * px + 0.5, 0.0, 1.0);
    outlineCoverage = clamp(gDepth / max(softNorm, gAA) + 0.5, 0.0, 1.0);
    tone = clamp((gDepth + halfSoft) / max(widthNorm + halfSoft, gAA), 0.0, 1.0);
    // Suppress background haze at extreme minification; soft glows survive it.
    fade = max(smoothstep(0.0, 0.2, outlineDist), softStep);
  }

  // \u2500\u2500 One composite (shared) \u2500\u2500
  tone = mix(tone, tone * tone, softStep);       // hold outer hue through a soft halo
  float twoTone = 1.0 - step(0.5 / 255.0, vCol.a); // fill alpha 0 => col.rgb is the inner colour
  vec3 outlineRgb = mix(vOutl.rgb, vCol.rgb, tone * twoTone);

  float af = fillCoverage * vCol.a;
  float ao = outlineCoverage * vOutl.a * fade;
  float a = af + ao * (1.0 - af);
  vec3 rgb = vCol.rgb * af + outlineRgb * (ao * (1.0 - af));
  outColor = vec4(rgb, a);                       // premultiplied
}
`,kl=class{f32;u32;count=0;capacity=2048;runs=[];uniformData=new Float32Array(4);gl;program=null;vao=null;instances;uViewLoc=null;constructor(t){this.f32=new Float32Array(this.capacity*28),this.u32=new Uint32Array(this.f32.buffer),this.rebuild(t)}rebuild(t){this.gl=t,this.program=et(t,zl(),Al(),"GlMsdfRenderer"),this.uViewLoc=this.program?t.getUniformLocation(this.program,"uView"):null,this.instances=new st(t),this.vao=null}begin(t,e,s,i){this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i,this.count=0,this.runs.length=0}alloc(t){this.count===this.capacity&&this.grow();let e=this.runs[this.runs.length-1];return e&&e.view===t?e.n++:this.runs.push({view:t,first:this.count,n:1}),this.count++*28}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*28);t.set(this.f32),this.f32=t,this.u32=new Uint32Array(t.buffer)}bindAttribs(t){let e=this.gl,s=[0,1,2,6],i=[3,4,5];for(let a of s)e.enableVertexAttribArray(a),e.vertexAttribPointer(a,4,e.FLOAT,!1,Mr,t+a*16),e.vertexAttribDivisor(a,1);for(let a of i)e.enableVertexAttribArray(a),e.vertexAttribIPointer(a,4,e.UNSIGNED_INT,Mr,t+a*16),e.vertexAttribDivisor(a,1)}flush(t){let e=this.gl,s=this.count;if(s===0||!this.program)return this.count=0,this.runs.length=0,0;e.useProgram(this.program),e.uniform4fv(this.uViewLoc,this.uniformData),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),this.instances.upload(this.f32,s*28),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.disable(e.DEPTH_TEST),e.depthMask(!1),e.activeTexture(e.TEXTURE0);for(let i of this.runs){let a=i.view;a&&(e.bindTexture(e.TEXTURE_2D,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),this.bindAttribs(i.first*Mr),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,i.n))}return e.bindVertexArray(null),s}},Ji=48,Zf=2,Jf=4,Qf=8,td=16,ed=32,sd=64,id=128,ad="#ffffff",rd="#ff9a3d",_l=()=>Z+`
layout(location=0) in vec4 iPosSize;
layout(location=1) in vec4 iMisc;    // rot, flags, z, time
layout(location=2) in vec4 iBase;    // sprite tint * alpha
layout(location=3) in vec4 iUv;      // expanded rect (flip pre-applied)
layout(location=4) in vec4 iClampR;  // the frame's true rect (normalized)
layout(location=5) in vec4 iHalo;    // glow/outline colour
layout(location=6) in vec4 iP1;      // spreadU, spreadV, dissolveT, revealT (sign = invert)
layout(location=7) in vec4 iP2;      // pixelCells, wobble(uv), glitch, seed
// flash/tint corner colours (a = amount) \u2014 equal for a flat colour,
// distinct for a bilinear GRADIENT tint across the sprite.
layout(location=8) in vec4 iCmodTL;
layout(location=9) in vec4 iCmodTR;
layout(location=10) in vec4 iCmodBL;
layout(location=11) in vec4 iCmodBR;
uniform vec4 uView;
out vec2 vUv;
out vec4 vBase;
out vec4 vHalo;
out vec4 vCmod;
out vec4 vClampR;
out vec4 vP1;
out vec4 vP2;
out vec2 vFt;                        // flags, time
void main() {
  vec2 c01 = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 centre = iPosSize.xy + iPosSize.zw * 0.5;
  vec2 off = (c01 - 0.5) * iPosSize.zw;
  float sn = sin(iMisc.x);
  float cn = cos(iMisc.x);
  vec2 world = centre + vec2(off.x * cn - off.y * sn, off.x * sn + off.y * cn);
  vec2 ndc = (world - uView.xy) / uView.zw * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, (1.0 - iMisc.z) * 2.0 - 1.0, 1.0);
  vUv = vec2(mix(iUv.x, iUv.z, c01.x), mix(iUv.y, iUv.w, c01.y));
  vBase = iBase;
  vHalo = iHalo;
  // Corner colour at this vertex \u2192 bilinear gradient across the quad.
  vCmod = mix(mix(iCmodTL, iCmodTR, c01.x), mix(iCmodBL, iCmodBR, c01.x), c01.y);
  vClampR = iClampR;
  vP1 = iP1;
  vP2 = iP2;
  vFt = vec2(iMisc.y, iMisc.w);
}
`,Rl=()=>j+`
in vec2 vUv;
in vec4 vBase;
in vec4 vHalo;
in vec4 vCmod;
in vec4 vClampR;
in vec4 vP1;
in vec4 vP2;
in vec2 vFt;
uniform sampler2D uTex;
out vec4 outColor;

float inRect(vec2 p, vec4 r) {
  return step(r.x, p.x) * step(p.x, r.z) * step(r.y, p.y) * step(p.y, r.w);
}
vec4 smpl(vec2 p, vec4 r) {
  return texture(uTex, clamp(p, r.xy, r.zw)) * inRect(p, r);
}
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
// Smooth 2-octave value noise \u2014 organic dissolve boundaries, no square cells.
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 w = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
}

// 32 halo taps: 4 gaussian-weighted rings \u2014 and the whole pattern rotates by
// a per-PIXEL random angle, which turns sparse-ring ghosting into fine noise.
const float RING_R[4] = float[4](0.25, 0.5, 0.75, 1.0);
const float RING_W[4] = float[4](1.0, 0.78, 0.5, 0.26);

void main() {
  uint flags = uint(vFt.x + 0.5);
  float time = vFt.y;
  vec4 r = vClampR;
  vec2 rs = max(r.zw - r.xy, vec2(0.0001));
  vec2 uv = vUv;
  vec2 local = (uv - r.xy) / rs;

  // \u2500\u2500 ONE uv distortion (pixelate > glitch > wobble) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  if ((flags & 8u) != 0u) {              // pixelate: snap to a cell grid
    float cells = max(2.0, vP2.x);
    local = (floor(local * cells) + 0.5) / cells;
    uv = r.xy + local * rs;
  } else if ((flags & 32u) != 0u) {      // glitch: band jumps
    float band = floor(local.y * 12.0);
    float tick = floor(time * 14.0);
    float go = step(0.55, hash(vec2(band * 3.1, tick + vP2.w)));
    float jump = (hash(vec2(band, tick)) - 0.5) * vP2.z * go;
    uv = vec2(uv.x + jump * rs.x, uv.y);
  } else if ((flags & 16u) != 0u) {      // wobble: sine band ripple
    uv = vec2(uv.x + sin(local.y * 14.0 + time * 6.2831 * 1.4) * vP2.y, uv.y);
  }

  // \u2500\u2500 Sample (glitch splits RGB; split = 0 otherwise) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  float split = ((flags & 32u) != 0u) ? vP2.z * rs.x * 0.35 : 0.0;
  vec4 cR = smpl(uv + vec2(split, 0.0), r);
  vec4 cC = smpl(uv, r);
  vec4 cB = smpl(uv - vec2(split, 0.0), r);
  vec4 body = vec4(cR.r, cC.g, cB.b, max(cC.a, max(cR.a, cB.a) * step(0.001, split)));

  // \u2500\u2500 Halo taps (outline / blur share one jittered ring set) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  float near = 0.0;
  vec4 blurAcc = body * 1.6;
  float wSum = 1.6;
  float jit = hash(floor(gl_FragCoord.xy)) * 0.7854;   // per-pixel ring rotation
  for (int ring = 0; ring < 4; ring++) {
    float rr = RING_R[ring];
    float rw = RING_W[ring];
    for (int k = 0; k < 8; k++) {
      float ang = (float(k) + float(ring) * 0.4) * 0.7854 + jit;
      vec2 o = vec2(cos(ang), sin(ang)) * rr * vP1.xy;
      vec4 s = smpl(uv + o, r);
      near = max(near, s.a * step(0.7, rr));           // outline reads the outer ring
      blurAcc += s * rw;
      wSum += rw;
    }
  }

  if ((flags & 4u) != 0u) { body = blurAcc / wSum; }   // blur

  float a = body.a * vBase.a;
  vec3 rgb = body.rgb * vBase.rgb;

  // \u2500\u2500 ONE alpha gate (reveal > dissolve) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  float edge = 0.0;
  if ((flags & 128u) != 0u) {            // reveal: circular clip
    float t = abs(vP1.w);
    float dist = length((local - 0.5) * vec2(rs.x / rs.y, 1.0)) * 1.15;
    float vis = 1.0 - smoothstep(t - 0.03, t, dist / 0.85);
    if (vP1.w < 0.0) { vis = 1.0 - vis; }
    a = a * vis;
  } else if ((flags & 64u) != 0u) {      // dissolve: smooth organic noise
    float t = vP1.z * 1.12;              // overshoot so t=1 is fully gone
    vec2 seed = vec2(vP2.w * 13.7, vP2.w * 7.3);
    float n = 0.65 * vnoise(local * 5.0 + seed) + 0.35 * vnoise(local * 11.0 + seed * 1.7);
    float keep = smoothstep(t - 0.04, t + 0.04, n);
    edge = keep * (1.0 - smoothstep(t, t + 0.16, n));
    a = a * keep;
  }

  // \u2500\u2500 Colour-over (flash / tint) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  rgb = mix(rgb, vCmod.rgb, vCmod.a);

  // \u2500\u2500 Compose: body over halo (glow lives in the GlowPass, not here) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  vec4 outC = vec4(rgb * a, a);
  if ((flags & 2u) != 0u) {              // outline: rim fills smoothly under the AA edge
    float rim = step(0.3, near) * (1.0 - body.a) * vHalo.a;
    outC = vec4(outC.rgb + vHalo.rgb * rim, outC.a + rim);
  }
  // dissolve's burning edge rides the halo slot's colour
  outColor = vec4(outC.rgb + vHalo.rgb * edge * body.a, outC.a);
}
`,Cl=class{data;count=0;capacity;filter;uniformData=new Float32Array(4);gl;program=null;vao=null;instances;uViewLoc=null;texture=null;constructor(t,e={}){this.capacity=e.capacity??2048,this.filter=e.filter==="nearest"?"nearest":"linear",this.data=new Float32Array(this.capacity*Ji),this.rebuild(t)}rebuild(t){this.gl=t,this.program=et(t,_l(),Rl(),"GlFxBatch"),this.uViewLoc=this.program?t.getUniformLocation(this.program,"uView"):null,this.instances=new st(t),this.vao=null,this.texture=null}setTexture(t){this.texture=t}begin(t,e,s,i){this.count=0,this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i}push(t,e,s,i,a,r,o,n,l,c,h,f,u,p){this.count===this.capacity&&this.grow();let d=0,m=0,v=[0,0,0,0];l.outline&&(d|=Zf,m=Math.max(m,l.outline.size??2),v=B(l.outline.color??ad)),l.blur&&(d|=Jf,m=Math.max(m,l.blur.size??4)),l.pixelate?d|=Qf:l.glitch?d|=ed:l.wobble&&(d|=td);let g=0,y=0,T=0;l.reveal?(d|=id,y=Math.max(1e-4,Math.min(1,l.reveal.t))*(l.reveal.invert?-1:1)):l.dissolve&&(d|=sd,g=Math.max(0,Math.min(1,l.dissolve.t)),T=l.dissolve.seed??0,l.outline||(v=B(l.dissolve.color??rd)));let w=new Float32Array(16);if(l.flash||l.tint){let S=l.flash?l.flash.amount??1:l.tint.amount??.4,A=l.flash;A?.duration&&A._left!==void 0&&(S*=Math.max(0,A._left/A.duration)),S=Math.min(1,Math.max(0,S));let _=l.flash?void 0:l.tint.colors,R=B(l.flash?.color??l.tint?.color??"#ffffff");for(let C=0;C<4;C++){let D=_?B(_[C]):R;w[C*4]=D[0],w[C*4+1]=D[1],w[C*4+2]=D[2],w[C*4+3]=S*D[3]}}let E=(a.u1-a.u0)*(m/Math.max(1,s)),z=(a.v1-a.v0)*(m/Math.max(1,i)),P=a.u0-E,k=a.u1+E;if(o){let S=P;P=k,k=S}let M=this.count*Ji,x=this.data;x[M]=t-m,x[M+1]=e-m,x[M+2]=s+m*2,x[M+3]=i+m*2,x[M+4]=r,x[M+5]=d,x[M+6]=n/Ct,x[M+7]=c,x[M+8]=h,x[M+9]=f,x[M+10]=u,x[M+11]=p,x[M+12]=P,x[M+13]=a.v0-z,x[M+14]=k,x[M+15]=a.v1+z,x[M+16]=a.u0,x[M+17]=a.v0,x[M+18]=a.u1,x[M+19]=a.v1,x[M+20]=v[0],x[M+21]=v[1],x[M+22]=v[2],x[M+23]=v[3],x[M+24]=E||(a.u1-a.u0)*.05,x[M+25]=z||(a.v1-a.v0)*.05,x[M+26]=g,x[M+27]=y,x[M+28]=l.pixelate?Math.max(2,s/Math.max(1,l.pixelate.size??4)):0,x[M+29]=l.wobble?(a.u1-a.u0)*((l.wobble.size??3)/Math.max(1,s)):0,x[M+30]=l.glitch?(l.glitch.amount??6)/Math.max(1,s):0,x[M+31]=T,x.set(w,M+32),this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*Ji);t.set(this.data),this.data=t}flush(t){let e=this.gl;if(this.count===0||!this.program||!this.texture)return 0;e.useProgram(this.program),e.uniform4fv(this.uViewLoc,this.uniformData),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),this.instances.upload(this.data,this.count*Ji),at(e,0,12),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.texture);let s=this.filter==="nearest"?e.NEAREST:e.LINEAR;return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,s),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!1),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,this.count),e.bindVertexArray(null),this.count}},od={wave:1,sway:2,flip:3,jelly:4},nd=16,Ws=24,ld=Ws*Ws*6,Qi=20,Ll=(t=[])=>Z+`
const float SEGS = ${Ws}.0;
const float TAU = 6.28318530718;
layout(location=0) in vec4 iPosSize;
layout(location=1) in vec4 iMisc;    // rot, kind, flipX, z01
layout(location=2) in vec4 iColor;
layout(location=3) in vec4 iUv;      // atlas rect
layout(location=4) in vec4 iDeform;  // amount, speed, phase, 0
uniform vec4 uView;                  // world rect: x, y, w, h
uniform float uTime;
out vec2 vT01;
out vec4 vColor;
out vec4 vUvRect;
out float vShade;
void main() {
  // cell + corner from the flat index; offsets packed as bit tables.
  uint vi = uint(gl_VertexID);
  uint corner = vi % 6u;
  uint cell = vi / 6u;
  float cx = float(cell % ${Ws}u);
  float cy = float(cell / ${Ws}u);
  vec2 o = vec2(float((0x1Au >> corner) & 1u), float((0x34u >> corner) & 1u));
  vec2 uvn = vec2((cx + o.x) / SEGS, (cy + o.y) / SEGS);    // 0..1 across the sprite

  vec2 size = iPosSize.zw;
  uint kind = uint(iMisc.y);
  float amount = iDeform.x;
  float t = iDeform.z + iDeform.y * uTime * TAU;            // phase + speed\xB7time
  vec2 p = (uvn - 0.5) * size;                              // centred, world units
  float shade = 1.0;

  if (kind == 1u) {                                         // wave \u2014 cloth ripple
    float k = uvn.x;                                        // anchored left edge
    float ph = uvn.x * 2.5 * TAU * 0.5 - t;
    p.y += sin(ph) * amount * k;
    shade = 1.0 - cos(ph) * 0.22 * k;                       // slope-lit folds
  } else if (kind == 2u) {                                  // sway \u2014 pendulum bend
    float k = 1.0 - uvn.y;                                  // anchored bottom
    p.x += sin(t) * amount * k * k;
  } else if (kind == 3u) {                                  // flip \u2014 fake-3D card
    float c = cos(t);
    float s = sin(t);
    p.x = p.x * c;
    p.y = p.y * (1.0 + (uvn.x - 0.5) * s * 0.55);           // perspective taper
    shade = 0.72 + 0.28 * abs(c);                           // edge-on darkening
  } else if (kind == 4u) {                                  // jelly \u2014 squash wobble
    float sq = sin(t) * amount;
    p.x *= 1.0 + sq * (1.0 - uvn.y);                        // top wobbles most
    float bottom = 0.5 * size.y;
    p.y = (p.y - bottom) * (1.0 - sq * 0.8) + bottom;       // volume-ish preserve
    p.x += sin(t * 2.0 + uvn.y * TAU * 0.5) * amount * size.x * 0.06 * (1.0 - uvn.y);
  }${t.map(e=>`
  else if (kind == ${e.id}u) {
${e.glsl}
  }`).join("")}

  float sn = sin(iMisc.x);
  float cn = cos(iMisc.x);
  vec2 centre = iPosSize.xy + size * 0.5;
  vec2 world = centre + vec2(p.x * cn - p.y * sn, p.x * sn + p.y * cn);
  vec2 ndc = (world - uView.xy) / uView.zw * 2.0 - 1.0;

  float ux = uvn.x;
  if (iMisc.z > 0.5) { ux = 1.0 - ux; }                     // flipX
  gl_Position = vec4(ndc.x, -ndc.y, (1.0 - iMisc.w) * 2.0 - 1.0, 1.0);
  vT01 = vec2(ux, uvn.y);
  vUvRect = iUv;
  vColor = iColor;
  vShade = shade;
}
`,Fl=t=>j+`
#define BLOCKY ${t?1:0}
in vec2 vT01;
in vec4 vColor;
in vec4 vUvRect;
in float vShade;
uniform sampler2D uTex;
out vec4 outColor;
void main() {
  vec2 texRes = vec2(textureSize(uTex, 0));
  vec2 ht = 0.5 / texRes;
  vec2 lo = vUvRect.xy - ht;
  vec2 hi = vUvRect.zw + ht;
  vec2 uv = clamp(vec2(mix(lo.x, hi.x, vT01.x), mix(lo.y, hi.y, vT01.y)), vUvRect.xy, vUvRect.zw);
#if BLOCKY
  vec2 cont = vT01 * (hi - lo) * texRes;
  vec2 dd = max(vec2(
    length(vec2(dFdx(cont.x), dFdy(cont.x))),
    length(vec2(dFdx(cont.y), dFdy(cont.y)))), vec2(1e-6));
  vec2 tc = uv * texRes;
  vec2 seam = floor(tc + 0.5);
  vec2 snapped = clamp((tc - seam) / dd + seam, seam - 0.5, seam + 0.5);
  uv = clamp(snapped / texRes, vUvRect.xy, vUvRect.zw);
#endif
  vec4 base = texture(uTex, uv);
  vec4 color = vec4(base.rgb * vColor.rgb * vShade, base.a * vColor.a);
  outColor = vec4(color.rgb * color.a, color.a);            // premultiplied
}
`,Dl=class{data;count=0;capacity=256;blocky;filter;uniformData=new Float32Array(4);time=0;kinds={...od};customs=[];warnedDefs=new Set;gl;program=null;vao=null;instances;uViewLoc=null;uTimeLoc=null;texture=null;constructor(t,e={}){this.blocky=e.blocky??!1,this.filter=this.blocky?"linear":e.filter==="nearest"?"nearest":"linear",this.data=new Float32Array(this.capacity*Qi),this.rebuild(t)}rebuild(t){this.gl=t,this.instances=new st(t),this.vao=null,this.texture=null,this.makeProgram()}makeProgram(){let t=this.gl,e=this.customs.filter(s=>s.def.glsl).map(s=>({id:s.id,glsl:s.def.glsl}));this.program=et(t,Ll(e),Fl(this.blocky),"GlGridBatch"),this.uViewLoc=this.program?t.getUniformLocation(this.program,"uView"):null,this.uTimeLoc=this.program?t.getUniformLocation(this.program,"uTime"):null}register(t){let e=this.customs.find(s=>s.def.name===t.name);if(e)e.def=t;else{let s=nd+this.customs.length;this.customs.push({id:s,def:t}),this.kinds[t.name]=s}!t.glsl&&!this.warnedDefs.has(t.name)&&(this.warnedDefs.add(t.name),console.warn(`Phaser AE: deformer '${t.name}' has no GLSL twin (DeformDef.glsl) \u2014 rendered undeformed on the WebGL fallback.`)),this.makeProgram()}setTexture(t){this.texture=t}begin(t,e,s,i,a){this.count=0,this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i,this.time=a}push(t,e,s,i,a,r,o,n,l,c,h,f,u){this.count===this.capacity&&this.grow();let p=this.count*Qi,d=this.data;d[p]=t,d[p+1]=e,d[p+2]=s,d[p+3]=i,d[p+4]=r,d[p+5]=this.kinds[l.kind]??0,d[p+6]=o?1:0,d[p+7]=n/Ct,d[p+8]=c,d[p+9]=h,d[p+10]=f,d[p+11]=u,d[p+12]=a.u0,d[p+13]=a.v0,d[p+14]=a.u1,d[p+15]=a.v1,d[p+16]=l.amount??8,d[p+17]=l.speed??1,d[p+18]=l.phase??0,d[p+19]=0,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*Qi);t.set(this.data),this.data=t}flush(t){let e=this.gl;if(this.count===0||!this.program||!this.texture)return 0;e.useProgram(this.program),e.uniform4fv(this.uViewLoc,this.uniformData),e.uniform1f(this.uTimeLoc,this.time),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),this.instances.upload(this.data,this.count*Qi),at(e,0,5),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.texture);let s=this.filter==="nearest"?e.NEAREST:e.LINEAR;return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,s),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!1),e.drawArraysInstanced(e.TRIANGLES,0,ld,this.count),e.bindVertexArray(null),this.count}};Pr=(t=!1)=>Z+`
#define STAMP ${t?1:0}
// seg:   ax, ay, bx, by                  (shape-local endpoints)
// style: coreHalf, stampHalf, z, shapeIdx (world units; z 0..1)
// extra: dash period, glow intensity, capped (width >= 1), 0
// c0/c1: rgba at endpoint a / endpoint b (gradient along the line)
layout(location=0) in vec4 iSeg;
layout(location=1) in vec4 iStyle;
layout(location=2) in vec4 iExtra;
layout(location=3) in vec4 iC0;
layout(location=4) in vec4 iC1;
uniform vec4 uView;
// Transform slot: texel 2i = x, y, rot, scale; texel 2i+1 = alphaMul,
// glowMul, 0, 0. Slot 0 is the identity \u2014 immediate segments live there.
uniform highp sampler2D uXf;
out vec2 vLocal;        // capsule space: along (world u), across
out float vLen;
out vec2 vWidth;        // coreHalf, stampHalf
out vec4 vC0;
out vec4 vC1;
out vec2 vExtra;        // dash, glow (already \xD7 glowMul)
out float vCapped;      // 1 = round caps; 0 = hairline flat cut
void main() {
  int slot = int(iStyle.w + 0.5);
  vec4 tp = texelFetch(uXf, ivec2(slot * 2, 0), 0);
  vec4 tm = texelFetch(uXf, ivec2(slot * 2 + 1, 0), 0);
  // Shape transform: scale, rotate, translate the endpoints.
  float cr = cos(tp.z);
  float sr = sin(tp.z);
  float s = tp.w;
  vec2 a = tp.xy + vec2((iSeg.x * cr - iSeg.y * sr) * s, (iSeg.x * sr + iSeg.y * cr) * s);
  vec2 b = tp.xy + vec2((iSeg.z * cr - iSeg.w * sr) * s, (iSeg.z * sr + iSeg.w * cr) * s);
  vec2 ab = b - a;
  float len = max(1e-5, length(ab));
  vec2 dir = ab / len;
  vec2 n = vec2(-dir.y, dir.x);
  // The quad covers the core (or the stamp width) + AA margin + round caps.
#if STAMP
  float reach = iStyle.y + 2.0;
#else
  float reach = iStyle.x + 2.0;
#endif
  vec2 c01 = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  float along = mix(-reach, len + reach, c01.x);
  float across = (c01.y - 0.5) * 2.0 * reach;
  vec2 world = a + dir * along + n * across;
  vec2 ndc = (world - uView.xy) / uView.zw * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, (1.0 - iStyle.z) * 2.0 - 1.0, 1.0);
  vLocal = vec2(along, across);
  vLen = len;
  vWidth = vec2(iStyle.x, iStyle.y);
  vC0 = vec4(iC0.rgb, iC0.a * tm.x);
  vC1 = vec4(iC1.rgb, iC1.a * tm.x);
  vExtra = vec2(iExtra.x, iExtra.y * tm.y);
  vCapped = iExtra.z;
}
`,zr=(t=!1)=>j+`
#define STAMP ${t?1:0}
in vec2 vLocal;
in float vLen;
in vec2 vWidth;
in vec4 vC0;
in vec4 vC1;
in vec2 vExtra;
in float vCapped;
out vec4 outColor;
void main() {
  // Capsule SDF in local space: distance to the segment [0, len] on the axis.
  vec2 q = vec2(vLocal.x - clamp(vLocal.x, 0.0, vLen), vLocal.y);
  float d = length(q);
  float aa = max(fwidth(d), 1e-4);
#if !STAMP
  // Hairline mode (scene only): cut flat at the endpoints \u2014 see the JOINTS
  // note in vector.ts. The glow stamp keeps its soft caps (MAX blend absorbs
  // them).
  if (vCapped < 0.5 && (vLocal.x < 0.0 || vLocal.x > vLen)) { discard; }
#endif
  float tt = clamp(vLocal.x / vLen, 0.0, 1.0);
  vec4 col = mix(vC0, vC1, tt);
  // Dash: a smooth on/off gate along the axis (period in world units, half
  // duty).
  float gate = 1.0;
  if (vExtra.x > 0.0) {
    float ph = fract(vLocal.x / vExtra.x);
    float waa = aa / vExtra.x;
    gate = 1.0 - smoothstep(0.5 - waa, 0.5 + waa, abs(ph - 0.5) * 2.0);
  }
#if STAMP
  // The glow-pass stamp: a SOFT tinted core (triangle falloff to the stamp
  // width), brightness = glow \xD7 the shape's live glowMul; the shared
  // half-res gaussian blur turns this into the phosphor halo.
  float soft = (1.0 - smoothstep(0.0, max(vWidth.y, 1e-4), d)) * gate;
  float g = soft * col.a * vExtra.y;
  outColor = vec4(col.rgb * g, g);             // MAX-blended in the target
#else
  // The scene line: a crisp AA core, nothing else \u2014 glow 0 IS this look.
  float core = (1.0 - smoothstep(vWidth.x - aa, vWidth.x + aa, d)) * gate;
  float aCore = core * col.a;
  outColor = vec4(col.rgb * aCore, aCore);     // premultiplied out
#endif
}
`,Bl=class{dirty=!1;glowSize=0;shapes=[];fragments=[];rng=Math.random;staticData=new Float32Array(1024*20);staticCount=0;dynData=new Float32Array(1024*20);dynCount=0;dynGlow=0;xformData=new Float32Array(256*8);uniformData=new Float32Array(4);gl;program=null;stampProgram=null;uViewLoc=null;uViewLocStamp=null;vao=null;staticVbo=null;staticVboBytes=0;dynBuf;dynVbo=null;xfTex=null;xfTexWidth=0;constructor(t){this.rebuild(t)}get counts(){let t=this.dynCount;for(let e of this.shapes)e.dead||(t+=e.segs.length);return t+=this.fragments.length,{shapes:this.shapes.filter(e=>!e.dead).length,fragments:this.fragments.length,segments:t}}shape(t,e={}){let s=new Ni(this,t,e);return this.shapes.push(s),this.dirty=!0,s}seg(t,e,s,i,a={}){let r=gl(a);r.glow>0&&(this.dynGlow=Math.max(this.dynGlow,r.stampHalf)),this.pushDyn(t,e,s,i,r,0)}poly(t,e={},s=!1){let i=gl(e);i.glow>0&&(this.dynGlow=Math.max(this.dynGlow,i.stampHalf));for(let[a,r]of Ue(t,s))this.pushDyn(a.x,a.y,r.x,r.y,i,0)}setRng(t){this.rng=t}shatterShape(t,e){if(t.dead)return;let s=Math.cos(t.rot),i=Math.sin(t.rot),a=t.scale,r=o=>({x:t.x+(o.x*s-o.y*i)*a,y:t.y+(o.x*i+o.y*s)*a});for(let o of t.segs){let n=r(o[0]),l=r(o[1]),c={x:(n.x+l.x)/2,y:(n.y+l.y)/2},h=c.x-t.x,f=c.y-t.y,u=Math.hypot(h,f)||1,p=Vi(c.x,c.y,h/u,f/u,e,this.rng);p.seg=[{x:n.x-c.x,y:n.y-c.y},{x:l.x-c.x,y:l.y-c.y}],p.style=t.style,p.drag=e.drag??.4,p.glowMul=t.glowMul,this.fragments.push(p)}t.kill()}update(t){let e=!1;for(let s=this.fragments.length-1;s>=0;s--)Ui(this.fragments[s],t,this.fragments[s].drag)||(this.fragments.splice(s,1),e=!0);e&&(this.dirty=!0)}begin(t,e,s,i){this.dynCount=0,this.dynGlow=0,this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i}prepare(){let t=this.gl;this.dirty&&(this.shapes=this.shapes.filter(o=>!o.dead),this.repackStatic(),this.dirty=!1);let e=1+this.shapes.length+this.fragments.length;e*8>this.xformData.length&&(this.xformData=new Float32Array(yl(e)*8));let s=this.xformData;s[0]=0,s[1]=0,s[2]=0,s[3]=1,s[4]=1,s[5]=1,s[6]=0,s[7]=0;let i=1;for(let o of this.shapes){let n=i*8;s[n]=o.x,s[n+1]=o.y,s[n+2]=o.rot,s[n+3]=o.scale,s[n+4]=o.alpha,s[n+5]=o.glowMul,s[n+6]=0,s[n+7]=0,i++}for(let o of this.fragments){let n=i*8;s[n]=o.x,s[n+1]=o.y,s[n+2]=o.rot,s[n+3]=o.scale,s[n+4]=Oi(o.age,o.life),s[n+5]=o.glowMul,s[n+6]=0,s[n+7]=0,i++}let a=this.xformData.length/4;this.xfTex||(this.xfTex=t.createTexture(),this.xfTexWidth=0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.xfTex),this.xfTexWidth!==a?(t.texImage2D(t.TEXTURE_2D,0,t.RGBA32F,a,1,0,t.RGBA,t.FLOAT,this.xformData),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.xfTexWidth=a):t.texSubImage2D(t.TEXTURE_2D,0,0,0,e*2,1,t.RGBA,t.FLOAT,this.xformData,0),this.dynCount>0&&(this.dynVbo=this.dynBuf.upload(this.dynData,this.dynCount*20));let r=0;for(let o of this.shapes)o.style.glow>0&&o.glowMul>0&&(r=Math.max(r,o.style.stampHalf*Math.min(2,o.glowMul)));for(let o of this.fragments)o.style.glow>0&&o.glowMul>0&&(r=Math.max(r,o.style.stampHalf*Math.min(2,o.glowMul)));this.dynGlow>0&&(r=Math.max(r,this.dynGlow)),this.glowSize=r}draw(t){this.drawWith(this.program,this.uViewLoc,!1)}stampGlow(t){this.drawWith(this.stampProgram,this.uViewLocStamp,!0)}drawWith(t,e,s){let i=this.gl;!t||this.staticCount===0&&this.dynCount===0||(i.useProgram(t),i.uniform4fv(e,this.uniformData),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.xfTex),this.vao||(this.vao=i.createVertexArray()),i.bindVertexArray(this.vao),i.enable(i.BLEND),s?(i.blendEquation(i.MAX),i.blendFunc(i.ONE,i.ONE),i.disable(i.DEPTH_TEST),i.depthMask(!1)):(i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.enable(i.DEPTH_TEST),i.depthFunc(i.LEQUAL),i.depthMask(!1)),this.staticCount>0&&this.staticVbo&&(i.bindBuffer(i.ARRAY_BUFFER,this.staticVbo),at(i,0,5),i.drawArraysInstanced(i.TRIANGLE_STRIP,0,4,this.staticCount)),this.dynCount>0&&this.dynVbo&&(i.bindBuffer(i.ARRAY_BUFFER,this.dynVbo),at(i,0,5),i.drawArraysInstanced(i.TRIANGLE_STRIP,0,4,this.dynCount)),s&&i.blendEquation(i.FUNC_ADD),i.bindVertexArray(null))}clear(){this.shapes=[],this.fragments=[],this.dirty=!0}rebuild(t){this.gl=t,this.program=et(t,Pr(!1),zr(!1),"GlVectorLayer"),this.stampProgram=et(t,Pr(!0),zr(!0),"GlVectorLayer stamp"),this.uViewLoc=this.program?t.getUniformLocation(this.program,"uView"):null,this.uViewLocStamp=this.stampProgram?t.getUniformLocation(this.stampProgram,"uView"):null,this.dynBuf=new st(t),this.dynVbo=null,this.vao=null,this.staticVbo=null,this.staticVboBytes=0,this.xfTex=null,this.xfTexWidth=0,this.dirty=!0}pushDyn(t,e,s,i,a,r){if((this.dynCount+1)*20>this.dynData.length){let o=new Float32Array(this.dynData.length*2);o.set(this.dynData),this.dynData=o}Er(this.dynData,this.dynCount*20,t,e,s,i,a,r),this.dynCount++}repackStatic(){let t=this.gl,e=0;for(let a of this.shapes)e+=a.segs.length;e+=this.fragments.length,e*20>this.staticData.length&&(this.staticData=new Float32Array(yl(e)*20));let s=0,i=1;for(let a of this.shapes){for(let[r,o]of a.segs)Er(this.staticData,s*20,r.x,r.y,o.x,o.y,a.style,i),s++;i++}for(let a of this.fragments)Er(this.staticData,s*20,a.seg[0].x,a.seg[0].y,a.seg[1].x,a.seg[1].y,a.style,i),s++,i++;this.staticCount=s,s>0&&(this.staticVbo||(this.staticVbo=t.createBuffer(),this.staticVboBytes=0),t.bindBuffer(t.ARRAY_BUFFER,this.staticVbo),this.staticData.byteLength>this.staticVboBytes&&(t.bufferData(t.ARRAY_BUFFER,this.staticData.byteLength,t.DYNAMIC_DRAW),this.staticVboBytes=this.staticData.byteLength),t.bufferSubData(t.ARRAY_BUFFER,0,this.staticData,0,s*20))}};ta=16,Il=()=>Z+`
layout(location=0) in vec4 iPosSize;
layout(location=1) in vec4 iMisc;   // rot, flipX, _, _
layout(location=2) in vec4 iColor;
layout(location=3) in vec4 iUv;
uniform vec4 uView;
out vec2 vUv;
out vec4 vColor;
void main() {
  vec2 c01 = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 centre = iPosSize.xy + iPosSize.zw * 0.5;
  vec2 off = (c01 - 0.5) * iPosSize.zw;
  float sn = sin(iMisc.x);
  float cn = cos(iMisc.x);
  vec2 world = centre + vec2(off.x * cn - off.y * sn, off.x * sn + off.y * cn);
  vec2 ndc = (world - uView.xy) / uView.zw * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  float ux = c01.x;
  if (iMisc.y > 0.5) { ux = 1.0 - ux; }
  vUv = vec2(mix(iUv.x, iUv.z, ux), mix(iUv.y, iUv.w, c01.y));
  vColor = iColor;
}
`,Gl=()=>j+`
in vec2 vUv;
in vec4 vColor;
uniform sampler2D uTex;
out vec4 outColor;
void main() {
  float a = texture(uTex, vUv).a * vColor.a;
  outColor = vec4(vColor.rgb * a, a);   // tinted silhouette, additive-summed
}
`,Ar=()=>Z+`
out vec2 vUv;
void main() {
  float x = float((gl_VertexID << 1) & 2);
  float y = float(gl_VertexID & 2);
  gl_Position = vec4(x * 2.0 - 1.0, y * 2.0 - 1.0, 0.0, 1.0);
  vUv = vec2(x, y);
}
`,Vl=()=>j+`
in vec2 vUv;
uniform vec2 uDir;    // step (texel * spread * axis)
uniform sampler2D uSrc;
out vec4 outColor;
const float W[7] = float[7](0.199, 0.176, 0.121, 0.065, 0.0275, 0.009, 0.0022);
void main() {
  vec4 acc = texture(uSrc, vUv) * W[0];
  for (int i = 1; i < 7; i++) {
    vec2 o = uDir * float(i);
    acc += texture(uSrc, clamp(vUv + o, vec2(0.0), vec2(1.0))) * W[i];
    acc += texture(uSrc, clamp(vUv - o, vec2(0.0), vec2(1.0))) * W[i];
  }
  outColor = acc;
}
`,Ul=()=>j+`
in vec2 vUv;
uniform float uStrength;
uniform sampler2D uSrc;
out vec4 outColor;
void main() {
  vec4 g = texture(uSrc, vUv);
  outColor = vec4(g.rgb * uStrength, 0.0);   // additive: pure light
}
`,Ol=class{data=new Float32Array(256*ta);count=0;capacity=256;maxSize=0;extraActive=!1;view=new Float32Array(4);gl;stampProgram=null;blurProgram=null;compProgram=null;uViewLoc=null;uDirLoc=null;uStrengthLoc=null;vao=null;instances;targets=null;targetW=0;targetH=0;atlasTexture=null;constructor(t){this.rebuild(t)}get active(){return this.count>0||this.extraActive}wake(t){this.extraActive=!0,this.maxSize=Math.max(this.maxSize,t)}begin(t,e,s,i){this.count=0,this.maxSize=0,this.extraActive=!1,this.view[0]=t,this.view[1]=e,this.view[2]=s,this.view[3]=i}stamp(t,e,s,i,a,r,o,n,l,c,h,f){if(this.count===this.capacity){this.capacity*=2;let d=new Float32Array(this.capacity*ta);d.set(this.data),this.data=d}let u=this.count*ta,p=this.data;p[u]=t,p[u+1]=e,p[u+2]=s,p[u+3]=i,p[u+4]=r,p[u+5]=o?1:0,p[u+6]=0,p[u+7]=0,p[u+8]=n,p[u+9]=l,p[u+10]=c,p[u+11]=h,p[u+12]=a.u0,p[u+13]=a.v0,p[u+14]=a.u1,p[u+15]=a.v1,this.count++,this.maxSize=Math.max(this.maxSize,f)}makeTarget(t,e){let s=this.gl,i=s.createTexture();s.bindTexture(s.TEXTURE_2D,i),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,t,e,0,s.RGBA,s.UNSIGNED_BYTE,null),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE);let a=s.createFramebuffer();return s.bindFramebuffer(s.FRAMEBUFFER,a),s.framebufferTexture2D(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,i,0),{fbo:a,tex:i}}render(t,e,s){let i=this.gl,a=this.count>0&&!!this.atlasTexture&&!!this.stampProgram;if(!a&&!this.extraActive)return;let r=Math.max(1,t>>1),o=Math.max(1,e>>1);if(!this.targets||this.targetW!==r||this.targetH!==o){if(this.targets)for(let c of this.targets)i.deleteFramebuffer(c.fbo),i.deleteTexture(c.tex);this.targets=[this.makeTarget(r,o),this.makeTarget(r,o)],this.targetW=r,this.targetH=o}let[n,l]=this.targets;if(i.bindFramebuffer(i.FRAMEBUFFER,n.fbo),i.viewport(0,0,r,o),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.disable(i.DEPTH_TEST),i.depthMask(!1),this.vao||(this.vao=i.createVertexArray()),a&&(i.useProgram(this.stampProgram),i.uniform4fv(this.uViewLoc,this.view),i.bindVertexArray(this.vao),this.instances.upload(this.data,this.count*ta),at(i,0,4),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.atlasTexture),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE),i.drawArraysInstanced(i.TRIANGLE_STRIP,0,4,this.count),i.bindVertexArray(null)),s?.(),i.blendEquation(i.FUNC_ADD),this.blurProgram){let c=Math.min(3,Math.max(.6,this.maxSize/10));i.useProgram(this.blurProgram),i.disable(i.BLEND),i.bindVertexArray(this.vao),i.activeTexture(i.TEXTURE0);for(let h=0;h<2;h++)this.blurTo(n,l,c/r,0),this.blurTo(l,n,0,c/o);i.bindVertexArray(null)}i.bindFramebuffer(i.FRAMEBUFFER,null),i.viewport(0,0,t,e)}blurTo(t,e,s,i){let a=this.gl;a.bindFramebuffer(a.FRAMEBUFFER,e.fbo),a.viewport(0,0,this.targetW,this.targetH),a.uniform2f(this.uDirLoc,s,i),a.bindTexture(a.TEXTURE_2D,t.tex),a.drawArrays(a.TRIANGLES,0,3)}composite(t){let e=this.gl;!this.count&&!this.extraActive||!this.targets||!this.compProgram||(e.useProgram(this.compProgram),e.uniform1f(this.uStrengthLoc,1.15),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.targets[0].tex),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.disable(e.DEPTH_TEST),e.depthMask(!1),e.drawArrays(e.TRIANGLES,0,3),e.bindVertexArray(null))}setTexture(t){this.atlasTexture=t}rebuild(t){this.gl=t,this.stampProgram=et(t,Il(),Gl(),"GlGlowPass stamp"),this.blurProgram=et(t,Ar(),Vl(),"GlGlowPass blur"),this.compProgram=et(t,Ar(),Ul(),"GlGlowPass composite"),this.uViewLoc=this.stampProgram?t.getUniformLocation(this.stampProgram,"uView"):null,this.uDirLoc=this.blurProgram?t.getUniformLocation(this.blurProgram,"uDir"):null,this.uStrengthLoc=this.compProgram?t.getUniformLocation(this.compProgram,"uStrength"):null,this.instances=new st(t),this.vao=null,this.targets=null,this.targetW=0,this.targetH=0,this.atlasTexture=null}},Nl={__present:`
    color = tex(uv);`,pixelate:`
    float px = max(1.0, size);
    vec2 centre = px * floor(uv * u.res.xy / px) + px * 0.5;
    color = tex(centre / u.res.xy) * 0.4
      + tex((centre + px * vec2(-0.5, -0.5)) / u.res.xy) * 0.15
      + tex((centre + px * vec2( 0.5, -0.5)) / u.res.xy) * 0.15
      + tex((centre + px * vec2( 0.5,  0.5)) / u.res.xy) * 0.15
      + tex((centre + px * vec2(-0.5,  0.5)) / u.res.xy) * 0.15;`,vignette:`
    vec2 c = uv * 2.0 - 1.0;
    color = vec4(color.rgb * (1.0 - strength * dot(c, c) * 0.7), color.a);`,bloom:`
    vec3 glow = vec3(0.0);
    float wsum = 0.0;
    for (int ring = 1; ring <= 2; ring++) {
      vec2 rad = float(ring) * radius * texel;
      float w = exp(-float(ring * ring) * 0.28);
      for (int k = 0; k < 8; k++) {
        float ang = (float(k) + float(ring) * 0.5) * 0.7853982;   // 2pi/8, ring-staggered
        vec3 s = tex(uv + vec2(cos(ang), sin(ang)) * rad).rgb;
        glow += max(vec3(0.0), s - vec3(threshold)) * w;
        wsum += w;
      }
    }
    color = vec4(color.rgb + glow / wsum * strength * 2.0, color.a);`,crt:`
    vec2 c = uv * 2.0 - 1.0;
    float r2 = dot(c, c);
    vec2 cuv = (c * (1.0 + curve * r2) + 1.0) * 0.5;
    color = tex(cuv);
    float sl = 1.0 - scan * (0.5 + 0.5 * sin(cuv.y * u.res.y * 3.14159));
    vec3 rgb = color.rgb * sl * (1.0 - vig * r2);
    float inside = step(0.0, cuv.x) * step(cuv.x, 1.0) * step(0.0, cuv.y) * step(cuv.y, 1.0);
    color = vec4(rgb * inside, color.a);`,scanlines:`
    float row = floor(uv.y * u.res.y / max(1.0, size));
    float k = 1.0 - strength * mod(row, 2.0);
    color = vec4(color.rgb * k, color.a);`,posterize:`
    float n = max(2.0, levels);
    color = vec4(floor(color.rgb * n + vec3(0.5)) / n, color.a);`,grayscale:`
    float g = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    color = vec4(mix(color.rgb, vec3(g), clamp(amount, 0.0, 1.0)), color.a);`,wave:`
    vec2 w = vec2(sin(uv.y * freq + time * speed), cos(uv.x * freq * 0.8 + time * speed)) * amp;
    color = tex(uv + w);`,chroma:`
    vec2 off = uv - vec2(0.5);
    vec2 d = off * (0.5 + dot(off, off) * 3.0) * shift * texel;
    color = vec4(tex(uv + d).r, color.g, tex(uv - d).b, color.a);`},ea=Z+`
out vec2 vUv;
void main() {
  float x = float((gl_VertexID << 1) & 2);
  float y = float(gl_VertexID & 2);
  gl_Position = vec4(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  vUv = vec2(x, y);
}
`;Xl=class{gl;handles=[];programs=new Map;warned=new Set;targets=null;depth=null;width=0;height=0;constructor(t){this.gl=t}snippetFor(t){return Nl[t.name]??t.glsl}runnable(t){return this.snippetFor(t)!==void 0}get active(){return this.handles.some(t=>this.runnable(t.def))}add(t,e){let s=typeof t=="string"?fs[t]??er[t]:t;if(!s)throw new Error(`Unknown post effect '${String(t)}'`);!this.runnable(s)&&!this.warned.has(s.name)&&(this.warned.add(s.name),console.warn(`Phaser AE: post effect '${s.name}' has no GLSL port \u2014 skipped on the WebGL fallback.`));let i=new Float32Array(12),a=Oe(s);Object.keys(s.params??{}).forEach((o,n)=>{i[4+n]=e?.[o]??a[n]});let r=new Xi(s,i,this);return this.handles.push(r),r}drop(t){this.handles=this.handles.filter(e=>e!==t)}clear(){this.handles.length=0}sceneTarget(t,e){let s=this.gl;if(!this.targets||this.width!==t||this.height!==e){this.destroyTargets(),this.width=t,this.height=e;let i=a=>{let r=s.createTexture();s.bindTexture(s.TEXTURE_2D,r),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,t,e,0,s.RGBA,s.UNSIGNED_BYTE,null),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE);let o=s.createFramebuffer();return s.bindFramebuffer(s.FRAMEBUFFER,o),s.framebufferTexture2D(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,r,0),a&&(this.depth=s.createTexture(),s.bindTexture(s.TEXTURE_2D,this.depth),s.texImage2D(s.TEXTURE_2D,0,s.DEPTH_COMPONENT24,t,e,0,s.DEPTH_COMPONENT,s.UNSIGNED_INT,null),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,this.depth,0)),{fbo:o,tex:r}};this.targets=[i(!0),i(!1)]}s.bindFramebuffer(s.FRAMEBUFFER,this.targets[0].fbo)}get scene(){return this.targets&&this.depth?{fbo:this.targets[0].fbo,depthTex:this.depth,width:this.width,height:this.height}:null}blitToCanvas(){let t=this.gl;if(!this.targets)return;let e=this.programFor({name:"__present",code:"",params:{}});e.program&&(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.width,this.height),t.disable(t.DEPTH_TEST),t.depthMask(!1),t.disable(t.BLEND),t.bindVertexArray(null),t.useProgram(e.program),t.uniform4f(e.uRes,this.width,this.height,0,0),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.targets[0].tex),t.drawArrays(t.TRIANGLES,0,3))}run(t){let e=this.gl;if(!this.targets)return;let s=this.handles.filter(a=>this.runnable(a.def));if(s.length===0)return;e.disable(e.DEPTH_TEST),e.depthMask(!1),e.disable(e.BLEND),e.bindVertexArray(null),e.activeTexture(e.TEXTURE0),e.viewport(0,0,this.width,this.height);let i=0;s.forEach((a,r)=>{let o=this.programFor(a.def);if(!o.program)return;let n=r===s.length-1;e.bindFramebuffer(e.FRAMEBUFFER,n?null:this.targets[1-i].fbo),e.useProgram(o.program);let l=a.data;e.uniform4f(o.uRes,this.width,this.height,t,0),e.uniform4f(o.uP0,l[4],l[5],l[6],l[7]),e.uniform4f(o.uP1,l[8],l[9],l[10],l[11]),e.bindTexture(e.TEXTURE_2D,this.targets[i].tex),e.drawArrays(e.TRIANGLES,0,3),i=1-i})}rebuild(t){this.gl=t,this.programs.clear(),this.targets=null,this.depth=null,this.width=0,this.height=0}programFor(t){let e=this.programs.get(t.name);if(e)return e;let s=this.gl,i=et(s,ea,Wl(t,this.snippetFor(t)),`post '${t.name}'`);return e={program:i,uRes:i&&s.getUniformLocation(i,"uRes"),uP0:i&&s.getUniformLocation(i,"uP0"),uP1:i&&s.getUniformLocation(i,"uP1")},i&&(s.useProgram(i),s.uniform1i(s.getUniformLocation(i,"uSrc"),0)),this.programs.set(t.name,e),e}destroyTargets(){let t=this.gl;if(this.targets){for(let e of this.targets)t.deleteFramebuffer(e.fbo),t.deleteTexture(e.tex);this.targets=null}this.depth&&(t.deleteTexture(this.depth),this.depth=null)}},kr={sky:`
    color = vec4(mix(c0.rgb, c1.rgb, pow(clamp(uv.y, 0.0, 1.0), max(curve, 0.01))), 1.0);`,stars:`
    float acc = 0.0;
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      float cell = 26.0 - fl * 7.0;                       // nearer layers: sparser, bigger
      float par = 0.15 + fl * 0.25;                       // nearer layers drift more
      vec2 p = (px + view.xy * par + vec2(time * drift * (fl + 1.0) * 8.0, 0.0)) / cell;
      vec2 id = floor(p);
      float rnd = hash21(id + fl * 91.7);
      float keep = step(1.0 - 0.12 * density, rnd);       // a fraction of cells hold a star
      vec2 centre = vec2(hash21(id + 3.1), hash21(id + 7.7));
      float d = length(fract(p) - centre);
      float core = smoothstep(0.14 + 0.08 * fl, 0.0, d);
      // Twinkle's OWN hash \u2014 rnd spans too little post-threshold (see backdrop.ts).
      float twr = hash21(id + 13.7 + fl * 5.3);
      float tw = 0.9 + 0.1 * sin(time * (0.4 + twr * 1.2) * twinkle + twr * TAU * 7.0);
      float glint = step(0.72, twr) * pow(max(sin(time * (0.5 + twr * 1.3) * twinkle + twr * 47.0), 0.0), 24.0) * 0.7;
      acc += keep * core * (tw + glint) * (0.45 + 0.55 * rnd);
    }
    color = vec4(c0.rgb * acc, acc);`,aurora:`
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float wave = sin(uv.x * (4.0 + fi * 2.3) + time * speed * (0.35 + fi * 0.2) + fi * 2.1)
                 * (0.08 + 0.04 * fi);
      float band = 0.22 + fi * 0.15 + wave;
      float d = abs(uv.y - band);
      float glow = exp(-d * (26.0 - fi * 6.0)) * (0.8 - fi * 0.2);
      float sway = 0.5 + 0.5 * sin(uv.x * 3.0 - time * speed * 0.5 + fi);
      acc += mix(c0.rgb, c1.rgb, sway) * glow;
    }
    float a = clamp(acc.g * 1.4, 0.0, 1.0) * amount;
    color = vec4(acc * amount, a);`,nebula:`
    vec2 p = uv * scale + view.xy * 0.0004 + vec2(time * speed, 0.0);
    float n = fbm2(p);
    float m = fbm2(p * 1.8 + n * 2.2);
    float cloud = smoothstep(0.25, 0.85, n * 0.6 + m * 0.5);
    color = vec4(mix(c0.rgb, c1.rgb, m) * cloud + c0.rgb * 0.25, 1.0);`,sunset:`
    vec3 grad = mix(c0.rgb, c1.rgb * 0.55, pow(clamp(uv.y, 0.0, 1.0), 1.6));
    float ar = u.res.x / max(u.res.y, 1.0);
    float d = length(vec2((uv.x - 0.5) * ar, uv.y - sunY));
    float sun = smoothstep(sunSize, sunSize * 0.92, d);
    // haze bands slice the lower half of the disc
    float band = step(0.5, fract(uv.y * 70.0 + time * 0.4)) * step(sunY, uv.y);
    sun *= 1.0 - band * 0.85;
    float halo = exp(-d * 5.0) * 0.35;
    color = vec4(grad + c1.rgb * (sun + halo), 1.0);`};ql=j+`
uniform sampler2D uBg;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = vec4(textureLod(uBg, vUv, 0.0).rgb, 1.0);
}
`,Yl=class{gl;handles=[];programs=new Map;warned=new Set;warnedGpuTex=!1;bgProgram;bgTex=null;defaultTex=null;hasBg=!1;bgSource=null;constructor(t){this.gl=t}runnable(t){return(kr[t.name]??t.glsl)!==void 0}get active(){return this.hasBg||this.handles.some(t=>this.runnable(t.def))}setBackground(t){if(t&&typeof GPUTexture<"u"&&t instanceof GPUTexture){this.warnedGpuTex||(this.warnedGpuTex=!0,console.warn("Phaser AE: GPUTexture backdrop backgrounds are WebGPU-only \u2014 ignored on the WebGL fallback."));return}let e=this.gl;this.bgTex&&e.deleteTexture(this.bgTex),this.bgTex=null,this.bgSource=t??null,this.hasBg=!!this.bgSource,this.bgSource&&(this.bgTex=je(e,this.bgSource))}add(t,e){let s=typeof t=="string"?ds[t]??sr[t]:t;if(!s)throw new Error(`Unknown backdrop '${String(t)}'`);!this.runnable(s)&&!this.warned.has(s.name)&&(this.warned.add(s.name),console.warn(`Phaser AE: backdrop '${s.name}' has no GLSL twin (BackdropDef.glsl) \u2014 skipped on the WebGL fallback.`));let i=new Float32Array(24),a=Oe(s);Object.keys(s.params??{}).forEach((n,l)=>{i[8+l]=e?.[n]??a[l]});let r=Object.values(s.colors??{});i.set(B(r[0]??"#ffffff"),16),i.set(B(r[1]??"#ffffff"),20);let o=new Hi(s,i,this);return this.handles.push(o),o}drop(t){this.handles=this.handles.filter(e=>e!==t)}clear(){this.handles.length=0}frame(t,e,s,i){for(let a of this.handles){let r=a.data;r[0]=t,r[1]=e,r[2]=s,r[3]=this.hasBg?1:0,r[4]=i.x,r[5]=i.y,r[6]=i.w,r[7]=i.h}}draw(){let t=this.gl;if(this.active){t.disable(t.DEPTH_TEST),t.depthMask(!1),t.bindVertexArray(null),t.activeTexture(t.TEXTURE0),this.hasBg&&this.bgTex&&(this.bgProgram===void 0&&(this.bgProgram=et(t,ea,ql,"backdrop bg-blit"),this.bgProgram&&(t.useProgram(this.bgProgram),t.uniform1i(t.getUniformLocation(this.bgProgram,"uBg"),0))),this.bgProgram&&(t.disable(t.BLEND),t.useProgram(this.bgProgram),t.bindTexture(t.TEXTURE_2D,this.bgTex),t.drawArrays(t.TRIANGLES,0,3)));for(let e of this.handles){if(!this.runnable(e.def))continue;let s=this.programFor(e.def);if(!s.program)continue;t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(s.program);let i=e.data;t.uniform4f(s.uRes,i[0],i[1],i[2],i[3]),t.uniform4f(s.uView,i[4],i[5],i[6],i[7]),t.uniform4f(s.uP0,i[8],i[9],i[10],i[11]),t.uniform4f(s.uP1,i[12],i[13],i[14],i[15]),t.uniform4f(s.uC0,i[16],i[17],i[18],i[19]),t.uniform4f(s.uC1,i[20],i[21],i[22],i[23]),t.bindTexture(t.TEXTURE_2D,this.bgTex??this.ensureDefaultTex()),t.drawArrays(t.TRIANGLES,0,3)}}}rebuild(t){this.gl=t,this.programs.clear(),this.bgProgram=void 0,this.defaultTex=null,this.bgTex=null,this.bgSource&&(this.bgTex=je(t,this.bgSource)),this.hasBg=!!this.bgSource}programFor(t){let e=this.programs.get(t.name);if(e)return e;let s=this.gl,i=et(s,ea,Hl(t,kr[t.name]??t.glsl),`backdrop '${t.name}'`);return e={program:i,uRes:i&&s.getUniformLocation(i,"uRes"),uView:i&&s.getUniformLocation(i,"uView"),uP0:i&&s.getUniformLocation(i,"uP0"),uP1:i&&s.getUniformLocation(i,"uP1"),uC0:i&&s.getUniformLocation(i,"uC0"),uC1:i&&s.getUniformLocation(i,"uC1")},i&&(s.useProgram(i),s.uniform1i(s.getUniformLocation(i,"uBg"),0)),this.programs.set(t.name,e),e}ensureDefaultTex(){if(!this.defaultTex){let t=this.gl;this.defaultTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.defaultTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR)}return this.defaultTex}},Ns=16,xl=Ns*4,cd=(()=>{let e=[],s=Math.PI*(3-Math.sqrt(5));for(let i=0;i<12;i++){let a=Math.sqrt((i+.5)/12),r=i*s;e.push([Math.cos(r)*a,Math.sin(r)*a])}return e})(),hd=[[0,0]],jl=()=>Z+`
layout(location=0) in vec4 iTri;     // ax, ay, bx, by
layout(location=1) in vec4 iTriC;    // cx, cy, lightX, lightY
layout(location=2) in vec4 iParams;  // radius, intensity, coneCos, coneDir
layout(location=3) in vec4 iColor;   // r, g, b, falloffPow
uniform vec4 uView;                  // world rect mapped to the canvas: x, y, w, h
out vec2 vWorld;
out vec2 vLight;
out vec4 vParams;
out vec4 vColor;
void main() {
  vec2 p = iTriC.xy;                      // vertex 2 = the light centre
  if (gl_VertexID == 0) { p = iTri.xy; }  // vertex 0 = A
  else if (gl_VertexID == 1) { p = iTri.zw; } // vertex 1 = B
  vec2 ndc = (p - uView.xy) / uView.zw * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  vWorld = p;
  vLight = iTriC.zw;
  vParams = iParams;
  vColor = iColor;
}
`,$l=()=>j+`
in vec2 vWorld;
in vec2 vLight;
in vec4 vParams;
in vec4 vColor;
out vec4 outColor;
void main() {
  float dist = distance(vWorld, vLight);
  float radius = vParams.x;
  float atten = clamp(1.0 - dist / radius, 0.0, 1.0);
  atten = pow(atten, max(vColor.w, 0.25));
  float coneCos = vParams.z;
  if (coneCos > -1.5) {                   // spot: fade outside the cone
    float da = atan(vWorld.y - vLight.y, vWorld.x - vLight.x) - vParams.w;
    float cd = cos(da);
    atten = atten * smoothstep(coneCos, mix(coneCos, 1.0, 0.15), cd);
  }
  float b = atten * vParams.y;
  outColor = vec4(vColor.rgb * b, b);     // premultiplied \u2014 additive one/one
}
`,Kl=()=>Z+`
void main() {
  vec2 p = vec2(-1.0, -1.0);
  if (gl_VertexID == 1) { p = vec2(3.0, -1.0); }
  else if (gl_VertexID == 2) { p = vec2(-1.0, 3.0); }
  gl_Position = vec4(p, 0.0, 1.0);
}
`,Zl=()=>j+`
uniform vec4 uColor;
out vec4 outColor;
void main() { outColor = uColor; }
`,Jl=class{occluders=new Wi;lights=[];ambient=[1,1,1];visible=0;visibleShadow=0;data;count=0;capacity=4096;time=0;uniformData=new Float32Array(4);ambientData=new Float32Array(4);vx=0;vy=0;vw=0;vh=0;underTris=0;gl;program=null;ambientProgram=null;uViewLoc=null;uColorLoc=null;vao=null;instances;vbo=null;constructor(t){this.data=new Float32Array(this.capacity*Ns),this.rebuild(t)}rebuild(t){this.gl=t,this.program=et(t,jl(),$l(),"GlLights2d"),this.ambientProgram=et(t,Kl(),Zl(),"GlLights2d ambient"),this.uViewLoc=this.program?t.getUniformLocation(this.program,"uView"):null,this.uColorLoc=this.ambientProgram?t.getUniformLocation(this.ambientProgram,"uColor"):null,this.instances=new st(t),this.vao=null,this.vbo=null}makeLight(t,e,s,i,a){let r={type:t,x:e,y:s,radius:i.radius??a,intensity:i.intensity??1,color:i.color??[1,1,1],falloff:i.falloff??2,dir:i.dir??0,cone:i.cone??(t==="spot"?.9:0),flicker:i.flicker??0,flickerSpeed:i.flickerSpeed??1,phase:i.phase??0,layer:i.layer??"over",shadows:i.shadows??!1,softness:i.softness??6,on:!0};return this.lights.push(r),r}point(t,e,s={}){return this.makeLight("point",t,e,s,240)}spot(t,e,s={}){return this.makeLight("spot",t,e,s,360)}remove(t){let e=this.lights.indexOf(t);e>=0&&this.lights.splice(e,1)}clear(){this.lights.length=0}begin(t,e,s,i,a){this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i,this.vx=t,this.vy=e,this.vw=s,this.vh=i,this.time=a,this.occluders.setBounds(t,e,s,i),this.count=0}flicker(t){if(t.flicker<=0)return 1;let e=this.time*t.flickerSpeed,s=.5+.5*(Math.sin(e*11.3+t.phase)*.6+Math.sin(e*23.7+t.phase*1.7)*.4);return 1-t.flicker*(1-s)}pushTri(t,e,s,i,a,r,o,n,l,c,h,f,u,p){this.count>=this.capacity&&this.grow();let d=this.count*Ns,m=this.data;m[d]=t,m[d+1]=e,m[d+2]=s,m[d+3]=i,m[d+4]=a,m[d+5]=r,m[d+6]=o,m[d+7]=n,m[d+8]=l,m[d+9]=c,m[d+10]=h,m[d+11]=f,m[d+12]=u[0],m[d+13]=u[1],m[d+14]=u[2],m[d+15]=p,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*Ns);t.set(this.data),this.data=t}emitLight(t){if(!t.on||t.radius<=0||t.x+t.radius<this.vx||t.x-t.radius>this.vx+this.vw||t.y+t.radius<this.vy||t.y-t.radius>this.vy+this.vh)return;let e=t.intensity*this.flicker(t);if(e<=.001)return;let s=t.type==="spot"?Math.cos(t.cone*.5):-2;if(this.visible++,t.shadows){this.visibleShadow++;let i=t.softness>0?cd:hd,a=e/i.length;for(let[r,o]of i){let n=t.x+r*t.softness,l=t.y+o*t.softness,c=this.occluders.visibility(n,l,t.radius);if(!(c.length<2))for(let h=0;h<c.length;h++){let f=c[h],u=c[(h+1)%c.length];this.pushTri(f.x,f.y,u.x,u.y,n,l,n,l,t.radius,a,s,t.dir,t.color,t.falloff)}}}else{let i=t.radius,a=t.x-i,r=t.y-i,o=t.x+i,n=t.y+i;this.pushTri(a,r,o,r,a,n,t.x,t.y,i,e,s,t.dir,t.color,t.falloff),this.pushTri(o,r,o,n,a,n,t.x,t.y,i,e,s,t.dir,t.color,t.falloff)}}buildAll(){this.count=0,this.visible=0,this.visibleShadow=0;for(let t of this.lights)t.layer==="under"&&this.emitLight(t);this.underTris=this.count;for(let t of this.lights)t.layer!=="under"&&this.emitLight(t)}bindAttribs(t){let e=this.gl;for(let s=0;s<4;s++)e.enableVertexAttribArray(s),e.vertexAttribPointer(s,4,e.FLOAT,!1,xl,t+s*16),e.vertexAttribDivisor(s,1)}draw(t,e="under"){let s=this.gl;if(!this.program)return;e==="under"?(this.buildAll(),this.count>0&&(this.vbo=this.instances.upload(this.data,this.count*Ns))):this.drawAmbient();let i=e==="under"?0:this.underTris,a=e==="under"?this.underTris:this.count-this.underTris;a<=0||!this.vbo||(s.useProgram(this.program),s.uniform4fv(this.uViewLoc,this.uniformData),this.vao||(this.vao=s.createVertexArray()),s.bindVertexArray(this.vao),s.bindBuffer(s.ARRAY_BUFFER,this.vbo),this.bindAttribs(i*xl),s.enable(s.BLEND),s.blendFunc(s.ONE,s.ONE),s.disable(s.DEPTH_TEST),s.depthMask(!1),s.drawArraysInstanced(s.TRIANGLES,0,3,a),s.bindVertexArray(null))}drawAmbient(){let t=this.gl;if(!this.ambientProgram)return;let[e,s,i]=this.ambient;e>=.999&&s>=.999&&i>=.999||(this.ambientData[0]=e,this.ambientData[1]=s,this.ambientData[2]=i,this.ambientData[3]=1,t.useProgram(this.ambientProgram),t.uniform4fv(this.uColorLoc,this.ambientData),this.vao||(this.vao=t.createVertexArray()),t.bindVertexArray(this.vao),t.enable(t.BLEND),t.blendFuncSeparate(t.DST_COLOR,t.ZERO,t.ZERO,t.ONE),t.disable(t.DEPTH_TEST),t.depthMask(!1),t.drawArrays(t.TRIANGLES,0,3),t.bindVertexArray(null))}},ud=class Ql{ctx;cutoutBatch;blendBatch;addBatch;hudBatch;triBatch;msdf;fxBatch;gridBatch;vector;glowPass;postChain;backdrops;lights=null;atlasTexture=null;world=null;constructor(e,s){this.ctx=e;let i=e.gl,a=s.pixelArt===!0;this.cutoutBatch=new Os(i,{cutout:!0,blocky:a}),this.blendBatch=new Os(i,{cutout:!1,blocky:a}),this.addBatch=new Os(i,{cutout:!1,blend:"add",blocky:a}),this.hudBatch=new Os(i,{cutout:!1,depthTest:!1,capacity:4096,blocky:a}),this.triBatch=new Pl(i),this.msdf=new kl(i),this.fxBatch=new Cl(i,{filter:a?"nearest":"linear"}),this.gridBatch=new Dl(i,{blocky:a}),this.vector=new Bl(i),this.glowPass=new Ol(i),this.postChain=new Xl(i),this.backdrops=new Yl(i),e.onRebuild(r=>{this.cutoutBatch.rebuild(r),this.blendBatch.rebuild(r),this.addBatch.rebuild(r),this.hudBatch.rebuild(r),this.triBatch.rebuild(r),this.msdf.rebuild(r),this.fxBatch.rebuild(r),this.gridBatch.rebuild(r),this.vector.rebuild(r),this.glowPass.rebuild(r),this.postChain.rebuild(r),this.backdrops.rebuild(r),this.lights?.rebuild(r),this.atlasTexture=null})}static async init(e,s={}){let i=bl.init(e,{dprCap:s.dprCap,onError:s.onError});return i?new Ql(i,s):null}get gl(){return this.ctx.gl}fit(){return this.ctx.fit()}get dead(){return this.ctx.dead}markDirty(){this.ctx.markDirty()}onRebuild(e){return this.ctx.onRebuild(e)}createLights2d(){return this.lights??=new Jl(this.gl),this.lights}attachWorld(e){this.world=e,e&&this.atlasTexture&&e.setTexture(this.atlasTexture)}uploadAtlas(e){let s=this.gl;this.atlasTexture&&s.deleteTexture(this.atlasTexture),this.atlasTexture=je(s,e),this.cutoutBatch.setTexture(this.atlasTexture),this.blendBatch.setTexture(this.atlasTexture),this.addBatch.setTexture(this.atlasTexture),this.hudBatch.setTexture(this.atlasTexture),this.fxBatch.setTexture(this.atlasTexture),this.gridBatch.setTexture(this.atlasTexture),this.glowPass.setTexture(this.atlasTexture),this.world?.setTexture(this.atlasTexture)}msdfTexture(e){return je(this.gl,e,{premultiply:!1,filter:"linear"})}renderFrame(e){let s=this.gl,{width:i,height:a}=e,[r,o,n,l]=e.bg;this.vector.glowSize>0&&this.glowPass.wake(this.vector.glowSize),this.vector.prepare(),this.glowPass.active&&this.glowPass.render(i,a,()=>this.vector.stampGlow());let c=this.postChain.active,h=!c||!e.hudAboveFx,f=c||(e.world?.needsDepthTexture??!1);f?this.postChain.sceneTarget(i,a):s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,i,a),s.disable(s.SCISSOR_TEST),s.disable(s.CULL_FACE),s.depthMask(!0),s.clearColor(r*l,o*l,n*l,l),s.clearDepth(1),s.clear(s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT),this.backdrops.active&&this.backdrops.draw(),e.world&&(e.world.render(i,a,f?this.postChain.scene:null),s.disable(s.CULL_FACE),s.depthMask(!0),s.clear(s.DEPTH_BUFFER_BIT)),this.glowPass.composite(),this.lights?.draw(void 0,"under"),this.cutoutBatch.flush(),this.blendBatch.flush(),this.triBatch.flush(),this.vector.draw(),this.gridBatch.flush(),this.fxBatch.flush(),this.addBatch.flush(),this.lights?.draw(void 0,"over"),this.msdf.flush(),h&&this.hudBatch.flush(),c?(this.postChain.run(e.time),h||this.hudBatch.flush()):f&&this.postChain.blitToCanvas()}destroy(){this.ctx.destroy()}}});function Dr(t,e,s){return{x:e.x+(t.x-e.x)*s,y:e.y+(t.y-e.y)*s,z:e.z+(t.z-e.z)*s}}function fd(){return{x:0,y:0,z:0,vx:0,vy:0,vz:0,age:0,life:1,size:.1,rot:0,spin:0,r:1,g:1,b:1,a:1,gravity:0,drag:0,sway:0,swayFreq:1.5,seed:0,twinkle:0,ramp:null,fade:!0,endSize:0,add:!1,frame:-1,soft:1,lit:!1}}function Br(t){let e={},s=null;for(let i of t.split(`
`)){let a=i.trim();if(a===""||a.startsWith("#"))continue;let r=a.split(/\s+/),o=r[0];if(o==="newmtl"){s={name:r.slice(1).join(" "),color:[.7,.7,.7],opacity:1},e[s.name]=s;continue}if(s)switch(o){case"Kd":s.color=[Number(r[1]),Number(r[2]),Number(r[3])];break;case"map_Kd":s.map=r.slice(1).join(" ");break;case"Ns":s.ns=Number(r[1]);break;case"d":s.opacity=Number(r[1]);break;case"Tr":s.opacity=1-Number(r[1]);break;case"Ke":s.emissive=[Number(r[1]),Number(r[2]),Number(r[3])];break}}return e}function ma(t){let e=[],s=[],i=[],a=[],r=new Map,o=null,n=null,l=null,c=[1/0,1/0,1/0],h=[-1/0,-1/0,-1/0],f=[],u=[],p=[];for(let m of t.split(`
`)){let v=m.trim();if(v===""||v.startsWith("#"))continue;let g=v.split(/\s+/),y=g[0];if(y==="v"){let E=Number(g[1]),z=Number(g[2]),P=Number(g[3]);e.push(E,z,P),E<c[0]&&(c[0]=E),E>h[0]&&(h[0]=E),z<c[1]&&(c[1]=z),z>h[1]&&(h[1]=z),P<c[2]&&(c[2]=P),P>h[2]&&(h[2]=P);continue}if(y==="vt"){s.push(Number(g[1]),1-Number(g[2]));continue}if(y==="vn"){i.push(Number(g[1]),Number(g[2]),Number(g[3]));continue}if(y==="usemtl"){n=g.slice(1).join(" "),o=null;continue}if(y==="mtllib"){l=g.slice(1).join(" ");continue}if(y!=="f")continue;let T=g.length-1;f.length=0,u.length=0,p.length=0;for(let E=1;E<=T;E++){let z=g[E].split("/"),P=Number(z[0]);f.push(P<0?e.length/3+P:P-1);let k=z.length>1&&z[1]!==""?Number(z[1]):0;u.push(k===0?-1:k<0?s.length/2+k:k-1);let M=z.length>2&&z[2]!==""?Number(z[2]):0;p.push(M===0?-1:M<0?i.length/3+M:M-1)}if(T<3)continue;o||(o=r.get(n)??null,o||(o=[],r.set(n,o),a.push(n)));let w=o;for(let E=1;E<T-1;E++){let z=[0,E,E+1],P=0,k=1,M=0;if(p[z[0]]<0||p[z[1]]<0||p[z[2]]<0){let x=f[z[0]]*3,S=f[z[1]]*3,A=f[z[2]]*3,_=e[S]-e[x],R=e[S+1]-e[x+1],C=e[S+2]-e[x+2],D=e[A]-e[x],F=e[A+1]-e[x+1],G=e[A+2]-e[x+2],W=R*G-C*F,X=C*D-_*G,I=_*F-R*D,L=Math.hypot(W,X,I);L>1e-12&&(P=W/L,k=X/L,M=I/L)}for(let x of z){let S=f[x]*3;w.push(e[S],e[S+1],e[S+2]);let A=p[x];if(A<0)w.push(P,k,M);else{let R=A*3;w.push(i[R],i[R+1],i[R+2])}let _=u[x];_<0?w.push(0,0):w.push(s[_*2],s[_*2+1])}}}let d=[];for(let m of a){let v=r.get(m);v&&v.length>0&&d.push({material:m,verts:Float32Array.from(v)})}return e.length===0&&(c[0]=c[1]=c[2]=0,h[0]=h[1]=h[2]=0),{groups:d,mtllib:l,bounds:{min:c,max:h}}}function vd(t){if(t.byteLength<12)throw new Error(`GLB: truncated header \u2014 ${t.byteLength} bytes, need at least 12`);let e=new DataView(t),s=e.getUint32(0,!0);if(s!==dd)throw new Error(`GLB: bad magic 0x${s.toString(16)} \u2014 expected 0x46546c67 ('glTF')`);let i=e.getUint32(4,!0);if(i!==2)throw new Error(`GLB: unsupported version ${i} \u2014 only glTF 2.0 binary is supported`);let a=Math.min(e.getUint32(8,!0),t.byteLength),r=null,o=null,n=null,l=12;for(;l+8<=a;){let c=e.getUint32(l,!0),h=e.getUint32(l+4,!0),f=l+8;if(f+c>t.byteLength)throw new Error("GLB: chunk overruns file \u2014 declared length exceeds buffer");if(h===pd&&r===null){let u=new TextDecoder().decode(new Uint8Array(t,f,c));r=JSON.parse(u)}else h===md&&o===null&&(o=new Uint8Array(t,f,c),n=new DataView(t,f,c));l=f+c}if(r===null)throw new Error("GLB: missing JSON chunk (0x4E4F534A)");return o===null&&(o=new Uint8Array(0),n=new DataView(new ArrayBuffer(0))),{json:r,bin:o,binView:n}}function pe(t,e,s){let i=t.accessors?.[s];if(!i)throw new Error(`GLB: accessor ${s} missing`);let a=gd[i.type];if(!a)throw new Error(`GLB: accessor ${s} has unsupported type '${i.type}'`);let r=mc[i.componentType];if(!r)throw new Error(`GLB: accessor ${s} has unsupported componentType ${i.componentType}`);let o=new Float32Array(i.count*a);if(i.bufferView===void 0)return o;let n=t.bufferViews?.[i.bufferView];if(!n)throw new Error(`GLB: bufferView ${i.bufferView} missing`);if(e.byteLength===0)throw new Error("GLB: accessor references the BIN chunk but the file has none");let l=n.byteStride??a*r,c=(n.byteOffset??0)+(i.byteOffset??0),h=i.componentType,f=i.normalized===!0;for(let u=0;u<i.count;u++){let p=c+u*l;for(let d=0;d<a;d++){let m=p+d*r,v;h===va?v=e.getFloat32(m,!0):h===Ir?v=e.getUint32(m,!0):h===Gr?v=f?e.getUint16(m,!0)/65535:e.getUint16(m,!0):v=f?e.getUint8(m)/255:e.getUint8(m),o[u*a+d]=v}}return o}function yd(t,e,s){let i=t.accessors?.[s];if(!i)throw new Error(`GLB: index accessor ${s} missing`);let a=mc[i.componentType];if(!a||i.componentType===va)throw new Error(`GLB: index accessor ${s} has unsupported componentType ${i.componentType}`);let r=new Uint32Array(i.count);if(i.bufferView===void 0)return r;let o=t.bufferViews?.[i.bufferView];if(!o)throw new Error(`GLB: bufferView ${i.bufferView} missing`);let n=o.byteStride??a,l=(o.byteOffset??0)+(i.byteOffset??0),c=i.componentType;for(let h=0;h<i.count;h++){let f=l+h*n;r[h]=c===Ir?e.getUint32(f,!0):c===Gr?e.getUint16(f,!0):e.getUint8(f)}return r}function xd(){let t=new Float32Array(16);return t[0]=t[5]=t[10]=t[15]=1,t}function bd(t,e){let s=new Float32Array(16);for(let i=0;i<4;i++)for(let a=0;a<4;a++)s[i*4+a]=t[a]*e[i*4]+t[4+a]*e[i*4+1]+t[8+a]*e[i*4+2]+t[12+a]*e[i*4+3];return s}function wd(t,e,s){let[i,a,r]=t??[0,0,0],[o,n,l,c]=e??[0,0,0,1],[h,f,u]=s??[1,1,1],p=o+o,d=n+n,m=l+l,v=o*p,g=o*d,y=o*m,T=n*d,w=n*m,E=l*m,z=c*p,P=c*d,k=c*m,M=new Float32Array(16);return M[0]=(1-(T+E))*h,M[1]=(g+k)*h,M[2]=(y-P)*h,M[4]=(g-k)*f,M[5]=(1-(v+E))*f,M[6]=(w+z)*f,M[8]=(y+P)*u,M[9]=(w-z)*u,M[10]=(1-(v+T))*u,M[12]=i,M[13]=a,M[14]=r,M[15]=1,M}function Td(t){let e=t[0],s=t[1],i=t[2],a=t[4],r=t[5],o=t[6],n=t[8],l=t[9],c=t[10],h=r*c-l*o,f=-(s*c-l*i),u=s*o-r*i,p=-(a*c-n*o),d=e*c-n*i,m=-(e*o-a*i),v=a*l-n*r,g=-(e*l-n*s),y=e*r-a*s,T=e*h+a*f+n*u,w=new Float32Array(9);if(Math.abs(T)<1e-12)return w[0]=e,w[1]=a,w[2]=n,w[3]=s,w[4]=r,w[5]=l,w[6]=i,w[7]=o,w[8]=c,w;let E=1/T;return w[0]=h*E,w[1]=f*E,w[2]=u*E,w[3]=p*E,w[4]=d*E,w[5]=m*E,w[6]=v*E,w[7]=g*E,w[8]=y*E,w}function Sd(t){let e=[t[12],t[13],t[14]],s=Math.hypot(t[0],t[1],t[2]),i=Math.hypot(t[4],t[5],t[6]),a=Math.hypot(t[8],t[9],t[10]);t[0]*(t[5]*t[10]-t[6]*t[9])-t[4]*(t[1]*t[10]-t[2]*t[9])+t[8]*(t[1]*t[6]-t[2]*t[5])<0&&(s=-s);let r=s!==0?1/s:0,o=i!==0?1/i:0,n=a!==0?1/a:0,l=t[0]*r,c=t[1]*r,h=t[2]*r,f=t[4]*o,u=t[5]*o,p=t[6]*o,d=t[8]*n,m=t[9]*n,v=t[10]*n,g,y,T,w,E=l+u+v;if(E>0){let z=Math.sqrt(E+1)*2;w=.25*z,g=(p-m)/z,y=(d-h)/z,T=(c-f)/z}else if(l>u&&l>v){let z=Math.sqrt(1+l-u-v)*2;w=(p-m)/z,g=.25*z,y=(f+c)/z,T=(d+h)/z}else if(u>v){let z=Math.sqrt(1+u-l-v)*2;w=(d-h)/z,g=(f+c)/z,y=.25*z,T=(m+p)/z}else{let z=Math.sqrt(1+v-l-u)*2;w=(c-f)/z,g=(d+h)/z,y=(m+p)/z,T=.25*z}return{t:e,r:[g,y,T,w],s:[s,i,a]}}function Md(t){let e=new Int32Array(t.length).fill(-1);for(let i=0;i<t.length;i++){let a=t[i].children;if(a)for(let r=0;r<a.length;r++)e[a[r]]=i}let s=[];for(let i=0;i<t.length;i++){let a=t[i];if(a.matrix&&a.matrix.length===16){let{t:m,r:v,s:g}=Sd(Float32Array.from(a.matrix));s.push({name:a.name??`node${i}`,parent:e[i],t:m,r:v,s:g});continue}let[r,o,n]=a.translation??[0,0,0],[l,c,h,f]=a.rotation??[0,0,0,1],[u,p,d]=a.scale??[1,1,1];s.push({name:a.name??`node${i}`,parent:e[i],t:[r,o,n],r:[l,c,h,f],s:[u,p,d]})}return s}function Ed(t,e){let s=[],i=t.animations??[];for(let a=0;a<i.length;a++){let r=i[a],o=[],n=0;for(let l=0;l<r.channels.length;l++){let c=r.channels[l],h=c.target.path;if(h!=="translation"&&h!=="rotation"&&h!=="scale"||c.target.node===void 0)continue;let f=r.samplers[c.sampler];if(!f)continue;if(h==="rotation"){let v=t.accessors?.[f.output];if(v&&v.componentType!==va)throw new Error(`GLB: animation rotation output accessor ${f.output} has componentType ${v.componentType} \u2014 only f32 rotations are supported (normalized integer quaternions are not)`)}let u=pe(t,e,f.input),p=pe(t,e,f.output),d=f.interpolation,m=d==="STEP"?"STEP":d==="CUBICSPLINE"?"CUBICSPLINE":"LINEAR";u.length>0&&u[u.length-1]>n&&(n=u[u.length-1]),o.push({node:c.target.node,path:h,interpolation:m,times:u,values:p})}s.push({name:r.name??`anim${a}`,duration:n,channels:o})}return s}function Pd(t,e){let s=[],i=t.skins??[];for(let a=0;a<i.length;a++){let r=i[a],o=r.joints??[],n;if(r.inverseBindMatrices!==void 0)n=pe(t,e,r.inverseBindMatrices);else{n=new Float32Array(o.length*16);for(let l=0;l<o.length;l++){let c=l*16;n[c]=n[c+5]=n[c+10]=n[c+15]=1}}s.push({joints:o.slice(),inverseBind:n})}return s}function _r(t,e){let s=t.textures?.[e]?.source;if(!(s===void 0||!t.images?.[s]))return s}function zd(t){let e=[],s=t.materials??[];for(let i=0;i<s.length;i++){let a=s[i],r={name:a.name??`material${i}`,color:[1,1,1,1],metallic:1,rough:1},o=a.pbrMetallicRoughness;if(o){let l=o.baseColorFactor;if(l&&l.length>=4&&(r.color=[l[0],l[1],l[2],l[3]]),o.metallicFactor!==void 0&&(r.metallic=o.metallicFactor),o.roughnessFactor!==void 0&&(r.rough=o.roughnessFactor),o.baseColorTexture){let c=_r(t,o.baseColorTexture.index);c!==void 0&&(r.colorImage=c)}if(o.metallicRoughnessTexture){let c=_r(t,o.metallicRoughnessTexture.index);c!==void 0&&(r.mrImage=c)}}else a.extensions&&"KHR_materials_pbrSpecularGlossiness"in a.extensions&&(r.metallic=0);if(a.normalTexture){let l=_r(t,a.normalTexture.index);l!==void 0&&(r.normalImage=l,r.normalScale=a.normalTexture.scale??1)}let n=a.emissiveFactor;n&&n.length>=3&&(n[0]!==0||n[1]!==0||n[2]!==0)&&(r.emissive=[n[0],n[1],n[2]]),e.push(r)}return e}function Ad(t,e){let s=[],i=t.images??[];for(let a=0;a<i.length;a++){let r=i[a],o=r.bufferView!==void 0?t.bufferViews?.[r.bufferView]:void 0;if(!o||r.uri!==void 0){s.push({mimeType:"unsupported/uri",bytes:new Uint8Array(0)});continue}s.push({mimeType:r.mimeType??"image/png",bytes:e.subarray(o.byteOffset??0,(o.byteOffset??0)+o.byteLength)})}return s}function kd(t,e,s,i,a,r,o,n){if((s.mode??sc)!==sc)return null;let l=s.attributes.POSITION;if(l===void 0)return null;let c=pe(t,e,l),h=c.length/3|0,f=s.attributes.NORMAL,u=f!==void 0?pe(t,e,f):null,p=s.attributes.TEXCOORD_0,d=p!==void 0?pe(t,e,p):null,m=s.indices!==void 0?yd(t,e,s.indices):null,v=s.attributes.JOINTS_0,g=s.attributes.WEIGHTS_0,y=o!==null&&v!==void 0&&g!==void 0,T=y?pe(t,e,v):null,w=y?pe(t,e,g):null,E=m?m.length:h,z=new Float32Array(E*8),P=Td(i),k=i[0],M=i[1],x=i[2],S=i[4],A=i[5],_=i[6],R=i[8],C=i[9],D=i[10],F=i[12],G=i[13],W=i[14],{min:X,max:I}=a,L=T?new Uint16Array(E*4):null,V=w?new Float32Array(E*4):null;for(let ot=0;ot<E;ot++){let U=m?m[ot]:ot,O=c[U*3],pt=c[U*3+1],xt=c[U*3+2],nt=k*O+S*pt+R*xt+F,_t=M*O+A*pt+C*xt+G,Ut=x*O+_*pt+D*xt+W,it=ot*8;if(n?(z[it]=nt,z[it+1]=_t,z[it+2]=Ut):(z[it]=O,z[it+1]=pt,z[it+2]=xt),nt<X[0]&&(X[0]=nt),_t<X[1]&&(X[1]=_t),Ut<X[2]&&(X[2]=Ut),nt>I[0]&&(I[0]=nt),_t>I[1]&&(I[1]=_t),Ut>I[2]&&(I[2]=Ut),u){let lt=u[U*3],Ot=u[U*3+1],bt=u[U*3+2],mt,vt,At;n?(mt=P[0]*lt+P[1]*Ot+P[2]*bt,vt=P[3]*lt+P[4]*Ot+P[5]*bt,At=P[6]*lt+P[7]*Ot+P[8]*bt):(mt=lt,vt=Ot,At=bt);let Rt=Math.sqrt(mt*mt+vt*vt+At*At);if(Rt>1e-12){let $a=1/Rt;mt*=$a,vt*=$a,At*=$a}z[it+3]=mt,z[it+4]=vt,z[it+5]=At}if(d&&(z[it+6]=d[U*2],z[it+7]=d[U*2+1]),L&&V&&T&&w){let lt=ot*4;L[lt]=T[U*4],L[lt+1]=T[U*4+1],L[lt+2]=T[U*4+2],L[lt+3]=T[U*4+3];let Ot=w[U*4],bt=w[U*4+1],mt=w[U*4+2],vt=w[U*4+3],At=Ot+bt+mt+vt;if(At>1e-6){let Rt=1/At;V[lt]=Ot*Rt,V[lt+1]=bt*Rt,V[lt+2]=mt*Rt,V[lt+3]=vt*Rt}else V[lt]=1,V[lt+1]=0,V[lt+2]=0,V[lt+3]=0}}if(!u){let ot=E/3|0;for(let U=0;U<ot;U++){let O=U*24,pt=O+8,xt=O+16,nt=z[pt]-z[O],_t=z[pt+1]-z[O+1],Ut=z[pt+2]-z[O+2],it=z[xt]-z[O],lt=z[xt+1]-z[O+1],Ot=z[xt+2]-z[O+2],bt=_t*Ot-Ut*lt,mt=Ut*it-nt*Ot,vt=nt*lt-_t*it,At=Math.sqrt(bt*bt+mt*mt+vt*vt);if(At>1e-12){let Rt=1/At;bt*=Rt,mt*=Rt,vt*=Rt}else bt=0,mt=0,vt=1;z[O+3]=bt,z[O+4]=mt,z[O+5]=vt,z[pt+3]=bt,z[pt+4]=mt,z[pt+5]=vt,z[xt+3]=bt,z[xt+4]=mt,z[xt+5]=vt}}let Q={verts:z,material:s.material??null,node:r,skin:y?o:null,baked:n};return L&&V&&(Q.joints=L,Q.weights=V),Q}function ga(t){let{json:e,bin:s,binView:i}=vd(t),a=e.nodes??[],r=Ed(e,i),o=Pd(e,i),n=new Set;for(let d=0;d<r.length;d++){let m=r[d].channels;for(let v=0;v<m.length;v++)n.add(m[v].node)}let l=[],c={min:[1/0,1/0,1/0],max:[-1/0,-1/0,-1/0]},h=(d,m,v)=>{let g=a[d];if(!g)return;let y=bd(m,g.matrix&&g.matrix.length===16?Float32Array.from(g.matrix):wd(g.translation,g.rotation,g.scale)),T=v||n.has(d);if(g.mesh!==void 0){let w=e.meshes?.[g.mesh];if(w){let E=g.skin!==void 0&&o[g.skin]?g.skin:null,z=E===null&&!T;for(let P=0;P<w.primitives.length;P++){let k=kd(e,i,w.primitives[P],y,c,d,E,z);k&&l.push(k)}}}if(g.children)for(let w=0;w<g.children.length;w++)h(g.children[w],y,T)},f=e.scenes?.[e.scene??0]?.nodes??[],u=xd();for(let d=0;d<f.length;d++)h(f[d],u,!1);Number.isFinite(c.min[0])||(c.min=[0,0,0],c.max=[0,0,0]);let p=r.length>0||o.length>0?{nodes:Md(a),anims:r,skins:o}:null;return{primitives:l,materials:zd(e),images:Ad(e,s),bounds:c,rig:p}}function Ze(t,e){let s=e.max[0]-e.min[0],i=e.max[1]-e.min[1],a=e.max[2]-e.min[2],r=1/(Math.max(s,i,a)||1),o=[(e.min[0]+e.max[0])/2,(e.min[1]+e.max[1])/2,(e.min[2]+e.max[2])/2];for(let n of t)for(let l=0;l<n.length;l+=8)n[l]=(n[l]-o[0])*r,n[l+1]=(n[l+1]-o[1])*r,n[l+2]=(n[l+2]-o[2])*r;return{scale:r,center:o}}function wt(t,e,s){let i=a=>Math.round(Math.min(1,Math.max(0,a))*255).toString(16).padStart(2,"0");return`#${i(t)}${i(e)}${i(s)}`}function vc(t,e,s,i,a){let r=t.length/8;for(let o=0;o<r;o++){let n=o*8,l=o*4,c=t[n],h=t[n+1],f=t[n+2],u=t[n+3],p=t[n+4],d=t[n+5],m=0,v=0,g=0,y=0,T=0,w=0;for(let z=0;z<4;z++){let P=s[l+z];if(P===0)continue;let k=e[l+z]*16;m+=P*(i[k]*c+i[k+4]*h+i[k+8]*f+i[k+12]),v+=P*(i[k+1]*c+i[k+5]*h+i[k+9]*f+i[k+13]),g+=P*(i[k+2]*c+i[k+6]*h+i[k+10]*f+i[k+14]),y+=P*(i[k]*u+i[k+4]*p+i[k+8]*d),T+=P*(i[k+1]*u+i[k+5]*p+i[k+9]*d),w+=P*(i[k+2]*u+i[k+6]*p+i[k+10]*d)}let E=Math.hypot(y,T,w)||1;a[n]=m,a[n+1]=v,a[n+2]=g,a[n+3]=y/E,a[n+4]=T/E,a[n+5]=w/E,a[n+6]=t[n+6],a[n+7]=t[n+7]}}function ie(t){let e=ha.get(t);if(e)return e;let s=(/\.obj$/i.test(t)?Rd(t):_d(t)).then(i=>(Zn(t),i));return ha.set(t,s),s}async function _d(t){let e=ga(await He(t));return{kind:"glb",data:e,fit:Ze(e.primitives.filter(s=>s.baked).map(s=>s.verts),e.bounds),bitmaps:await Promise.all(e.images.map(async s=>{if(!(!s.bytes.length||!s.mimeType.startsWith("image/")))try{return await createImageBitmap(new Blob([s.bytes.slice()],{type:s.mimeType}))}catch{return}}))}}async function Rd(t){let e=ma(await he(t)),s=t.slice(0,t.lastIndexOf("/")+1),i=t.slice(s.length).replace(/\.obj$/i,""),a={};for(let o of[e.mtllib,i+".mtl"])if(o)try{a=Br(await he(s+o));break}catch{}Ze(e.groups.map(o=>o.verts),e.bounds);let r=await Promise.all(e.groups.map(async o=>{let n=o.material?a[o.material]:void 0;if(!n?.map)return;let l=n.map.split(/[\\/]/).pop();try{return await createImageBitmap(await Xt(s+l))}catch{return}}));return{kind:"obj",data:e,mats:a,imgs:r}}function ti(t,e=!1){let s=[];for(let i of t){for(let a=0;a<i.length-1;a++)s.push([...i[a],...i[a+1]]);e&&i.length>2&&s.push([...i[i.length-1],...i[0]])}return s}function ae(t,e=20){let s=e<=0,i=Math.cos(e*Math.PI/180),a=new Map,r=[],o=h=>{let f=t[h],u=t[h+1],p=t[h+2],d=`${Math.round(f*1e4)},${Math.round(u*1e4)},${Math.round(p*1e4)}`,m=a.get(d);return m===void 0&&(m=r.length,a.set(d,m),r.push([f,u,p])),m},n=new Map,l=Math.floor(t.length/24);for(let h=0;h<l;h++){let f=h*24,u=o(f),p=o(f+8),d=o(f+16);if(u===p||p===d||d===u)continue;let m=r[u],v=r[p],g=r[d],y=v[0]-m[0],T=v[1]-m[1],w=v[2]-m[2],E=g[0]-m[0],z=g[1]-m[1],P=g[2]-m[2],k=T*P-w*z,M=w*E-y*P,x=y*z-T*E,S=Math.hypot(k,M,x);if(!(S<1e-12)){k/=S,M/=S,x/=S;for(let[A,_]of[[u,p],[p,d],[d,u]]){let R=A<_?`${A}:${_}`:`${_}:${A}`,C=n.get(R);C||(C={a:Math.min(A,_),b:Math.max(A,_),normals:[]},n.set(R,C)),C.normals.push([k,M,x])}}}let c=[];for(let h of n.values()){let f=s||h.normals.length===1;if(!f)t:for(let u=0;u<h.normals.length;u++)for(let p=u+1;p<h.normals.length;p++){let[d,m,v]=h.normals[u],[g,y,T]=h.normals[p];if(Math.abs(d*g+m*y+v*T)<i){f=!0;break t}}if(f){let u=r[h.a],p=r[h.b];c.push([u[0],u[1],u[2],p[0],p[1],p[2]])}}return c}function Vr(){return`
struct U {
  viewProj: mat4x4f,
  screen: vec4f,       // w, h, cameraNear, 0
}
// posA: endpoint a (xyz) + core half-width in PIXELS
// posB: endpoint b (xyz) + capped (1 = round caps, 0 = hairline flat cut)
// c0/c1: rgba at a / b
struct Inst { posA: vec4f, posB: vec4f, c0: vec4f, c1: vec4f }
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) local: vec2f,       // pixel space: along, across
  @location(1) len: f32,
  @location(2) coreHalf: f32,
  @location(3) c0: vec4f,
  @location(4) c1: vec4f,
  @location(5) capped: f32,
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  var out: VSOut;
  var ca = u.viewProj * vec4f(d.posA.xyz, 1.0);
  var cb = u.viewProj * vec4f(d.posB.xyz, 1.0);
  // Near-plane clip in CLIP space (the near plane is z=0; a point nearer than
  // near \u2014 or behind the camera \u2014 has z<0). Both ends beyond it: nothing to
  // show, collapse. Otherwise slide the offending end DOWN the segment to the
  // z=0 crossing, so a long line (a floor grid straddling the camera) is
  // CLIPPED, not dropped whole. Clipping to z=0 keeps w>0, so the projection
  // below stays finite (a raw w<near test would explode the pixel coords).
  if (ca.z < 0.0 && cb.z < 0.0) {
    out.pos = vec4f(0.0, 0.0, -2.0, 1.0);
    return out;
  }
  if (ca.z < 0.0) { ca = mix(ca, cb, ca.z / (ca.z - cb.z)); }
  else if (cb.z < 0.0) { cb = mix(cb, ca, cb.z / (cb.z - ca.z)); }
  let half = vec2f(u.screen.x, u.screen.y) * 0.5;
  let pa = (ca.xy / ca.w) * half;          // pixel space, y up \u2014 SDF only
  let pb = (cb.xy / cb.w) * half;
  let ab = pb - pa;
  let len = max(1e-4, length(ab));
  let dir = ab / len;
  let n = vec2f(-dir.y, dir.x);
  let reach = d.posA.w + 2.0;
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  let along = mix(-reach, len + reach, c01.x);
  let across = (c01.y - 0.5) * 2.0 * reach;
  let px = pa + dir * along + n * across;
  // Back to clip: depth/w interpolate between the endpoints by the cap-
  // clamped fraction, so the line sits at its true 3D depth.
  let tz = clamp(c01.x, 0.0, 1.0);
  let cw = mix(ca.w, cb.w, tz);
  // Depth bias toward the camera, in WORLD units (~0.05): wireframe edges
  // lie EXACTLY on the surface that occludes them in hidden-line mode and
  // z-fight it without a bias. It must be world-PROPORTIONAL: perspective
  // depth compresses with distance (d(ndc)/d(world) ~ near / w^2), so a
  // constant NDC bias \u2014 the first attempt \u2014 outweighed entire model
  // thicknesses at range and let every back edge through. depth' =
  // depth - bias*near/w^2, i.e. clip z' = clip z - bias*near/w.
  let cz = mix(ca.z, cb.z, tz) - (0.05 * u.screen.z) / cw;
  out.pos = vec4f(px / half * cw, cz, cw);
  out.local = vec2f(along, across);
  out.len = len;
  out.coreHalf = d.posA.w;
  out.c0 = d.c0;
  out.c1 = d.c1;
  out.capped = d.posB.w;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  // Capsule SDF in pixel space (the 2D vector recipe): round caps overlap
  // invisibly at alpha 1; hairlines (width < 1) cut flat instead \u2014 their
  // AA-limited caps double-blend into dots at every joint otherwise.
  var ax = in.local.x;
  if (in.capped < 0.5) { ax = clamp(ax, 0.0, in.len); }
  let q = vec2f(ax - clamp(ax, 0.0, in.len), in.local.y);
  let dist = length(q);
  var a = 1.0 - smoothstep(in.coreHalf - 0.5, in.coreHalf + 0.5, dist);
  if (in.capped < 0.5 && (in.local.x < 0.0 || in.local.x > in.len)) { a = 0.0; }
  let t = clamp(in.local.x / max(in.len, 1e-4), 0.0, 1.0);
  let c = mix(in.c0, in.c1, t);
  let alpha = c.a * a;
  return vec4f(c.rgb * alpha, alpha);
}
`}function qs(t,e,s){let i=Math.imul(t,374761393)^Math.imul(e,668265263)^Math.imul(s|0,1274126177);return i=Math.imul(i^i>>>13,1103515245),i^=i>>>16,(i>>>0)/4294967296}function Cd(t,e,s,i){if(typeof t=="function")return t;let a=Me(e),r=i??s/3,o=1/r;switch(t){case"flat":return()=>0;case"hills":return(n,l)=>{let c=.5+.5*Yt(n*o,l*o,a,{octaves:5});return Math.min(1,Math.max(0,c))**1.3};case"mountains":return(n,l)=>{let c=0,h=1,f=0,u=n*o,p=l*o;for(let d=0;d<5;d++)c+=(1-Math.abs(fe(u,p,a)))*h,f+=h,h*=.5,u*=2.1,p*=2.1;return Math.min(1,Math.max(0,c/f))**1.9};case"dunes":return(n,l)=>{let c=Yt(n*o*2.5,l*o*2.5,a,{octaves:3})*r*.15,h=(n*.9+l*.35+c)*2.33/r,f=h-Math.floor(h);return .08+.3*(f<.72?f/.72:(1-f)/.28)+.12*(.5+.5*Yt(n*o,l*o,a,{octaves:3}))};default:return(n,l)=>{let c=.5+.5*Yt(n*o,l*o,a,{octaves:5}),h=1-ua(.45,.95,Math.hypot(n,l)/(s*.5));return Math.min(1,Math.max(0,c*h))**1.15}}}function si(t,e,s,i,a=1024){let r=t.res/i;if(r!==Math.floor(r))throw new Error("terrain: chunks must divide res");let o=t.size/i,n=(e+.5)*o-t.size/2,l=(s+.5)*o-t.size/2,c=e*r,h=s*r,f=1/0,u=-1/0;for(let w=0;w<=r;w++)for(let E=0;E<=r;E++){let z=t.gridY(c+E,h+w);z<f&&(f=z),z>u&&(u=z)}let p=(f+u)/2,d=Math.max(u-f,.001),m=.5/a,v=1-1/a,g=new Float32Array(r*r*6*8),y=0,T=(w,E)=>{let z=((c+w)/t.res-.5)*t.size,P=((h+E)/t.res-.5)*t.size,k=t.gridY(c+w,h+E),M=t.vertexNormal(c+w,h+E);g[y++]=(z-n)/o,g[y++]=(k-p)/d,g[y++]=(P-l)/o,g[y++]=M[0],g[y++]=M[1],g[y++]=M[2],g[y++]=m+(z/t.size+.5)*v,g[y++]=m+(P/t.size+.5)*v};for(let w=0;w<r;w++)for(let E=0;E<r;E++)T(E,w),T(E,w+1),T(E+1,w),T(E+1,w),T(E,w+1),T(E+1,w+1);return{verts:g,x:n,y:p,z:l,w:o,h:d,d:o}}function ii(t,e,s,i=1,a=0){let r=new Uint8ClampedArray(s*s*4),o=[...e].sort((m,v)=>m.h-v.h),n=o.map(m=>B(m.color)),l=o.map(m=>B(m.steep??m.color)),c=Me(i^20907),h=24/s,f=Me(i^11422),u=240/s,p=680/s,d=0;for(let m=0;m<s;m++){let v=((m+.5)/s-.5)*t.size;for(let g=0;g<s;g++){let y=((g+.5)/s-.5)*t.size,T=Math.min(1,Math.max(0,(t.heightAt(y,v)-t.baseY)/Math.max(t.height,1e-6))),w=1-t.normalAt(y,v).y,E=0;for(;E<o.length-1&&T>=o[E+1].h;)E++;let z=Math.min(E+1,o.length-1),P=Math.max(o[z].h-o[E].h,1e-6),k=E===z?0:ua(.15,.85,(T-o[E].h)/P),M=ua(.22,.5,w),x=0,S=0,A=0;for(let D=0;D<3;D++){let F=n[E][D]+(n[z][D]-n[E][D])*k,G=F+(l[E][D]+(l[z][D]-l[E][D])*k-F)*M;D===0?x=G:D===1?S=G:A=G}1+fe(g*h,m*h,c)*.06+(qs(g,m,i)-.5)*.05;let _=x,R=S,C=A;if(a>0){let D=Math.max(0,Math.min(1,(S-Math.max(x,A))/.12));if(D>0){let F=(fe(g*u,m*u,f)*.62+fe(g*p,m*p,f)*.38)*a*D,G=1+F*.26;_=x*G*(1+F*.1),R=S*G,C=A*G*(1-F*.12)}}{let D=Math.max(0,Math.min(1,((x+S)*.5-A-.04)/.12))*(1-Math.max(0,Math.min(1,(S-Math.max(x,A))/.08)));if(D>0){let F=1+fe(g*u*.55,m*u*.55,f)*.035*D;_*=F,R*=F,C*=F*.99}}r[d++]=_*255,r[d++]=R*255,r[d++]=C*255,r[d++]=255}}return r}function Ur(t=256){let e=new Float32Array(t*t),s=a=>a*a*(3-2*a),i=(a,r,o,n)=>{let l=Math.floor(a),c=Math.floor(r),h=(g,y)=>qs((g%o+o)%o,(y%o+o)%o,n),f=h(l,c),u=h(l+1,c),p=h(l,c+1),d=h(l+1,c+1),m=s(a-l),v=s(r-c);return f+(u-f)*m+(p-f)*v+(f-u-p+d)*m*v};for(let a=0;a<t;a++)for(let r=0;r<t;r++){let o=(r+.5)/t,n=(a+.5)/t,l=.42*i(o*23,n*23,23,23063)+.33*i(n*61,o*61,61,37587)+.25*i(o*97+n*41,n*97-o*41,97,7349),c=(qs(r,a,12791)-.5)*.5;e[a*t+r]=Math.min(1,Math.max(0,.5+(l-.5)*.95+c))}return e}function Ld(t,e=256){let s=1+Math.floor(Math.log2(e)),i=t.createTexture({size:{width:e,height:e},format:"r8unorm",mipLevelCount:s,usage:b.TEXTURE_BINDING|2}),a=Ur(e),r=e;for(let o=0;o<s;o++){let n=new Uint8Array(r*r);for(let l=0;l<r*r;l++){let c=Math.round(a[l]*255);n[l]=c<0?0:c>255?255:c}if(t.queue.writeTexture({texture:i,mipLevel:o},n,{bytesPerRow:r},{width:r,height:r}),o+1<s){let l=r>>1,c=new Float32Array(l*l);for(let h=0;h<l;h++)for(let f=0;f<l;f++){let u=h*2*r+f*2,p=u+r;c[h*l+f]=(a[u]+a[u+1]+a[p]+a[p+1])*.25}a=c,r=l}}return i}function ai(t,e){if(e&&t%e===0)return e;let s=Math.max(1,Math.min(8,Math.round(t/16)));for(;s>1&&t%s!==0;)s--;return s}function ri(t){let e=Math.max(2,Math.round(t)),s=new Float32Array(e*e*6*8),i=0,a=(r,o)=>{s[i]=r/e-.5,s[i+1]=0,s[i+2]=o/e-.5,s[i+3]=0,s[i+4]=1,s[i+5]=0,s[i+6]=r/e,s[i+7]=o/e,i+=8};for(let r=0;r<e;r++)for(let o=0;o<e;o++)o+r&1?(a(o,r),a(o,r+1),a(o+1,r),a(o+1,r),a(o,r+1),a(o+1,r+1)):(a(o,r),a(o,r+1),a(o+1,r+1),a(o,r),a(o+1,r+1),a(o+1,r));return s}function Nr(t,e){return Math.max(t,e/128)}function Wr(t,e,s,i){let a=s===0?0:i.near*Math.pow(i.far/i.near,s/24),r=i.near*Math.pow(i.far/i.near,(s+1)/24),o=(2*t/16-1)*i.tanHalfX,n=(2*(t+1)/16-1)*i.tanHalfX,l=(1-2*e/8)*i.tanHalfY,c=(1-2*(e+1)/8)*i.tanHalfY,h=[o*a,o*r,n*a,n*r],f=[l*a,l*r,c*a,c*r];return{min:[Math.min(...h),Math.min(...f),-r],max:[Math.max(...h),Math.max(...f),-a]}}function Ec(t,e){let s=Math.floor(Math.log(t/e.near)/Math.log(e.far/e.near)*24);return Math.min(23,Math.max(0,s))}function Pc(t,e){let s=[];for(let i=0;i<Ys;i++){let a=Wr(i%16,Math.floor(i/16)%8,Math.floor(i/128),e),r=[];for(let o=0;o<t.length&&r.length<127;o++){let[n,l,c,h]=t[o],f=Math.max(a.min[0],Math.min(a.max[0],n)),u=Math.max(a.min[1],Math.min(a.max[1],l)),p=Math.max(a.min[2],Math.min(a.max[2],c));(n-f)**2+(l-u)**2+(c-p)**2<=h*h&&r.push(o)}s.push(r)}return s}function Xr(){return`
struct LU {
  view: mat4x4f,
  shadowVP: mat4x4f,
  params: vec4f,      // lightCount, slices, near, far
  grid: vec4f,        // tilesX, tilesY, screenW, screenH
  proj: vec4f,        // tanHalfX, tanHalfY, 0, 0
  shadow: vec4f,      // on, biasNdc, texelUv, normalOffWorld
}
@group(0) @binding(0) var<uniform> lu: LU;
@group(0) @binding(1) var<storage, read> lights: array<vec4f>;   // 4 vec4 per light, VIEW space
@group(0) @binding(2) var<storage, read_write> clusters: array<u32>;

const TX = 16u;
const TY = 8u;
const TZ = 24u;
const STRIDE = 128u;

@compute @workgroup_size(64)
fn cs(@builtin(global_invocation_id) gid: vec3u) {
  let c = gid.x;
  if (c >= TX * TY * TZ) { return; }
  let tx = f32(c % TX);
  let ty = f32((c / TX) % TY);
  let slice = f32(c / (TX * TY));
  let near = lu.params.z;
  let far = lu.params.w;
  var zn = near * pow(far / near, slice / f32(TZ));
  if (slice < 0.5) { zn = 0.0; }   // slice 0 reaches the camera
  let zf = near * pow(far / near, (slice + 1.0) / f32(TZ));
  let x0 = (2.0 * tx / f32(TX) - 1.0) * lu.proj.x;
  let x1 = (2.0 * (tx + 1.0) / f32(TX) - 1.0) * lu.proj.x;
  let y0 = (1.0 - 2.0 * ty / f32(TY)) * lu.proj.y;
  let y1 = (1.0 - 2.0 * (ty + 1.0) / f32(TY)) * lu.proj.y;
  let bmin = vec3f(
    min(min(x0 * zn, x0 * zf), min(x1 * zn, x1 * zf)),
    min(min(y0 * zn, y0 * zf), min(y1 * zn, y1 * zf)),
    -zf,
  );
  let bmax = vec3f(
    max(max(x0 * zn, x0 * zf), max(x1 * zn, x1 * zf)),
    max(max(y0 * zn, y0 * zf), max(y1 * zn, y1 * zf)),
    -zn,
  );
  var n = 0u;
  let count = u32(lu.params.x);
  for (var i = 0u; i < count; i = i + 1u) {
    if (n >= STRIDE - 1u) { break; }
    let l = lights[i * 4u];                    // viewPos.xyz + radius
    let p = clamp(l.xyz, bmin, bmax);
    let d = l.xyz - p;
    if (dot(d, d) <= l.w * l.w) {
      clusters[c * STRIDE + 1u + n] = i;
      n = n + 1u;
    }
  }
  clusters[c * STRIDE] = n;
}
`}function Hr(t,e,s){if(t.length<=s)return t;let i=t.map(a=>{let r=e[0]*a.x+e[4]*a.y+e[8]*a.z+e[12],o=e[1]*a.x+e[5]*a.y+e[9]*a.z+e[13],n=e[2]*a.x+e[6]*a.y+e[10]*a.z+e[14];return{l:a,k:Math.hypot(r,o,n)-a.radius}});return i.sort((a,r)=>a.k-r.k),i.length=s,i.map(a=>a.l)}function Yr(t){let e=(t%24+24)%24,s=$e.length-1;for(let m=0;m<$e.length;m++)$e[m].t<=e&&(s=m);let i=$e[s],a=$e[(s+1)%$e.length],r=(a.t-i.t+24)%24||24,o=(e-i.t+24)%24/r,n=(e-6)/12,l=Math.sin(n*Math.PI)*(65*Math.PI/180),c=n*Math.PI,h=Math.cos(l),f=Math.cos(c)*h,u=Math.sin(l),p=-.45*h,d=Math.hypot(f,u,p)||1;return f/=d,u/=d,p/=d,{sunPos:[f,u,p],sunDir:u<-.12?[f,u,p]:[-f,-u,-p],sunColor:Ee(St(i.sun),St(a.sun),o),sunI:i.sunI+(a.sunI-i.sunI)*o,zenith:Ee(St(i.zenith),St(a.zenith),o),horizon:Ee(St(i.horizon),St(a.horizon),o),glow:Ee(St(i.glow),St(a.glow),o),ambient:i.ambient+(a.ambient-i.ambient)*o,ambSky:Ee(St(i.ambSky),St(a.ambSky),o),ambGround:Ee(St(i.ambGround),St(a.ambGround),o),fog:Ee(St(i.fog),St(a.fog),o),stars:i.stars+(a.stars-i.stars)*o,moon:i.moon+(a.moon-i.moon)*o}}function ci(){let t=Math.PI/180,e=[];for(let s of Fd){let i=s.az*t,a=s.el*t,r=[Math.cos(a)*Math.sin(i),Math.sin(a),Math.cos(a)*Math.cos(i)],o=[r[2],0,-r[0]],n=Math.hypot(o[0],o[1],o[2])||1;o=[o[0]/n,o[1]/n,o[2]/n];let l=[r[1]*o[2]-r[2]*o[1],r[2]*o[0]-r[0]*o[2],r[0]*o[1]-r[1]*o[0]];for(let[c,h,f=1]of s.stars){let u=c*t,p=h*t,d=[r[0]+o[0]*u+l[0]*p,r[1]+o[1]*u+l[1]*p,r[2]+o[2]*u+l[2]*p],m=Math.hypot(d[0],d[1],d[2])||1;e.push({x:d[0]/m,y:d[1]/m,z:d[2]/m,b:f})}}return e}function $r(t,e,s,i){let a=0;for(let r of t){let o=Math.hypot(r.dir.x,r.dir.z)||1,n=Math.PI*2/Math.max(r.len,.001),l=n*(r.dir.x/o*e+r.dir.z/o*s)-n*r.speed*i;a+=r.amp*Math.sin(l)}return a}function Kr(t,e,s,i,a,r,o){let n=0,l=0,c=xa(t,r);for(let h of t){if(h.amp*a<1e-5)continue;let f=Math.hypot(h.dir.x,h.dir.z)||1,u=Math.PI*2/Math.max(h.len,.001),p=u*(h.dir.x/f*e+h.dir.z/f*s)-u*h.speed*i,d=Math.min(1.4,h.steep*r)*c*o/(6*u)*Math.cos(p);n+=d*(h.dir.x/f),l+=d*(h.dir.z/f)}return[n,l]}function xa(t,e){let s=0;for(let i of t)i.amp<1e-5||(s+=Math.min(1.4,i.steep*e));return s>4.8?4.8/s:1}function Jr(t,e,s=2){let i=new wr(t),a=i.length,r=Math.max(2,Math.ceil(a/s)+1),o=[];for(let h=0;h<r;h++){let f=i.frame(h/(r-1)),u=Math.min(1,Math.abs(f.ty)/Math.max(Math.hypot(f.tx,f.ty,f.tz),1e-6)),p=f.tz,d=0,m=-f.tx,v=Math.hypot(p,d,m);v<.15?(p=f.bx,d=f.by,m=f.bz):(p/=v,m/=v);let g=e/2;o.push([f.x,f.y,f.z,p,d,m,h/(r-1)*a,u,g])}let n=new Float32Array((r-1)*6*6),l=0,c=(h,f)=>{n[l++]=h[0]+h[3]*h[8]*f,n[l++]=h[1]+h[4]*h[8]*f,n[l++]=h[2]+h[5]*h[8]*f,n[l++]=h[6],n[l++]=f*.5+.5,n[l++]=h[7]};for(let h=0;h<r-1;h++){let f=o[h],u=o[h+1];c(f,-1),c(u,-1),c(f,1),c(f,1),c(u,-1),c(u,1)}return n}function sa(t,e,s,i){let a=t%s;a<0&&(a+=s);let r=e%s;r<0&&(r+=s);let o=Math.imul(a,374761393)+Math.imul(r,668265263)+Math.imul(i,1442695041)>>>0;return o=Math.imul(o^o>>>13,1274126177)>>>0,((o^o>>>16)>>>0)/4294967296}function Id(t,e,s,i){let a=Math.floor(t),r=Math.floor(e),o=t-a,n=e-r,l=o*o*(3-2*o),c=n*n*(3-2*n),h=sa(a,r,s,i),f=sa(a+1,r,s,i),u=sa(a,r+1,s,i),p=sa(a+1,r+1,s,i);return h+(f-h)*l+(u-h)*c+(h-f-u+p)*l*c}function Hs(t,e){let s=0,i=.5,a=1;for(let r=0;r<3;r++)s+=Id(t*a,e*a,16*a,Bd[r])*i,i*=.5,a*=2;return s}function hi(t=512){let s=new Uint8Array(t*t*4),i=a=>{let r=Math.round(a*255);return r<0?0:r>255?255:r};for(let a=0;a<t;a++){let r=(a+.5)/t*16;for(let o=0;o<t;o++){let n=(o+.5)/t*16,l=Hs(n,r),c=(a*t+o)*4;s[c]=i((Hs(n+.12,r)-l)/.8+.5),s[c+1]=i((Hs(n,r+.12)-l)/.8+.5),s[c+2]=i(l),s[c+3]=255}}return s}function Gd(t){return`
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,        // fogNear, fogFar, fogOn, time
  lightDir: vec4f,
  right: vec4f,
  up: vec4f,
  ambSky: vec4f,        // rgb + env strength
  ambGround: vec4f,
  sunCol: vec4f,        // rgb + intensity
}
struct WP {
  info: vec4f,     // centerX, centerZ, sizeW, sizeD
  info2: vec4f,    // level, alpha, ripple, absorb
  shallowC: vec4f, // rgb + foamWidth
  deepC: vec4f,    // rgb + crest threshold
  foamC: vec4f,    // rgb + mode (0 grid, 1 ribbon)
  proj: vec4f,     // projA, projB, screenW, screenH
  flowP: vec4f,    // flow, ampSum, crestGate, groundTexSize (0 = no ground)
  dbg: vec4f,      // x: debug view (0 off, 1 shoal, 2-5 staged), y: grid RES
  wells: array<vec4f, 8>,  // 4 wells x2: (x, z, yaw, floorY), (halfW, halfD, feather, on)
  waves: array<vec4f, 16>, // per wave: (dirx, dirz, amp, len), (speed, steep, 0, 0)
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<uniform> wp: WP;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var envTex: texture_2d<f32>;
@group(0) @binding(4) ${t?"var depthTex: texture_depth_multisampled_2d;":"var depthTex: texture_depth_2d;"}
@group(0) @binding(5) var groundTex: texture_2d<f32>;   // r32float baked terrain heights
@group(0) @binding(6) var rippleTex: texture_2d<f32>;   // baked tileable ripple field (see ripTap)
@group(0) @binding(7) var rippleSamp: sampler;          // repeat + mipped
@group(0) @binding(8) var foamTex: texture_2d<f32>;     // camera-following foam stamp buffer
@group(0) @binding(9) var foamSamp: sampler;            // clamp + linear

// CLUSTERED LIGHTS (group 1, shared with the mesh pipeline) \u2014 so point and
// SPOT lights (a lighthouse beam, a boat's lamp) actually land on the water,
// not just the sun. Same froxel lookup + spot-cone attenuation the mesh FS
// uses; lights are in VIEW space, so the surface normal is taken there too.
struct LU {
  view: mat4x4f,
  shadowVP: mat4x4f,
  params: vec4f,      // lightCount, slices, near, far
  grid: vec4f,        // tilesX, tilesY, screenW, screenH
  proj: vec4f,
  shadow: vec4f,
}
@group(1) @binding(0) var<uniform> lu: LU;
@group(1) @binding(1) var<storage, read> lights: array<vec4f>;
@group(1) @binding(2) var<storage, read> clusters: array<u32>;
@group(1) @binding(3) var shadowMap: texture_depth_2d;
@group(1) @binding(4) var shadowSamp: sampler_comparison;

fn clusterWater(world: vec3f, fragXY: vec2f, n: vec3f, v: vec3f, base: vec3f) -> vec3f {
  var sum = vec3f(0.0);
  if (lu.params.x < 0.5) { return sum; }
  let vpos = (lu.view * vec4f(world, 1.0)).xyz;
  let vz = -vpos.z;
  if (vz <= 0.0) { return sum; }
  let nv = normalize((lu.view * vec4f(n, 0.0)).xyz);   // world normal \u2192 view space
  let vv = normalize((lu.view * vec4f(v, 0.0)).xyz);   // view dir \u2192 view space (glint)
  let tx = min(u32(fragXY.x / lu.grid.z * lu.grid.x), u32(lu.grid.x) - 1u);
  let ty = min(u32(fragXY.y / lu.grid.w * lu.grid.y), u32(lu.grid.y) - 1u);
  let slice = min(u32(max(log(vz / lu.params.z) / log(lu.params.w / lu.params.z) * lu.params.y, 0.0)), u32(lu.params.y) - 1u);
  let cidx = ((slice * u32(lu.grid.y) + ty) * u32(lu.grid.x) + tx) * 128u;
  let nLights = clusters[cidx];
  for (var i = 0u; i < nLights; i = i + 1u) {
    let li = clusters[cidx + 1u + i];
    let l0 = lights[li * 4u];             // viewPos.xyz + radius
    let l1 = lights[li * 4u + 1u];        // rgb\xB7intensity + isSpot
    let toL = l0.xyz - vpos;
    let dist = length(toL);
    if (dist >= l0.w) { continue; }
    let ld = toL / max(dist, 1e-4);
    let dr = dist / l0.w;
    var atten = (1.0 - dr * dr * dr * dr);
    atten = atten * atten / (dist * dist + 1.0);
    if (l1.w > 0.5) {                     // spot cone
      let l2 = lights[li * 4u + 2u];
      let l3 = lights[li * 4u + 3u];
      atten *= smoothstep(l2.w, l3.x, dot(-ld, l2.xyz));
    }
    let ndl = max(dot(nv, ld), 0.0);
    let hv = normalize(ld + vv);
    let spec = pow(max(dot(nv, hv), 0.0), 260.0) * 3.0;   // a bright searchlight streak
    sum += l1.rgb * atten * (base * ndl + vec3f(spec));
  }
  return sum;
}

// Bilinear ground-height read (r32float is unfilterable \u2014 lerp by hand).
fn groundAt(wx: f32, wz: f32) -> f32 {
  let gs = wp.flowP.w;
  let u = clamp((wx - wp.info.x) / wp.info.z + 0.5, 0.0, 1.0) * (gs - 1.0);
  let v = clamp((wz - wp.info.y) / wp.info.w + 0.5, 0.0, 1.0) * (gs - 1.0);
  let fu = floor(u); let fv = floor(v);
  let fx = u - fu; let fy = v - fv;
  let mxi = i32(gs) - 1;
  let ix = i32(fu); let iy = i32(fv);
  let a = textureLoad(groundTex, vec2i(min(ix, mxi), min(iy, mxi)), 0).r;
  let b = textureLoad(groundTex, vec2i(min(ix + 1, mxi), min(iy, mxi)), 0).r;
  let c = textureLoad(groundTex, vec2i(min(ix, mxi), min(iy + 1, mxi)), 0).r;
  let d = textureLoad(groundTex, vec2i(min(ix + 1, mxi), min(iy + 1, mxi)), 0).r;
  return mix(mix(a, b, fx), mix(c, d, fx), fy);
}

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,       // grid: world-scaled ripple uv; ribbon: (arc u, across v)
  @location(3) crest: f32,      // grid: normalised wave lift
  @location(4) slope: f32,      // ribbon: 0 flat -> 1 vertical
  @location(5) fade: f32,       // 1 near the camera -> 0 at the horizon (LOD)
  @location(6) shoalV: f32,     // grid: the wave-damping shoal factor (debug view)
  @location(7) depthV: f32,     // grid: still-water depth from the ground bake (<0 = no bake)
}

// GRID: unit xz -> world, displaced by up to 8 GERSTNER waves.
@vertex
fn vsGrid(@location(0) gIn: vec2f) -> VSOut {
  let t = u.params.w;
  // CAMERA-FOLLOWING TESSELLATION. The radial warp u(0.3 + 2.8u\xB2) packs ~3x
  // more triangles into the grid's middle \u2014 and the middle now FOLLOWS THE
  // CAMERA (clamped into the body rect, snapped to the finest cell so verts
  // don't swim), so density lives wherever the viewer actually is. When it
  // was pinned to the body's centre, a big sea left the play area on ~30-unit
  // cells: coarser than half the preset wavelengths, and the aliased false
  // crests read as jagged teeth at grazing views (Rich's around-the-island
  // report). Every world-anchored input (waves, shoal ground, uv, foam) is
  // evaluated at the vertex's world position, so WHERE the vertices sit is
  // pure sampling density \u2014 the surface itself doesn't move.
  let span = vec2f(wp.info.z, wp.info.w);
  let lo = vec2f(wp.info.x, wp.info.y) - span * 0.5;
  let hi = vec2f(wp.info.x, wp.info.y) + span * 0.5;
  let resG = max(wp.dbg.y, 32.0);                   // this body's grid resolution
  let cell0 = span * (0.3 / resG);                  // finest (centre) cell
  let ctr = floor(clamp(u.camPos.xz, lo, hi) / cell0) * cell0;
  let g = gIn * (vec2f(0.3) + 2.8 * gIn * gIn);
  let pxz = clamp(ctr + g * span, lo, hi);
  var p = vec3f(pxz.x, wp.info2.x, pxz.y);
  // Local cell size (the warp's derivative): each wave fades out BEFORE its
  // wavelength falls under what these cells can represent \u2014 an unrepresentable
  // wave is pure aliasing spikes, never shape.
  let cellV = (vec2f(0.3) + 8.4 * gIn * gIn) * (span / resG);
  let cellW = max(cellV.x, cellV.y);
  // SHOALING: waves flatten as the water gets shallow (and a trough can
  // never dive under a flat beach and depth-cull whole quads).
  //
  // WITH BAKED GROUND (flowP.w > 0 \u2014 pass terrain.heightAt as 'ground'):
  // exact vertical depth, CAMERA-INDEPENDENT. The swash zone is
  // deterministic: waves damp to EXACTLY zero just before the waterline
  // (a still, tide-driven contour \u2014 no animated surface fighting a
  // near-coplanar beach for the depth test), and dry sand parks the
  // sheet firmly below ground. The surf bands + foam + tide sell the
  // run-up. This replaced the depth-buffer estimate on the shore, which
  // flickered with every camera move AND every wave (Rich, twice).
  var shoal = 1.0;
  var dry = -1000.0;
  var bakedDepth = -1.0;
  if (wp.flowP.w > 0.5) {
    let g = groundAt(p.x, p.z);
    bakedDepth = wp.info2.x - g;
    // SHOAL AT THE CELL'S SCALE: distant cells are wide (camera-following
    // warp) \u2014 a point-sampled seabed lets adjacent vertices straddle a shelf
    // contour with full-vs-zero amplitude and the sheet TEARS into
    // world-anchored, swell-scaled teeth along the shelf (Rich's circled
    // patch). Average the seabed over the cell footprint (a manual mip) so
    // damping varies at a rate the mesh can express; near the camera the
    // cells are fine, the blend is ~0 and the exact swash behaviour holds.
    let rampW = max(wp.flowP.y * 1.2, 1.8);
    let smoothK = smoothstep(6.0, 24.0, cellW);
    var gd = g;
    // Only pay the 4 extra seabed taps where they can matter: coarse cells
    // NEAR the shallow ramp. Deep open water (the vast majority of a big
    // sea's vertices) skips straight through \u2014 this was most of the RES-288
    // vertex bill.
    if (smoothK > 0.001 && (wp.info2.x - g) < rampW * 2.0) {
      gd = mix(g, (g
        + groundAt(p.x + cellW, p.z) + groundAt(p.x - cellW, p.z)
        + groundAt(p.x, p.z + cellW) + groundAt(p.x, p.z - cellW)) * 0.2, smoothK);
    }
    let depth = wp.info2.x - gd;                      // still-water depth (signed; tide included)
    shoal = smoothstep(0.22, rampW, depth);
    dry = g;                                          // shoreline parking stays EXACT
  } else {
    // Fallback (open water / no ground fn): estimate from the frame's
    // depth buffer. OCCLUSION IS NOT SHALLOWNESS: geometry well in front
    // (> 6 units) means the vertex is merely hidden \u2014 keep its waves.
    let clip0 = u.viewProj * vec4f(p, 1.0);
    if (clip0.w > 0.01) {
      let ndc = clip0.xyz / clip0.w;
      if (abs(ndc.x) < 1.0 && abs(ndc.y) < 1.0 && ndc.z > 0.0 && ndc.z < 1.0) {
        let px = vec2i(vec2f(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5) * wp.proj.zw);
        let sceneD = textureLoad(depthTex, px, 0);
        let sceneZ = wp.proj.y / (wp.proj.x + sceneD);
        let waterZ = wp.proj.y / (wp.proj.x + ndc.z);
        let diff = sceneZ - waterZ;
        if (diff > -6.0) {
          let along = max(diff, 0.0);
          let toCam = u.camPos.xyz - p;
          let vd = along * clamp(abs(toCam.y) / max(length(toCam), 1e-3), 0.06, 1.0);
          shoal = smoothstep(0.05, max(wp.flowP.y * 1.2, 1.6), vd + 0.25);
        }
      }
    }
  }
  // HORIZON LOD: waves fade OUT with camera distance \u2014 a far swell is
  // subpixel, perspective says the horizon line is FLAT, and every unit of
  // amplitude out there is wasted silhouette wobble + shading cost.
  let camD = distance(u.camPos.xyz, p);
  let fade = 1.0 - smoothstep(700.0, 2400.0, camD);
  var nrm = vec3f(0.0, 1.0, 0.0);
  var lift = 0.0;
  for (var i = 0; i < 8; i = i + 1) {
    let wa = wp.waves[i * 2];
    let wb = wp.waves[i * 2 + 1];
    if (wa.z < 1e-5) { continue; }
    let d = normalize(vec2f(wa.x, wa.y) + vec2f(1e-6));
    let k = 6.2831853 / max(wa.w, 1e-3);
    let ph = k * dot(d, vec2f(p.x, p.z)) - k * wb.x * t;
    let s = sin(ph); let c = cos(ph);
    // Nyquist guards. Amplitude: full while a wavelength spans 3+ cells,
    // gone by 2 (below that, sampling turns the wave into spikes, not shape).
    // SHARPNESS dies much earlier: the trochoidal term displaces vertices
    // SIDEWAYS by up to half a cell at coarse sampling, shearing quads into
    // the pale jagged shards that ride the crests at high swell (Rich's
    // teeth). A big ROUNDED swell reads fine on 3 samples; a sharpened one
    // needs 8+. Near the camera cells are fine and crests stay razor.
    let cl = cellW / max(wa.w, 1e-3);
    let rep = 1.0 - smoothstep(0.3, 0.55, cl);
    let srep = 1.0 - smoothstep(0.12, 0.3, cl);
    let amp = wa.z * shoal * fade * rep;
    let sharp = wb.y * srep;
    let q = sharp / (k * wa.z * 6.0);
    p.x += q * amp * d.x * c;
    p.z += q * amp * d.y * c;
    p.y += amp * s;
    lift += amp * s;
    // Analytic normal accumulation (standard Gerstner derivatives).
    nrm.x -= d.x * amp * k * c;
    nrm.z -= d.y * amp * k * c;
    nrm.y -= sharp * amp * k * s / 6.0;
  }
  // DRY SAND: where the ground rises above the (tide-shifted) waterline
  // the sheet SINKS CONTINUOUSLY below it \u2014 from at-level at the line to
  // 0.6 under by +0.6 of ground rise. A binary park (the first cut)
  // snapped whole triangles in and out as the tide crossed each VERTEX's
  // ground height \u2014 Rich's 'waves filling in chunk by chunk'. This field
  // is continuous in world space, so the waterline glides.
  if (dry > -999.0) {
    let above = dry - wp.info2.x;
    if (above > 0.0) {
      p.y = min(p.y, mix(wp.info2.x, dry - 0.6, smoothstep(0.0, 0.6, above)));
    }
  }
  // WATER WELLS: dry oriented boxes (boat hulls) \u2014 the surface is pressed
  // down to the well's floor inside, feathered outside, so waves can never
  // rise through a watertight hull; the resulting dip around the hull reads
  // as displacement. Gameplay heightAt intentionally IGNORES wells: hulls
  // ride the undisturbed wave.
  for (var wi = 0; wi < 4; wi = wi + 1) {
    let wA = wp.wells[wi * 2];
    let wB = wp.wells[wi * 2 + 1];
    if (wB.w < 0.5) { continue; }
    let cy = cos(wA.z); let sy = sin(wA.z);
    let dw = vec2f(p.x - wA.x, p.z - wA.y);
    let lx = abs(cy * dw.x - sy * dw.y);
    let lz = abs(sy * dw.x + cy * dw.y);
    let fe = max(wB.z, 1e-3);
    let k = (1.0 - smoothstep(wB.x, wB.x + fe, lx)) * (1.0 - smoothstep(wB.y, wB.y + fe, lz));
    p.y = mix(p.y, min(p.y, wA.w), k);
  }
  var out: VSOut;
  out.world = p;
  out.pos = u.viewProj * vec4f(p, 1.0);
  out.normal = normalize(nrm);
  out.uv = p.xz * 0.22;
  out.crest = lift / max(wp.flowP.y, 1e-4);
  out.slope = 0.0;
  out.fade = fade;
  out.shoalV = shoal;
  out.depthV = bakedDepth;
  return out;
}

// RIBBON: baked strip; uv.x is arc distance, slope is a vertex fact.
@vertex
fn vsRibbon(@location(0) pos: vec3f, @location(1) uv: vec2f, @location(2) slope: f32) -> VSOut {
  let t = u.params.w;
  var p = pos;
  // A whisper of bob so still sections aren't glass.
  p.y += sin(uv.x * 1.7 - t * wp.flowP.x * 0.8) * 0.03;
  var out: VSOut;
  out.world = p;
  out.pos = u.viewProj * vec4f(p, 1.0);
  out.normal = vec3f(0.0, 1.0, 0.0);
  out.uv = uv;
  out.crest = 0.0;
  out.slope = slope;
  out.fade = 1.0;
  out.shoalV = 1.0;
  out.depthV = -1.0;
  return out;
}

// The ripple/foam noise is a BAKED tileable texture (bakeRippleField below \u2014
// the same once-only recipe as the underwater caustics). The fbm loops that
// used to run here 7-8x per fragment (ripple gradient x6, foam, streaks) were
// most of the water's frame cost. RG = the field's forward-difference gradient
// at the original e = 0.12 step (decode: (rg - 0.5) * 0.8), B = the field
// itself. The tile spans RIPPLE_TILE noise units; implicit-LOD sampling means
// far water flattens through the mip chain automatically instead of fizzing.
fn ripTap(p: vec2f, bias: f32) -> vec4f {
  return textureSampleBias(rippleTex, rippleSamp, p * 0.0625, bias);  // p / RIPPLE_TILE
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let t = u.params.w;
  let ribbon = wp.foamC.w > 0.5;
  // DEBUG VIEW (water.debug = true): paint the wave-damping shoal factor,
  // red = damped/shallow -> green = full waves. Artifacts that trace the
  // red/green contour are shoal-boundary problems, not wave problems.
  // (Uniform branch \u2014 the implicit-LOD taps below stay in uniform flow.)
  if (wp.dbg.x > 0.5 && wp.dbg.x < 1.5) {
    return vec4f(mix(vec3f(0.9, 0.1, 0.1), vec3f(0.1, 0.8, 0.2), in.shoalV), 1.0);
  }

  // \u2500\u2500 Detail ripple normals: two counter-scrolled noise fields \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  var ruv = in.uv;
  var flowT = vec2f(t * 0.06, t * 0.045);
  if (ribbon) {
    // Streams: uv space is (along, across) \u2014 scroll DOWNSTREAM, stretched.
    // The scroll speed must be CONSTANT along the strip: a slope-varying
    // speed inside the phase shears the pattern by t x d(speed)/du without
    // bound, and patches of the stream visibly ran BACKWARDS (Rich's
    // screenshot). Slope shows through foam amount instead.
    ruv = vec2f(in.uv.x * 0.55 - t * wp.flowP.x * 0.6, in.uv.y * 2.6);
    flowT = vec2f(0.0);
  }
  // FRAGMENT LOD: the detail fades with the same horizon factor as the waves
  // \u2014 far water is a flat reflector. Two taps of the baked gradient replace
  // the old 6 fbm loops (which were most of the water's frame cost); the mip
  // chain handles the far-field flattening the hard branches used to.
  let rip = wp.info2.z * (0.25 + 0.75 * in.fade);
  // Gradient taps ride one mip SHARPER (bias -1): the box-filtered mips kill
  // ripple detail a band too early, and mid-range water without ripple shows
  // the raw interpolated Gerstner normals as flat panels.
  let rT0 = ripTap(ruv + flowT, -1.0);
  let rT1 = ripTap(ruv * 1.7 - flowT * 1.3 + vec2f(51.0), -1.0);
  // The second, finer field only close-in (it is subpixel past mid-range).
  var dn = (rT0.rg - 0.5) * 0.8
         + (rT1.rg - 0.5) * 0.8 * smoothstep(0.3, 0.45, in.fade);
  dn *= smoothstep(0.0, 0.06, in.fade);
  // Foam + streak fields (B channel), sampled HERE: implicit-LOD taps must
  // stay in uniform control flow, and the underside branch below returns
  // non-uniformly.
  let foamN = ripTap(in.uv * 5.0 + vec2f(t * 0.14, -t * 0.1), 0.0).b;
  let streakN = ripTap(vec2f(in.uv.x * 0.8 - t * wp.flowP.x * 0.85, in.uv.y * 5.0), 0.0).b;
  // Specular sanity at distance: where a pixel covers a wide patch of water
  // (big ruv footprint) the ripple detail is sub-pixel, and a 340-power sun
  // lobe on the smooth interpolated normal paints whole far triangles solid
  // white. Fade the glint with the footprint \u2014 far water keeps the broad
  // env sheen, loses the razor sparkle. (fwidth needs uniform control flow \u2014
  // compute here, before the underside branch's early return.)
  let glintK = 1.0 / (1.0 + dot(fwidth(ruv), vec2f(1.0)) * 3.0);
  // GERSTNER NORMAL GUARD: at storm swell the analytic normal on steep crest
  // backs collapses toward (or past) horizontal; interpolated across the big
  // warped far triangles, that slams the fresnel term to its ceiling and
  // paints whole triangles flat sky-grey (Rich's screenshot). Water the
  // camera can see keeps a decidedly upward normal.
  var gN = in.normal;
  gN.y = max(gN.y, 0.35);
  var n = normalize(gN + vec3f(dn.x * rip * 2.2, 0.0, dn.y * rip * 2.2));

  // \u2500\u2500 SURFACE FROM BELOW \u2014 Snell's window \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  // Seen from underneath, the whole sky compresses into a ~97\xB0 cone overhead
  // (critical angle 48.6\xB0, n=1.333); outside it, total internal reflection
  // shows a dim mirror of the murk, Fresnel-brightening toward the rim. Same
  // rippled normal + vertex displacement as the top face (drawn double-sided,
  // cullMode:'none'), so the crossing has no crack, and the window edge
  // dances with the ripples. GATE ON CAMERA BELOW THE STILL-WATER LEVEL \u2014 a
  // per-water constant. NOT the rippled normal (facets tilting away from an
  // above-water camera painted grey TIR patches), and NOT the displaced
  // fragment height (at high swell, distant CRESTS rise above a low camera's
  // eye and their fragments flipped underside: jagged bright teeth mid-sea
  // and a broken horizon line \u2014 Rich's screenshots, both).
  if (!ribbon && u.camPos.y < wp.info2.x) {
    let vb = normalize(u.camPos.xyz - in.world);
    let nvb = dot(n, vb);
    {
      // Surface foam (wakes, shore froth) reads from BELOW as white patches
      // on the ceiling \u2014 sample the stamp buffer here too.
      let fuvU = (in.world.xz - vec2f(wp.dbg.z, wp.dbg.w)) / 360.0 + 0.5;
      let inbU = step(0.0, fuvU.x) * step(fuvU.x, 1.0) * step(0.0, fuvU.y) * step(fuvU.y, 1.0);
      let foamU = smoothstep(0.05, 0.8, textureSampleLevel(foamTex, foamSamp, fuvU, 0.0).r * inbU);
      let ci = clamp(-nvb, 0.0, 1.0);         // 1 = straight up \u2192 0 = grazing
      let r = refract(-vb, -n, 1.333);        // water \u2192 air; vec3(0) marks TIR
      // The TIR mirror must be ALIVE and LUMINOUS. Two dead-ceiling traps:
      // (1) tinting by the fog colour rendered it as dark murk-slab \u2014 the
      // ceiling is lit by TRANSMITTED SKYLIGHT, so lift the fog tint toward
      // white (sqrt is a cheap hue-preserving brighten); (2) the implicit-LOD
      // ripple tap mips to a flat average at distance \u2014 a fixed-level tap
      // keeps the wave pattern rolling all the way out.
      let ripC = textureSampleLevel(rippleTex, rippleSamp, (ruv + flowT) * 0.0625, 1.5).b;
      let bright = sqrt(u.fogColor.rgb);
      let mirror = bright * (0.68 + 0.75 * ripC);
      // ONE COLOUR FAMILY for the whole ceiling. Three generations of
      // "holes in the waves" (crisp clouds through translucency, horizon-
      // white env patches, dark-window blobs at night/temperate \u2014 Rich's
      // screenshots) all came from the same root: the window region wore an
      // ENV-derived colour while TIR wore a FOG-derived one, split along
      // the hard ripple-modulated refract() cutoff. Any tint or time of day
      // where the two families differ paints crisp wave-shaped patches.
      // Now the ceiling is ALWAYS the water's own luminous hue; the Snell
      // window ADDS the sky's refracted LUMINANCE (light, not a colour
      // swap), and the rim dissolves over a soft band of the true Snell
      // criterion (sinT crosses 1) instead of the refract() hard edge.
      let sinT = 1.333 * sqrt(max(1.0 - ci * ci, 0.0));
      let windowK = smoothstep(1.12, 0.8, sinT);   // 1 in the window \u2192 0 in TIR
      var skyLum = 0.35;                           // TIR fallback: no refracted ray
      if (dot(r, r) >= 1e-5) {
        var rr = normalize(r);
        // Elevation floor: refraction expands angles, so an unfloored sample
        // lands in the env's horizon band. Mip 3: light, not cloud shapes.
        rr.y = max(rr.y, 0.3);
        let eu = atan2(rr.x, rr.z) / 6.28318530718 + 0.5;
        let ev = 0.5 - asin(clamp(rr.y, -1.0, 1.0)) / 3.14159265;
        let sky = textureSampleLevel(envTex, samp, vec2f(eu, ev), 3.0).rgb;
        skyLum = dot(sky, vec3f(0.3, 0.55, 0.15));
      }
      var col = mirror * (1.0 + windowK * (0.25 + 0.9 * skyLum));
      let hv2 = normalize(vb - u.lightDir.xyz);
      col += u.sunCol.rgb * u.sunCol.w * pow(max(dot(-n, hv2), 0.0), 48.0) * 0.5;
      col = mix(col, u.fogColor.rgb, 0.18);   // green-blue transmitted tint
      // The WHOLE ceiling shimmers with the rolling ripple field \u2014 window
      // included. The env-sampled window is a smooth average: without this
      // the region inside the Snell cone rendered as flat glass (raw-sky
      // lookalike), and only the TIR rim carried any wave texture.
      col *= 0.82 + 0.38 * ripC;
      // The WINDOW is genuinely see-through (the real sky/island/ball-top
      // belong there); TIR stays a near-opaque living mirror. The original
      // sun-through-the-surface bug was translucency in the TIR REGIONS \u2014
      // fully opaque everywhere was the overcorrection (Rich: "can't see
      // through the waves").
      // WHAT'S BEHIND this pixel decides the window's transparency. The
      // Snell window used to blend 60% of whatever the framebuffer held \u2014
      // for most of the ceiling that is the RAW SKY DOME, whose crisp
      // unrefracted clouds and full sun disc punched through as cloud-shaped
      // HOLES in the water (Rich circled them). The sky's light belongs on
      // the ceiling only via the env-window colour; but GEOMETRY above the
      // surface (a hull, the ball, the island) should still ghost through.
      // Sky pixels are exactly the ones no solid wrote: scene depth = 1.
      let udims = vec2i(textureDimensions(depthTex));
      let upx = clamp(vec2i(in.pos.xy), vec2i(0), udims - 1);
      let behind = textureLoad(depthTex, upx, 0);
      var ab = 0.95;
      if (behind < 0.99999) {
        ab = mix(0.95, 0.4, windowK);
        // The ripple varies the alpha so the ghost is broken up by the
        // rolling wave pattern instead of showing crisp edges.
        ab = clamp(ab + (ripC - 0.5) * 0.3, 0.35, 0.98);
      }
      col = mix(col, vec3f(0.92, 0.96, 0.97), foamU * 0.75);
      ab = max(ab, foamU * 0.95);             // foam patches are solid
      if (u.params.z > 0.5) {
        let fb = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
        col = mix(col, u.fogColor.rgb, fb);
      }
      return vec4f(col * ab, ab);
    }
  }
  // dbg 2: flat green AFTER the underside branch \u2014 if artifacts survive
  // here they come from that branch (its return above still runs).
  if (wp.dbg.x > 1.5 && wp.dbg.x < 2.5) { return vec4f(0.1, 0.8, 0.2, 1.0); }

  // \u2500\u2500 Scene thickness from the opaque depth (soft shoreline) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  let px = vec2i(in.pos.xy);
  let sceneD = textureLoad(depthTex, px, 0);
  let sceneZ = wp.proj.y / (wp.proj.x + sceneD);
  let waterZ = wp.proj.y / (wp.proj.x + in.pos.z);
  let thickView = max(sceneZ - waterZ, 0.0);
  // At DISTANCE the depth-buffer thickness is polygon-modulated: the water
  // surface Z interpolates across coarse cells, and over a shallow plain
  // that pumps the optical depth through the shallow ramp in polygon-shaped
  // patches \u2014 pale sand-through-water wedges riding the crests, growing with
  // swell, view-dependent (the TRUE root of Rich's teeth; every earlier
  // suspect only dressed them). So the far field blends to the BAKED ground
  // thickness under the displaced surface \u2014 smooth and view-independent \u2014
  // while the depth-buffer version stays authoritative near the camera
  // (rock/pier foam collars, exact shoreline dissolve).
  var thick = thickView;
  if (in.depthV >= 0.0) {
    let thickBaked = max(in.world.y - (wp.info2.x - in.depthV), 0.0);
    thick = mix(thickBaked, thickView, glintK);
  }

  // \u2500\u2500 Base colour + opacity by optical depth \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  let absorb = wp.info2.w;
  let depthK = 1.0 - exp(-thick * absorb);
  var base = mix(wp.shallowC.rgb, wp.deepC.rgb, depthK);
  var alpha = mix(0.3, wp.info2.y, 1.0 - exp(-thick * absorb * 1.7));
  // THE SEAM DISSOLVE factor: at zero thickness the water must vanish,
  // not cut. Applied at the very END \u2014 the first cut multiplied it in
  // here, and the foam max() below hoisted alpha right back up to 0.9 at
  // the geometric waterline (Rich's screenshot: a hard line with lovely
  // surf strictly below it).
  let edge = smoothstep(0.0, 0.45, thick);
  if (ribbon) {
    base = mix(wp.shallowC.rgb, wp.deepC.rgb, 0.45);
    alpha = wp.info2.y * (0.55 + 0.45 * in.slope);
    // Feathered strip edges.
    alpha *= smoothstep(0.0, 0.16, in.uv.y) * smoothstep(1.0, 0.84, in.uv.y);
  }

  // dbg 3: the raw optical-depth colour, no lighting.
  if (wp.dbg.x > 2.5 && wp.dbg.x < 3.5) { return vec4f(base, 1.0); }

  // \u2500\u2500 Lighting: hemisphere-ish ambient + sun + env fresnel + glint \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  let v = normalize(u.camPos.xyz - in.world);
  // FAR-FIELD SHADING NORMAL for the view-razor terms (fresnel + glint).
  // The vertex normal is polygon-quantised at coarse cells, and pow(1-NV, 5)
  // is a razor: its knee traced the triangle edges as hard pale sky-mirror
  // shards riding the far crests, growing with swell \u2014 Rich's teeth, the
  // FINAL form (staged-debug stage 4 lit them up). So the far field takes
  // its normal from the baked ripple field sampled PER-PIXEL at swell scale
  // \u2014 smooth wave-like variation with no polygons in it \u2014 and blends toward
  // the true geometric normal as cells refine near the camera.
  let farT = ripTap(in.world.xz * 0.021 + flowT * 2.0, 0.0);
  let farN = normalize(vec3f((farT.r - 0.5) * 1.1, 1.0, (farT.g - 0.5) * 1.1));
  // glintK\xB2 \u2014 the handoff must collapse FAST: at the mid band the vertex
  // normal still carried ~40% at plain glintK and its polygon pattern bled
  // through the fresnel knee as faint shards.
  let nS = normalize(mix(farN, n, glintK * glintK));
  let NV = max(dot(nS, v), 1e-3);
  let ambient = mix(u.ambGround.rgb, u.ambSky.rgb, 0.85) * u.fogColor.a;
  // Diffuse rides nS too \u2014 vertex-normal diffuse re-drew the polygon edges
  // as a sawtooth light/dark boundary on the far wave slopes.
  var rgb = base * (ambient + u.sunCol.rgb * u.sunCol.w * max(dot(nS, -u.lightDir.xyz), 0.0) * 0.55);
  // Fresnel env reflection: the water reflects the SKY the world lights by.
  if (u.ambSky.w > 0.001) {
    var R = reflect(-v, nS);
    // Rippled normals push grazing reflections BELOW the horizon \u2014 that
    // samples the env's dark ground half and paints black patches on the
    // surface (Rich's screenshot). Water reflects sky: clamp to it.
    R.y = max(R.y, 0.035);
    let eu = atan2(R.x, R.z) / 6.28318530718 + 0.5;
    let ev = 0.5 - asin(clamp(R.y, -1.0, 1.0)) / 3.14159265;
    let env = textureSampleLevel(envTex, samp, vec2f(eu, ev), 1.0).rgb;
    let F = 0.02 + 0.98 * pow(1.0 - NV, 5.0);
    rgb = mix(rgb, env * u.ambSky.w, clamp(F * 2.4, 0.0, 0.75));
    alpha = min(alpha + F * 0.5, 1.0);
  }
  // Sun glint: tight blinn lobe off the rippled normal, footprint-faded
  // (glintK) so it never paints flat far triangles solid.
  let hv = normalize(v - u.lightDir.xyz);
  rgb += u.sunCol.rgb * u.sunCol.w * pow(max(dot(nS, hv), 0.0), 340.0) * 2.4 * glintK;
  // Dynamic point/spot lights (lighthouse beam, lamps) land on the surface.
  rgb += clusterWater(in.world, in.pos.xy, n, v, base);
  // dbg 4: lit colour before foam.
  if (wp.dbg.x > 3.5 && wp.dbg.x < 4.5) { return vec4f(rgb, 1.0); }

  // \u2500\u2500 Foam (foamN/streakN were sampled up top, before the underside gate) \u2500\u2500
  var foam = 0.0;
  if (!ribbon && in.fade > 0.04) {
    // Shore band: thin water + an animated waterline wobble.
    let fw = wp.shallowC.w;
    // The waterline is wobbled by the NOISE FIELD only \u2014 a sine plane-wave
    // here (however small) is coherent across the whole bay and reads as
    // diagonal corduroy through every wide foam band.
    let shore = 1.0 - smoothstep(0.0, fw, thick + (foamN - 0.5) * fw * 0.9);
    // Crest whitecaps: high lift + noise gate \u2014 GATED by absolute wave
    // height (flowP.z): a pond's 5 cm ripples must never foam like surf.
    // FOOTPRINT-FADED (glintK, same as the sun glint): in.crest interpolates
    // across whole coarse mid-distance triangles and the steep threshold
    // then paints them as hard-edged white shards riding the crests \u2014 THE
    // teeth. Whitecaps are near-field detail; the far sea reads through the
    // env sheen instead.
    let crest = smoothstep(wp.deepC.w, wp.deepC.w + 0.35, in.crest) * smoothstep(0.45, 0.72, foamN) * wp.flowP.z * glintK;
    // SURF: breaker fronts MARCHING up the shallows. Phase rides the still-
    // water DEPTH \u2014 contours are shore-parallel by definition, so the fronts
    // follow any coastline shape, and advancing the phase with time walks
    // each band toward thinner water: successive breakers running in. Ride
    // the BAKED ground depth (smooth, camera-independent) when the water has
    // one: the first cut rode the depth-buffer thickness, which at grazing
    // distance is aliased and wave-modulated \u2014 fract() of that noise sprayed
    // jagged white shards over the shallows, riding the crests and growing
    // with swell (Rich's teeth, the whole saga). The view thickness remains
    // the fallback for bakeless waters (and still drives shore/collar foam).
    let surfLen = fw * 2.8;
    // Phase rides the BAKED still depth: contours are shore-parallel by
    // definition, camera-independent, wave-independent. (The diagonal
    // stripes once blamed on this were the waterline wobble above.)
    let sd = select(thick, max(in.depthV, 0.0), in.depthV >= 0.0);
    var surf = 0.0;
    if (sd < surfLen * 2.4) {
      let ph = fract(sd / surfLen + t * 0.2 + (foamN - 0.5) * 0.35);
      // NARROW leading edge with CLEAR water between bands \u2014 breaker
      // lines, not froth (the first cut foamed the whole shallows over).
      let band = smoothstep(0.8, 0.94, ph) * smoothstep(1.0, 0.97, ph);
      surf = band * smoothstep(0.42, 0.68, foamN)
        * (1.0 - sd / (surfLen * 2.4))
        * (0.3 + 0.7 * wp.flowP.z) * 0.85;
    }
    foam = max(max(shore * 0.9, crest * 0.8), surf);
    // HULL FOAM (wake + collar): read the camera-following FOAM STAMP buffer
    // \u2014 wells stamp it every frame and it decays + diffuses over time, so
    // wakes CURVE with the boat's real path and fade like froth, and the
    // waterline ring hugs the hull per-pixel (the first cut evaluated the
    // ring per-VERTEX and it smeared across whole cells, and drew the wake
    // as a heading-locked streak that rotated with the boat \u2014 both wrong).
    let fuvL = (in.world.xz - vec2f(wp.dbg.z, wp.dbg.w)) / 360.0 + 0.5;
    let inb = step(0.0, fuvL.x) * step(fuvL.x, 1.0) * step(0.0, fuvL.y) * step(fuvL.y, 1.0);
    let stampF = textureSampleLevel(foamTex, foamSamp, fuvL, 0.0).r * inb;
    foam = max(foam, smoothstep(0.05, 0.85, stampF) * (0.35 + 0.65 * smoothstep(0.28, 0.6, foamN + stampF * 0.25)));
  } else if (ribbon) {
    // Streams: white water grows with SLOPE (the waterfall look), plus
    // lacy edges and flow streaks.
    let streak = streakN;
    let edges = 1.0 - smoothstep(0.05, 0.3, min(in.uv.y, 1.0 - in.uv.y));
    foam = clamp(in.slope * 1.6 * smoothstep(0.3, 0.75, streak) + edges * 0.4 * smoothstep(0.4, 0.7, streak), 0.0, 1.0);
  }
  rgb = mix(rgb, wp.foamC.rgb * (0.35 + ambient * 0.9 + u.sunCol.w * 0.5), foam);
  alpha = max(alpha, foam * 0.9);
  // dbg 5: after foam.
  if (wp.dbg.x > 4.5 && wp.dbg.x < 5.5) { return vec4f(rgb, 1.0); }
  // ...and only NOW the seam dissolve, so the foam sheet itself feathers
  // into the sand instead of ending on the depth-test cut.
  if (!ribbon) { alpha *= edge; }

  // \u2500\u2500 Fog (the same law as everything else) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  return vec4f(rgb * alpha, alpha);
}
`}function J(t,e,s){let i=Math.imul(t|0,374761393)^Math.imul(e|0,668265263)^Math.imul(s|0,1274126177);return i=Math.imul(i^i>>>13,1103515245),i^=i>>>16,(i>>>0)/4294967296}function di(t=16,e=1){let s=js.length,i=new Uint8Array(t*t*4*s);for(let a=0;a<s;a++)i.set(Ud[js[a]](t,e+a*131),a*t*t*4);return{data:i,layers:s,res:t}}function pi(t,e,s){let i=Math.max(1,e>>1),a=Math.max(1,s>>1),r=new Uint8Array(i*a*4);for(let o=0;o<a;o++)for(let n=0;n<i;n++)for(let l=0;l<4;l++){let c=n*2,h=o*2,f=Math.min(e-1,c+1),u=Math.min(s-1,h+1);r[(o*i+n)*4+l]=t[(h*e+c)*4+l]+t[(h*e+f)*4+l]+t[(u*e+c)*4+l]+t[(u*e+f)*4+l]>>2}return{px:r,w:i,h:a}}function io(t,e,s){return t&&e?0:3-((t?1:0)+(e?1:0)+(s?1:0))}function ao(t,e){return e===2?t.top:e===3?t.bottom:t.side}function vi(t,e,s,i,a){let r=[];for(let o=0;o<a;o++)for(let n=0;n<a;n++)for(let l=0;l<a;l++){let c=e+l,h=s+o,f=i+n,u=t(c,h,f);if(u===0)continue;let p=fi[u];for(let d=0;d<6;d++){let m=so[d],v=m.n,g=t(c+v[0],h+v[1],f+v[2]);if(ra(g)||g===u&&!p.opaque)continue;let y=ao(p,d),T=c+v[0],w=h+v[1],E=f+v[2],z=m.u,P=m.v,k=(D,F)=>{let G=[c+m.off[0]+D*z[0]+F*P[0],h+m.off[1]+D*z[1]+F*P[1],f+m.off[2]+D*z[2]+F*P[2]],W=D===1?1:-1,X=F===1?1:-1;return{pos:G,ao:io(ra(t(T+W*z[0],w+W*z[1],E+W*z[2])),ra(t(T+X*P[0],w+X*P[1],E+X*P[2])),ra(t(T+W*z[0]+X*P[0],w+W*z[1]+X*P[1],E+W*z[2]+X*P[2])))}},M=k(0,0),x=k(1,0),S=k(1,1),A=k(0,1),_=m.uv,R=[M,x,S,A],C=M.ao+S.ao>x.ao+A.ao?[1,2,3,1,3,0]:[0,1,2,0,2,3];for(let D of C){let F=R[D];r.push(F.pos[0],F.pos[1],F.pos[2],_[D][0],_[D][1],y,d,eo[F.ao])}}}return new Float32Array(r)}function gi(t,e,s,i,a,r,o,n=64){let l=Math.hypot(a,r,o)||1;a/=l,r/=l,o/=l;let c=Math.floor(e),h=Math.floor(s),f=Math.floor(i),u=Math.sign(a),p=Math.sign(r),d=Math.sign(o),m=a!==0?Math.abs(1/a):1/0,v=r!==0?Math.abs(1/r):1/0,g=o!==0?Math.abs(1/o):1/0,y=(x,S)=>S>0?Math.floor(x)+1-x:x-Math.floor(x),T=a!==0?y(e,u)*m:1/0,w=r!==0?y(s,p)*v:1/0,E=o!==0?y(i,d)*g:1/0,z=0,P=0,k=0,M=0;if(Fr(t(c,h,f)))return{x:c,y:h,z:f,nx:0,ny:0,nz:0,dist:0};for(;M<=n;)if(T<w&&T<E?(c+=u,M=T,T+=m,z=-u,P=0,k=0):w<E?(h+=p,M=w,w+=v,z=0,P=-p,k=0):(f+=d,M=E,E+=g,z=0,P=0,k=-d),Fr(t(c,h,f)))return{x:c,y:h,z:f,nx:z,ny:P,nz:k,dist:M};return null}function yi(t,e={}){let s=e.type??"island",i=e.seed??1,a=Me(i),r=t.sx,o=t.sy,n=t.sz,l=e.seaLevel??(s==="island"?Math.floor(o*.36):s==="plains"?Math.floor(o*.3):-1),c=Math.floor(o*(s==="flat"?.5:s==="mountains"?.28:.4)),h=r/2,f=n/2,u=Math.min(r,n)*.5,p=(d,m)=>{if(s==="flat")return c;let v;if(s==="mountains"){let g=0,y=1,T=0,w=d*.02,E=m*.02;for(let z=0;z<5;z++)g+=(1-Math.abs(Yt(w,E,a,{octaves:1})))*y,T+=y,y*=.5,w*=2.1,E*=2.1;v=c+g/T*(o*.55)}else if(s==="hills")v=c+Yt(d*.03,m*.03,a,{octaves:5})*(o*.3);else{let g=s==="plains"?o*.12:o*.3;if(v=c+Yt(d*.02,m*.02,a,{octaves:5})*g,s==="island"){let y=1-Od(.55,.98,Math.hypot(d-h,m-f)/u);v=l-4+(v-(l-4))*y}}return Math.max(1,Math.min(o-1,Math.floor(v)))};for(let d=0;d<n;d++)for(let m=0;m<r;m++){let v=p(m,d),g=Math.max(v,l);for(let y=0;y<=g;y++){let T=0;if(y>v)T=l>=0&&y<=l?gt.water:0;else if(y===0)T=gt.bedrock;else if(y===v)l>=0&&v<=l+1?T=gt.sand:v>o*.62?T=gt.snow:T=gt.grass;else if(y>v-4)T=l>=0&&v<=l+1?gt.sand:gt.dirt;else{let w=Ye(m*92821+y*689+d*7+i*13>>>0)();T=w>.985?gt.goldOre:w>.95?gt.coalOre:gt.stone}T&&t.set(m,y,d,T)}}(e.trees??!0)&&Nd(t,i,e.treeDensity??1)}function Nd(t,e,s){let i=Ye(e*7+101>>>0),a=t.sx,r=t.sz,o=Math.floor(a*r*.006*s);for(let n=0;n<o;n++){let l=2+(i()*(a-4)|0),c=2+(i()*(r-4)|0),h=t.columnTop(l,c);if(h<0||t.get(l,h,c)!==gt.grass)continue;let f=4+(i()*3|0);for(let p=1;p<=f;p++)t.set(l,h+p,c,gt.log);let u=h+f;for(let p=-1;p<=2;p++)for(let d=-2;d<=2;d++)for(let m=-2;m<=2;m++)Math.abs(d)+Math.abs(p)+Math.abs(m)>3||d===0&&m===0&&p<2||i()<.82&&t.get(l+d,u+p,c+m)===0&&t.set(l+d,u+p,c+m,gt.leaves)}}function Hd(){let t=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,.5,.5],[-.5,.5,.5]],e=(s,i)=>[t[s],t[i]];return[e(0,1),e(1,2),e(2,3),e(3,0),e(4,5),e(5,6),e(6,7),e(7,4),e(0,4),e(1,5),e(2,6),e(3,7)]}function no(t,e,s,i){let a=t;t?e>s+i&&(a=!1):e<s-i&&(a=!0);let r=Math.max(0,s-e);return{submerged:a,depth:r}}function ba(t,e){let s=Math.max(0,e);return[Math.exp(-t[0]*s),Math.exp(-t[1]*s),Math.exp(-t[2]*s)]}function lo(t,e,s){let i=B(t.waterColor),a=ba(t.sunSigma,e),r=jt(s),o=(i[0]+i[1]+i[2])/3,n=T=>T+(o-T)*r*.5,l=1-.2*r,c=T=>.06+.94*Math.pow(Math.max(T,0),1.8),h=n(i[0])*c(a[0])*l,f=n(i[1])*c(a[1])*l,u=n(i[2])*c(a[2])*l,p=Math.max(t.sigma[0],t.sigma[1],t.sigma[2])*(1+r)||.001,d=jt(e/3),m=4-3*(d*d*(3-2*d)),v=(a[0]+a[1]+a[2])/3,g=.25+.75*Math.pow(v,1.2),y=Math.min(t.maxView*m/(1+r*.8),25/p)*g;return{color:_c(h,f,u),near:y*.02,far:y}}function ke(t=256,e=1){let s=Math.PI*2,i=.005,a=new Float32Array(t*t);for(let r=0;r<t;r++){let o=(r+.5)/t*s-250;for(let n=0;n<t;n++){let l=(n+.5)/t*s-250,c=l,h=o,f=1;for(let u=0;u<5;u++){let p=l+Math.cos(e-c)+Math.sin(e+h),d=o+Math.sin(e-h)+Math.cos(e+c);c=p,h=d,f+=1/Math.hypot(l/(Math.sin(c+e)/i),o/(Math.cos(h+e)/i))}f/=5,f=1.17-Math.pow(f,1.4),a[r*t+n]=Math.pow(Math.abs(f),8)}}return a}function Yd(t,e=256){let s=1+Math.floor(Math.log2(e)),i=t.createTexture({size:{width:e,height:e},format:"rg8unorm",mipLevelCount:s,usage:b.TEXTURE_BINDING|2}),a=ke(e,1),r=ke(e,3.7),o=e;for(let n=0;n<s;n++){let l=new Uint8Array(o*o*2);for(let c=0;c<o*o;c++){let h=Math.round(a[c]*.5*255),f=Math.round(r[c]*.5*255);l[c*2]=h<0?0:h>255?255:h,l[c*2+1]=f<0?0:f>255?255:f}if(t.queue.writeTexture({texture:i,mipLevel:n},l,{bytesPerRow:o*2},{width:o,height:o}),n+1<s){let c=o>>1,h=new Float32Array(c*c),f=new Float32Array(c*c);for(let u=0;u<c;u++)for(let p=0;p<c;p++){let d=u*2*o+p*2,m=d+o;h[u*c+p]=(a[d]+a[d+1]+a[m]+a[m+1])*.25,f[u*c+p]=(r[d]+r[d+1]+r[m]+r[m+1])*.25}a=h,r=f,o=c}}return i}function jd(t){return`
struct UU {
  invVP: mat4x4f,
  cam: vec4f,        // xyz camera, w = on (0/1)
  sigma: vec4f,      // rgb view extinction, w = surfaceY
  sunSigma: vec4f,   // rgb downwelling, w = fullUnder (0..1)
  water: vec4f,      // rgb murk colour, w = grade
  screen: vec4f,     // feather, meniscus, vignette, wobble
}
@group(0) @binding(0) var<uniform> uu: UU;
@group(0) @binding(1) var depthTex: ${t?"texture_depth_multisampled_2d":"texture_depth_2d"};
@group(0) @binding(4) var shaftTex: texture_2d<f32>;    // half-res billboard shaft target
@group(0) @binding(5) var shaftSamp: sampler;           // clamp + linear

struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var out: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  out.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2f(x, y);
  return out;
}

fn worldAt(uv: vec2f, d: f32) -> vec3f {
  let ndc = vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, d, 1.0);
  let w = uu.invVP * ndc;
  return w.xyz / w.w;
}

// Everything both draws share: the per-pixel reconstruction, the waterline
// mask, the transmittances. Returns (below, transmit.rgb, viewTransAvg) via
// out params packed into two vec4s to keep it branch-light.
struct Terms {
  below: f32,
  transmit: vec3f,   // per-channel scene multiplier before the mask
  inscat: vec3f,     // per-channel in-scatter (before the mask)
  meniscus: f32,
}

fn terms(in: VSOut) -> Terms {
  var t: Terms;
  // The depth texel for this fullscreen fragment, from its uv.
  let dims = vec2i(textureDimensions(depthTex));
  let px = clamp(vec2i(in.uv * vec2f(dims)), vec2i(0), dims - 1);
  let d = textureLoad(depthTex, px, 0);
  let world = worldAt(in.uv, d);
  let viewDist = max(distance(uu.cam.xyz, world), 1e-4);
  let rayDir = (world - uu.cam.xyz) / viewDist;
  // ABSORB ONLY THE UNDERWATER PART OF THE RAY. The opaque depth knows
  // nothing about the (translucent) water surface: for every ceiling pixel
  // it reports the terrain or sky FAR BEHIND it, so exp(-sigma*~900) slammed
  // the whole from-below view to murk at ANY clarity (Rich: waves visible
  // only at exactly clarity 0). Rays that exit the surface are clamped at
  // the analytic waterline plane \u2014 light from above is only attenuated
  // below it.
  var wDist = viewDist;
  if (rayDir.y > 1e-4) {
    wDist = min(wDist, max(uu.sigma.w - uu.cam.y, 0.0) / rayDir.y);
  }
  let hit = uu.cam.xyz + rayDir * wDist;
  let pd = max(0.0, uu.sigma.w - hit.y);              // receiver depth below surface
  let sunTint = exp(-uu.sunSigma.rgb * pd);
  let viewTrans = exp(-uu.sigma.rgb * wDist);

  // Soft vignette, slightly bottom-weighted (murk gathers at the edges).
  let r = length((in.uv - vec2f(0.5, 0.44)) * vec2f(1.15, 1.0));
  let vig = 1.0 - uu.screen.z * smoothstep(0.28, 0.85, r);

  t.transmit = sunTint * viewTrans * vig;
  t.inscat = uu.water.rgb * (1.0 - viewTrans);

  // Waterline mask \u2014 RAY-BASED: a pixel is "underwater view" when the view
  // ray is below the surface right AT THE CAMERA, not when its geometry is.
  // The first cut masked on scene height, which is true for the whole seabed
  // seen through the water from above \u2014 the entire shallows slammed to murk
  // the moment the camera came near the line, double-fogging what the water
  // surface shader already renders (Rich: "instant murk with the ball still
  // half above water"). Sampling the ray a short step from the camera gives
  // the crossing split for free and leaves above-water views untouched.
  let rayY = uu.cam.y + rayDir.y * 0.35;
  var below = smoothstep(-0.08, 0.08, uu.sigma.w - rayY);
  below = max(below, uu.sunSigma.w);                  // fullUnder
  t.below = below * uu.cam.w;                         // \xD7 on
  // A thin bright meniscus band right at the crossing (only near the line).
  let men = smoothstep(0.16, 0.0, abs(uu.sigma.w - rayY));
  t.meniscus = men * uu.screen.y * (1.0 - uu.sunSigma.w) * uu.cam.w;
  return t;
}

// MULTIPLY draw: out = dst * mix(1, transmit, below). Blend zero/src.
@fragment
fn fsMul(in: VSOut) -> @location(0) vec4f {
  let t = terms(in);
  let m = mix(vec3f(1.0), t.transmit, t.below);
  return vec4f(m, 1.0);
}

// ADD draw: out = dst + below*inscatter + shafts + meniscus. Blend one/one.
@fragment
fn fsAdd(in: VSOut) -> @location(0) vec4f {
  let t = terms(in);
  var add = t.inscat * t.below + uu.water.rgb * (t.meniscus * 0.6) + vec3f(t.meniscus * 0.25);
  // Shafts: a 9-tap bilinear blur of the half-res billboard shaft target \u2014
  // each tap already averages 4 texels, so this is ~a 7x7 full-res kernel.
  // Smooth by construction; beams are soft light, blur only helps them.
  let ts = 1.0 / vec2f(textureDimensions(shaftTex));
  var sh = textureSampleLevel(shaftTex, shaftSamp, in.uv, 0.0).r * 0.2;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(1.5 * ts.x, 0.5 * ts.y), 0.0).r * 0.1;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(-1.5 * ts.x, -0.5 * ts.y), 0.0).r * 0.1;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(-0.5 * ts.x, 1.5 * ts.y), 0.0).r * 0.1;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(0.5 * ts.x, -1.5 * ts.y), 0.0).r * 0.1;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(2.5 * ts.x, -1.5 * ts.y), 0.0).r * 0.1;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(-2.5 * ts.x, 1.5 * ts.y), 0.0).r * 0.1;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(1.5 * ts.x, 2.5 * ts.y), 0.0).r * 0.1;
  sh += textureSampleLevel(shaftTex, shaftSamp, in.uv + vec2f(-1.5 * ts.x, -2.5 * ts.y), 0.0).r * 0.1;
  let shaftCol = mix(vec3f(1.0), uu.water.rgb, 0.45);
  add += shaftCol * sh;
  return vec4f(add, 0.0);
}
`}function ze(t,e,s){let i=t*374761393+e*668265263+s*1274126177|0;return i=Math.imul(i^i>>>13,1274126177),i=(i^i>>>16)>>>0,i/4294967296}function $d(t){return`
struct SB {
  viewProj: mat4x4f,
  invVP: mat4x4f,
  cam: vec4f,          // xyz camera
  sun: vec4f,          // xyz refracted sun-DOWN dir (normalised), w = intensity
  sunCol: vec4f,       // rgb sun colour, w = time
  parm: vec4f,         // level, band, sunSigma, depthCap
  fade: vec4f,         // nearStart, softK, farFade, unused
}
@group(0) @binding(0) var<uniform> sb: SB;
@group(0) @binding(1) var<storage, read> insts: array<vec4f>;   // 2 vec4/instance
@group(0) @binding(2) var depthTex: ${t?"texture_depth_multisampled_2d":"texture_depth_2d"};

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) world: vec3f,
  @location(2) bright: f32,
}

fn worldAt(uv: vec2f, d: f32) -> vec3f {
  let ndc = vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, d, 1.0);
  let w = sb.invVP * ndc;
  return w.xyz / w.w;
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let p0 = insts[ii * 2u];        // baseX, baseZ, length, width
  let p1 = insts[ii * 2u + 1u];   // phase, brightness, -, -
  var corners = array<vec2f, 6>(
    vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0),
    vec2f(0.0, 1.0), vec2f(1.0, 0.0), vec2f(1.0, 1.0));
  let uv = corners[vi];
  let level = sb.parm.x;
  let band = sb.parm.y;
  // Shaft top starts a wave-band below the flat level (clears the ripples).
  let base = vec3f(p0.x, level - band, p0.y);
  let axis = normalize(sb.sun.xyz + vec3f(0.0, -1e-3, 0.0));   // down the sun
  let toCam = sb.cam.xyz - base;
  var right = cross(axis, toCam);
  let rl = length(right);
  right = select(vec3f(1.0, 0.0, 0.0), right / rl, rl > 1e-4);  // cylindrical billboard
  let along = uv.y * p0.z;
  let widen = 1.0 - uv.y * 0.35;                                // taper to a point (streak)
  // The shaft does NOT MOVE (Rich/ABZU: beams fade, they do not sway). Fixed
  // world geometry \u2014 so nothing can scroll.
  let world = base + axis * along + right * (uv.x - 0.5) * p0.w * widen;
  // PIANO-KEYS FLICKER: each beam fades in and out on its OWN phase+speed,
  // irregular (two incommensurate sines), spending time near zero so the
  // field constantly "plays". rayFlicker (fade.w) scales how deep it dips.
  let time = sb.sunCol.w;
  let flick = clamp(sb.fade.w, 0.0, 2.0);
  let spd = max(p1.z, 0.3) * (0.7 + 0.3 * flick);
  let t2 = time * spd;
  let raw = smoothstep(-0.35, 0.65, sin(t2 + p1.x) + 0.55 * sin(t2 * 0.63 + p1.x * 2.1));
  let pulse = mix(1.0, raw, min(flick, 1.0));                   // flick 0 = steady on
  var o: VSOut;
  o.pos = sb.viewProj * vec4f(world, 1.0);
  o.uv = uv;
  o.world = world;
  o.bright = p1.y * pulse;
  return o;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let level = sb.parm.x;
  let sunSig = sb.parm.z;
  let cap = sb.parm.w;
  // Across-width soft edge, and a length fade: in just below the top, out
  // toward the bottom (shafts brightest near the surface, dissolving down).
  let edge = smoothstep(0.5, 0.1, abs(in.uv.x - 0.5));
  // Each beam dissolves at its OWN tip (its length is capped above the seabed
  // in pack()), so this bottom taper is the seabed fade \u2014 smooth, per-beam.
  let lenF = smoothstep(0.0, 0.1, in.uv.y) * (1.0 - smoothstep(0.5, 1.0, in.uv.y));
  let depthBelow = max(level - in.world.y, 0.0);
  let beer = exp(-sunSig * depthBelow);                        // dim with depth
  let capF = 1.0 - smoothstep(cap * 0.55, cap, depthBelow);    // dead by torch depth
  // SEABED FADE: the beam fades to TRANSPARENT as it APPROACHES the seabed,
  // dissolving cleanly ABOVE the floor rather than punching into it (ABZU;
  // subtle but matters in shallow water). fade.y is the fade distance: fully
  // gone AT the seabed, ramping to full over the last fade.y units above it
  // (and hidden entirely when behind, gap < 0).
  // The half-res target is quarter-area of the depth texture: full-res px =
  // half-res fragcoord x2.
  let dims = vec2i(textureDimensions(depthTex));
  let px = clamp(vec2i(in.pos.xy * 2.0), vec2i(0), dims - 1);
  let sceneD = textureLoad(depthTex, px, 0);
  let sceneW = worldAt(in.pos.xy * 2.0 / vec2f(dims), sceneD);
  let fragDist = distance(sb.cam.xyz, in.world);
  let sceneDist = distance(sb.cam.xyz, sceneW);
  let softZ = smoothstep(0.0, sb.fade.y, sceneDist - fragDist);
  // SAFE-DISTANCE near fade: beams FADE OUT as they approach the camera and
  // only appear beyond fade.x, so a cluster never fills the viewport \u2014 the
  // field stays a nice distance away as ONE clean layer (Rich/ABZU). Far
  // fade dissolves the grid-edge beams.
  let nearF = smoothstep(sb.fade.x, sb.fade.x + 24.0, fragDist);
  let farF = 1.0 - smoothstep(sb.fade.z * 0.75, sb.fade.z, distance(sb.cam.xz, in.world.xz));
  // PALE: the field is many faint beams that SUM softly, not a few bright
  // streaks \u2014 0.5 keeps a single beam subtle so overlaps read as glow.
  let a = 0.5 * edge * lenF * beer * capF * softZ * nearF * farF * in.bright * sb.sun.w;
  return vec4f(a, 0.0, 0.0, 1.0);                              // additive scalar light
}
`}async function Kd(t){return la||(la=(async()=>{let e=(t?[t]:["./agents-nav-core.mjs","../agents-nav-core.mjs","../../vendor/agents-nav-core.mjs"]).map(i=>new URL(i,import.meta.url).href),s=null;for(let i of e)try{return await(await import(i)).default()}catch(a){s=a}throw new Error("agents.navmesh: nav core module not found (agents-nav-core.mjs). "+String(s))})(),la)}function ho(t,e,s,i=0,a=0){let r=Math.max(2,Math.floor(s)),o=e/(r-1),n=i-e/2,l=a-e/2,c=new Float32Array(r*r*3);for(let u=0;u<r;u++)for(let p=0;p<r;p++){let d=n+p*o,m=l+u*o,v=(u*r+p)*3;c[v]=d,c[v+1]=t(d,m),c[v+2]=m}let h=new Uint32Array((r-1)*(r-1)*6),f=0;for(let u=0;u<r-1;u++)for(let p=0;p<r-1;p++){let d=u*r+p,m=d+1,v=d+r,g=v+1;h[f++]=d,h[f++]=v,h[f++]=m,h[f++]=m,h[f++]=v,h[f++]=g}return{positions:c,indices:h}}async function po(t){let e=await Kd(t.module),s=t.positions,i=t.indices;if((!s||!i)&&t.from==="terrain"){if(!t.heightAt||!t.size)throw new Error('agents.navmesh({from:"terrain"}) needs heightAt + size');let l=ho(t.heightAt,t.size,t.res??64,t.center?.x??0,t.center?.z??0);s=l.positions,i=l.indices}if(!s||!i)throw new Error('agents.navmesh needs { positions, indices } or { from:"terrain", heightAt, size }');let a=t.cellSize??.3,r=t.cellHeight??.2,o={cs:a,ch:r,walkableSlopeAngle:t.agentMaxSlope??50,walkableHeight:Math.ceil((t.agentHeight??2)/r),walkableClimb:Math.floor((t.agentMaxClimb??.9)/r),walkableRadius:Math.ceil((t.agentRadius??.6)/a)},n=e.generateSoloNavMesh(s,i,o);if(!n.success)throw new Error("agents.navmesh: recast bake failed \u2014 "+(n.error??"no walkable polygons (check mesh winding is CCW-up and slope/agent params)"));return new uo(e,n.navMesh)}function Zd(t){let e=t>>>0;return()=>{e|=0,e=e+1831565813|0;let s=Math.imul(e^e>>>15,1|e);return s=s+Math.imul(s^s>>>7,61|s)^s,((s^s>>>14)>>>0)/4294967296}}function ca(t){return typeof t=="function"?t():t instanceof wa?t.pos:t}function vo(t,e,s,i,a,r){let o=t[e].pos,n=s*s,l=0;for(let c=0;c<t.length;c++){if(c===e)continue;let h=t[c].pos,f=(h.x-o.x)**2+(h.y-o.y)**2+(h.z-o.z)**2;f>n||(l=Rc(a,r,l,i,c,f))}return Math.min(l,i)}function Rc(t,e,s,i,a,r){if(s<i){let n=s;for(;n>0&&e[n-1]>r;)e[n]=e[n-1],t[n]=t[n-1],n--;return e[n]=r,t[n]=a,s+1}if(r>=e[i-1])return s;let o=i-1;for(;o>0&&e[o-1]>r;)e[o]=e[o-1],t[o]=t[o-1],o--;return e[o]=r,t[o]=a,s}function Qd(t,e,s,i,a){switch(a.x=0,a.y=0,a.z=0,e.kind){case"seek":$s(t,ca(e.target),a);break;case"flee":uc(t,ca(e.target),e.radius??1/0,a);break;case"arrive":Ks(t,ca(e.target),e.slowRadius??6,e.tolerance??.3,a);break;case"pursue":{let r=e.target,o=r.pos,n=r.vel,l=Mt(o.x-t.pos.x,o.y-t.pos.y,o.z-t.pos.z),c=Math.min(l/Math.max(t.maxSpeed,.001),e.maxPredict??1);$s(t,{x:o.x+n.x*c,y:o.y+n.y*c,z:o.z+n.z*c},a);break}case"evade":{let r=e.target,o=r.pos,n=r.vel,l=Mt(o.x-t.pos.x,o.y-t.pos.y,o.z-t.pos.z);if(l>(e.radius??1/0))break;let c=Math.min(l/Math.max(t.maxSpeed,.001),e.maxPredict??1);uc(t,{x:o.x+n.x*c,y:o.y+n.y*c,z:o.z+n.z*c},1/0,a);break}case"wander":t0(t,e,a);break;case"flock":e0(t,e,s,a);break;case"avoid":s0(t,e,s,i,a);break;case"terrain":{let r=e.lookAhead??1,o=t.pos.x+t.vel.x*r,n=t.pos.z+t.vel.z*r,l=e.groundAt(o,n)+e.clearance;t.pos.y<l&&(a.y+=(l-t.pos.y)*t.maxForce);break}case"ceiling":{let r=typeof e.below=="number"?e.below:e.below(t.pos.x,t.pos.z),o=e.margin??0;t.pos.y>r-o&&(a.y-=(t.pos.y-(r-o))*t.maxForce);break}case"contain":a0(t,e,a);break;case"leader":{let r=e.leader,o=e.behind??2,n=r.speed||1,l=r.vel.x/n,c=r.vel.z/n;Ks(t,{x:r.pos.x-l*o,y:r.pos.y,z:r.pos.z-c*o},3,.2,a);break}case"follow":o0(t,e,i,a);break;case"edge":i0(t,e,a);break;case"navigate":r0(t,e,i,a);break;case"flow":{let r=e.field.dirAt(t.pos.x,t.pos.z),o=Math.hypot(r.x,r.z);o>1e-4&&(a.x+=r.x/o*t.maxSpeed-t.vel.x,a.z+=r.z/o*t.maxSpeed-t.vel.z);break}case"custom":e.fn(t,a,i);break}}function $s(t,e,s){let i=e.x-t.pos.x,a=e.y-t.pos.y,r=e.z-t.pos.z,o=Mt(i,a,r)||1;i=i/o*t.maxSpeed,a=a/o*t.maxSpeed,r=r/o*t.maxSpeed,s.x+=i-t.vel.x,s.y+=a-t.vel.y,s.z+=r-t.vel.z}function uc(t,e,s,i){let a=t.pos.x-e.x,r=t.pos.y-e.y,o=t.pos.z-e.z,n=Mt(a,r,o);n>s||n<1e-5||(a=a/n*t.maxSpeed,r=r/n*t.maxSpeed,o=o/n*t.maxSpeed,i.x+=a-t.vel.x,i.y+=r-t.vel.y,i.z+=o-t.vel.z)}function Ks(t,e,s,i,a){let r=e.x-t.pos.x,o=e.y-t.pos.y,n=e.z-t.pos.z,l=Mt(r,o,n);if(l<i){a.x-=t.vel.x,a.y-=t.vel.y,a.z-=t.vel.z;return}let c=t.maxSpeed*(l<s?l/s:1)/l;a.x+=r*c-t.vel.x,a.y+=o*c-t.vel.y,a.z+=n*c-t.vel.z}function t0(t,e,s){let i=e.jitter??.6,a=e.radius??1.2,r=e.distance??2,o=e.vertical??0;t.wx+=(t.rng()*2-1)*i,t.wy+=(t.rng()*2-1)*i*o,t.wz+=(t.rng()*2-1)*i;let n=Mt(t.wx,t.wy,t.wz)||1;t.wx/=n,t.wy/=n,t.wz/=n;let l=t.vel.x,c=t.vel.y,h=t.vel.z,f=Mt(l,c,h);f<1e-4?(l=1,c=0,h=0):(l/=f,c/=f,h/=f),$s(t,{x:t.pos.x+l*r+t.wx*a,y:t.pos.y+c*r+t.wy*a,z:t.pos.z+h*r+t.wz*a},s)}function e0(t,e,s,i){let a=s.nCount;if(a===0)return;let r=e.separation??1.5,o=e.alignment??1,n=e.cohesion??1,l=(e.radius??6)*.5,c=0,h=0,f=0,u=0,p=0,d=0,m=0,v=0,g=0;for(let E=0;E<a;E++){let z=s.agents[s.nIdx[E]],P=Math.sqrt(s.nD2[E])||1e-4;if(P<l){let k=(l-P)/l;c+=(t.pos.x-z.pos.x)/P*k,h+=(t.pos.y-z.pos.y)/P*k,f+=(t.pos.z-z.pos.z)/P*k}u+=z.vel.x,p+=z.vel.y,d+=z.vel.z,m+=z.pos.x,v+=z.pos.y,g+=z.pos.z}let y=Mt(c,h,f);y>1e-5&&(i.x+=(c/y*t.maxSpeed-t.vel.x)*r,i.y+=(h/y*t.maxSpeed-t.vel.y)*r,i.z+=(f/y*t.maxSpeed-t.vel.z)*r);let T=Mt(u,p,d);T>1e-5&&(i.x+=(u/T*t.maxSpeed-t.vel.x)*o,i.y+=(p/T*t.maxSpeed-t.vel.y)*o,i.z+=(d/T*t.maxSpeed-t.vel.z)*o),m/=a,v/=a,g/=a;let w={x:0,y:0,z:0};Ks(t,{x:m,y:v,z:g},5,.1,w),i.x+=w.x*n,i.y+=w.y*n,i.z+=w.z*n}function s0(t,e,s,i,a){let r=t.speed,o=(e.lookAhead??2)*(.5+.5*r/Math.max(t.maxSpeed,.001)),n=e.radius??.8,l=t.vel.x,c=t.vel.z,h=Math.hypot(l,c);if(h<1e-4){fc(t,i);return}l/=h,c/=h;let f=o+1e9,u=!1,p=0,d=0;for(let z of s.obstacles){if(z.dead||!z.sphere)continue;let P=z.sphere.center,k=z.sphere.radius+n,M=P.x-t.pos.x,x=P.z-t.pos.z,S=M*l+x*c;if(S<-k||S>o+k)continue;let A=Math.abs(M*c-x*l);if(A>=k)continue;let _=S-Math.sqrt(Math.max(k*k-A*A,0));_<f&&(f=_,u=!0,p=P.x,d=P.z)}if(!u){fc(t,i);return}let m=c,v=-l;(t.avoidHold<=0||t.avoidSide===0)&&(t.avoidSide=(t.pos.x-p)*m+(t.pos.z-d)*v>=0?1:-1),t.avoidHold=.5;let g=$t(1-f/Math.max(o,.001),.35,1),y=t.avoidSide;a.x+=m*y*t.maxForce*g,a.z+=v*y*t.maxForce*g;let T=t.pos.x-p,w=t.pos.z-d,E=Math.hypot(T,w)||1;a.x+=T/E*t.maxForce*g*.5,a.z+=w/E*t.maxForce*g*.5}function fc(t,e){t.avoidHold-=e,t.avoidHold<=0&&(t.avoidSide=0)}function i0(t,e,s){let i=e.lookAhead??2.5,a=t.vel.x,r=t.vel.z,o=Math.hypot(a,r);o<1e-4?(a=1,r=0):(a/=o,r/=o);let n=r,l=-a;if(e.walkable(t.pos.x+a*i,t.pos.z+r*i))e.walkable(t.pos.x+n*i,t.pos.z+l*i)||(s.x-=n*t.maxForce*.7,s.z-=l*t.maxForce*.7),e.walkable(t.pos.x-n*i,t.pos.z-l*i)||(s.x+=n*t.maxForce*.7,s.z+=l*t.maxForce*.7);else{let c=e.walkable(t.pos.x+n*i,t.pos.z+l*i),h=e.walkable(t.pos.x-n*i,t.pos.z-l*i),f=c&&!h?1:h&&!c?-1:c?1:-1;s.x+=(n*f-a)*t.maxForce,s.z+=(l*f-r)*t.maxForce}}function a0(t,e,s){let i=e.soft??2;if(e.box){let{min:a,max:r}=e.box;t.pos.x<a.x+i&&(s.x+=t.maxForce*(1-(t.pos.x-a.x)/i)),t.pos.x>r.x-i&&(s.x-=t.maxForce*(1-(r.x-t.pos.x)/i)),t.pos.y<a.y+i&&(s.y+=t.maxForce*(1-(t.pos.y-a.y)/i)),t.pos.y>r.y-i&&(s.y-=t.maxForce*(1-(r.y-t.pos.y)/i)),t.pos.z<a.z+i&&(s.z+=t.maxForce*(1-(t.pos.z-a.z)/i)),t.pos.z>r.z-i&&(s.z-=t.maxForce*(1-(r.z-t.pos.z)/i))}if(e.sphere){let a=e.sphere.center,r=t.pos.x-a.x,o=t.pos.y-a.y,n=t.pos.z-a.z,l=Mt(r,o,n);if(l>e.sphere.radius-i){let c=-t.maxForce*$t((l-(e.sphere.radius-i))/i,0,1)/(l||1);s.x+=r*c,s.y+=o*c,s.z+=n*c}}}function r0(t,e,s,i){let a=ca(e.target);t.navTimer-=s;let r=Math.hypot(a.x-t.navGoalX,a.z-t.navGoalZ)>(e.tolerance??3);(!t.navPath||t.navPath.length===0||t.navTimer<=0||r)&&(t.navPath=e.grid.path(t.pos,a),t.navIdx=0,t.navTimer=e.repathEvery??.6,t.navGoalX=a.x,t.navGoalZ=a.z);let o=t.navPath;if(!o||o.length===0){$s(t,a,i);return}let n=Math.max(t.maxSpeed*.2,1);for(;t.navIdx<o.length-1;){let c=o[t.navIdx];if(Math.hypot(t.pos.x-c.x,t.pos.z-c.z)<n)t.navIdx++;else break}let l=o[Math.min(t.navIdx,o.length-1)];t.navIdx>=o.length-1&&e.arrive?Ks(t,l,e.arrive,1,i):Ks(t,l,Math.max(t.maxSpeed*.5,3),.1,i)}function o0(t,e,s,i){let a=e.path,r=e.speed??t.maxSpeed;t.followD+=r*s,t.followD>a.length&&(t.followD=e.loop?t.followD%a.length:a.length);let o=Math.min(t.followD+(e.lookAhead??2),e.loop?1/0:a.length),n=a.atDist(e.loop?o%a.length:o);$s(t,{x:n.x,y:n.y,z:n.z},i)}function n0(t,e,s){s.x=0,s.y=0,s.z=0;for(let i of e.fields){if(i.dead)continue;let a=i.at(),r=t.pos.x-a.x,o=t.pos.y-a.y,n=t.pos.z-a.z,l=Mt(r,o,n);if(l>i.radius||l<1e-4)continue;let c=1-l/i.radius,h=i.falloff==="invsq"?c*c:c,f=i.strength*h,u=i.mode==="repel"?1:-1;s.x+=r/l*f*u,s.y+=o/l*f*u,s.z+=n/l*f*u,i.mode==="repel"&&f>i.strength*.5&&(t.panic=Math.max(t.panic,2))}}function yo(t,e,s,i){t.prev.x=t.pos.x,t.prev.y=t.pos.y,t.prev.z=t.pos.z,t.panic>0&&(t.panic=Math.max(0,t.panic-s));let a=t.panic>0?2.5:1;if(i){Ft.x=0,Ft.y=0,Ft.z=0;let n=t.maxForce;n0(t,e,Ae),n=dc(Ft,Ae,n);for(let l of t.behaviors){if(n<=1e-4)break;let c=l.weight??1;Qd(t,l,e,s,Ae),Ae.x*=c,Ae.y*=c,Ae.z*=c,n=dc(Ft,Ae,n)}t.force.x=Ft.x,t.force.y=Ft.y,t.force.z=Ft.z,t.vel.x+=Ft.x/t.mass*s,t.vel.y+=Ft.y/t.mass*s,t.vel.z+=Ft.z/t.mass*s}let r=Mt(t.vel.x,t.vel.y,t.vel.z),o=t.maxSpeed*a;if(r>o&&r>1e-6){let n=o/r;t.vel.x*=n,t.vel.y*=n,t.vel.z*=n}t.pos.x+=t.vel.x*s,t.pos.y+=t.vel.y*s,t.pos.z+=t.vel.z*s,t.ground&&(t.pos.y=t.ground.at(t.pos.x,t.pos.z)+t.ground.offset,t.vel.y=0),t.phase+=r*s*3}function dc(t,e,s){let i=Mt(e.x,e.y,e.z);if(i<1e-6)return s;let a=Math.min(i,s),r=a/i;return t.x+=e.x*r,t.y+=e.y*r,t.z+=e.z*r,s-a}function xo(t,e){let s=t.prev.x+(t.pos.x-t.prev.x)*e,i=t.prev.y+(t.pos.y-t.prev.y)*e,a=t.prev.z+(t.pos.z-t.prev.z)*e,r=t.speed,o=Math.hypot(t.vel.x,t.vel.z);if(r>.05){let l=Math.atan2(-t.vel.x,t.vel.z),c;if(t.ground)if(t.ground.slope&&o>.001){let h=t.vel.x/o,f=t.vel.z/o,u=1.2,p=t.ground.at(t.pos.x+h*u,t.pos.z+f*u)-t.ground.at(t.pos.x-h*u,t.pos.z-f*u);c=$t(Math.atan2(p,2*u),-t.maxPitch,t.maxPitch)}else c=0;else c=$t(Math.asin($t(t.vel.y/r,-1,1)),-t.maxPitch,t.maxPitch);if(t.yaw=bo(t.yaw,l,t.turnRate*.05),t.pitch+=(c-t.pitch)*$t(t.turnRate*.05,0,1),t.bank>0){let h=t.force.x*Math.cos(t.yaw)+t.force.z*Math.sin(t.yaw);t.roll+=($t(-h*.02*t.bank,-1,1)-t.roll)*$t(t.turnRate*.05,0,1)}}let n=t.handle;n&&(n.x=s,n.y=i,n.z=a,n.yaw!==void 0&&(n.yaw=t.yaw),n.pitch!==void 0&&(n.pitch=t.pitch),n.roll!==void 0&&(n.roll=t.roll))}function bo(t,e,s){let i=e-t;for(;i>Math.PI;)i-=Math.PI*2;for(;i<-Math.PI;)i+=Math.PI*2;return t+i*$t(s,0,1)}function Ti(t=Xs){let e=[];for(let s=0;s<t;s++){let i=Math.sqrt(s/t),a=s*l0;e.push([i*Math.cos(a),i*Math.sin(a)])}return e}function So(t){let e=Ti(Xs).map(([s,i])=>`vec2f(${s.toFixed(8)}, ${i.toFixed(8)})`).join(`,
  `);return`
struct U {
  invProj: mat4x4f,   // camera inverse projection (view space, NOT inv view-proj)
  proj: mat4x4f,      // camera projection (to re-project sample points to uv)
  params: vec4f,      // x radius (view units), y strength, z power
  depthP: vec4f,      // x projA = far/(near-far), y projB = near*far/(near-far), z far
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var depthTex: ${t?"texture_depth_multisampled_2d":"texture_depth_2d"};
${To}
const KERNEL = array<vec2f, ${Xs}>(
  ${e}
);

fn viewPos(uv: vec2f, d: f32) -> vec3f {
  let ndc = vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, d, 1.0);
  let p = u.invProj * ndc;
  return p.xyz / p.w;
}

// Load depth at a DETERMINISTIC full-res texel and reconstruct the view
// position from that texel's CENTRE uv \u2014 depth and uv must describe the
// SAME point. Deriving the texel as vec2i(in.uv * fdims) lands exactly on
// a texel boundary (half-res centre x2 = odd integer): FP rounding then
// picks a different texel per row/column, P jumps a full texel of depth,
// and the dpdx/dpdy normals stripe the whole screen (Rich's banding).
fn surfAt(c: vec2i, dims: vec2i, fdims: vec2f) -> vec4f {
  let cc = clamp(c, vec2i(0), dims - 1);
  // ms: third arg is the sample index; non-ms: the mip level \u2014 both 0.
  let d = textureLoad(depthTex, cc, 0);
  let tuv = (vec2f(cc) + 0.5) / fdims;
  return vec4f(viewPos(tuv, d), d);
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let dims = vec2i(textureDimensions(depthTex));
  let fdims = vec2f(dims);
  // Half-res pixel (i, j) reads full-res texel (2i, 2j) \u2014 integer maths,
  // no boundary ambiguity.
  let base = vec2i(in.pos.xy) * 2;
  let s0 = surfAt(base, dims, fdims);
  let d = s0.w;
  let P = s0.xyz;

  // View normal from the CLOSER neighbour on each axis (smaller |\u0394z|), so a
  // silhouette edge \u2014 or the thin torus tube \u2014 on one side can't drag the
  // normal across the depth gap. The naive cross(dpdy(P), dpdx(P)) reconstructs
  // a wild normal wherever the 2\xD72 derivative quad straddles an edge, and that
  // garbage normal is what SMEARS AO off objects and streaks curved tubes.
  // Neighbours come from textureLoad (no derivatives), so no uniform-control-
  // flow constraint. Signed to face the camera (view -z \u21D2 camera-facing +z).
  let Pr = surfAt(base + vec2i(2, 0), dims, fdims).xyz;
  let Pl = surfAt(base - vec2i(2, 0), dims, fdims).xyz;
  let Pu = surfAt(base + vec2i(0, 2), dims, fdims).xyz;
  let Pd = surfAt(base - vec2i(0, 2), dims, fdims).xyz;
  let ddx = select(P - Pl, Pr - P, abs(Pr.z - P.z) < abs(Pl.z - P.z));
  let ddy = select(P - Pd, Pu - P, abs(Pu.z - P.z) < abs(Pd.z - P.z));
  var N = normalize(cross(ddy, ddx));
  if (N.z < 0.0) { N = -N; }

  if (d <= 0.0 || d >= 1.0) { return vec4f(1.0); }   // sky / cleared: no AO

  // Interleaved-gradient-noise rotation \u2014 load-bearing: without the per-pixel
  // spin the shared spiral bands visibly.
  let ign = fract(52.9829189 * fract(0.06711056 * in.pos.x + 0.00583715 * in.pos.y));
  let ang = ign * 6.28318530718;
  let ca = cos(ang);
  let sa = sin(ang);

  // Tangent frame in the surface plane, rotated by the noise angle.
  var up = vec3f(0.0, 1.0, 0.0);
  if (abs(N.y) > 0.9) { up = vec3f(1.0, 0.0, 0.0); }
  let T0 = normalize(cross(up, N));
  let B0 = cross(N, T0);
  let T = T0 * ca + B0 * sa;
  let B = B0 * ca - T0 * sa;

  // ALCHEMY-style estimator: reconstruct the scene point Q at each tap and
  // measure occlusion ALONG THE NORMAL \u2014 max(0, dot(Q-P, N) - bias)/|Q-P|\xB2.
  // In-plane neighbours give dot(v, N) = 0 exactly, so a surface can never
  // occlude itself, no matter how grazing the view. (The previous test \u2014
  // "is the scene closer than my sample along VIEW-Z" \u2014 banded the whole
  // scene at grazing angles: per-pixel depth slope outruns any bias there,
  // striping floors in rows and walls in columns.)
  let radius = u.params.x;
  let bias = 0.02 + 0.002 * abs(P.z);
  var occ = 0.0;
  for (var i = 0u; i < ${Xs}u; i++) {
    let k = KERNEL[i];
    let S = P + (T * k.x + B * k.y) * radius;
    let sc = u.proj * vec4f(S, 1.0);
    if (sc.w <= 0.0) { continue; }
    let sndc = sc.xy / sc.w;
    let suv = vec2f(sndc.x * 0.5 + 0.5, 0.5 - sndc.y * 0.5);
    if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) { continue; }
    let sq = surfAt(vec2i(suv * fdims), dims, fdims);
    if (sq.w <= 0.0 || sq.w >= 1.0) { continue; }
    let Q = sq.xyz;
    let v = Q - P;
    let vv = dot(v, v);
    let vn = dot(v, N);
    // radius/(vv + 0.04r\xB2) keeps the term dimensionless and bounded; taps
    // beyond ~2r contribute ~nothing (natural range falloff, no branch).
    occ += max(0.0, vn - bias) * radius / (vv + 0.04 * radius * radius);
  }
  let ao = clamp(1.0 - u.params.y * 2.0 * occ / ${Xs}.0, 0.0, 1.0);
  // g carries linearised depth (fraction of far) so the BILATERAL blur can
  // refuse to average across silhouettes \u2014 a plain blur HALOES objects.
  let zn = clamp(-P.z / u.depthP.z, 0.0, 1.0);
  return vec4f(pow(ao, u.params.z), zn, 0.0, 1.0);
}
`}function Mo(){return`
struct U { texel: vec4f }   // xy = one-texel step along the blur axis
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var src: texture_2d<f32>;
${To}
@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let s = u.texel.xy;
  let c0 = textureSample(src, samp, in.uv);
  var acc = c0.r;
  var wsum = 1.0;
  for (var i = -2; i <= 2; i = i + 1) {
    if (i == 0) { continue; }
    let t = textureSample(src, samp, in.uv + s * f32(i));
    // Reject taps more than ~4% of far away in depth \u2014 that is another
    // surface, not this one.
    let w = max(0.0, 1.0 - abs(t.g - c0.g) * 24.0);
    acc += t.r * w;
    wsum += w;
  }
  return vec4f(acc / wsum, c0.g, 0.0, 1.0);
}
`}function Eo(){return`
@group(0) @binding(0) var samp: sampler;
@group(0) @binding(1) var src: texture_2d<f32>;
${To}
@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let ao = textureSample(src, samp, in.uv).r;
  return vec4f(ao, ao, ao, 1.0);
}
`}function c0(t,e){e[0]=t[5]*t[10]*t[15]-t[5]*t[11]*t[14]-t[9]*t[6]*t[15]+t[9]*t[7]*t[14]+t[13]*t[6]*t[11]-t[13]*t[7]*t[10],e[4]=-t[4]*t[10]*t[15]+t[4]*t[11]*t[14]+t[8]*t[6]*t[15]-t[8]*t[7]*t[14]-t[12]*t[6]*t[11]+t[12]*t[7]*t[10],e[8]=t[4]*t[9]*t[15]-t[4]*t[11]*t[13]-t[8]*t[5]*t[15]+t[8]*t[7]*t[13]+t[12]*t[5]*t[11]-t[12]*t[7]*t[9],e[12]=-t[4]*t[9]*t[14]+t[4]*t[10]*t[13]+t[8]*t[5]*t[14]-t[8]*t[6]*t[13]-t[12]*t[5]*t[10]+t[12]*t[6]*t[9],e[1]=-t[1]*t[10]*t[15]+t[1]*t[11]*t[14]+t[9]*t[2]*t[15]-t[9]*t[3]*t[14]-t[13]*t[2]*t[11]+t[13]*t[3]*t[10],e[5]=t[0]*t[10]*t[15]-t[0]*t[11]*t[14]-t[8]*t[2]*t[15]+t[8]*t[3]*t[14]+t[12]*t[2]*t[11]-t[12]*t[3]*t[10],e[9]=-t[0]*t[9]*t[15]+t[0]*t[11]*t[13]+t[8]*t[1]*t[15]-t[8]*t[3]*t[13]-t[12]*t[1]*t[11]+t[12]*t[3]*t[9],e[13]=t[0]*t[9]*t[14]-t[0]*t[10]*t[13]-t[8]*t[1]*t[14]+t[8]*t[2]*t[13]-t[12]*t[2]*t[9]+t[12]*t[1]*t[10],e[2]=t[1]*t[6]*t[15]-t[1]*t[7]*t[14]-t[5]*t[2]*t[15]+t[5]*t[3]*t[14]+t[13]*t[2]*t[7]-t[13]*t[3]*t[6],e[6]=-t[0]*t[6]*t[15]+t[0]*t[7]*t[14]+t[4]*t[2]*t[15]-t[4]*t[3]*t[14]-t[12]*t[2]*t[7]+t[12]*t[3]*t[6],e[10]=t[0]*t[5]*t[15]-t[0]*t[7]*t[13]-t[4]*t[1]*t[15]+t[4]*t[3]*t[13]+t[12]*t[1]*t[7]-t[12]*t[3]*t[5],e[14]=-t[0]*t[5]*t[14]+t[0]*t[6]*t[13]+t[4]*t[1]*t[14]-t[4]*t[2]*t[13]-t[12]*t[1]*t[6]+t[12]*t[2]*t[5],e[3]=-t[1]*t[6]*t[11]+t[1]*t[7]*t[10]+t[5]*t[2]*t[11]-t[5]*t[3]*t[10]-t[9]*t[2]*t[7]+t[9]*t[3]*t[6],e[7]=t[0]*t[6]*t[11]-t[0]*t[7]*t[10]-t[4]*t[2]*t[11]+t[4]*t[3]*t[10]+t[8]*t[2]*t[7]-t[8]*t[3]*t[6],e[11]=-t[0]*t[5]*t[11]+t[0]*t[7]*t[9]+t[4]*t[1]*t[11]-t[4]*t[3]*t[9]-t[8]*t[1]*t[7]+t[8]*t[3]*t[5],e[15]=t[0]*t[5]*t[10]-t[0]*t[6]*t[9]-t[4]*t[1]*t[10]+t[4]*t[2]*t[9]+t[8]*t[1]*t[6]-t[8]*t[2]*t[5];let s=t[0]*e[0]+t[1]*e[4]+t[2]*e[8]+t[3]*e[12];if(!s||!Number.isFinite(s)){e.fill(0),e[0]=e[5]=e[10]=e[15]=1;return}let i=1/s;for(let a=0;a<16;a++)e[a]=e[a]*i}var Zs,_e,Js,dd,pd,md,va,Ir,Gr,mc,gd,sc,me,Qs,ha,gc,Re,ya,ua,ei,Ce,Or,oi,yc,xc,bc,wc,Tc,Ys,Sc,Mc,ni,qr,$e,St,Ee,li,Fd,Rr,Dd,jr,ht,fa,Zr,zc,Bd,Qr,ui,ic,ia,aa,ac,Ke,Pe,Vd,to,js,q,fi,gt,ra,Fr,oa,ut,Ud,mi,Ac,eo,so,Od,de,ro,kc,Wd,Xd,oo,qd,xi,na,da,jt,Cr,_c,bi,rc,Lr,oc,co,la,uo,fo,nc,Mt,$t,lc,cc,hc,mo,pa,go,Jd,wa,Ae,Ft,wo,wi,Xs,l0,To,pc,Cc,Po=te(()=>{"use strict";ne();Ts();Zs=class{yaw;pitch;dist;target;enabled=!0;autoRotate;floor;floorMargin;fly;followObj=null;followOffset={x:0,y:0,z:0};followEase=0;world;canvas;o;look=!1;mode="none";lastX=0;lastY=0;keys=new Set;un=[];constructor(t,e,s={}){this.world=t,this.canvas=e,this.yaw=s.yaw??.5,this.pitch=s.pitch??.4,this.dist=s.dist??25,this.target=s.target?{...s.target}:{x:0,y:0,z:0},this.autoRotate=s.autoRotate??0,this.floor=s.floor??null,this.floorMargin=s.floorMargin??1.5,this.fly=s.fly??!1,this.o={minDist:s.minDist??1,maxDist:s.maxDist??500,minPitch:s.minPitch??-1.45,maxPitch:s.maxPitch??1.45,zoomToCursor:s.zoomToCursor??!0,pan:s.pan??!0,rotateSpeed:s.rotateSpeed??1,zoomSpeed:s.zoomSpeed??1,flySpeed:s.flySpeed},this.wire(),this.apply()}basis(){let t=Math.cos(this.pitch),e=Math.sin(this.pitch),s=Math.cos(this.yaw),i=Math.sin(this.yaw),a=[i*t,-e,-s*t],r=[s,0,i];return{R:r,U:[r[1]*a[2]-r[2]*a[1],r[2]*a[0]-r[0]*a[2],r[0]*a[1]-r[1]*a[0]],F:a}}wire(){let t=this.canvas,e=(i,a,r,o)=>{i.addEventListener(a,r,o),this.un.push(()=>i.removeEventListener(a,r))};e(t,"pointerdown",i=>{this.enabled&&(this.mode=(i.button===2||i.shiftKey)&&this.o.pan?"pan":i.button===0||i.button===2?"rotate":"none",this.lastX=i.clientX,this.lastY=i.clientY,t.setPointerCapture(i.pointerId))}),e(t,"pointermove",i=>{if(!this.enabled||this.mode==="none")return;let a=i.clientX-this.lastX,r=i.clientY-this.lastY;if(this.lastX=i.clientX,this.lastY=i.clientY,this.mode==="rotate")if(this.look){let o=this.cameraPos();this.yaw+=a*.005*this.o.rotateSpeed,this.pitch=this.clampPitch(this.pitch+r*.004*this.o.rotateSpeed);let n=Math.cos(this.pitch);this.target.x=o.x+Math.sin(this.yaw)*n*this.dist,this.target.y=o.y-Math.sin(this.pitch)*this.dist,this.target.z=o.z-Math.cos(this.yaw)*n*this.dist}else this.yaw+=a*.005*this.o.rotateSpeed,this.pitch=this.clampPitch(this.pitch+r*.004*this.o.rotateSpeed);else{let{R:o,U:n}=this.basis(),l=2*this.dist*Math.tan((this.world.camera.fov??60)*Math.PI/360)/Math.max(1,t.clientHeight);this.target.x-=(o[0]*a-n[0]*r)*l,this.target.y-=(o[1]*a-n[1]*r)*l,this.target.z-=(o[2]*a-n[2]*r)*l}});let s=i=>{this.mode="none",t.hasPointerCapture?.(i.pointerId)&&t.releasePointerCapture(i.pointerId)};e(t,"pointerup",s),e(t,"pointercancel",s),e(t,"contextmenu",i=>{this.o.pan&&i.preventDefault()}),e(t,"wheel",i=>{if(!this.enabled)return;i.preventDefault();let a=Math.exp(i.deltaY*.0012*this.o.zoomSpeed),r=Math.min(this.o.maxDist,Math.max(this.o.minDist,this.dist*a)),o=r/this.dist;if(this.o.zoomToCursor&&Math.abs(1-o)>1e-6){let n=this.cursorPivot(i);n&&(this.target=Dr(this.target,n,o))}this.dist=r},{passive:!1}),e(window,"keydown",i=>{if(!this.fly||!this.enabled)return;let a=i.target;a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA"||a.tagName==="SELECT")||this.keys.add(i.code)}),e(window,"keyup",i=>this.keys.delete(i.code)),e(window,"blur",()=>this.keys.clear())}cursorPivot(t){let{R:e,U:s,F:i}=this.basis(),a=this.canvas.getBoundingClientRect(),r=(t.clientX-a.left)/Math.max(1,a.width)*2-1,o=1-(t.clientY-a.top)/Math.max(1,a.height)*2,n=Math.tan((this.world.camera.fov??60)*Math.PI/360),l=a.width/Math.max(1,a.height),c=[i[0]+(e[0]*r*l+s[0]*o)*n,i[1]+(e[1]*r*l+s[1]*o)*n,i[2]+(e[2]*r*l+s[2]*o)*n],h=c[0]*i[0]+c[1]*i[1]+c[2]*i[2];if(h<.05)return null;let f=this.cameraPos(),u=this.dist/h;return{x:f.x+c[0]*u,y:f.y+c[1]*u,z:f.z+c[2]*u}}cameraPos(){let t=Math.cos(this.pitch);return{x:this.target.x-Math.sin(this.yaw)*t*this.dist,y:this.target.y+Math.sin(this.pitch)*this.dist,z:this.target.z+Math.cos(this.yaw)*t*this.dist}}clampPitch(t){return Math.max(this.o.minPitch,Math.min(this.o.maxPitch,t))}follow(t,e){this.followObj=t,this.followOffset={x:e?.offset?.x??0,y:e?.offset?.y??0,z:e?.offset?.z??0},this.followEase=e?.ease??0,t&&this.followEase<=0&&(this.target.x=t.x+this.followOffset.x,this.target.y=t.y+this.followOffset.y,this.target.z=t.z+this.followOffset.z)}update(t){if(this.enabled){if(this.followObj){let e=this.followObj,s=this.followOffset,i=e.x+s.x,a=e.y+s.y,r=e.z+s.z;if(this.followEase>0){let o=1-Math.exp(-t*this.followEase);this.target.x+=(i-this.target.x)*o,this.target.y+=(a-this.target.y)*o,this.target.z+=(r-this.target.z)*o}else this.target.x=i,this.target.y=a,this.target.z=r}if(this.autoRotate&&this.mode==="none"&&!this.keys.size&&!this.look&&(this.yaw+=this.autoRotate*t),this.fly&&this.keys.size){let e=this.keys,s=(e.has("KeyD")||e.has("ArrowRight")?1:0)-(e.has("KeyA")||e.has("ArrowLeft")?1:0),i=(e.has("KeyW")||e.has("ArrowUp")?1:0)-(e.has("KeyS")||e.has("ArrowDown")?1:0),a=(e.has("KeyE")?1:0)-(e.has("KeyQ")?1:0);if(s||a||i){this.look=!0;let{R:r,F:o}=this.basis(),n=Math.hypot(o[0],o[2])||1,l=o[0]/n,c=o[2]/n,h=(this.o.flySpeed??this.dist*.6)*(e.has("ShiftLeft")||e.has("ShiftRight")?3:1)*t;this.target.x+=(l*i+r[0]*s)*h,this.target.z+=(c*i+r[2]*s)*h,this.target.y+=a*h}}this.apply()}}apply(){let t=this.world.camera,e=this.cameraPos();if(this.floor){let s=this.floor(e.x,e.z)+this.floorMargin;e.y<s&&(e.y=s)}t.x=e.x,t.y=e.y,t.z=e.z,t.tx=this.target.x,t.ty=this.target.y,t.tz=this.target.z}detach(){for(let t of this.un)t();this.un.length=0,this.keys.clear()}},_e=class{cdf;verts;constructor(t){this.verts=t;let e=Math.floor(t.length/24);this.cdf=new Float64Array(e);let s=0;for(let i=0;i<e;i++){let a=i*24,r=t[a+8]-t[a],o=t[a+9]-t[a+1],n=t[a+10]-t[a+2],l=t[a+16]-t[a],c=t[a+17]-t[a+1],h=t[a+18]-t[a+2],f=o*h-n*c,u=n*l-r*h,p=r*c-o*l;s+=Math.hypot(f,u,p)*.5,this.cdf[i]=s}}sample(t,e,s){let i=t*(this.cdf[this.cdf.length-1]||1),a=0,r=this.cdf.length-1;for(;a<r;){let M=a+r>>1;this.cdf[M]<i?a=M+1:r=M}let o=a*24,n=this.verts,l=Math.sqrt(e),c=1-l,h=l*(1-s),f=l*s,u=n[o]*c+n[o+8]*h+n[o+16]*f,p=n[o+1]*c+n[o+9]*h+n[o+17]*f,d=n[o+2]*c+n[o+10]*h+n[o+18]*f,m=n[o+8]-n[o],v=n[o+9]-n[o+1],g=n[o+10]-n[o+2],y=n[o+16]-n[o],T=n[o+17]-n[o+1],w=n[o+18]-n[o+2],E=v*w-g*T,z=g*y-m*w,P=m*T-v*y,k=Math.hypot(E,z,P)||1;return{x:u,y:p,z:d,nx:E/k,ny:z/k,nz:P/k}}},Js=class{rng;pool=[];alive=0;clock=0;bursts=[];constructor(t=Math.random){this.rng=t}get count(){return this.alive}emit(t){let e=this.rng,s=t.count??12,i=t.speed??3,a=t.speedVar??i*.4,r=t.spread??Math.PI*2,o=t.spawnRadius??0,n=t.life??.7,l=t.lifeVar??.3,c=t.size??.12,h=t.sizeVar??.05,f=t.alpha??1,u=t.ramp?Xe(t.ramp):null,p=t.colors??[t.color??"#ffffff"],d=typeof t.shrink=="number"?Math.max(0,t.shrink):t.shrink??!0?0:1,m=t.dir,v=0,g=1,y=0,T=1,w=0,E=0,z=0,P=0,k=1,M=!!m&&r<Math.PI*2-1e-6;if(M){let x=Math.hypot(m.x??0,m.y??0,m.z??0)||1;v=(m.x??0)/x,g=(m.y??0)/x,y=(m.z??0)/x;let S=Math.abs(v)<.9?1:0,A=S?0:1;T=g*0-y*A,w=y*S-v*0,E=v*A-g*S;let _=Math.hypot(T,w,E)||1;T/=_,w/=_,E/=_,z=g*E-y*w,P=y*T-v*E,k=v*w-g*T}for(let x=0;x<s;x++){let S=this.alive<this.pool.length?this.pool[this.alive]:(this.pool.push(fd()),this.pool[this.alive]);this.alive++;let A,_,R;if(M){let F=1-e()*(1-Math.cos(r/2)),G=Math.sqrt(Math.max(0,1-F*F)),W=e()*Math.PI*2,X=Math.cos(W)*G,I=Math.sin(W)*G;A=v*F+T*X+z*I,_=g*F+w*X+P*I,R=y*F+E*X+k*I}else{let F=e()*2-1,G=e()*Math.PI*2,W=Math.sqrt(Math.max(0,1-F*F));A=Math.cos(G)*W,_=F,R=Math.sin(G)*W}let C=Math.max(0,i+(e()-.5)*2*a);if(S.x=t.x,S.y=t.y,S.z=t.z,t.path){let F=t.path.at(e());S.x+=F.x,S.y+=F.y,S.z+=F.z}if(t.surface){let F=t.surface.sample(e(),e(),e()),G=t.on;if(G){let W=le(G.yaw,G.pitch,G.roll),X=Ht(W,F.x*G.w,F.y*G.h,F.z*G.d);if(S.x+=G.x+X[0],S.y+=G.y+X[1],S.z+=G.z+X[2],!m){let I=Ht(W,F.nx/G.w,F.ny/G.h,F.nz/G.d),L=Math.hypot(I[0],I[1],I[2])||1;A=I[0]/L,_=I[1]/L,R=I[2]/L}}else S.x+=F.x,S.y+=F.y,S.z+=F.z,m||(A=F.nx,_=F.ny,R=F.nz)}if(t.ring){let F=e()*Math.PI*2;S.x+=Math.cos(F)*t.ring,S.z+=Math.sin(F)*t.ring}if(t.box&&(S.x+=(e()-.5)*(t.box.w??0),S.y+=(e()-.5)*(t.box.h??0),S.z+=(e()-.5)*(t.box.d??0)),o>0){let F=e()*2-1,G=e()*Math.PI*2,W=Math.sqrt(Math.max(0,1-F*F)),X=Math.cbrt(e())*o;S.x+=Math.cos(G)*W*X,S.y+=F*X,S.z+=Math.sin(G)*W*X}S.vx=A*C,S.vy=_*C,S.vz=R*C,S.age=0,S.life=Math.max(.05,n+(e()-.5)*2*l),S.size=Math.max(.005,c+(e()-.5)*2*h),S.rot=0,S.spin=(e()-.5)*2*(t.spin??0);let D=u?u[0]:B(p[e()*p.length|0]);S.r=D[0],S.g=D[1],S.b=D[2],S.a=D[3]*f,S.ramp=u,S.gravity=t.gravity??0,S.drag=t.drag??0,S.sway=t.sway??0,S.swayFreq=t.swayFreq??1.5,S.seed=e()*Math.PI*2,S.twinkle=t.twinkle??0,S.fade=t.fade??!0,S.endSize=d,S.add=t.add??!1,S.frame=t.frame??-1,S.soft=t.soft??1,S.lit=t.lit??!1}}burst(t,e,s,i,a={}){if(!t.burst?.length)return;let r=a.dir;this.bursts.push({def:t,x:e,y:s,z:i,dir:r?{x:r.x??0,y:r.y??0,z:r.z??0}:null,scale:a.scale??.1,flat:a.flat??!0,age:0,fired:t.burst.map(()=>!1)})}stream(t){let e=Object.assign({},t,{dead:!1,kill(){this.dead=!0}});return this.streams.push({h:e,acc:0}),e}streams=[];update(t){for(let e=this.streams.length-1;e>=0;e--){let s=this.streams[e];if(s.h.dead){this.streams.splice(e,1);continue}s.acc+=s.h.rate*t;let i=Math.floor(s.acc);s.acc-=i,i>0&&this.emit({...s.h,count:i})}this.updateSim(t)}updateSim(t){this.clock+=t;for(let e=this.alive-1;e>=0;e--){let s=this.pool[e];if(s.age+=t,s.age>=s.life){this.alive--,this.pool[e]=this.pool[this.alive],this.pool[this.alive]=s;continue}let i=s.drag>0?Math.max(0,1-s.drag*t):1;if(s.vx*=i,s.vz*=i,s.vy=s.vy*i-s.gravity*t,s.sway){let a=this.clock*s.swayFreq+s.seed;s.vx+=Math.cos(a)*s.sway*t,s.vz+=Math.sin(a*1.3)*s.sway*t}s.x+=s.vx*t,s.y+=s.vy*t,s.z+=s.vz*t,s.rot+=s.spin*t}for(let e=this.bursts.length-1;e>=0;e--){let s=this.bursts[e];s.age+=t;let i=!0;s.def.burst.forEach((a,r)=>{let o=a.delay??0;if(!s.fired[r]&&s.age>=o&&(s.fired[r]=!0,a.emit)){let l=a.emit,c=s.scale;this.emit({x:s.x,y:s.y,z:s.z,count:l.count,speed:(l.speed??90)*c,speedVar:(l.speedVar??40)*c,dir:s.dir??void 0,spread:l.spread,spawnRadius:l.spawnRadius!=null?l.spawnRadius*c:void 0,life:l.life,lifeVar:l.lifeVar,size:(l.size??4)*c,sizeVar:(l.sizeVar??2)*c,shrink:l.shrink,fade:l.fade,gravity:l.gravity!=null?l.gravity*c:void 0,drag:l.drag,sway:l.sway!=null?l.sway*c:void 0,swayFreq:l.swayFreq,color:l.color,colors:l.colors,ramp:l.ramp,alpha:l.alpha,twinkle:l.twinkle,add:l.add,frame:l.frame,spin:l.spin,soft:l.soft})}let n=a.ring?.time??a.flash?.time??0;s.age<o+n&&(i=!1),s.fired[r]||(i=!1)}),i&&this.bursts.splice(e,1)}}pack(t){let e=0;for(let s=0;s<this.alive;s++){let i=this.pool[s],a=i.age/i.life,r=i.fade?i.a*(1-a):i.a;i.twinkle>0&&(r*=1-i.twinkle*(.5+.5*Math.sin(this.clock*11+i.seed*7)));let o=i.size*(1-(1-i.endSize)*a);if(r<=.004||o<=.002)continue;let n=i.r,l=i.g,c=i.b;if(i.ramp){let h=a*(i.ramp.length-1),f=Math.min(i.ramp.length-1,h|0),u=Math.min(i.ramp.length-1,f+1),p=h-f,d=i.ramp[f],m=i.ramp[u];n=d[0]+(m[0]-d[0])*p,l=d[1]+(m[1]-d[1])*p,c=d[2]+(m[2]-d[2])*p}t(i.x,i.y,i.z,o,i.rot,i.frame>=0?1:0,n,l,c,r,i.add,i.frame,i.soft,i.lit),e++}for(let s of this.bursts)s.def.burst.forEach((i,a)=>{let r=i.delay??0,o=s.age-r;if(!(o<0||!s.fired[a])){if(i.ring){let n=i.ring,l=Math.min(1,o/n.time);if(l<1){let c=(n.from??6)*s.scale,h=c+(n.to*s.scale-c)*l,f=B(n.color??"#ffffff"),u=Math.min(1,Math.max(.02,(n.width??3)*s.scale*(1-l*.6)/Math.max(.001,h)));t(s.x,s.y,s.z,h,0,s.flat?3:2,f[0],f[1],f[2],(1-l)*(n.add?1:.8)*f[3],!!n.add,-1,u),e++}}if(i.flash){let n=i.flash,l=Math.min(1,o/n.time);if(l<1){let c=B(n.color??"#ffffff");t(s.x,s.y,s.z,n.radius*s.scale*(.6+.4*l),0,0,c[0],c[1],c[2],(1-l)*.9*c[3],!0,-1,1),e++}}}});return e}clear(){this.alive=0,this.bursts=[]}};dd=1179937895,pd=1313821514,md=5130562;va=5126,Ir=5125,Gr=5123,mc={5121:1,[Gr]:2,[Ir]:4,[va]:4},gd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};sc=4;me=class{parts;constructor(t){this.parts=t}get x(){return this.parts[0]?.x??0}set x(t){for(let e of this.parts)e.x=t}get y(){return this.parts[0]?.y??0}set y(t){for(let e of this.parts)e.y=t}get z(){return this.parts[0]?.z??0}set z(t){for(let e of this.parts)e.z=t}get yaw(){return this.parts[0]?.yaw??0}set yaw(t){for(let e of this.parts)e.yaw=t}get pitch(){return this.parts[0]?.pitch??0}set pitch(t){for(let e of this.parts)e.pitch=t}get roll(){return this.parts[0]?.roll??0}set roll(t){for(let e of this.parts)e.roll=t}get w(){return this.parts[0]?.w??1}set w(t){for(let e of this.parts)e.w=t}get h(){return this.parts[0]?.h??1}set h(t){for(let e of this.parts)e.h=t}get d(){return this.parts[0]?.d??1}set d(t){for(let e of this.parts)e.d=t}get alpha(){return this.parts[0]?.alpha??1}set alpha(t){for(let e of this.parts)e.alpha=t}set size(t){for(let e of this.parts)e.w=t,e.h=t,e.d=t}get inputEnabled(){return this.parts[0]?.inputEnabled??!1}set inputEnabled(t){for(let e of this.parts)e.inputEnabled=t}get parent(){return this.parts[0]?.parent??null}set parent(t){for(let e of this.parts)e.parent=t}kill(){for(let t of this.parts)t.kill()}},Qs=class extends me{anims;mixer;root;skinned;nodeParts;fitM;fitInv;scratchA=new Float32Array(16);scratchB=new Float32Array(16);rig;constructor(t,e,s,i,a,r){super(t),this.rig=e,this.root=s,this.mixer=new br(e),this.anims=e.anims.map(l=>l.name),this.skinned=i,this.nodeParts=a;let o=r.scale,n=r.center;this.fitM=Float32Array.from([o,0,0,0,0,o,0,0,0,0,o,0,-n[0]*o,-n[1]*o,-n[2]*o,1]),this.fitInv=Float32Array.from([1/o,0,0,0,0,1/o,0,0,0,0,1/o,0,n[0],n[1],n[2],1]),this.anims.length&&this.mixer.play(0),this.update(0)}get x(){return this.root.x}set x(t){this.root.x=t}get y(){return this.root.y}set y(t){this.root.y=t}get z(){return this.root.z}set z(t){this.root.z=t}get yaw(){return this.root.yaw}set yaw(t){this.root.yaw=t}get pitch(){return this.root.pitch}set pitch(t){this.root.pitch=t}get roll(){return this.root.roll}set roll(t){this.root.roll=t}set size(t){this.root.scale=t}get w(){return this.root.scale}set w(t){this.root.scale=t}get h(){return this.root.scale}set h(t){this.root.scale=t}get d(){return this.root.scale}set d(t){this.root.scale=t}get parent(){return this.root.parent}set parent(t){this.root.parent=t}play(t,e){this.mixer.play(t,e)}writePalettes(t){for(let e of this.skinned)t.set(e.palette,e.mesh.paletteBase*16)}update(t){this.mixer.update(t);let e=this.mixer.worlds;for(let s of this.nodeParts){qe(this.fitM,e.subarray(s.node*16,s.node*16+16),this.scratchA),qe(this.scratchA,this.fitInv,this.scratchB);let i=xr(this.scratchB);s.mesh.x=i.t[0],s.mesh.y=i.t[1],s.mesh.z=i.t[2],s.mesh.yaw=i.e[0],s.mesh.pitch=i.e[1],s.mesh.roll=i.e[2],s.mesh.w=i.s[0],s.mesh.h=i.s[1],s.mesh.d=i.s[2]}for(let s of this.skinned){let i=this.rig.skins[s.skin];yr(i,e,s.palette);let a=i.joints.length;for(let r=0;r<a;r++){let o=r*16;qe(this.fitM,s.palette.subarray(o,o+16),this.scratchA),qe(this.scratchA,this.fitInv,this.scratchB),s.palette.set(this.scratchB,o)}}}};ha=new Map;ol(()=>{for(let t of ha.values())t.then(e=>{let s=e.kind==="glb"?e.bitmaps:e.imgs;for(let i of s)i?.close()},()=>{});ha.clear()});gc=16,Re=class{x;y;z;yaw;pitch;roll;scale;color;width;alpha;dead=!1;segs;constructor(t,e={}){this.segs=t,this.x=e.x??0,this.y=e.y??0,this.z=e.z??0,this.yaw=e.yaw??0,this.pitch=e.pitch??0,this.roll=e.roll??0,this.scale=e.scale??1,this.color=e.color??"#7df9ff",this.width=e.width??1.5,this.alpha=e.alpha??1}kill(){this.dead=!0}};ya=class{format;sampleCount;device;pipeline;layout;bind;uniforms;buf;data=new Float32Array(1024*16);uniformData=new Float32Array(20);shapes=[];count=0;constructor(t,e,s){this.format=e,this.sampleCount=s,this.rebuild(t)}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]}),this.uniforms=t.createBuffer({size:this.uniformData.byteLength,usage:b.UNIFORM|b.COPY_DST}),this.buf=t.createBuffer({size:this.data.byteLength,usage:b.STORAGE|b.COPY_DST});let e=$(t,Vr(),"World3d vector lines");this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-strip"},multisample:{count:this.sampleCount}}),this.makeBind()}makeBind(){this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.buf}}]})}prepare(t,e,s,i=.1){let a=0;for(let n=this.shapes.length-1;n>=0;n--)this.shapes[n].dead?this.shapes.splice(n,1):a+=this.shapes[n].segs.length;if(this.count=0,!a)return;if(a*16>this.data.length){let n=this.data.length;for(;n<a*16;)n*=2;this.data=new Float32Array(n),this.buf.destroy(),this.buf=this.device.createBuffer({size:n*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind()}let r=this.data;for(let n of this.shapes){let l=le(n.yaw,n.pitch,n.roll),c=B(n.color),h=n.alpha,f=n.width>=1?1:0;for(let u of n.segs){let p=this.count++*16,d=Ht(l,u[0]*n.scale,u[1]*n.scale,u[2]*n.scale),m=Ht(l,u[3]*n.scale,u[4]*n.scale,u[5]*n.scale);r[p]=n.x+d[0],r[p+1]=n.y+d[1],r[p+2]=n.z+d[2],r[p+3]=n.width/2,r[p+4]=n.x+m[0],r[p+5]=n.y+m[1],r[p+6]=n.z+m[2],r[p+7]=f,r[p+8]=c[0],r[p+9]=c[1],r[p+10]=c[2],r[p+11]=c[3]*h,r[p+12]=c[0],r[p+13]=c[1],r[p+14]=c[2],r[p+15]=c[3]*h}}let o=this.uniformData;o.set(t,0),o[16]=e,o[17]=s,o[18]=i,o[19]=0,this.device.queue.writeBuffer(this.uniforms,0,o),this.device.queue.writeBuffer(this.buf,0,this.data.buffer,0,this.count*16*4)}draw(t){this.count&&(t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(4,this.count))}};ua=(t,e,s)=>{let i=Math.min(1,Math.max(0,(s-t)/(e-t)));return i*i*(3-2*i)};ei=class{size;res;height;baseY;seed;heights;constructor(t={}){this.size=t.size??400,this.res=Math.max(1,Math.round(t.res??128)),this.height=t.height??30,this.baseY=t.y??0,this.seed=t.seed??1;let e=Cd(t.shape??"island",this.seed,this.size,t.featureSize),s=this.res+1;this.heights=new Float32Array(s*s);for(let i=0;i<s;i++){let a=(i/this.res-.5)*this.size;for(let r=0;r<s;r++){let o=(r/this.res-.5)*this.size;this.heights[i*s+r]=this.baseY+e(o,a)*this.height}}}gridY(t,e){let s=this.res+1,i=Math.min(s-1,Math.max(0,t)),a=Math.min(s-1,Math.max(0,e));return this.heights[a*s+i]}heightAt(t,e){let s=Math.min(this.res-1e-6,Math.max(0,(t/this.size+.5)*this.res)),i=Math.min(this.res-1e-6,Math.max(0,(e/this.size+.5)*this.res)),a=Math.floor(s),r=Math.floor(i),o=s-a,n=i-r,l=this.gridY(a,r),c=this.gridY(a+1,r),h=this.gridY(a,r+1),f=this.gridY(a+1,r+1);return o+n<=1?l+(c-l)*o+(h-l)*n:f+(h-f)*(1-o)+(c-f)*(1-n)}vertexNormal(t,e){let s=this.size/this.res,i=(this.gridY(t+1,e)-this.gridY(t-1,e))/(2*s),a=(this.gridY(t,e+1)-this.gridY(t,e-1))/(2*s),r=1/Math.hypot(i,1,a);return[-i*r,r,-a*r]}normalAt(t,e){let s=Math.min(this.res-1e-6,Math.max(0,(t/this.size+.5)*this.res)),i=Math.min(this.res-1e-6,Math.max(0,(e/this.size+.5)*this.res)),a=Math.floor(s),r=Math.floor(i),o=s-a,n=i-r,l=this.vertexNormal(a,r),c=this.vertexNormal(a+1,r),h=this.vertexNormal(a,r+1),f=this.vertexNormal(a+1,r+1),u=(l[0]+(c[0]-l[0])*o)*(1-n)+(h[0]+(f[0]-h[0])*o)*n,p=(l[1]+(c[1]-l[1])*o)*(1-n)+(h[1]+(f[1]-h[1])*o)*n,d=(l[2]+(c[2]-l[2])*o)*(1-n)+(h[2]+(f[2]-h[2])*o)*n,m=1/Math.hypot(u,p,d);return{x:u*m,y:p*m,z:d*m}}slopeAt(t,e){return 1-this.normalAt(t,e).y}};Ce={grass:{rough:.92,bands:[{h:0,color:"#b8a97e",steep:"#8f8266"},{h:.06,color:"#8fae62",steep:"#7d7460"},{h:.3,color:"#5f8f4e",steep:"#6f6a58"},{h:.55,color:"#4f7245",steep:"#66604f"},{h:.72,color:"#7d7566",steep:"#6b6459"},{h:.88,color:"#e8ecf0",steep:"#9aa0a8"}]},sand:{rough:.85,bands:[{h:0,color:"#c9b183",steep:"#a8905f"},{h:.3,color:"#d9c294",steep:"#b39a67"},{h:.7,color:"#e4d1a5",steep:"#bfa671"}]},snow:{rough:.55,bands:[{h:0,color:"#dfe6ee",steep:"#7a8290"},{h:.4,color:"#edf2f7",steep:"#8b93a0"},{h:.8,color:"#fafcff",steep:"#a2aab6"}]},rock:{rough:.95,bands:[{h:0,color:"#5a5248",steep:"#4a443c"},{h:.35,color:"#6e655a",steep:"#57504a"},{h:.7,color:"#847a6e",steep:"#645c52"},{h:.9,color:"#a0998c",steep:"#78705f"}]}};Or=class{res;window;maxDepth;sink;thickness;patchWin;patchCells;heal;focusX=0;focusZ=0;patchCx=0;patchCz=0;data;cx=0;cz=0;dirtyX0=0;dirtyZ0=0;dirtyX1=0;dirtyZ1=0;fullDirty=!1;any=!1;constructor(t={}){this.res=Math.max(16,Math.round(t.res??1024)),this.window=t.window??480,this.thickness=t.layer===!1?0:t.thickness??.6,this.maxDepth=this.thickness>0?Math.min(t.depth??.6,this.thickness):t.depth??.6,this.sink=Math.min(t.sink??.18,this.maxDepth),this.patchWin=this.thickness>0?t.patch??240:0,this.patchCells=Math.max(2,Math.round(t.cells??288)),this.heal=t.heal??0,this.data=new Float32Array(this.res*this.res)}get texel(){return this.window/this.res}markDirty(t,e,s,i){this.dirtyX1<=this.dirtyX0?(this.dirtyX0=t,this.dirtyZ0=e,this.dirtyX1=s,this.dirtyZ1=i):(this.dirtyX0=Math.min(this.dirtyX0,t),this.dirtyZ0=Math.min(this.dirtyZ0,e),this.dirtyX1=Math.max(this.dirtyX1,s),this.dirtyZ1=Math.max(this.dirtyZ1,i))}stamp(t,e,s,i){let a=this.texel,r=this.res,o=(t-this.cx)/a+r/2-.5,n=(e-this.cz)/a+r/2-.5,l=s/a,c=Math.max(0,Math.floor(o-l)),h=Math.min(r-1,Math.ceil(o+l)),f=Math.max(0,Math.floor(n-l)),u=Math.min(r-1,Math.ceil(n+l));if(h<c||u<f)return;let p=Math.min(i,this.maxDepth);for(let d=f;d<=u;d++)for(let m=c;m<=h;m++){let v=Math.hypot(m-o,d-n)/l;if(v>=1)continue;let g=p*(1-ua(.55,1,v)),y=d*r+m;g>this.data[y]&&(this.data[y]=g,this.any=!0)}this.markDirty(c,f,h+1,u+1)}line(t,e,s,i,a,r){let o=Math.hypot(s-t,i-e),n=Math.max(this.texel*.5,a*.25),l=Math.max(1,Math.ceil(o/n));for(let c=0;c<=l;c++){let h=c/l;this.stamp(t+(s-t)*h,e+(i-e)*h,a,r)}}depthAt(t,e){let s=(t-this.cx)/this.window+.5,i=(e-this.cz)/this.window+.5,a=Math.min(Math.min(s,1-s),Math.min(i,1-i));if(a<=0)return 0;let r=this.res,o=s*r-.5,n=i*r-.5,l=Math.floor(o),c=Math.floor(n),h=o-l,f=n-c,u=P=>Math.min(r-1,Math.max(0,P)),p=u(l),d=u(l+1),m=u(c),v=u(c+1),g=this.data[m*r+p],y=this.data[m*r+d],T=this.data[v*r+p],w=this.data[v*r+d],E=(g+(y-g)*h)*(1-f)+(T+(w-T)*h)*f,z=Math.min(1,Math.max(0,a/.06));return E*z*z*(3-2*z)}follow(t,e){let s=this.texel,i=Math.round((t-this.cx)/s),a=Math.round((e-this.cz)/s),r=this.res/8;if(Math.abs(i)<r&&Math.abs(a)<r)return!1;let o=this.res,n=this.data,l=a>0?0:o-1,c=a>0?o:-1,h=a>0?1:-1;for(let f=l;f!==c;f+=h){let u=f+a;if(u<0||u>=o){n.fill(0,f*o,f*o+o);continue}i>=0?(n.copyWithin(f*o,u*o+i,u*o+o),n.fill(0,f*o+o-i,f*o+o)):(n.copyWithin(f*o-i,u*o,u*o+o+i),n.fill(0,f*o,f*o-i))}return this.cx+=i*s,this.cz+=a*s,this.fullDirty=!0,!0}healAcc=0;healStep(t){if(this.heal<=0||!this.any||(this.healAcc+=t,this.healAcc<.1))return;let e=this.heal*this.healAcc;this.healAcc=0;let s=!1;for(let i=0;i<this.data.length;i++){let a=this.data[i];if(a<=0)continue;let r=a-e;this.data[i]=r>0?r:0,r>0&&(s=!0)}this.any=s,this.fullDirty=!0}clearDirty(){this.fullDirty=!1,this.dirtyX0=this.dirtyZ0=this.dirtyX1=this.dirtyZ1=0}};oi=class{field;meshes;onKill;deformHook;grassHook;deform=null;carvers=[];constructor(t,e,s,i,a){this.field=t,this.meshes=e,this.onKill=s,this.deformHook=i,this.grassHook=a}grass(t={}){return this.grassHook?.(t)??null}deformable(t={}){return this.deform?this.deform:(this.deform=new Or(t),this.deformHook?.(this.deform,t),this.deform)}carver(t,e={}){let s=this.deformable(),i={target:t,radius:e.radius??.8,depth:e.depth??s.maxDepth*.75,lx:t.x,lz:t.z,hx:0,hz:0,wasAir:!0,dead:!1};return this.carvers.push(i),{kill:()=>{i.dead=!0}}}carve(t,e,s,i){this.deformable().stamp(t,e,s,i)}carveDepthAt(t,e){return this.deform?this.deform.depthAt(t,e):0}stepCarvers(t){let e=this.deform;if(!e)return;let s=!1;for(let i of this.carvers){if(i.dead)continue;let a=i.target;if(!s){if(e.focusX=a.x,e.focusZ=a.z,e.patchWin>0){let f=e.patchWin/e.patchCells*2;e.patchCx=Math.round(a.x/f)*f,e.patchCz=Math.round(a.z/f)*f}let n=a.x-i.lx,l=a.z-i.lz,c=Math.hypot(n,l);c>1e-4&&(i.hx+=(n/c-i.hx)*Math.min(1,t*3),i.hz+=(l/c-i.hz)*Math.min(1,t*3));let h=e.window*.3;e.follow(a.x-i.hx*h,a.z-i.hz*h),s=!0}let r=a.y-this.heightAt(a.x,a.z)<i.radius*1.6+.25,o=Math.hypot(a.x-i.lx,a.z-i.lz);r&&o>.02?(i.wasAir&&(i.lx=a.x,i.lz=a.z),e.line(i.lx,i.lz,a.x,a.z,i.radius,i.depth),i.lx=a.x,i.lz=a.z):r||(i.lx=a.x,i.lz=a.z),i.wasAir=!r}e.healStep(t)}heightAt(t,e){let s=this.field.heightAt(t,e);return this.deform?this.deform.thickness<=0?s-Math.min(this.deform.depthAt(t,e),this.deform.sink):s-this.deform.depthAt(t,e):s}get snowThickness(){return this.deform?.thickness??0}groundAt(t,e){return this.field.heightAt(t,e)-this.snowThickness}snowSurfaceAt(t,e){return this.heightAt(t,e)}normalAt(t,e){return this.field.normalAt(t,e)}slopeAt(t,e){return this.field.slopeAt(t,e)}get size(){return this.field.size}kill(){for(let t of this.meshes)t.kill();this.onKill?.()}},yc=16,xc=256,bc=16,wc=8,Tc=24,Ys=3072,Sc=127,Mc=48,ni=class{type;x;y;z;color;intensity;radius;dir;cone;dead=!1;constructor(t){this.type=t.type??"point",this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.color=t.color??"#ffffff",this.intensity=t.intensity??1,this.radius=t.radius??8,this.dir={x:t.dir?.x??0,y:t.dir?.y??-1,z:t.dir?.z??0},this.cone={inner:t.cone?.inner??.35,outer:t.cone?.outer??.55}}kill(){this.dead=!0}};qr=class{list=[];lightData=new Float32Array(256*16);luData=new Float32Array(48);device;pipeline;layout;bind;lu;lightsBuf;clustersBuf;computeBind;sampler;dummyShadow;shadowView=null;causticSampler;dummyCaustic;causticView=null;grainView;constructor(t){this.rebuild(t)}get count(){return this.list.filter(t=>!t.dead).length}activeCount=0;light(t={}){let e=new ni(t);return this.list.push(e),e}setShadowMap(t){this.shadowView=t,this.makeBind()}setCaustic(t){this.causticView=t,this.makeBind()}update(t,e,s,i,a,r,o,n,l,c,h,f=0){this.list=this.list.filter(v=>!v.dead),s=Nr(s,i);let u=Hr(this.list,e,256),p=u.length;this.activeCount=p;let d=this.lightData;for(let v=0;v<p;v++){let g=u[v],y=v*16,T=e[0]*g.x+e[4]*g.y+e[8]*g.z+e[12],w=e[1]*g.x+e[5]*g.y+e[9]*g.z+e[13],E=e[2]*g.x+e[6]*g.y+e[10]*g.z+e[14],z=B(g.color);d[y]=T,d[y+1]=w,d[y+2]=E,d[y+3]=g.radius,d[y+4]=z[0]*g.intensity,d[y+5]=z[1]*g.intensity,d[y+6]=z[2]*g.intensity,d[y+7]=g.type==="spot"?1:0;let P=Math.hypot(g.dir.x,g.dir.y,g.dir.z)||1,k=g.dir.x/P,M=g.dir.y/P,x=g.dir.z/P;d[y+8]=e[0]*k+e[4]*M+e[8]*x,d[y+9]=e[1]*k+e[5]*M+e[9]*x,d[y+10]=e[2]*k+e[6]*M+e[10]*x,d[y+11]=Math.cos(g.cone.outer),d[y+12]=Math.cos(g.cone.inner),d[y+13]=0,d[y+14]=0,d[y+15]=0}let m=this.luData;if(m.set(e,0),l&&m.set(l,16),m[32]=p,m[33]=24,m[34]=s,m[35]=i,m[36]=16,m[37]=8,m[38]=o,m[39]=n,m[40]=a,m[41]=r,m[42]=0,m[43]=0,m[44]=l?1:0,m[45]=c,m[46]=h,m[47]=f,this.device.queue.writeBuffer(this.lu,0,m),p>0){this.device.queue.writeBuffer(this.lightsBuf,0,d.buffer,0,p*16*4);let v=t.beginComputePass();v.setPipeline(this.pipeline),v.setBindGroup(0,this.computeBind),v.dispatchWorkgroups(Math.ceil(Ys/64)),v.end()}}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT|b.STAGE_COMPUTE,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT|b.STAGE_COMPUTE,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,buffer:{type:"read-only-storage"}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"depth"}},{binding:4,visibility:b.STAGE_FRAGMENT,sampler:{type:"comparison"}},{binding:5,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:6,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:7,visibility:b.STAGE_FRAGMENT,texture:{}}]});let e=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_COMPUTE,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_COMPUTE,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}}]}),s=$(t,Xr(),"Lights3d cluster");this.pipeline=t.createComputePipeline({layout:t.createPipelineLayout({bindGroupLayouts:[e]}),compute:{module:s,entryPoint:"cs"}}),this.lu=t.createBuffer({size:192,usage:b.UNIFORM|b.COPY_DST}),this.lightsBuf=t.createBuffer({size:256*16*4,usage:b.STORAGE|b.COPY_DST}),this.clustersBuf=t.createBuffer({size:Ys*128*4,usage:b.STORAGE|b.COPY_DST}),this.sampler=t.createSampler({compare:"less-equal",magFilter:"linear",minFilter:"linear"});let i=t.createTexture({size:{width:1,height:1},format:"depth24plus",usage:b.TEXTURE_BINDING|b.RENDER_ATTACHMENT});this.dummyShadow=i.createView(),this.shadowView=null,this.causticSampler=t.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"});let a=t.createTexture({size:{width:1,height:1},format:"r8unorm",usage:b.TEXTURE_BINDING|2});t.queue.writeTexture({texture:a},new Uint8Array([0]),{},{width:1,height:1}),this.dummyCaustic=a.createView(),this.causticView=null,this.grainView=Ld(t).createView(),this.computeBind=t.createBindGroup({layout:e,entries:[{binding:0,resource:{buffer:this.lu}},{binding:1,resource:{buffer:this.lightsBuf}},{binding:2,resource:{buffer:this.clustersBuf}}]}),this.makeBind()}makeBind(){this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.lu}},{binding:1,resource:{buffer:this.lightsBuf}},{binding:2,resource:{buffer:this.clustersBuf}},{binding:3,resource:this.shadowView??this.dummyShadow},{binding:4,resource:this.sampler},{binding:5,resource:this.causticView??this.dummyCaustic},{binding:6,resource:this.causticSampler},{binding:7,resource:this.grainView}]})}},$e=[{t:0,zenith:"#05070f",horizon:"#0c1220",glow:"#101a2e",sun:"#a8c0e8",sunI:.14,ambient:.17,ambSky:"#28344e",ambGround:"#12151d",fog:"#0a0f1a",stars:1,moon:1},{t:4.6,zenith:"#070b18",horizon:"#181a30",glow:"#2a2440",sun:"#c0a8d8",sunI:.13,ambient:.17,ambSky:"#2a3450",ambGround:"#141720",fog:"#121422",stars:.85,moon:.85},{t:6,zenith:"#20365e",horizon:"#b06a4a",glow:"#ff9a58",sun:"#ff9660",sunI:.45,ambient:.24,ambSky:"#6a6a88",ambGround:"#3a3230",fog:"#7a6a68",stars:.15,moon:.2},{t:7.5,zenith:"#38659e",horizon:"#d8b088",glow:"#ffd9a0",sun:"#ffd9b0",sunI:.85,ambient:.34,ambSky:"#a8b8d8",ambGround:"#7a705e",fog:"#b0b4c0",stars:0,moon:0},{t:11,zenith:"#2f66b8",horizon:"#a9c9e8",glow:"#e8f2f8",sun:"#fff8ec",sunI:1.05,ambient:.44,ambSky:"#cfe0f5",ambGround:"#8c8672",fog:"#9ab4cc",stars:0,moon:0},{t:15,zenith:"#3468b4",horizon:"#aac6e0",glow:"#e8eef2",sun:"#fff4dc",sunI:1,ambient:.42,ambSky:"#c8dcf0",ambGround:"#8a8470",fog:"#9cb2c8",stars:0,moon:0},{t:17,zenith:"#3a5a94",horizon:"#dda86e",glow:"#ffc678",sun:"#ffd090",sunI:.8,ambient:.36,ambSky:"#b0a8b8",ambGround:"#6e6252",fog:"#af9c94",stars:0,moon:0},{t:18,zenith:"#22315e",horizon:"#d06a3e",glow:"#ff8a4a",sun:"#ff7e42",sunI:.4,ambient:.27,ambSky:"#726a8c",ambGround:"#3c3230",fog:"#6e5a5c",stars:.05,moon:.1},{t:19.3,zenith:"#0e1636",horizon:"#4a3050",glow:"#8a4a5a",sun:"#d090b0",sunI:.12,ambient:.2,ambSky:"#3a4260",ambGround:"#1a1a26",fog:"#242038",stars:.55,moon:.55},{t:21,zenith:"#060912",horizon:"#0e1424",glow:"#142036",sun:"#aac2e8",sunI:.14,ambient:.17,ambSky:"#28344e",ambGround:"#12151d",fog:"#0c1120",stars:1,moon:1}],St=t=>{let e=B(t);return[e[0],e[1],e[2]]},Ee=(t,e,s)=>[t[0]+(e[0]-t[0])*s,t[1]+(e[1]-t[1])*s,t[2]+(e[2]-t[2])*s];li=class{time;cycleSecondsPerDay;clouds;coverage;density;wind;cloudSpeed;storm;stars;drive;flare;lastBakeY=99;constructor(t={}){this.time=t.time??11,this.cycleSecondsPerDay=t.cycle??0,this.clouds=t.clouds??!0,this.coverage=t.coverage??.45,this.density=t.density??.65,this.wind=t.wind??{x:1,z:.35},this.cloudSpeed=t.cloudSpeed??1,this.storm=t.storm??0,this.stars=t.stars??!0,this.drive=t.drive??!0,this.flare=t.flare??!0}cycle(t){this.cycleSecondsPerDay=t}starAngle=0;lastTime=null;tick(t){this.cycleSecondsPerDay>0&&(this.time=(this.time+24/this.cycleSecondsPerDay*t)%24),this.lastTime==null&&(this.lastTime=this.time);let e=(this.time-this.lastTime+36)%24-12;return this.starAngle+=e/24*Math.PI*2*.12,this.lastTime=this.time,Yr(this.time)}},Fd=[{az:40,el:48,stars:[[0,0],[4,1.5],[8,2],[12,1],[16,3],[15.5,7],[11,6.2]]},{az:185,el:38,stars:[[2.4,5.6,1.3],[-2.6,5.2],[-1,.7],[0,0],[1,-.7],[-2.2,-5.4,1.3],[2,-5]]},{az:300,el:55,stars:[[-6,0],[-3,2.6],[0,.4],[3,3],[6,1]]},{az:120,el:28,stars:[[0,3,1.15],[0,-3],[-2.4,0],[2.6,.6]]}];Rr=ci(),Dd=`
${`const CSTARS = array<vec4f, ${Rr.length}>(${Rr.map(t=>`vec4f(${t.x.toFixed(6)}, ${t.y.toFixed(6)}, ${t.z.toFixed(6)}, ${t.b})`).join(", ")});`}
struct SU {
  fwd: vec4f,        // camera forward + tanHalfX
  right: vec4f,      // camera right + tanHalfY
  up: vec4f,         // camera up + time (seconds)
  sunPos: vec4f,     // toward the sun + direct intensity
  sunCol: vec4f,     // sun rgb + moon alpha
  zenith: vec4f,     // rgb + star alpha
  horizon: vec4f,    // rgb + coverage cutoff
  glow: vec4f,       // rgb + cloud density
  cloudLit: vec4f,   // rgb + cloud uv scale
  cloudShade: vec4f, // rgb + wind speed
  wind: vec4f,       // dir x, z, cloudsOn, unused
  fog: vec4f,        // rgb + star-frame hour angle
}
@group(0) @binding(0) var<uniform> su: SU;

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) ndc: vec2f,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  // One triangle covering the screen, at MAXIMUM depth: with less-equal it
  // shades exactly the pixels no solid wrote.
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var out: VSOut;
  out.pos = vec4f(p[vi], 1.0, 1.0);
  out.ndc = p[vi];
  return out;
}

fn h21(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn h31(p: vec3f) -> f32 { return fract(sin(dot(p, vec3f(127.1, 311.7, 74.7))) * 43758.5453); }

fn vnoise(p: vec2f) -> f32 {
  let i = floor(p); let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let a = h21(i); let b = h21(i + vec2f(1.0, 0.0));
  let c = h21(i + vec2f(0.0, 1.0)); let d = h21(i + vec2f(1.0, 1.0));
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}

// Rotated-octave fbm: the rotation between octaves kills the axis-aligned
// streaking plain lacunarity produces \u2014 billows, not plaid.
fn fbm(p0: vec2f) -> f32 {
  var p = p0;
  var s = 0.0; var amp = 0.5; var norm = 0.0;
  let rot = mat2x2f(0.8, 0.6, -0.6, 0.8);
  for (var o = 0; o < 5; o = o + 1) {
    s += vnoise(p) * amp;
    norm += amp;
    amp *= 0.55;
    p = rot * p * 2.05 + vec2f(17.3, 9.1);
  }
  return s / norm;
}

// One cloud plane: returns (opacity, litness). uv from the ray-plane hit.
// The BILLOW recipe: warped base mass, ERODED by high-frequency detail at
// the edges (edges thin -> detail eats them first = puffy silhouettes),
// litness from the sun-displaced resample (silver lining).
fn cloudLayer(ray: vec3f, scale: f32, windT: vec2f, cutoff: f32, sunXZ: vec2f) -> vec3f {
  let uv = ray.xz / (ray.y + 0.10) * scale + windT;
  let warp = fbm(uv * 1.9 + vec2f(31.7, 11.3)) - 0.5;
  let wuv = uv + vec2f(warp * 0.9);
  // CONTRAST: normalised fbm has a tight sigma around 0.5 \u2014 stretch it so
  // the field actually crosses the coverage cutoff into solid masses.
  let n = (fbm(wuv) - 0.5) * 1.9 + 0.5;
  let detail = fbm(wuv * 3.3 + windT * 0.4) - 0.5;
  let dens = n + detail * 0.3;
  let c = smoothstep(cutoff, cutoff + 0.24, dens);
  // Interior body: alpha keeps rising past the edge so cores read solid.
  let body = smoothstep(cutoff, cutoff + 0.55, dens);
  let n2 = fbm(wuv + sunXZ * 0.16);
  let lit = clamp(0.55 + (n - n2) * 4.0, 0.0, 1.3);
  return vec3f(c, lit, body);
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let ray = normalize(su.fwd.xyz + su.right.xyz * (in.ndc.x * su.fwd.w) + su.up.xyz * (in.ndc.y * su.right.w));
  let h = ray.y;
  let time = su.up.w;

  // \u2500\u2500 Gradient: horizon \u2192 zenith, with a sun-weighted glow band \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  var col = mix(su.horizon.rgb, su.zenith.rgb, pow(clamp(h, 0.0, 1.0), 0.55));
  let flatSun = normalize(vec3f(su.sunPos.x, 0.0, su.sunPos.z) + vec3f(1e-5));
  let flatRay = normalize(vec3f(ray.x, 0.0, ray.z) + vec3f(1e-5));
  let sunSide = dot(flatSun, flatRay) * 0.5 + 0.5;
  col += su.glow.rgb * exp(-abs(h) * 8.0) * (0.3 + 0.7 * sunSide);
  // Below the horizon: settle to the fog/haze floor.
  col = mix(col, su.fog.rgb * 0.75, smoothstep(0.0, -0.22, h));

  // \u2500\u2500 Clouds are computed FIRST (composited last): everything celestial \u2014
  // stars, sun disc, moon \u2014 attenuates by the cloud opacity in front of it,
  // so nothing ever reads as floating in front of the deck.
  var alpha0 = 0.0; var alpha1 = 0.0;
  var cc0 = vec3f(0.0); var cc1 = vec3f(0.0);
  if (su.wind.z > 0.5 && h > 0.006) {
    let cutoff = su.horizon.w;
    let density = su.glow.w;
    let scale = su.cloudLit.w;
    let wt = su.wind.xy * (time * su.cloudShade.w);
    let sunXZ = su.sunPos.xz;
    // Fade only at the very last sliver of horizon (uv blows up there) \u2014
    // clouds are SUPPOSED to stack low against the horizon.
    let fade = smoothstep(0.006, 0.045, h);
    // High layer: thin, fast, fine \u2014 a veil, never solid.
    let c1 = cloudLayer(ray, scale * 2.6, wt * 1.6 + vec2f(53.0), cutoff + 0.16, sunXZ);
    cc1 = mix(su.cloudShade.rgb, su.cloudLit.rgb, c1.y);
    alpha1 = min(c1.x * density * 0.4, 0.55) * fade;
    // Main layer: chunky billows with solid bright cores.
    let c0 = cloudLayer(ray, scale, wt, cutoff, sunXZ);
    let litCore = clamp(c0.y + c0.z * 0.35, 0.0, 1.35);
    cc0 = mix(su.cloudShade.rgb, su.cloudLit.rgb, litCore);
    alpha0 = min(c0.x * (0.55 + 0.45 * c0.z) * density, 0.96) * fade;
  }
  let clear = 1.0 - min(alpha0 + alpha1, 1.0);

  // \u2500\u2500 Stars (night only, above the horizon, BEHIND the clouds) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  // Stars are DIM POINT sources: even thin cloud kills them completely \u2014
  // a linear fade left them glowing through the veil layer and reading as
  // in-front. The steep curve snuffs them the moment any deck arrives.
  let starVis = smoothstep(0.55, 0.95, clear);
  if (su.zenith.w > 0.001 && h > 0.0 && starVis > 0.01) {
    // The whole star frame WHEELS slowly about a tilted pole (fog.w \u2014 the
    // geared angle from Sky3d.tick) \u2014 constellations rise and set.
    let ax = normalize(vec3f(0.16, 1.0, 0.09));
    let ca = cos(su.fog.w); let sa = sin(su.fog.w);
    let sray = ray * ca + cross(ax, ray) * sa + ax * dot(ax, ray) * (1.0 - ca);
    let horizFade = smoothstep(0.0, 0.12, h) * su.zenith.w * starVis;
    let sp = sray * 340.0;
    let cell = floor(sp);
    let rz = h31(cell + vec3f(0.5));
    if (rz > 0.93) {
      let jitter = vec3f(h31(cell + vec3f(11.0)), h31(cell + vec3f(23.0)), h31(cell + vec3f(37.0)));
      let d = length(fract(sp) - 0.5 - (jitter - 0.5) * 0.5);
      // Twinkle gets its OWN hash (rz spans only 0.93..1 \u2014 phases derived
      // from it fade every star in unison). And it's SUBTLE: stars mostly
      // hold steady; roughly a fifth GLINT sharply now and then.
      let twr = h31(cell + vec3f(71.3));
      let tw = 0.92 + 0.08 * sin(time * (0.4 + twr * 1.4) + twr * 44.0);
      let glint = step(0.8, twr) * pow(max(sin(time * (0.5 + twr * 0.9) + twr * 91.0), 0.0), 28.0) * 0.9;
      col += vec3f(smoothstep(0.28, 0.0, d)) * (rz - 0.93) * 12.0 * (tw + glint) * horizFade;
    }
    // Constellations: a touch brighter and steadier than the field \u2014 NAMED
    // stars, not moons (the first cut drew 1\xB0-wide discs; Rich's screenshot).
    for (var i = 0; i < ${Rr.length}; i = i + 1) {
      let cs = CSTARS[i];
      let dd = dot(sray, cs.xyz);
      col += vec3f(0.92, 0.95, 1.0) * (smoothstep(0.9999985, 0.9999995, dd) * 1.25 + pow(max(dd, 0.0), 300000.0) * 0.22) * cs.w * horizFade;
    }
  }

  // \u2500\u2500 The sun: hard disc + tight glow + wide haze (disc dims behind cloud) \u2500
  let sd = dot(ray, su.sunPos.xyz);
  let sunI = su.sunPos.w;
  let sunClear = 0.12 + 0.88 * clear;
  col += su.sunCol.rgb * smoothstep(0.99955, 0.99985, sd) * (1.6 + sunI * 2.2) * sunClear;
  col += su.sunCol.rgb * pow(max(sd, 0.0), 220.0) * 0.55 * sunI * sunClear;
  col += su.sunCol.rgb * pow(max(sd, 0.0), 7.0) * 0.14 * (0.25 + sunI);

  // \u2500\u2500 The moon: the antipode, cool, mostly night \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  let moonA = su.sunCol.w;
  if (moonA > 0.001) {
    let md = dot(ray, -su.sunPos.xyz);
    let moonCol = vec3f(0.86, 0.9, 0.98);
    col += moonCol * smoothstep(0.99975, 0.99991, md) * 1.4 * moonA * sunClear;
    col += moonCol * pow(max(md, 0.0), 300.0) * 0.3 * moonA;
  }

  // \u2500\u2500 Composite the decks over everything \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  col = mix(col, cc1, alpha1);
  col = mix(col, cc0, alpha0);

  return vec4f(col, 1.0);
}
`,jr=class{format;sampleCount;device;pipeline;buf;bind;data=new Float32Array(48);constructor(t,e,s){this.format=e,this.sampleCount=s,this.rebuild(t)}rebuild(t){this.device=t,this.buf=t.createBuffer({size:this.data.byteLength,usage:b.UNIFORM|b.COPY_DST});let e=$(t,Dd,"sky3d"),s=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]});this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[s]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list"},multisample:{count:this.sampleCount}}),this.bind=t.createBindGroup({layout:s,entries:[{binding:0,resource:{buffer:this.buf}}]})}write(t,e,s,i,a,r,o,n){let l=Math.min(1,Math.max(0,e.storm)),c=e.coverage+(.92-e.coverage)*l,h=Math.min(1,e.density+.45*l),f=.72-c*.5,u=t.sunI*(1-.65*l),p=.18+u*.85,d=1-.55*l,m=[(.62+t.sunColor[0]*.38)*p*d,(.62+t.sunColor[1]*.38)*p*d,(.62+t.sunColor[2]*.38)*p*d],v=[(t.zenith[0]*.5+.1)*p*d,(t.zenith[1]*.5+.11)*p*d,(t.zenith[2]*.5+.13)*p*d],g=this.data;g.set([i[0],i[1],i[2],o],0),g.set([a[0],a[1],a[2],n],4),g.set([r[0],r[1],r[2],s],8),g.set([t.sunPos[0],t.sunPos[1],t.sunPos[2],u],12),g.set([t.sunColor[0],t.sunColor[1],t.sunColor[2],e.stars?t.moon:0],16),g.set([t.zenith[0],t.zenith[1],t.zenith[2],e.stars?t.stars:0],20),g.set([t.horizon[0],t.horizon[1],t.horizon[2],f],24),g.set([t.glow[0],t.glow[1],t.glow[2],h],28),g.set([m[0],m[1],m[2],.85],32),g.set([v[0],v[1],v[2],.012*e.cloudSpeed],36),g.set([e.wind.x,e.wind.z,e.clouds?1:0,0],40),g.set([t.fog[0],t.fog[1],t.fog[2],e.starAngle],44),this.device.queue.writeBuffer(this.buf,0,this.data)}draw(t){t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(3)}};ht=(t,e,s,i,a,r)=>({dir:{x:t,z:e},amp:s,len:i,speed:a,steep:r}),fa={sea:{waves:[ht(1,.25,.55,58,8,.75),ht(.85,-.45,.36,37,6.4,.7),ht(.4,.9,.26,24,5,.65),ht(-.35,.85,.17,15,3.8,.55),ht(.95,.6,.11,9,2.9,.45),ht(.6,-.9,.06,5.2,2.2,.35)],shallow:"#3fa8c4",deep:"#0d4d70",foam:"#eaf6f8",alpha:.92,ripple:.6,absorb:.14,foamWidth:2.6},ocean:{waves:[ht(1,.2,1.05,110,12,.65),ht(.7,-.55,.6,64,9,.6),ht(.3,1,.4,39,6.8,.5),ht(-.4,.9,.22,22,5,.45),ht(1,.75,.12,12,3.6,.35),ht(.55,-1,.07,6.5,2.6,.3)],shallow:"#2f88a8",deep:"#082f4c",foam:"#e8f4f6",alpha:.96,ripple:.7,absorb:.1,foamWidth:3.4},lake:{waves:[ht(1,.4,.07,11,1.6,.3),ht(-.5,1,.045,6.5,1.1,.25),ht(.8,-.7,.025,3.4,.8,.2),ht(.2,1,.012,1.8,.55,.15)],shallow:"#4c9c8c",deep:"#0f3d46",foam:"#dfeee8",alpha:.9,ripple:.35,absorb:.22,foamWidth:1.1},pool:{waves:[ht(1,.2,.02,3.2,.7,.15),ht(-.4,1,.012,1.7,.5,.1),ht(.7,-.8,.008,.9,.35,.1),ht(.1,1,.004,.5,.25,.1)],shallow:"#5cc4dc",deep:"#1a7898",foam:"#f0fafc",alpha:.85,ripple:.25,absorb:.5,foamWidth:.5},stream:{waves:[],shallow:"#68b8c8",deep:"#1e6478",foam:"#eef8f8",alpha:.82,ripple:.5,absorb:.6,foamWidth:.6}},Zr={caribbean:{shallow:"#46e5cc",deep:"#0a6a9e",absorb:.06,alpha:.86},azure:{shallow:"#3fc0e0",deep:"#0b5088",absorb:.1,alpha:.9},temperate:{shallow:"#3fa8c4",deep:"#0d4d70",absorb:.14,alpha:.92},emerald:{shallow:"#4fc9a0",deep:"#0c4a44",absorb:.2,alpha:.92},northsea:{shallow:"#7c8e84",deep:"#39464b",absorb:.4,alpha:.97}};zc=16,Bd=[11,73,199];Qr=class{x;z;yaw;w;d;floor;feather;wake;dead=!1;constructor(t={}){this.x=t.x??0,this.z=t.z??0,this.yaw=t.yaw??0,this.w=t.w??4,this.d=t.d??8,this.floor=t.floor??-1e3,this.feather=t.feather??1.5,this.wake=Math.min(1,Math.max(0,t.wake??.7))}kill(){this.dead=!0}},ui=class{kind;preset;level;x;z;w;d;waves;shallow;deep;foam;alpha;ripple;absorb;foamWidth;flow;swell;tide;tidePeriod;width;path;ground;dead=!1;timeNow=0;debug=0;wells=[];well(t={}){let e=new Qr(t);return this.wells=this.wells.filter(s=>!s.dead),this.wells.length>=4&&this.wells.shift(),this.wells.push(e),e}ribbon;constructor(t={}){let e=fa[t.preset??(t.path?"stream":"sea")]??fa.sea;this.preset=e,this.kind=t.path?"ribbon":"grid",this.level=t.level??0,this.x=t.x??0,this.z=t.z??0,this.w=t.w??2400,this.d=t.d??2400,this.waves=t.waves??e.waves.map(s=>({...s,dir:{...s.dir}})),this.shallow=t.shallow??e.shallow,this.deep=t.deep??e.deep,this.foam=t.foam??e.foam,this.alpha=t.alpha??e.alpha,this.ripple=t.ripple??e.ripple,this.absorb=t.absorb??e.absorb,this.foamWidth=t.foamWidth??e.foamWidth,this.flow=t.flow??4,this.swell=t.swell??.5,this.tide=t.tide??0,this.tidePeriod=t.tidePeriod??45,this.width=t.width??3,this.path=t.path,this.ground=t.ground,t.path&&(this.ribbon=Jr(t.path,this.width)),t.tint&&this.setTint(t.tint)}setTint(t){let e=Zr[t];e&&(this.shallow=e.shallow,this.deep=e.deep,this.absorb=e.absorb,this.alpha=e.alpha)}waveScale(){let t=Math.min(1,Math.max(0,this.swell));return{amp:t+2*t*t,steep:.7+t*.6,speed:.82+t*.36}}levelNow(){return this.tide<=0?this.level:this.level+Math.sin(this.timeNow*Math.PI*2/Math.max(this.tidePeriod,1))*this.tide*.5}heightAt(t,e){if(this.kind==="ribbon")return this.level;let s=this.waveScale(),i=this.timeNow*s.speed,a=(n,l)=>{if(!this.ground)return 1;let c=0;for(let p of this.waves)c+=p.amp*s.amp;let h=this.levelNow()-this.ground(n,l),f=Math.max(c*1.2,1.8),u=Math.min(1,Math.max(0,(h-.22)/(f-.22)));return u*u*(3-2*u)},r=t,o=e;for(let n=0;n<2;n++){let[l,c]=Kr(this.waves,r,o,i,s.amp,s.steep,a(r,o));r=t-l,o=e-c}return this.levelNow()+$r(this.waves,r,o,i)*s.amp*a(r,o)}kill(){this.dead=!0}},ic=128,ia=288,aa=96,ac=900;Ke=512,Pe=360,Vd=`
struct FU {
  shift: vec4f,                 // uv shift.xy, decay factor, texel size (uv)
  stamps: array<vec4f, 8>,      // 4 stamps x2: (u, v, yaw, intensity), (halfU, halfV, 0, 0)
}
@group(0) @binding(0) var<uniform> fu: FU;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var samp: sampler;

struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vsFull(@builtin(vertex_index) vi: u32) -> VSOut {
  var out: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  out.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2f(x, y);
  return out;
}

@fragment
fn fsDecay(in: VSOut) -> @location(0) vec4f {
  let uv = in.uv + fu.shift.xy;
  let o = fu.shift.w * 2.6;
  // Centre + cross taps: the froth SPREADS a little as it fades.
  var v = textureSampleLevel(src, samp, uv, 0.0).r * 0.44
    + (textureSampleLevel(src, samp, uv + vec2f(o, 0.0), 0.0).r
     + textureSampleLevel(src, samp, uv - vec2f(o, 0.0), 0.0).r
     + textureSampleLevel(src, samp, uv + vec2f(0.0, o), 0.0).r
     + textureSampleLevel(src, samp, uv - vec2f(0.0, o), 0.0).r) * 0.14;
  let inb = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  return vec4f(v * fu.shift.z * inb, 0.0, 0.0, 1.0);
}

struct SOut { @builtin(position) pos: vec4f, @location(0) local: vec2f, @location(1) inten: f32 }

@vertex
fn vsStamp(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SOut {
  let a = fu.stamps[ii * 2u];
  let b = fu.stamps[ii * 2u + 1u];
  // Two triangles over the unit quad.
  var corner = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0),
    vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(1.0, 1.0),
  )[vi];
  let cy = cos(a.z); let sy = sin(a.z);
  let ext = corner * vec2f(b.x, b.y);
  let uv = vec2f(a.x + cy * ext.x + sy * ext.y, a.y - sy * ext.x + cy * ext.y);
  var out: SOut;
  out.pos = vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
  out.local = corner;
  out.inten = a.w;
  return out;
}

@fragment
fn fsStamp(in: SOut) -> @location(0) vec4f {
  let d = length(in.local);
  return vec4f(smoothstep(1.0, 0.5, d) * in.inten, 0.0, 0.0, 1.0);
}
`,to=class{format;sampleCount;lightsLayout;device;gridPipeline;ribbonPipeline;layout;gridVbuf;gridVerts=0;gridVbufCoarse;gridVertsCoarse=0;gpu=new Map;depthView=null;envView=null;dummyGround;rippleView;rippleSamp;foamTex;foamView;foamTmp;foamTmpView;foamSamp;foamDecayPipe;foamStampPipe;foamUBO;foamBind;foamData=new Float32Array(36);foamOrigin=[1e9,1e9];wellPrev=new WeakMap;data=new Float32Array(ic);constructor(t,e,s,i){this.format=e,this.sampleCount=s,this.lightsLayout=i,this.rebuild(t)}rebuild(t){this.device=t,this.depthView=null,this.envView=null,this.gpu.clear();let e=o=>{let n=new Float32Array(o*o*6*2),l=0,c=[];for(let u=0;u<o;u++)for(let p=0;p<o;p++)c.push([p,u]);let h=u=>Math.max(Math.abs(u[0]+.5-o/2),Math.abs(u[1]+.5-o/2));c.sort((u,p)=>h(p)-h(u));for(let[u,p]of c){let d=u/o-.5,m=(u+1)/o-.5,v=p/o-.5,g=(p+1)/o-.5;n[l++]=d,n[l++]=v,n[l++]=d,n[l++]=g,n[l++]=m,n[l++]=v,n[l++]=m,n[l++]=v,n[l++]=d,n[l++]=g,n[l++]=m,n[l++]=g}let f=t.createBuffer({size:n.byteLength,usage:b.VERTEX|b.COPY_DST});return t.queue.writeBuffer(f,0,n),f};this.gridVbuf=e(ia),this.gridVerts=ia*ia*6,this.gridVbufCoarse=e(aa),this.gridVertsCoarse=aa*aa*6;let s=$(t,Gd(this.sampleCount>1),"water3d");this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:4,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,texture:{sampleType:"depth",multisampled:this.sampleCount>1}},{binding:5,visibility:GPUShaderStage.VERTEX,texture:{sampleType:"unfilterable-float"}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:7,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:8,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:9,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});let i=t.createTexture({size:{width:1,height:1},format:"r32float",usage:b.TEXTURE_BINDING|2});t.queue.writeTexture({texture:i},new Float32Array([-1e3]),{},{width:1,height:1}),this.dummyGround=i.createView();{let n=1+Math.log2(512),l=t.createTexture({size:{width:512,height:512},format:"rgba8unorm",mipLevelCount:n,usage:b.TEXTURE_BINDING|2}),c=hi(512),h=512;for(let f=0;f<n;f++)if(t.queue.writeTexture({texture:l,mipLevel:f},c,{bytesPerRow:h*4},{width:h,height:h}),f+1<n){let u=h>>1,p=new Uint8Array(u*u*4);for(let d=0;d<u;d++)for(let m=0;m<u;m++)for(let v=0;v<4;v++){let g=(d*2*h+m*2)*4+v,y=g+h*4;p[(d*u+m)*4+v]=c[g]+c[g+4]+c[y]+c[y+4]+2>>2}c=p,h=u}this.rippleView=l.createView(),this.rippleSamp=t.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"})}{let o=()=>t.createTexture({size:{width:Ke,height:Ke},format:"r8unorm",usage:b.TEXTURE_BINDING|b.RENDER_ATTACHMENT|3});this.foamTex=o(),this.foamView=this.foamTex.createView(),this.foamTmp=o(),this.foamTmpView=this.foamTmp.createView(),this.foamSamp=t.createSampler({magFilter:"linear",minFilter:"linear"}),this.foamUBO=t.createBuffer({size:this.foamData.byteLength,usage:b.UNIFORM|b.COPY_DST}),this.foamOrigin=[1e9,1e9];let n=$(t,Vd,"water3d foam"),l=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]}),c=t.createPipelineLayout({bindGroupLayouts:[l]});this.foamDecayPipe=t.createRenderPipeline({layout:c,vertex:{module:n,entryPoint:"vsFull"},fragment:{module:n,entryPoint:"fsDecay",targets:[{format:"r8unorm"}]},primitive:{topology:"triangle-list"}}),this.foamStampPipe=t.createRenderPipeline({layout:c,vertex:{module:n,entryPoint:"vsStamp"},fragment:{module:n,entryPoint:"fsStamp",targets:[{format:"r8unorm",blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-list"}}),this.foamBind=t.createBindGroup({layout:l,entries:[{binding:0,resource:{buffer:this.foamUBO}},{binding:1,resource:this.foamView},{binding:2,resource:this.foamSamp}]})}let a=t.createPipelineLayout({bindGroupLayouts:[this.layout,this.lightsLayout]}),r={color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}};this.gridPipeline=t.createRenderPipeline({layout:a,vertex:{module:s,entryPoint:"vsGrid",buffers:[{arrayStride:8,attributes:[{shaderLocation:0,offset:0,format:"float32x2"}]}]},fragment:{module:s,entryPoint:"fs",targets:[{format:this.format,blend:r}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list"},multisample:{count:this.sampleCount}}),this.ribbonPipeline=t.createRenderPipeline({layout:a,vertex:{module:s,entryPoint:"vsRibbon",buffers:[{arrayStride:24,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"}]}]},fragment:{module:s,entryPoint:"fs",targets:[{format:this.format,blend:r}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"none"},multisample:{count:this.sampleCount}})}update(t,e,s,i,a,r,o,n,l,c,h,f=0,u=0,p=1/60){if(h){let m=Pe/Ke,v=Math.round(f/m)*m,g=Math.round(u/m)*m,y=this.foamOrigin[0]>1e8,T=this.foamData;T[0]=y?0:(v-this.foamOrigin[0])/Pe,T[1]=y?0:(g-this.foamOrigin[1])/Pe,T[2]=y?0:Math.exp(-p/2.4),T[3]=1/Ke,this.foamOrigin=[v,g];let w=0;for(let z of t)if(!(z.dead||z.kind!=="grid"))for(let P of z.wells){if(P.dead||w>=4)continue;let k=this.wellPrev.get(P),M=k?Math.hypot(P.x-k[0],P.z-k[1])/Math.max(p,.001):0;this.wellPrev.set(P,[P.x,P.z]);let x=Math.min(.55,P.wake*(.15+.28*M)*p),S=4+w*8,A=P.d*.3;T[S]=(P.x-Math.sin(P.yaw)*A-v)/Pe+.5,T[S+1]=(P.z-Math.cos(P.yaw)*A-g)/Pe+.5,T[S+2]=P.yaw,T[S+3]=x,T[S+4]=P.w*.38/Pe,T[S+5]=P.d*.3/Pe,w++}this.device.queue.writeBuffer(this.foamUBO,0,T);let E=h.beginRenderPass({colorAttachments:[{view:this.foamTmpView,loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});E.setBindGroup(0,this.foamBind),E.setPipeline(this.foamDecayPipe),E.draw(3),w>0&&(E.setPipeline(this.foamStampPipe),E.draw(6,w)),E.end(),h.copyTextureToTexture({texture:this.foamTmp},{texture:this.foamTex},{width:Ke,height:Ke})}let d=a!==this.depthView||i!==this.envView;this.depthView=a,this.envView=i;for(let[m,v]of this.gpu)(m.dead||!t.includes(m))&&(v.buf.destroy(),v.vbuf?.destroy(),this.gpu.delete(m));for(let m of t){if(m.dead)continue;let v=this.gpu.get(m);if(!v){if(v={buf:this.device.createBuffer({size:ic*4,usage:b.UNIFORM|b.COPY_DST}),bind:null,vertCount:this.gridVerts,groundSize:0},m.ribbon&&(v.vbuf=this.device.createBuffer({size:m.ribbon.byteLength,usage:b.VERTEX|b.COPY_DST}),this.device.queue.writeBuffer(v.vbuf,0,m.ribbon),v.vertCount=m.ribbon.length/6),m.ground&&m.kind==="grid"){let M=Math.min(1024,Math.max(128,1<<Math.ceil(Math.log2(Math.max(m.w,m.d)/4)))),x=new Float32Array(M*M);for(let A=0;A<M;A++){let _=m.z+(A/(M-1)-.5)*m.d;for(let R=0;R<M;R++)x[A*M+R]=m.ground(m.x+(R/(M-1)-.5)*m.w,_)}let S=this.device.createTexture({size:{width:M,height:M},format:"r32float",usage:b.TEXTURE_BINDING|2});this.device.queue.writeTexture({texture:S},x,{bytesPerRow:M*4},{width:M,height:M}),v.groundView=S.createView(),v.groundSize=M}this.gpu.set(m,v)}(!v.bind||d)&&(v.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:e}},{binding:1,resource:{buffer:v.buf}},{binding:2,resource:s},{binding:3,resource:i},{binding:4,resource:a},{binding:5,resource:v.groundView??this.dummyGround},{binding:6,resource:this.rippleView},{binding:7,resource:this.rippleSamp},{binding:8,resource:this.foamView},{binding:9,resource:this.foamSamp}]})),m.timeNow=c;let g=this.data,y=B(m.shallow),T=B(m.deep),w=B(m.foam),E=m.waveScale(),z=0;for(let M of m.waves)z+=M.amp*E.amp;g.set([m.x,m.z,m.w,m.d],0),g.set([m.levelNow(),m.alpha,m.ripple,m.absorb],4),g.set([y[0],y[1],y[2],m.foamWidth],8),g.set([T[0],T[1],T[2],.42],12),g.set([w[0],w[1],w[2],m.kind==="ribbon"?1:0],16),g.set([r,o,n,l],20);let P=Math.min(1,Math.max(0,(z-.25)/.35));g.set([m.flow,Math.max(z,1e-4),P,v.groundSize],24),g.set([m.debug,Math.max(m.w,m.d)>ac?ia:aa,this.foamOrigin[0],this.foamOrigin[1]],28),m.wells=m.wells.filter(M=>!M.dead);for(let M=0;M<4;M++){let x=m.wells[M];x?(g.set([x.x,x.z,x.yaw,x.floor],32+M*8),g.set([Math.max(x.w,0)/2,Math.max(x.d,0)/2,x.feather,1+x.wake],36+M*8)):(g.set([0,0,0,0],32+M*8),g.set([0,0,0,0],36+M*8))}let k=xa(m.waves,E.steep);for(let M=0;M<8;M++){let x=m.waves[M];x?(g.set([x.dir.x,x.dir.z,x.amp*E.amp,x.len],64+M*8),g.set([x.speed*E.speed,Math.min(1.4,x.steep*E.steep)*k,0,0],68+M*8)):(g.set([0,0,0,1],64+M*8),g.set([0,0,0,0],68+M*8))}this.device.queue.writeBuffer(v.buf,0,g)}}draw(t,e){let s=!1;for(let[i,a]of this.gpu)if(!(i.dead||!a.bind))if(s||(t.setBindGroup(1,e),s=!0),i.kind==="grid"){let r=Math.max(i.w,i.d)>ac;t.setPipeline(this.gridPipeline),t.setBindGroup(0,a.bind),t.setVertexBuffer(0,r?this.gridVbuf:this.gridVbufCoarse),t.draw(r?this.gridVerts:this.gridVertsCoarse)}else t.setPipeline(this.ribbonPipeline),t.setBindGroup(0,a.bind),t.setVertexBuffer(0,a.vbuf),t.draw(a.vertCount)}get count(){return this.gpu.size}},js=["grassTop","grassSide","dirt","stone","cobble","sand","logTop","logSide","planks","leaves","water","snowTop","snowSide","glass","brick","coalOre","goldOre","gravel","bedrock"],q=t=>js.indexOf(t),fi=[null,{name:"grass",top:q("grassTop"),bottom:q("dirt"),side:q("grassSide")},{name:"dirt",top:q("dirt"),bottom:q("dirt"),side:q("dirt")},{name:"stone",top:q("stone"),bottom:q("stone"),side:q("stone")},{name:"cobble",top:q("cobble"),bottom:q("cobble"),side:q("cobble")},{name:"sand",top:q("sand"),bottom:q("sand"),side:q("sand")},{name:"log",top:q("logTop"),bottom:q("logTop"),side:q("logSide")},{name:"planks",top:q("planks"),bottom:q("planks"),side:q("planks")},{name:"leaves",top:q("leaves"),bottom:q("leaves"),side:q("leaves"),opaque:!1,cutout:!0},{name:"water",top:q("water"),bottom:q("water"),side:q("water"),opaque:!1,solid:!1},{name:"snow",top:q("snowTop"),bottom:q("dirt"),side:q("snowSide")},{name:"glass",top:q("glass"),bottom:q("glass"),side:q("glass"),opaque:!1,cutout:!0},{name:"brick",top:q("brick"),bottom:q("brick"),side:q("brick")},{name:"coalOre",top:q("coalOre"),bottom:q("coalOre"),side:q("coalOre")},{name:"goldOre",top:q("goldOre"),bottom:q("goldOre"),side:q("goldOre")},{name:"gravel",top:q("gravel"),bottom:q("gravel"),side:q("gravel")},{name:"bedrock",top:q("bedrock"),bottom:q("bedrock"),side:q("bedrock")}],gt={air:0,grass:1,dirt:2,stone:3,cobble:4,sand:5,log:6,planks:7,leaves:8,water:9,snow:10,glass:11,brick:12,coalOre:13,goldOre:14,gravel:15,bedrock:16},ra=t=>t>0&&fi[t]?.opaque!==!1,Fr=t=>t>0&&fi[t]?.solid!==!1;oa=t=>t<0?0:t>255?255:t|0,ut=class{res;px;constructor(t){this.res=t,this.px=new Uint8Array(t*t*4)}set(t,e,s,i,a,r=255){if(t<0||e<0||t>=this.res||e>=this.res)return;let o=(e*this.res+t)*4;this.px[o]=oa(s),this.px[o+1]=oa(i),this.px[o+2]=oa(a),this.px[o+3]=oa(r)}fill(t,e,s,i=255){for(let a=0;a<this.res;a++)for(let r=0;r<this.res;r++)this.set(r,a,t,e,s,i)}grain(t,e,s,i,a){for(let r=0;r<this.res;r++)for(let o=0;o<this.res;o++){let n=(J(o,r,a)-.5)*2*i;this.set(o,r,t+n,e+n,s+n)}}},Ud={grassTop:(t,e)=>{let s=new ut(t);s.grain(84,140,58,22,e);for(let i=0;i<t*t*.18;i++)s.set(J(i,1,e)*t|0,J(i,2,e)*t|0,106,168,74);for(let i=0;i<t*t*.08;i++)s.set(J(i,3,e)*t|0,J(i,4,e)*t|0,62,108,44);return s.px},grassSide:(t,e)=>{let s=new ut(t);s.grain(122,92,60,16,e);let i=Math.max(2,t*.28|0);for(let a=0;a<i;a++)for(let r=0;r<t;r++){let o=(J(r,a,e+9)-.5)*30;s.set(r,a,84+o,140+o,58+o)}for(let a=0;a<t;a++){let r=i+(J(a,0,e+3)*3|0);s.set(a,r,90,148,62)}return s.px},dirt:(t,e)=>{let s=new ut(t);s.grain(124,90,58,20,e);for(let i=0;i<t*t*.06;i++)s.set(J(i,5,e)*t|0,J(i,6,e)*t|0,92,66,42);return s.px},stone:(t,e)=>{let s=new ut(t);s.grain(128,128,132,14,e);for(let i=0;i<t*t*.05;i++)s.set(J(i,7,e)*t|0,J(i,8,e)*t|0,100,100,104);return s.px},cobble:(t,e)=>{let s=new ut(t);s.grain(120,120,124,10,e);let i=4,a=t/i;for(let r=0;r<i;r++)for(let o=0;o<i;o++){let n=(o+(J(o,r,e)-.5)*.3)*a,l=(r+(J(r,o,e+1)-.5)*.3)*a,c=96+J(o,r,e+2)*44;for(let h=1;h<a-1;h++)for(let f=1;f<a-1;f++)s.set(n+f|0,l+h|0,c,c,c+4)}return s.px},sand:(t,e)=>{let s=new ut(t);s.grain(214,198,148,10,e);for(let i=0;i<t*t*.05;i++)s.set(J(i,9,e)*t|0,J(i,10,e)*t|0,198,178,128);return s.px},logTop:(t,e)=>{let s=new ut(t);s.fill(150,112,66);let i=t/2-.5;for(let a=0;a<t;a++)for(let r=0;r<t;r++){let o=Math.hypot(r-i,a-i),n=120+(Math.sin(o*2.1)*.5+.5)*44+(J(r,a,e)-.5)*12;s.set(r,a,n,n*.76,n*.46)}return s.px},logSide:(t,e)=>{let s=new ut(t);for(let i=0;i<t;i++)for(let a=0;a<t;a++){let r=96+(Math.sin(a*1.7+J(a,0,e)*2)*.5+.5)*40+(J(a,i,e+1)-.5)*16;s.set(a,i,r,r*.72,r*.42)}return s.px},planks:(t,e)=>{let s=new ut(t);s.grain(168,130,78,12,e);let i=4,a=t/i;for(let r=0;r<=i;r++)for(let o=0;o<t;o++)s.set(o,Math.min(t-1,r*a|0),96,70,40);for(let r=0;r<t;r++)for(let o=0;o<t;o++)J(o,r,e+2)>.86&&s.set(o,r,140,104,60);return s.px},leaves:(t,e)=>{let s=new ut(t);for(let i=0;i<t;i++)for(let a=0;a<t;a++){let r=J(a,i,e);if(r>.82){s.set(a,i,0,0,0,0);continue}let o=r*60;s.set(a,i,46+o,96+o,40+o)}return s.px},water:(t,e)=>{let s=new ut(t);for(let i=0;i<t;i++)for(let a=0;a<t;a++){let r=(J(a,i,e)+J(a,i,e+41))*.5-.5;s.set(a,i,48+r*8,104+r*8,176+r*10,235)}return s.px},snowTop:(t,e)=>{let s=new ut(t);s.grain(238,244,252,8,e);for(let i=0;i<t*t*.04;i++)s.set(J(i,11,e)*t|0,J(i,12,e)*t|0,214,226,244);return s.px},snowSide:(t,e)=>{let s=new ut(t);s.grain(122,92,60,16,e);let i=Math.max(3,t*.36|0);for(let a=0;a<i;a++)for(let r=0;r<t;r++){let o=(J(r,a,e+7)-.5)*16;s.set(r,a,236+o,242+o,250+o)}return s.px},glass:(t,e)=>{let s=new ut(t);s.fill(180,210,226,26);for(let i=0;i<t;i++)s.set(i,0,206,228,240,210),s.set(i,t-1,206,228,240,210),s.set(0,i,206,228,240,210),s.set(t-1,i,206,228,240,210);for(let i=0;i<t*.5;i++)s.set(J(i,13,e)*t|0,J(i,14,e)*t|0,240,250,255,150);return s.px},brick:(t,e)=>{let s=new ut(t);s.grain(162,74,58,10,e);let i=4,a=t/i;for(let r=0;r<i;r++){let o=r%2*(t/2);for(let n=0;n<t;n++)s.set(n,r*a|0,196,190,178);for(let n=r*a|0;n<(r+1)*a;n++)s.set(o%t,n,196,190,178),s.set((o+t/2)%t,n,196,190,178)}return s.px},coalOre:(t,e)=>{let s=new ut(t);s.grain(128,128,132,14,e);for(let i=0;i<5;i++){let a=J(i,20,e)*t|0,r=J(i,21,e)*t|0;for(let o=-1;o<=1;o++)for(let n=-1;n<=1;n++)Math.abs(n)+Math.abs(o)<2&&s.set(a+n,r+o,30,30,34)}return s.px},goldOre:(t,e)=>{let s=new ut(t);s.grain(128,128,132,14,e);for(let i=0;i<5;i++){let a=J(i,22,e)*t|0,r=J(i,23,e)*t|0;for(let o=-1;o<=1;o++)for(let n=-1;n<=1;n++)Math.abs(n)+Math.abs(o)<2&&s.set(a+n,r+o,234,190,74)}return s.px},gravel:(t,e)=>{let s=new ut(t);for(let i=0;i<t;i++)for(let a=0;a<t;a++){let r=96+J(a,i,e)*64;s.set(a,i,r,r*.94,r*.86)}return s.px},bedrock:(t,e)=>{let s=new ut(t);for(let i=0;i<t;i++)for(let a=0;a<t;a++){let r=J(a,i,e),o=r>.5?40+r*40:24+r*20;s.set(a,i,o,o,o+2)}return s.px}};mi=class{sx;sy;sz;ch;cx;cy;cz;chunks;dirty=new Set;constructor(t={}){this.sx=t.sizeX??128,this.sy=t.sizeY??48,this.sz=t.sizeZ??128,this.ch=t.chunk??16,this.cx=Math.ceil(this.sx/this.ch),this.cy=Math.ceil(this.sy/this.ch),this.cz=Math.ceil(this.sz/this.ch),this.chunks=new Array(this.cx*this.cy*this.cz).fill(null)}inBounds(t,e,s){return t>=0&&e>=0&&s>=0&&t<this.sx&&e<this.sy&&s<this.sz}chunkIndex(t,e,s){return(e*this.cz+s)*this.cx+t}get(t,e,s){if(!this.inBounds(t,e,s))return 0;let i=this.ch,a=this.chunks[this.chunkIndex(t/i|0,e/i|0,s/i|0)];if(!a)return 0;let r=t%i,o=e%i,n=s%i;return a[(o*i+n)*i+r]}set(t,e,s,i){if(!this.inBounds(t,e,s))return;let a=this.ch,r=t/a|0,o=e/a|0,n=s/a|0,l=this.chunkIndex(r,o,n),c=this.chunks[l];if(!c){if(i===0)return;c=this.chunks[l]=new Uint16Array(a*a*a)}let h=t%a,f=e%a,u=s%a;c[(f*a+u)*a+h]!==i&&(c[(f*a+u)*a+h]=i,this.dirty.add(l),h===0&&r>0&&this.dirty.add(this.chunkIndex(r-1,o,n)),h===a-1&&r<this.cx-1&&this.dirty.add(this.chunkIndex(r+1,o,n)),f===0&&o>0&&this.dirty.add(this.chunkIndex(r,o-1,n)),f===a-1&&o<this.cy-1&&this.dirty.add(this.chunkIndex(r,o+1,n)),u===0&&n>0&&this.dirty.add(this.chunkIndex(r,o,n-1)),u===a-1&&n<this.cz-1&&this.dirty.add(this.chunkIndex(r,o,n+1)))}columnTop(t,e){for(let s=this.sy-1;s>=0;s--)if(this.get(t,s,e)!==0)return s;return-1}markAllDirty(){for(let t=0;t<this.chunks.length;t++)this.chunks[t]&&this.dirty.add(t)}clear(){for(let t=0;t<this.chunks.length;t++)this.chunks[t]&&(this.dirty.add(t),this.chunks[t]=null)}chunkCoords(t){let e=t%this.cx,s=t/this.cx|0;return[e,s/this.cz|0,s%this.cz]}get chunkCount(){return this.chunks.length}hasChunk(t){return!!this.chunks[t]}},Ac=8,eo=[.62,.75,.88,1],so=[{n:[1,0,0],u:[0,1,0],v:[0,0,1],off:[1,0,0],uv:[[0,1],[0,0],[1,0],[1,1]]},{n:[-1,0,0],u:[0,0,1],v:[0,1,0],off:[0,0,0],uv:[[0,1],[1,1],[1,0],[0,0]]},{n:[0,1,0],u:[0,0,1],v:[1,0,0],off:[0,1,0],uv:[[0,0],[1,0],[1,1],[0,1]]},{n:[0,-1,0],u:[1,0,0],v:[0,0,1],off:[0,0,0],uv:[[0,0],[1,0],[1,1],[0,1]]},{n:[0,0,1],u:[1,0,0],v:[0,1,0],off:[0,0,1],uv:[[0,1],[1,1],[1,0],[0,0]]},{n:[0,0,-1],u:[0,1,0],v:[1,0,0],off:[0,0,0],uv:[[0,1],[0,0],[1,0],[1,1]]}];Od=(t,e,s)=>{let i=Math.min(1,Math.max(0,(s-t)/(e-t)));return i*i*(3-2*i)};de=1e-4,ro=class{world;x;y;z;vy=0;onGround=!1;blocked=!1;hw;height;stepH;grav;jump;maxFall;constructor(t,e,s={}){this.world=t,this.x=e.x,this.y=e.y,this.z=e.z,this.hw=(s.width??.6)/2,this.height=s.height??1.8,this.stepH=s.stepHeight??1.05,this.grav=s.gravity??28,this.jump=s.jumpSpeed??8.4,this.maxFall=s.maxFall??40}collides(){let t=Math.floor(this.x-this.hw),e=Math.floor(this.x+this.hw-de),s=Math.floor(this.y+de),i=Math.floor(this.y+this.height-de),a=Math.floor(this.z-this.hw),r=Math.floor(this.z+this.hw-de);for(let o=s;o<=i;o++)for(let n=a;n<=r;n++)for(let l=t;l<=e;l++)if(Fr(this.world.get(l,o,n)))return!0;return!1}step(t,e,s,i){this.vy=Math.max(-this.maxFall,this.vy-this.grav*t),i&&this.onGround&&(this.vy=this.jump,this.onGround=!1),this.blocked=!1;let a=e*t,r=s*t,o=this.vy*t,n=Math.max(1,Math.ceil(Math.max(Math.abs(a),Math.abs(o),Math.abs(r))/.4));a/=n,o/=n,r/=n;let l=this.onGround;this.onGround=!1;for(let c=0;c<n;c++)this.moveY(o),this.moveHoriz("x",a,l||this.onGround),this.moveHoriz("z",r,l||this.onGround)}moveY(t){t!==0&&(this.y+=t,this.collides()&&(t>0?this.y=Math.floor(this.y+this.height)-this.height-de:(this.y=Math.floor(this.y)+1+de,this.onGround=!0),this.vy=0))}moveHoriz(t,e,s){if(e!==0&&(this[t]+=e,!!this.collides())){if(s&&this.stepH>0){let i=this.y;if(this.y+=this.stepH,!this.collides())return;this.y=i}e>0?this[t]=Math.floor(this[t]+this.hw)-this.hw-de:this[t]=Math.floor(this[t]-this.hw)+1+this.hw+de,this.blocked=!0}}},kc=class{body;mode;speed;heading;rnd;reHead=0;constructor(t,e,s={}){this.body=new ro(t,e,s),this.mode=s.mode??"wander",this.speed=s.speed??3,this.rnd=Ye((s.seed??Math.floor(e.x*131+e.z*977+7))>>>0),this.heading=this.rnd()*Math.PI*2}update(t,e){let s=0,i=0;this.mode==="seek"&&e?this.heading=Math.atan2(this.body.x-e.x,e.z-this.body.z):this.mode==="flee"&&e?this.heading=Math.atan2(e.x-this.body.x,this.body.z-e.z):this.mode==="wander"&&(this.reHead-=t,this.reHead<=0&&(this.heading+=(this.rnd()-.5)*2.2,this.reHead=1.4+this.rnd()*2.4)),this.mode!=="idle"&&(s=-Math.sin(this.heading)*this.speed,i=Math.cos(this.heading)*this.speed);let a=this.body.blocked&&this.body.onGround;this.mode==="wander"&&this.body.blocked&&(this.heading+=(this.rnd()-.5)*1.5),this.body.step(t,s,i,a)}},Wd="depth24plus",Xd=`
struct U {
  viewProj: mat4x4f, camPos: vec4f, fogColor: vec4f, params: vec4f,
  lightDir: vec4f, right: vec4f, up: vec4f, ambSky: vec4f, ambGround: vec4f,
  sunCol: vec4f, uwC: vec4f, uwC2: vec4f,
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var atlas: texture_2d_array<f32>;
@group(0) @binding(2) var samp: sampler;

// Fixed per-face brightness \u2014 the Minecraft trick. Every face reads at a
// consistent, readable level set by its AXIS (top brightest, bottom darkest,
// sides between), NOT by dot(normal, sun) which plunges shadowed sides to
// black. The world's sun colour + day/night still tint everything.
//                         +X    -X    +Y    -Y    +Z    -Z
const FACE = array<f32, 6>(0.82, 0.82, 1.0, 0.58, 0.92, 0.92);

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) uv: vec2f,
  @location(2) @interpolate(flat) layer: u32,
  @location(3) @interpolate(flat) face: u32,
  @location(4) ao: f32,
}

@vertex
fn vs(@location(0) p: vec3f, @location(1) uv: vec2f,
      @location(2) layer: f32, @location(3) face: f32, @location(4) ao: f32) -> VSOut {
  var o: VSOut;
  o.pos = u.viewProj * vec4f(p, 1.0);
  o.world = p; o.uv = uv; o.layer = u32(layer + 0.5); o.face = u32(face + 0.5); o.ao = ao;
  return o;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let tex = textureSample(atlas, samp, in.uv, in.layer);
  if (tex.a < 0.5) { discard; }                       // alpha cutout (leaves/glass)
  // ONE flat daylight tone (warm sun by day, cool sky by night; dims with the
  // sun's intensity) applied to EVERY face \u2014 the per-face factor + AO do the
  // shaping. No dot(normal, sun), so no face ever goes dark.
  let day = clamp(u.sunCol.w, 0.0, 1.0);
  let tone = mix(u.ambSky.rgb * 0.55, u.sunCol.rgb, day) + u.ambGround.rgb * (u.fogColor.a * 0.22);
  var rgb = tex.rgb * tone * FACE[in.face] * in.ao;
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  return vec4f(rgb, 1.0);
}
`,oo=class{device;format;sampleCount;uniforms;camera;world;blockSize;bufs;atlasTex;sampler;pipeline;bind;layout;tileRes;seed;mip;cullDist;constructor(t,e,s,i,a,r={}){this.device=t,this.format=e,this.sampleCount=s,this.uniforms=i,this.camera=a,this.world=new mi(r),this.blockSize=r.blockSize??1,this.tileRes=r.tileRes??16,this.seed=r.seed??1,this.mip=r.mipmaps??!0,this.cullDist=r.cullDist??512,this.bufs=Array.from({length:this.world.chunkCount},()=>({vbuf:null,count:0})),this.buildGpu()}rebuild(t,e){this.device=t,this.uniforms=e,this.bufs=Array.from({length:this.world.chunkCount},()=>({vbuf:null,count:0})),this.buildGpu()}buildGpu(){let t=this.device;this.uploadAtlas(),this.sampler=t.createSampler({magFilter:"nearest",minFilter:this.mip?"linear":"nearest",mipmapFilter:"linear",addressModeU:"repeat",addressModeV:"repeat"}),this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"float",viewDimension:"2d-array"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{type:"filtering"}}]});let e=$(t,Xd,"Voxels3d");this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"float32"},{shaderLocation:3,offset:24,format:"float32"},{shaderLocation:4,offset:28,format:"float32"}]}]},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format}]},primitive:{topology:"triangle-list",cullMode:"back",frontFace:"ccw"},depthStencil:{format:Wd,depthWriteEnabled:!0,depthCompare:"less-equal"},multisample:{count:this.sampleCount}}),this.bind=t.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:this.atlasTex.createView({dimension:"2d-array"})},{binding:2,resource:this.sampler}]}),this.world.markAllDirty()}uploadAtlas(){let t=this.device,e=this.tileRes,{data:s,layers:i}=di(e,this.seed),a=this.mip?1+Math.floor(Math.log2(e)):1;this.atlasTex=t.createTexture({size:{width:e,height:e,depthOrArrayLayers:i},format:"rgba8unorm-srgb",mipLevelCount:a,usage:b.TEXTURE_BINDING|2});for(let r=0;r<i;r++){let o=s.subarray(r*e*e*4,(r+1)*e*e*4),n=e,l=e;for(let c=0;c<a;c++)if(t.queue.writeTexture({texture:this.atlasTex,mipLevel:c,origin:{x:0,y:0,z:r}},o,{bytesPerRow:n*4,rowsPerImage:l},{width:n,height:l,depthOrArrayLayers:1}),c+1<a){let h=pi(o,n,l);o=h.px,n=h.w,l=h.h}}}get(t,e,s){return this.world.get(t,e,s)}set(t,e,s,i){this.world.set(t,e,s,i)}generate(t){let e=this.world;for(let s=0;s<e.sy;s++)for(let i=0;i<e.sz;i++)for(let a=0;a<e.sx;a++){let r=t(a,s,i);r&&e.set(a,s,i,r)}}landscape(t={}){this.world.clear(),yi(this.world,t)}spawnY(t,e){return(this.world.columnTop(t/this.blockSize|0,e/this.blockSize|0)+1)*this.blockSize}raycast(t,e,s,i,a,r,o=64){let n=this.blockSize;return gi((l,c,h)=>this.world.get(l,c,h),t/n,e/n,s/n,i,a,r,o/n)}remeshDirty(t=8){if(!this.world.dirty.size)return;let e=this.blockSize,s=this.world.ch,i=0;for(let a of this.world.dirty){let[r,o,n]=this.world.chunkCoords(a),l=vi((h,f,u)=>this.world.get(h,f,u),r*s,o*s,n*s,s),c=this.bufs[a];if(l.length===0)c.vbuf?.destroy(),c.vbuf=null,c.count=0;else{if(e!==1)for(let h=0;h<l.length;h+=8)l[h]*=e,l[h+1]*=e,l[h+2]*=e;(!c.vbuf||c.vbuf.size<l.byteLength)&&(c.vbuf?.destroy(),c.vbuf=this.device.createBuffer({size:l.byteLength,usage:b.VERTEX|b.COPY_DST})),this.device.queue.writeBuffer(c.vbuf,0,l),c.count=l.length/8}if(this.world.dirty.delete(a),++i>=t)break}}render(t){let e=!1,s=this.blockSize,i=this.world.ch,a=i*s*.5,r=this.cullDist*this.cullDist;for(let o=0;o<this.bufs.length;o++){let n=this.bufs[o];if(!n.vbuf||!n.count)continue;let[l,c,h]=this.world.chunkCoords(o),f=l*i*s+a-this.camera.x,u=c*i*s+a-this.camera.y,p=h*i*s+a-this.camera.z;f*f+u*u+p*p>r||(e||(t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),e=!0),t.setVertexBuffer(0,n.vbuf),t.draw(n.count))}}get stats(){let t=0,e=0;for(let s of this.bufs)s.count&&(t++,e+=s.count);return{chunks:t,verts:e}}destroy(){for(let t of this.bufs)t.vbuf?.destroy();this.bufs=[],this.atlasTex?.destroy()}};qd="#c0392b",xi=class{block;ghostColor;reach;vox;o;hardness;blockedFn;cbHit;cbBreak;cbPlace;outline=null;ghost=null;committed=null;pendKey="none";pendN=0;breakCd=0;placeCd=0;mineKey="none";mineHits=0;constructor(t,e,s={}){this.vox=e,this.block=s.block??gt.stone,this.ghostColor=s.ghostColor??"#ffffff",this.reach=s.reach??8,this.hardness=s.hardness??(()=>1),this.blockedFn=s.blocked??(()=>!1),this.cbHit=s.onHit,this.cbBreak=s.onBreak,this.cbPlace=s.onPlace,this.o={breakRate:s.breakRate??.15,placeRate:s.placeRate??.2,outline:s.outline??!0,ghost:s.ghost??!0,debounce:s.debounce??3},this.o.outline&&(this.outline=t.lines(Hd(),{color:"#0a0a0a",width:2.5,alpha:0}),this.outline.scale=1.01),this.o.ghost&&(this.ghost=t.box({x:0,y:-1e4,z:0,w:.92,h:.92,d:.92,color:"#ffffff",alpha:0,blob:!1}))}key(t){return t?`${t.x},${t.y},${t.z}|${t.nx},${t.ny},${t.nz}`:"none"}acquire(t){let e=t.origin,s=t.dir,i=this.vox.raycast(e.x,e.y,e.z,s.x,s.y,s.z,this.reach);return this.o.debounce<=0?(this.committed=i,i):this.key(i)===this.key(this.committed)?(this.pendN=0,this.committed):(this.key(i)===this.pendKey?this.pendN++:(this.pendKey=this.key(i),this.pendN=1),this.pendN>=this.o.debounce&&(this.committed=i,this.pendN=0),this.committed)}update(t,e){let s=this.acquire(e),i={target:s,placeCell:null,blocked:!1,hit:null,broke:null,placed:null},a=0,r=0,o=0;if(s&&(a=s.x+s.nx,r=s.y+s.ny,o=s.z+s.nz,i.placeCell={x:a,y:r,z:o},i.blocked=this.blockedFn(a,r,o)),this.outline&&(s?(this.outline.x=s.x+.5,this.outline.y=s.y+.5,this.outline.z=s.z+.5,this.outline.alpha=1):this.outline.alpha=0),this.ghost&&(s?(this.ghost.x=a+.5,this.ghost.y=r+.5,this.ghost.z=o+.5,this.ghost.color=i.blocked?qd:this.ghostColor,this.ghost.alpha=i.blocked?.3:.4):this.ghost.alpha=0),this.breakCd-=t,s&&e.mining){if(this.mineKey!==this.key(s)&&(this.mineKey=this.key(s),this.mineHits=0),this.breakCd<=0){let n=this.vox.get(s.x,s.y,s.z),l=Math.max(1,this.hardness(n));this.mineHits++,this.breakCd=this.o.breakRate;let c={x:s.x,y:s.y,z:s.z,id:n,progress:Math.min(1,this.mineHits/l)};if(i.hit=c,this.cbHit?.(c),this.mineHits>=l){this.vox.set(s.x,s.y,s.z,gt.air);let h={x:s.x,y:s.y,z:s.z,id:n};i.broke=h,this.cbBreak?.(h),this.mineKey="none",this.mineHits=0}}}else this.mineKey="none",this.mineHits=0;if(this.placeCd-=t,s&&e.placing&&!i.blocked&&this.placeCd<=0){this.vox.set(a,r,o,this.block),this.placeCd=this.o.placeRate;let n={x:a,y:r,z:o,id:this.block};i.placed=n,this.cbPlace?.(n)}return i}},na=t=>({strength:t,scale:18,speed:1,rgbSplit:.0016,maxDepth:20}),da={reef:{sigma:[.055,.028,.014],sunSigma:[.045,.02,.011],waterColor:"#2f9fc4",maxView:170,caustics:na(1),snell:!0,vignette:.12,grade:.2},ocean:{sigma:[.11,.055,.032],sunSigma:[.08,.035,.02],waterColor:"#1f7ba0",maxView:110,caustics:na(.8),snell:!0,vignette:.2,grade:.4},pool:{sigma:[.03,.016,.01],sunSigma:[.03,.014,.008],waterColor:"#4cc4e4",maxView:220,caustics:na(1.2),snell:!0,vignette:.1,grade:.15},murk:{sigma:[.6,.25,.15],sunSigma:[.3,.16,.1],waterColor:"#3d5544",maxView:18,caustics:na(.3),snell:!0,vignette:.4,grade:.85}};jt=t=>t<0?0:t>1?1:t,Cr=t=>{let e=Math.round(jt(t)*255);return(e<16?"0":"")+e.toString(16)},_c=(t,e,s)=>`#${Cr(t)}${Cr(e)}${Cr(s)}`;bi=class{water;enable;minDepth;sigma;sunSigma;waterColor;clarity;maxView;caustics;causticsOn;snell;rays;rayStrength=.8;rayQuantity=.45;rayBand=0;rayGap=12;rayFlicker=.7;rayNear=40;vignette;grade;wobble;submerged=!1;depth=0;active=!1;fullUnder=0;surfaceY=0;causticActive=!1;causticStrengthNow=0;causticSpeedNow=1;fogNow={color:"#0b0e1a",near:0,far:1};dead=!1;autoColor;constructor(t={},e=null){let s=da[t.preset??"reef"];this.water=t.water??e,this.enable=t.enable??"auto",this.minDepth=t.minDepth??.75,this.sigma=t.sigma?[...t.sigma]:[...s.sigma],this.sunSigma=t.sunSigma?[...t.sunSigma]:[...s.sunSigma],this.autoColor=t.waterColor===void 0,this.waterColor=t.waterColor??s.waterColor,this.clarity=t.clarity??1,this.maxView=t.maxView??s.maxView;let i=t.caustics;this.causticsOn=i!==!1,this.caustics={...s.caustics,...typeof i=="object"?i:{}},this.snell=t.snell??s.snell,this.rays=t.rays!==!1,this.rayStrength=typeof t.rays=="object"&&t.rays.intensity!==void 0?t.rays.intensity:.8,typeof t.rays=="object"&&t.rays.quantity!==void 0&&(this.rayQuantity=t.rays.quantity),this.vignette=t.vignette??s.vignette,this.grade=t.grade??s.grade,this.wobble=Math.min(.003,Math.max(0,t.wobble??0))}setPreset(t){let e=da[t];e&&(this.sigma=[...e.sigma],this.sunSigma=[...e.sunSigma],this.waterColor=e.waterColor,this.maxView=e.maxView,this.caustics={...e.caustics},this.vignette=e.vignette,this.grade=e.grade)}shallowK=1;viewSigma(){let t=jt(this.clarity)*(.22+.78*this.shallowK);return[this.sigma[0]*t,this.sigma[1]*t,this.sigma[2]*t]}sunSigmaNow(){let t=(.3+.7*jt(this.clarity))*(.35+.65*this.shallowK);return[this.sunSigma[0]*t,this.sunSigma[1]*t,this.sunSigma[2]*t]}tick(t,e,s,i,a,r=1){let o=jt(a),n=jt(r);this.causticActive=this.enable!==!1&&this.causticsOn&&!!this.water&&n>.01,this.causticStrengthNow=this.caustics.strength*(1-.7*o)*n,this.causticSpeedNow=this.caustics.speed*(1+o*.6);let l=this.water,c=!l||l.kind!=="grid"||!l.ground?!0:l.levelNow()-l.ground(t,s)>=this.minDepth;if(this.enable===!1||!c){this.submerged=!1,this.active=!1,this.depth=0,this.fullUnder=0;return}if(this.surfaceY=i,this.enable===!0)this.submerged=!0,this.depth=Math.max(0,i-e);else{let p=no(this.submerged,e,i,.1);this.submerged=p.submerged,this.depth=p.depth}let h=i-e;this.active=this.enable===!0||h>-.6,this.fullUnder=jt(h/.5);let f=jt(this.depth/3);this.shallowK=f*f*(3-2*f);let u=this.water;if(this.autoColor&&u?.shallow&&u?.deep){let p=B(u.shallow),d=B(u.deep),m=(v,g)=>jt((v*.7+g*.3)*1.35);this.waterColor=_c(m(p[0],d[0]),m(p[1],d[1]),m(p[2],d[2]))}this.fogNow=lo({waterColor:this.waterColor,sunSigma:this.sunSigmaNow(),sigma:this.viewSigma(),maxView:this.maxView},this.depth,a)}shaftMod(){if(!this.submerged||!this.rays)return null;let t=ba(this.sunSigma,this.depth),e=B(this.waterColor);return{atten:(t[0]+t[1]+t[2])/3,tint:[e[0],e[1],e[2]]}}kill(){this.dead=!0}},rc=36;Lr=640,oc=52;co=class{format;active=!1;causticView;device;mulPipeline;mulPipelineMS;addPipeline;addPipelineMS;layout;layoutMS;uniforms;linearSamp;shaftTarget=null;shaftView=null;dummyShaft;shaftDrawn=!1;data=new Float32Array(rc);bilPipeline;bilPipelineMS;bilLayout;bilLayoutMS;sbUniform;instBuffer;sbData=new Float32Array(oc);instData=new Float32Array(Lr*8);shaftCount=0;constructor(t,e){this.format=e,this.rebuild(t)}pack(t,e,s,i={x:0,y:-1,z:0},a=1,r=0,o=0){if(this.active=t.active,!t.active)return;let n=qt(e),l=t.viewSigma(),c=B(t.fogNow.color),h=this.data;h.set(n,0),h.set([s.x,s.y,s.z,1],16),h.set([l[0],l[1],l[2],t.surfaceY],20);let f=t.sunSigmaNow();h.set([f[0],f[1],f[2],t.fullUnder],24),h.set([c[0],c[1],c[2],t.grade],28);let u=.12+t.fullUnder*.4,p=.5*(1-t.fullUnder);h.set([u,p,t.vignette,t.wobble],32);let d=Math.hypot(i.x,i.y,i.z)||1,m=-i.y/d,v=Math.min(1,Math.max(0,(m-.08)/.2)),g=Math.min(1,Math.max(0,(t.depth-.2)/1.2)),y=g*g*(3-2*g),T=Math.min(1,Math.max(0,t.clarity)),w=12+12*T,E=30+18*T,z=Math.min(1,Math.max(0,(t.depth-w)/(E-w))),P=1-z*z*(3-2*z),k=t.rays?t.rayStrength*Math.max(0,a)*v*y*P*(1-.7*Math.min(1,o)):0,M=t.water&&!t.water.dead?t.water.levelNow():t.surfaceY;this.device.queue.writeBuffer(this.uniforms,0,h);let x=30+14*Math.min(1,Math.max(0,t.clarity)),S=Math.max(t.rayNear,6),A=Math.max(t.rayGap*.12,1.2),_=Math.min(Lr,Math.max(24,Math.round(2*Math.PI*S/A))),R=2*Math.PI,C=this.sbData;C.set(e,0),C.set(n,16),C.set([s.x,s.y,s.z,0],32);let D=1/1.333,F=i.x/d*D,G=i.y/d,W=i.z/d*D,X=Math.hypot(F,G,W)||1;C.set([F/X,G/X,W/X,k],36),C.set([1,1,1,r],40),C.set([M,t.rayBand,t.sunSigma[1]*.6,x],44),C.set([S*.15,6,S*1.9,t.rayFlicker],48),this.device.queue.writeBuffer(this.sbUniform,0,C);let I=0;if(k>.001){let L=this.instData,V=t.water&&!t.water.dead&&t.water.ground?t.water.ground:null,Q=Math.max(Math.abs(G/X),.25),ot=M-t.rayBand;for(let U=0;U<_;U++){let O=U/_*R+(ze(U,0,5)-.5)*(R/_)*.8,pt=S*(.85+.3*ze(U,0,3)),xt=s.x+Math.cos(O)*pt,nt=s.z+Math.sin(O)*pt,_t=x;V&&(_t=(ot-V(xt,nt)-5)/Q);let Ut=Math.max(0,Math.min(x*(.85+.3*ze(U,0,17)),_t)),it=I*8;L[it]=xt,L[it+1]=nt,L[it+2]=Ut,L[it+3]=.5+.9*ze(U,0,19),L[it+4]=ze(U,0,23)*R,L[it+5]=.12+.18*ze(U,0,29),L[it+6]=1.2+1.6*ze(U,0,31),L[it+7]=0,I++}this.device.queue.writeBuffer(this.instBuffer,0,this.instData,0,I*8)}this.shaftCount=I}renderShafts(t,e,s,i){if(this.shaftDrawn=!1,!this.active)return;let a=Math.max(1,s>>1),r=Math.max(1,i>>1);(!this.shaftTarget||this.shaftTarget.width!==a||this.shaftTarget.height!==r)&&(this.shaftTarget?.destroy(),this.shaftTarget=this.device.createTexture({size:{width:a,height:r},format:"r8unorm",usage:b.RENDER_ATTACHMENT|b.TEXTURE_BINDING}),this.shaftView=this.shaftTarget.createView());let o=t.beginRenderPass({colorAttachments:[{view:this.shaftView,loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});if(this.shaftCount>0){let n=e.sampleCount>1,l=this.device.createBindGroup({layout:n?this.bilLayoutMS:this.bilLayout,entries:[{binding:0,resource:{buffer:this.sbUniform}},{binding:1,resource:{buffer:this.instBuffer}},{binding:2,resource:e.createView()}]});o.setPipeline(n?this.bilPipelineMS:this.bilPipeline),o.setBindGroup(0,l),o.draw(6,this.shaftCount)}o.end(),this.shaftDrawn=!0}composite(t,e){if(!this.active)return;let s=e.sampleCount>1,i=this.device.createBindGroup({layout:s?this.layoutMS:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:e.createView()},{binding:4,resource:this.shaftDrawn&&this.shaftView?this.shaftView:this.dummyShaft},{binding:5,resource:this.linearSamp}]});t.setBindGroup(0,i),t.setPipeline(s?this.mulPipelineMS:this.mulPipeline),t.draw(3),t.setPipeline(s?this.addPipelineMS:this.addPipeline),t.draw(3)}rebuild(t){this.device=t,this.uniforms=t.createBuffer({size:rc*4,usage:b.UNIFORM|b.COPY_DST}),this.causticView=Yd(t,512).createView(),this.linearSamp=t.createSampler({magFilter:"linear",minFilter:"linear"}),this.shaftTarget=null,this.shaftView=null,this.shaftDrawn=!1;let e=t.createTexture({size:{width:1,height:1},format:"r8unorm",usage:b.TEXTURE_BINDING|2});t.queue.writeTexture({texture:e},new Uint8Array([0]),{},{width:1,height:1}),this.dummyShaft=e.createView();let s=o=>t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"depth",multisampled:o}},{binding:4,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:5,visibility:b.STAGE_FRAGMENT,sampler:{}}]});this.layout=s(!1),this.layoutMS=s(!0);let i=(o,n)=>{let l=$(t,jd(o),`Underwater ${n}${o?"(ms)":""}`),c=n==="fsMul"?{color:{srcFactor:"zero",dstFactor:"src"},alpha:{srcFactor:"zero",dstFactor:"one"}}:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}};return t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[o?this.layoutMS:this.layout]}),vertex:{module:l,entryPoint:"vs"},fragment:{module:l,entryPoint:n,targets:[{format:this.format,blend:c}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"}})};this.mulPipeline=i(!1,"fsMul"),this.mulPipelineMS=i(!0,"fsMul"),this.addPipeline=i(!1,"fsAdd"),this.addPipelineMS=i(!0,"fsAdd"),this.sbUniform=t.createBuffer({size:oc*4,usage:b.UNIFORM|b.COPY_DST}),this.instBuffer=t.createBuffer({size:Lr*8*4,usage:b.STORAGE|b.COPY_DST});let a=o=>t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"depth",multisampled:o}}]});this.bilLayout=a(!1),this.bilLayoutMS=a(!0);let r=o=>{let n=$(t,$d(o),`Underwater shaft billboard${o?"(ms)":""}`);return t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[o?this.bilLayoutMS:this.bilLayout]}),vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:"r8unorm",blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-list",cullMode:"none"}})};this.bilPipeline=r(!1),this.bilPipelineMS=r(!0)}},la=null;uo=class{raw;core;query;crowds=[];ext={x:4,y:400,z:4};dead=!1;constructor(t,e){this.core=t,this.raw=e,this.query=new t.NavMeshQuery(e)}randomPoint(){let t=this.query.findRandomPoint(),e=t&&t.randomPoint;return t&&t.success&&e?{x:e.x,y:e.y,z:e.z}:null}nearest(t){let e=this.query.findClosestPoint({x:t.x,y:t.y,z:t.z},{halfExtents:this.ext});return e&&e.success?{x:e.point.x,y:e.point.y,z:e.point.z}:null}path(t,e){let s=this.query.computePath({x:t.x,y:t.y,z:t.z},{x:e.x,y:e.y,z:e.z},{halfExtents:this.ext}),i=s&&(s.path??s)||[];return!Array.isArray(i)||s&&s.success===!1?[]:i.map(a=>({x:a.x,y:a.y,z:a.z}))}crowd(t={}){let e=new fo(this.core,this.raw,t);return this.crowds.push(e),e}tick(t){for(let e of this.crowds)e.update(t)}kill(){this.dead=!0}},fo=class{raw;core;agents=[];constructor(t,e,s){this.core=t,this.raw=new t.Crowd(e,{maxAgents:s.maxAgents??256,maxAgentRadius:s.maxAgentRadius??.6})}add(t,e={}){let s=this.raw.addAgent({x:t.x,y:t.y,z:t.z},{radius:.6,height:2,maxSpeed:6,maxAcceleration:20,...e});return this.agents.push(s),s}goto(t,e){this.raw.goto?.(t,{x:e.x,y:e.y,z:e.z})}position(t){let e=this.raw.getAgentPosition(t);return{x:e.x,y:e.y,z:e.z}}update(t){this.raw.update(t)}};nc={avoid:4,terrain:4,ceiling:4,contain:4,edge:4,flock:2,leader:2,seek:1,flee:1,arrive:1,pursue:1,evade:1,wander:1,follow:1,navigate:1,flow:1,custom:1},Mt=(t,e,s)=>Math.hypot(t,e,s),$t=(t,e,s)=>t<e?e:t>s?s:t;lc=73856093,cc=19349663,hc=83492791,mo=class{cellSize;tableSize;mask;counts;starts;items;cellOf;seenBuckets=new Int32Array(27);flat=!1;constructor(t,e,s=12){this.cellSize=Math.max(.001,t),this.tableSize=1<<s,this.mask=this.tableSize-1,this.counts=new Int32Array(this.tableSize+1),this.starts=new Int32Array(this.tableSize+1),this.items=new Int32Array(Math.max(1,e)),this.cellOf=new Int32Array(Math.max(1,e))}key(t,e,s){let i=1/this.cellSize,a=Math.floor(t*i)|0,r=this.flat?0:Math.floor(e*i)|0,o=Math.floor(s*i)|0;return(Math.imul(a,lc)^Math.imul(r,cc)^Math.imul(o,hc))>>>0&this.mask}build(t){let e=t.length;this.items.length<e&&(this.items=new Int32Array(e),this.cellOf=new Int32Array(e)),this.counts.fill(0);for(let a=0;a<e;a++){let r=t[a].pos,o=this.key(r.x,r.y,r.z);this.cellOf[a]=o,this.counts[o]++}let s=0;for(let a=0;a<=this.tableSize;a++)this.starts[a]=s,s+=this.counts[a];let i=this.counts;for(let a=0;a<this.tableSize;a++)i[a]=this.starts[a];for(let a=0;a<e;a++){let r=this.cellOf[a];this.items[i[r]++]=a}}query(t,e,s,i,a,r){let o=t[e].pos,n=s*s,l=1/this.cellSize,c=Math.floor(o.x*l)|0,h=this.flat?0:Math.floor(o.y*l)|0,f=Math.floor(o.z*l)|0,u=0,p=this.flat?0:-1,d=this.flat?0:1,m=this.seenBuckets,v=0;for(let g=-1;g<=1;g++)for(let y=p;y<=d;y++)for(let T=-1;T<=1;T++){let w=(Math.imul(c+T,lc)^Math.imul(h+y,cc)^Math.imul(f+g,hc))>>>0&this.mask,E=!1;for(let k=0;k<v;k++)if(m[k]===w){E=!0;break}if(E)continue;m[v++]=w;let z=this.starts[w],P=this.starts[w+1];for(let k=z;k<P;k++){let M=this.items[k];if(M===e)continue;let x=t[M].pos,S=(x.x-o.x)**2+(x.y-o.y)**2+(x.z-o.z)**2;S>n||(u=Rc(a,r,u,i,M,S))}}return Math.min(u,i)}};pa=class{pos;follow;radius;strength;falloff;mode;dead=!1;constructor(t){this.pos=t.pos?{...t.pos}:{x:0,y:0,z:0},this.follow=t.follow??null,this.radius=t.radius,this.strength=t.strength,this.falloff=t.falloff??"invsq",this.mode=t.mode??"attract"}at(){return this.follow??this.pos}kill(){this.dead=!0}},go=class{sphere;box;dead=!1;constructor(t){this.sphere=t.sphere??null,this.box=t.box??null}kill(){this.dead=!0}},Jd=1,wa=class{id;pos;prev;vel;maxSpeed;maxForce;mass;behaviors;handle;tickEvery;turnRate;maxPitch;bank;ground;yaw=0;pitch=0;roll=0;panic=0;wx=1;wy=0;wz=0;followD=0;avoidSide=0;avoidHold=0;navPath=null;navIdx=0;navTimer=0;navGoalX=0;navGoalZ=0;phase=0;rng;dead=!1;force={x:0,y:0,z:0};constructor(t={}){this.id=Jd++,this.pos=t.pos?{...t.pos}:{x:0,y:0,z:0},this.prev={...this.pos},this.vel=t.vel?{...t.vel}:{x:0,y:0,z:0},this.maxSpeed=t.maxSpeed??6,this.maxForce=t.maxForce??20,this.mass=Math.max(.001,t.mass??1),this.behaviors=(t.behaviors??[]).slice().sort((s,i)=>(i.priority??nc[i.kind]??1)-(s.priority??nc[s.kind]??1)),this.handle=t.handle??null,this.tickEvery=Math.max(1,Math.floor(t.tickEvery??1)),this.turnRate=t.turnRate??6,this.maxPitch=t.maxPitch??Math.PI/2,this.bank=t.bank??0,this.ground=t.ground?{at:t.ground.at,offset:t.ground.offset??0,slope:t.ground.slope??!1}:null,this.rng=Zd((t.seed??this.id)>>>0),this.phase=this.rng()*Math.PI*2;let e=this.wander0();this.wx=e.x,this.wy=e.y,this.wz=e.z}wander0(){let t=this.rng()*Math.PI*2;return{x:Math.cos(t),y:0,z:Math.sin(t)}}get speed(){return Mt(this.vel.x,this.vel.y,this.vel.z)}kill(){this.dead=!0}},Ae={x:0,y:0,z:0},Ft={x:0,y:0,z:0};wo={firefly:()=>({maxSpeed:3,maxForce:12,turnRate:5,maxPitch:1.2,behaviors:[{kind:"wander",jitter:.9,vertical:1}]}),fish:()=>({maxSpeed:6,maxForce:24,turnRate:6,bank:.6,maxPitch:.8,behaviors:[{kind:"wander",jitter:.4,vertical:.4}]}),shoal:()=>({maxSpeed:7,maxForce:30,turnRate:7,bank:.7,maxPitch:.7,behaviors:[{kind:"flock",separation:1.6,alignment:1,cohesion:.9,radius:6,neighbors:7},{kind:"wander",jitter:.3,weight:.4}]}),hunter:()=>({maxSpeed:9,maxForce:40,turnRate:8,bank:.4,behaviors:[{kind:"avoid"}]}),bird:()=>({maxSpeed:11,maxForce:30,turnRate:5,bank:1,maxPitch:.5,behaviors:[{kind:"flock",separation:1.4,alignment:1.1,cohesion:.8,radius:8,neighbors:7},{kind:"wander",jitter:.25,weight:.3}]}),patrol:()=>({maxSpeed:4,maxForce:16,turnRate:4,behaviors:[]})},wi=class{agents=[];fields=[];obstacles=[];debug=!1;fixedDt;acc=0;hash;hashCell;nIdx=new Int32Array(64);nD2=new Float32Array(64);alpha=1;constructor(t={}){this.fixedDt=t.fixedStep??1/60,this.hashCell=t.hashCell??8,this.hash=new mo(this.hashCell,256)}spawn(t){let e=new wa(t);return this.agents.push(e),e}flock(t,e){let s=t.preset?wo[t.preset]():{},i={...s,...t,behaviors:t.behaviors??s.behaviors},a=[];if(typeof e=="number")for(let r=0;r<e;r++)a.push(this.spawn({...i,seed:(t.seed??1)+r}));else e.forEach((r,o)=>a.push(this.spawn({...i,handle:r,seed:(t.seed??1)+o})));return a}async navmesh(t){let e=await po(t);return this.navmeshes.push(e),e}navmeshes=[];attractor(t){let e=new pa({...t,mode:"attract"});return this.fields.push(e),e}repulsor(t){let e=new pa({...t,mode:"repel"});return this.fields.push(e),e}obstacle(t){let e=new go(t);return this.obstacles.push(e),e}tick(t){this.reap();for(let i of this.navmeshes)i.dead||i.tick(t);if(!this.agents.length)return;this.acc+=Math.min(t,.1);let e=0,s=this._stepIdx??0;for(;this.acc>=this.fixedDt&&e<3;)this.step(this.fixedDt,s),this.acc-=this.fixedDt,e++,s++;this._stepIdx=s,this.alpha=$t(this.acc/this.fixedDt,0,1);for(let i of this.agents)xo(i,this.alpha)}_stepIdx=0;step(t,e=0){let s=this.agents.length,i=s>40;this.nIdx.length<32&&(this.nIdx=new Int32Array(32),this.nD2=new Float32Array(32)),i&&this.hash.build(this.agents);let a={agents:this.agents,fields:this.fields,obstacles:this.obstacles,nIdx:this.nIdx,nD2:this.nD2,nCount:0};for(let r=0;r<s;r++){let o=this.agents[r],n=e%o.tickEvery===0;if(n){let l=o.behaviors.find(c=>c.kind==="flock");if(l){let c=Math.min(l.neighbors??7,this.nIdx.length),h=l.radius??6;a.nCount=i?this.hash.query(this.agents,r,h,c,this.nIdx,this.nD2):vo(this.agents,r,h,c,this.nIdx,this.nD2)}else a.nCount=0}yo(o,a,t,n)}}reap(){for(let t=this.agents.length-1;t>=0;t--)this.agents[t].dead&&this.agents.splice(t,1);for(let t=this.fields.length-1;t>=0;t--)this.fields[t].dead&&this.fields.splice(t,1);for(let t=this.obstacles.length-1;t>=0;t--)this.obstacles[t].dead&&this.obstacles.splice(t,1);for(let t=this.navmeshes.length-1;t>=0;t--)this.navmeshes[t].dead&&this.navmeshes.splice(t,1)}clear(){this.agents.length=0,this.fields.length=0,this.obstacles.length=0,this.navmeshes.length=0,this.acc=0,this._stepIdx=0}get count(){return this.agents.length}},Xs=16,l0=2.399963229728653;To=`
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var out: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  out.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2f(x, y);
  return out;
}
`;pc=40,Cc=class{format;opts={radius:.8,strength:1,power:1.5};enabled=!1;device;aoPipeline;aoPipelineMS;aoLayout;aoLayoutMS;blurPipeline;compositePipeline;blurLayout;compLayout;sampler;aoUniforms;blurUniformsH;blurUniformsV;targets=null;compBind=null;rendered=!1;uniformData=new Float32Array(pc);invProj=new Float32Array(16);constructor(t,e){this.format=e,this.rebuild(t)}render(t,e,s,i,a,r,o){if(this.rendered=!1,!this.enabled)return;let n=Math.max(1,r>>1),l=Math.max(1,o>>1);if(!this.targets||this.targets[0].width!==n||this.targets[0].height!==l){this.targets?.forEach(v=>v.destroy());let m=()=>this.device.createTexture({size:{width:n,height:l},format:"rg8unorm",usage:b.RENDER_ATTACHMENT|b.TEXTURE_BINDING});this.targets=[m(),m()],this.compBind=null}let[c,h]=this.targets;c0(s,this.invProj);let f=this.uniformData;f.set(this.invProj,0),f.set(s,16),f[32]=this.opts.radius,f[33]=this.opts.strength,f[34]=this.opts.power,f[35]=0,f[36]=i,f[37]=a,f[38]=a/(1+i),f[39]=0,this.device.queue.writeBuffer(this.aoUniforms,0,f);let u=e.sampleCount>1,p=this.device.createBindGroup({layout:u?this.aoLayoutMS:this.aoLayout,entries:[{binding:0,resource:{buffer:this.aoUniforms}},{binding:1,resource:e.createView()}]}),d=t.beginRenderPass({colorAttachments:[{view:c.createView(),loadOp:"clear",clearValue:{r:1,g:1,b:1,a:1},storeOp:"store"}]});d.setPipeline(u?this.aoPipelineMS:this.aoPipeline),d.setBindGroup(0,p),d.draw(3),d.end(),this.device.queue.writeBuffer(this.blurUniformsH,0,new Float32Array([1/n,0,0,0])),this.device.queue.writeBuffer(this.blurUniformsV,0,new Float32Array([0,1/l,0,0])),this.blurTo(t,c,h,this.blurUniformsH),this.blurTo(t,h,c,this.blurUniformsV),this.rendered=!0}blurTo(t,e,s,i){let a=this.device.createBindGroup({layout:this.blurLayout,entries:[{binding:0,resource:{buffer:i}},{binding:1,resource:this.sampler},{binding:2,resource:e.createView()}]}),r=t.beginRenderPass({colorAttachments:[{view:s.createView(),loadOp:"clear",clearValue:{r:1,g:1,b:1,a:1},storeOp:"store"}]});r.setPipeline(this.blurPipeline),r.setBindGroup(0,a),r.draw(3),r.end()}composite(t){!this.enabled||!this.rendered||!this.targets||(this.compBind||(this.compBind=this.device.createBindGroup({layout:this.compLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:this.targets[0].createView()}]})),t.setPipeline(this.compositePipeline),t.setBindGroup(0,this.compBind),t.draw(3))}rebuild(t){this.device=t,this.targets=null,this.compBind=null,this.rendered=!1,this.sampler=t.createSampler({magFilter:"linear",minFilter:"linear"});let e=r=>t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"depth",multisampled:r}}]});this.aoLayout=e(!1),this.aoLayoutMS=e(!0),this.blurLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:2,visibility:b.STAGE_FRAGMENT,texture:{}}]}),this.compLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:1,visibility:b.STAGE_FRAGMENT,texture:{}}]});let s=(r,o)=>{let n=$(t,So(o),o?"SsaoAO(ms)":"SsaoAO");return t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[r]}),vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:"rg8unorm"}]},primitive:{topology:"triangle-list"}})};this.aoPipeline=s(this.aoLayout,!1),this.aoPipelineMS=s(this.aoLayoutMS,!0);let i=$(t,Mo(),"SsaoBlur");this.blurPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.blurLayout]}),vertex:{module:i,entryPoint:"vs"},fragment:{module:i,entryPoint:"fs",targets:[{format:"rg8unorm"}]},primitive:{topology:"triangle-list"}});let a=$(t,Eo(),"SsaoComposite");this.compositePipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.compLayout]}),vertex:{module:a,entryPoint:"vs"},fragment:{module:a,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"zero",dstFactor:"src"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"}}),this.aoUniforms=t.createBuffer({size:pc*4,usage:b.UNIFORM|b.COPY_DST}),this.blurUniformsH=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.blurUniformsV=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST})}}});var lh={};Ka(lh,{AGENT_PRESETS:()=>wo,AO_LEVELS:()=>eo,Agent3d:()=>wa,Agents3d:()=>wi,AnimatedModel3d:()=>Qs,BLOCK:()=>gt,BLOCKS:()=>fi,Billboard3d:()=>Qc,BlobShadow3d:()=>th,Box3d:()=>R0,CLUSTER_COUNT:()=>Ys,CLUSTER_X:()=>bc,CLUSTER_Y:()=>wc,CLUSTER_Z:()=>Tc,Crowd3d:()=>fo,DeformMap:()=>Or,FACES:()=>so,Field3d:()=>pa,Flare3dLayer:()=>Zc,FlowField:()=>Lo,GPU_PARTICLE_LAYOUT:()=>b0,GpuEmitter:()=>Hc,GpuParticles:()=>qc,Grass3d:()=>Kc,Group3d:()=>Ro,Heightfield:()=>ei,LIGHT_FLOATS:()=>yc,LINE3D_FLOATS:()=>gc,LU_FLOATS:()=>Mc,Light3d:()=>ni,Lights3d:()=>qr,MAX_GPU_FORCES:()=>h0,MAX_LIGHTS:()=>xc,MAX_PER_CLUSTER:()=>Sc,Mesh3d:()=>Je,Model3d:()=>me,NavGrid:()=>q0,NavMesh3d:()=>uo,Obstacle3d:()=>go,OrbitRig:()=>Zs,Particles3d:()=>Js,RIPPLE_TILE:()=>zc,RaysPass:()=>H0,Sky3d:()=>li,Sky3dLayer:()=>jr,SpatialHash3:()=>mo,SsaoPass:()=>Cc,SurfaceSampler:()=>_e,TERRAIN_SURFACES:()=>Ce,TILES:()=>js,Terrain3d:()=>oi,Trail3d:()=>nh,UNDERWATER_PRESETS:()=>da,Underwater3d:()=>bi,Underwater3dLayer:()=>co,VOX_FLOATS:()=>Ac,Vector3dLayer:()=>ya,VectorShape3d:()=>Re,VoxelAgent:()=>kc,VoxelBody:()=>ro,VoxelEditor:()=>xi,VoxelWorld:()=>mi,Voxels3d:()=>oo,WATER_PRESETS:()=>fa,WATER_TINTS:()=>Zr,Water3d:()=>ui,Water3dLayer:()=>to,WaterWell:()=>Qr,Wisp3d:()=>ah,World3d:()=>N0,absorb:()=>ba,bakeCausticField:()=>ke,bakeColormapPixels:()=>ii,bakeGrainField:()=>Ur,bakeRippleField:()=>hi,bakeTiles:()=>di,binLightsCpu:()=>Pc,blobParams:()=>Pa,buildClusterWGSL:()=>Xr,buildGpuParticleComputeWGSL:()=>Wc,buildGpuParticleRenderWGSL:()=>Xc,buildLine3dWGSL:()=>Vr,buildNavMesh:()=>po,buildSsaoBlurWGSL:()=>Mo,buildSsaoCompositeWGSL:()=>Eo,buildSsaoWGSL:()=>So,chunkVerts:()=>si,clusterNear:()=>Nr,constellationDirs:()=>ci,cpuSkin:()=>vc,crTrail:()=>O0,curl3:()=>Uc,dampAngle:()=>bo,deformPatchVerts:()=>ri,faceTile:()=>ao,fitVerts:()=>Ze,froxelBounds:()=>Wr,gerstnerXZ:()=>Kr,gerstnerY:()=>$r,halveRGBA:()=>pi,hash2:()=>qs,inSpawnWindow:()=>m0,integrateAgent:()=>yo,loadModelData:()=>ie,meshChunk:()=>vi,neighborsBrute:()=>vo,packForces:()=>Vc,parseGlb:()=>ga,parseMtl:()=>Br,parseObj:()=>ma,pcg:()=>Qe,pickChunks:()=>ai,polylinesToSegs:()=>ti,rand01:()=>Fo,raycastVoxel:()=>gi,resampleTrail:()=>oh,rgbHex:()=>wt,ribbonVerts:()=>Jr,rippleFbm:()=>Hs,scaleAboutPoint:()=>Dr,selectLights:()=>Hr,skyState:()=>Yr,spawnGpuParticle:()=>v0,ssaoKernel:()=>Ti,steepNorm:()=>xa,stepGpuParticle:()=>g0,submersionState:()=>no,terrainMesh:()=>ho,underwaterFog:()=>lo,vertexAO:()=>io,vnoise3:()=>Ma,voxelTerrain:()=>yi,wireframeEdges:()=>ae,wrap1:()=>p0,writePose:()=>xo,zSlice:()=>Ec});function Vc(t){let e=new Float32Array(64);return t.slice(0,8).forEach((s,i)=>{let a=i*8;switch(e[a]=u0[s.kind],s.kind){case"accel":e[a+1]=s.x??0,e[a+2]=s.y??0,e[a+3]=s.z??0;break;case"drag":e[a+4]=s.amount??1;break;case"curl":e[a+4]=s.strength??4,e[a+5]=s.scale??.35,e[a+6]=s.speed??.4;break;case"attract":e[a+1]=s.x??0,e[a+2]=s.y??0,e[a+3]=s.z??0,e[a+4]=s.strength??6,e[a+5]=Math.max(.01,s.radius??3);break;case"vortex":{e[a+1]=s.x??0,e[a+2]=s.y??0,e[a+3]=s.z??0;let r=Math.hypot(s.ax??0,s.ay??0,s.az??0);e[a+4]=s.strength??6,r>0?(e[a+5]=(s.ax??0)/r,e[a+6]=(s.ay??0)/r,e[a+7]=(s.az??0)/r):(e[a+5]=0,e[a+6]=1,e[a+7]=0);break}case"orbit":e[a+1]=s.x??0,e[a+2]=s.y??0,e[a+3]=s.z??0,e[a+4]=s.strength??4,e[a+5]=s.radius??4,e[a+6]=s.spring??2;break}}),e}function Qe(t){let e=Math.imul(t>>>0,747796405)+2891336453>>>0,s=Math.imul(e>>>((e>>>28)+4&31)^e,277803737)>>>0;return(s>>>22^s)>>>0}function Fo(t){return(t>>>0)/4294967296}function f0(t,e,s,i){return Qe((Math.imul(t|0,1597334677)^Math.imul(e|0,3812015801)^Math.imul(s|0,2798796415)^i>>>0)>>>0)}function Ma(t,e,s,i){let a=Math.floor(t),r=Math.floor(e),o=Math.floor(s),n=t-a,l=e-r,c=s-o,h=n*n*(3-2*n),f=l*l*(3-2*l),u=c*c*(3-2*c),p=(T,w,E)=>Fo(f0(a+T,r+w,o+E,i)),d=p(0,0,0)+(p(1,0,0)-p(0,0,0))*h,m=p(0,1,0)+(p(1,1,0)-p(0,1,0))*h,v=p(0,0,1)+(p(1,0,1)-p(0,0,1))*h,g=p(0,1,1)+(p(1,1,1)-p(0,1,1))*h,y=d+(m-d)*f;return y+(v+(g-v)*f-y)*u}function Uc(t,e,s,i){let a=d0,r=1/(2*a),o=(c,h,f)=>Ma(c,h,f,i+11),n=(c,h,f)=>Ma(c,h,f,i+37),l=(c,h,f)=>Ma(c,h,f,i+71);return[(l(t,e+a,s)-l(t,e-a,s))*r-(n(t,e,s+a)-n(t,e,s-a))*r,(o(t,e,s+a)-o(t,e,s-a))*r-(l(t+a,e,s)-l(t-a,e,s))*r,(n(t+a,e,s)-n(t-a,e,s))*r-(o(t,e+a,s)-o(t,e-a,s))*r]}function p0(t,e,s){if(s<=0)return t;let i=t-e+s/2;return e+((i/s-Math.floor(i/s))*s-s/2)}function m0(t,e,s,i){return s<=0?!1:(t-e+i)%i<s}function v0(t,e,s){let i=Qe(t>>>0^Qe(e)),a=d=>Fo(Qe(i+d>>>0)),r=Math.hypot(s.dirX,s.dirY,s.dirZ),o=r>1e-6&&s.spread<Math.PI*2-1e-6,n,l,c;if(o){let d=s.dirX/r,m=s.dirY/r,v=s.dirZ/r,g=Math.abs(d)<.9?1:0,y=g?0:1,T=-v*y,w=v*g,E=d*y-m*g,z=Math.hypot(T,w,E)||1;T/=z,w/=z,E/=z;let P=m*E-v*w,k=v*T-d*E,M=d*w-m*T,x=1-a(1)*(1-Math.cos(s.spread/2)),S=Math.sqrt(Math.max(0,1-x*x)),A=a(2)*Math.PI*2,_=Math.cos(A)*S,R=Math.sin(A)*S;n=d*x+T*_+P*R,l=m*x+w*_+k*R,c=v*x+E*_+M*R}else{let d=a(1)*2-1,m=a(2)*Math.PI*2,v=Math.sqrt(Math.max(0,1-d*d));n=Math.cos(m)*v,l=d,c=Math.sin(m)*v}let h=Math.max(0,s.speed+(a(3)-.5)*2*s.speedVar),f=s.x,u=s.y,p=s.z;if(s.ring>0){let d=a(8)*Math.PI*2;f+=Math.cos(d)*s.ring,p+=Math.sin(d)*s.ring}if(f+=(a(9)-.5)*s.boxW,u+=(a(10)-.5)*s.boxH,p+=(a(11)-.5)*s.boxD,s.spawnRadius>0){let d=a(12)*2-1,m=a(13)*Math.PI*2,v=Math.sqrt(Math.max(0,1-d*d)),g=Math.cbrt(a(14))*s.spawnRadius;f+=Math.cos(m)*v*g,u+=d*g,p+=Math.sin(m)*v*g}if(s.spread<0){let d=f-s.x,m=u-s.y,v=p-s.z,g=Math.hypot(d,m,v);g>1e-5&&(n=d/g,l=m/g,c=v/g)}return{x:f,y:u,z:p,age:0,vx:n*h,vy:l*h,vz:c*h,life:Math.max(.05,s.life+(a(4)-.5)*2*s.lifeVar),size:Math.max(.001,s.size+(a(5)-.5)*2*s.sizeVar),spin:(a(6)-.5)*2*s.spin,seed:a(7)}}function g0(t,e,s,i,a,r=0,o=.7){if(t.age+=i,t.age>=t.life)return t;let n=0,l=0,c=0,h=0;for(let u=0;u<s;u++){let p=u*8,d=e[p]|0;if(d===1)n+=e[p+1],l+=e[p+2],c+=e[p+3];else if(d===2)h+=e[p+4];else if(d===3){let m=e[p+4],v=e[p+5],g=a*e[p+6],y=Uc(t.x*v+g,t.y*v+g*.87,t.z*v+g*1.13,7);n+=y[0]*m,l+=y[1]*m,c+=y[2]*m}else if(d===4){let m=e[p+1]-t.x,v=e[p+2]-t.y,g=e[p+3]-t.z,y=Math.hypot(m,v,g),T=e[p+5],w=e[p+4]/Math.max(1e-4,y)*(T*T)/(T*T+y*y);n+=m*w,l+=v*w,c+=g*w}else if(d===5){let m=t.x-e[p+1],v=t.y-e[p+2],g=t.z-e[p+3],y=e[p+5],T=e[p+6],w=e[p+7],E=m*y+v*T+g*w,z=m-y*E,P=v-T*E,k=g-w*E,M=Math.hypot(z,P,k),x=T*k-w*P,S=w*z-y*k,A=y*P-T*z,_=Math.hypot(x,S,A)||1,R=e[p+4],C=R*M/(1+M*M);n+=x/_*C-z/Math.max(1e-4,M)*R*.15,l+=S/_*C-P/Math.max(1e-4,M)*R*.15,c+=A/_*C-k/Math.max(1e-4,M)*R*.15}else if(d===6){let m=t.x-e[p+1],v=t.z-e[p+3],g=Math.hypot(m,v)||1e-4,y=e[p+4],T=e[p+5],w=e[p+6];n+=-v/g*y+m/g*(T-g)*w,c+=m/g*y+v/g*(T-g)*w,l+=(e[p+2]-t.y)*w*.5}}if(r>0){let u=t.seed*Math.PI*2,p=Math.sin((a+t.seed*3.7)*o*Math.PI*2+u);n+=Math.cos(u)*p*r,c+=Math.sin(u)*p*r}t.vx+=n*i,t.vy+=l*i,t.vz+=c*i;let f=h>0?Math.max(0,1-h*i):1;return t.vx*=f,t.vy*=f,t.vz*=f,t.x+=t.vx*i,t.y+=t.vy*i,t.z+=t.vz*i,t}function Wc(t){return`
${Nc}
${y0}
struct DrawArgs {
  vertexCount: u32,
  instanceCount: atomic<u32>,
  firstVertex: u32,
  firstInstance: u32,
  live: atomic<u32>,        // true alive count (the readback stat) \u2014 in
  pad0: u32,                // STABLE-ORDER mode instanceCount is the whole
  pad1: u32,                // pool, so it can't double as the count
  pad2: u32,
}
@group(0) @binding(0) var<uniform> u: EU;
@group(0) @binding(1) var<storage, read_write> parts: array<P>;
@group(0) @binding(2) var<storage, read_write> alive: array<u32>;
@group(0) @binding(3) var<storage, read_write> args: DrawArgs;
@group(0) @binding(4) ${t?"var depthTex: texture_depth_multisampled_2d;":"var depthTex: texture_depth_2d;"}

fn loadDepth(px: vec2i) -> f32 {
  return textureLoad(depthTex, px, 0);
}

fn unproject(px: vec2f, d: f32) -> vec3f {
  let ndc = vec3f(
    (px.x / u.screen.x) * 2.0 - 1.0,
    1.0 - (px.y / u.screen.y) * 2.0,
    d,
  );
  let w = u.prevInv * vec4f(ndc, 1.0);
  return w.xyz / w.w;
}

fn spawn(i: u32) -> P {
  let h0 = pcg(i ^ pcg(u32(u.spawn.z)));
  let r1 = rand01(pcg(h0 + 1u));
  let r2 = rand01(pcg(h0 + 2u));
  let r3 = rand01(pcg(h0 + 3u));
  let r4 = rand01(pcg(h0 + 4u));
  let r5 = rand01(pcg(h0 + 5u));
  let r6 = rand01(pcg(h0 + 6u));
  let r7 = rand01(pcg(h0 + 7u));
  let r8 = rand01(pcg(h0 + 8u));
  let r9 = rand01(pcg(h0 + 9u));
  let r10 = rand01(pcg(h0 + 10u));
  let r11 = rand01(pcg(h0 + 11u));
  let r12 = rand01(pcg(h0 + 12u));
  let r13 = rand01(pcg(h0 + 13u));
  let r14 = rand01(pcg(h0 + 14u));
  let dl = length(u.dir.xyz);
  var n: vec3f;
  if (dl > 1e-6 && u.dir.w < 6.2831843) {
    // Cone: uniform over the solid angle around the (normalised) axis.
    let a = u.dir.xyz / dl;
    var uax = vec3f(0.0, 1.0, 0.0);
    if (abs(a.x) < 0.9) { uax = vec3f(1.0, 0.0, 0.0); }
    let b = normalize(cross(a, uax));
    let c = cross(a, b);
    let cosT = 1.0 - r1 * (1.0 - cos(u.dir.w * 0.5));
    let sinT = sqrt(max(0.0, 1.0 - cosT * cosT));
    let phi = r2 * 6.2831853;
    n = a * cosT + b * (cos(phi) * sinT) + c * (sin(phi) * sinT);
  } else {
    // Uniform sphere direction (Marsaglia via z + angle).
    let zz = r1 * 2.0 - 1.0;
    let phi = r2 * 6.2831853;
    let sq = sqrt(max(0.0, 1.0 - zz * zz));
    n = vec3f(cos(phi) * sq, zz, sin(phi) * sq);
  }
  let v = max(0.0, u.motion.x + (r3 - 0.5) * 2.0 * u.motion.y);
  var pos = u.origin.xyz;
  if (u.box.w > 0.0) {
    let ra = r8 * 6.2831853;
    pos += vec3f(cos(ra) * u.box.w, 0.0, sin(ra) * u.box.w);
  }
  pos += (vec3f(r9, r10, r11) - 0.5) * u.box.xyz;
  if (u.origin.w > 0.0) {
    let zz = r12 * 2.0 - 1.0;
    let phi = r13 * 6.2831853;
    let sq = sqrt(max(0.0, 1.0 - zz * zz));
    let rr = pow(r14, 0.333333) * u.origin.w;
    pos += vec3f(cos(phi) * sq, zz, sin(phi) * sq) * rr;
  }
  // RADIAL emission (dir.w < 0 sentinel): velocity points AWAY from the
  // emitter origin \u2014 shockwaves/novas/explosion shells. Falls back to the
  // sphere direction when the spawn landed exactly on the origin.
  if (u.dir.w < 0.0) {
    let rd = pos - u.origin.xyz;
    let rl = length(rd);
    if (rl > 1e-5) { n = rd / rl; }
  }
  var out: P;
  out.pos = vec4f(pos, 0.0);
  out.vel = vec4f(n * v, max(0.05, u.motion.z + (r4 - 0.5) * 2.0 * u.motion.w));
  out.ext = vec4f(
    max(0.001, u.shape.x + (r5 - 0.5) * 2.0 * u.shape.y),
    r7,
    (r6 - 0.5) * 2.0 * u.shape.z,
    0.0,
  );
  return out;
}

@compute @workgroup_size(64)
fn cs(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  let cap = u32(u.shape.w);
  if (i >= cap) { return; }
  let dt = u.spawn.w;
  var p = parts[i];
  let rel = (f32(i) - u.spawn.x + u.shape.w) % u.shape.w;
  if (u.spawn.y > 0.0 && rel < u.spawn.y) {
    p = spawn(i);
  } else if (p.vel.w > 0.0 && p.pos.w < p.vel.w) {
    p.pos.w = p.pos.w + dt;
    // A RESTED particle (ext.w > 0) lies still: it ages and fades but no
    // forces, no motion, no further collision \u2014 a petal on the ground.
    if (p.pos.w < p.vel.w && p.ext.w == 0.0) {
      // Integrate forces (data-driven; twin: stepGpuParticle).
      var acc = vec3f(0.0);
      var drag = 0.0;
      let nf = u32(u.screen.z);
      for (var fi = 0u; fi < nf; fi = fi + 1u) {
        let fa = u.forces[fi * 2u];
        let fb = u.forces[fi * 2u + 1u];
        let kind = u32(fa.x);
        if (kind == 1u) {
          acc += fa.yzw;
        } else if (kind == 2u) {
          drag += fb.x;
        } else if (kind == 3u) {
          let t = u.softp.y * fb.z;
          acc += curl3(p.pos.xyz * fb.y + vec3f(t, t * 0.87, t * 1.13), 7u) * fb.x;
        } else if (kind == 4u) {
          let d = fa.yzw - p.pos.xyz;
          let rr = length(d);
          let rad = fb.y;
          let k = (fb.x / max(1e-4, rr)) * (rad * rad) / (rad * rad + rr * rr);
          acc += d * k;
        } else if (kind == 5u) {
          let rl = p.pos.xyz - fa.yzw;
          let ax = fb.yzw;
          let rad = rl - ax * dot(rl, ax);
          let rr = length(rad);
          let tang = cross(ax, rad);
          let tl = max(1e-6, length(tang));
          let k = (fb.x * rr) / (1.0 + rr * rr);
          acc += (tang / tl) * k - (rad / max(1e-4, rr)) * fb.x * 0.15;
        } else if (kind == 6u) {
          let rx = p.pos.x - fa.y;
          let rz = p.pos.z - fa.w;
          let rr = max(1e-4, length(vec2f(rx, rz)));
          acc += vec3f(
            (-rz / rr) * fb.x + (rx / rr) * (fb.y - rr) * fb.z,
            (fa.z - p.pos.y) * fb.z * 0.5,
            (rx / rr) * fb.x + (rz / rr) * (fb.y - rr) * fb.z,
          );
        }
      }
      // FLUTTER: the falling-leaf rock \u2014 a per-particle horizontal
      // oscillation (direction and phase from the seed), what makes petals
      // and leaves swing side-to-side instead of raining straight down.
      if (u.flut.x > 0.0) {
        let ph = p.ext.y * 6.2831853;
        let sway = sin((u.softp.y + p.ext.y * 3.7) * u.flut.y * 6.2831853 + ph);
        acc += vec3f(cos(ph), 0.0, sin(ph)) * (sway * u.flut.x);
      }
      var vel = p.vel.xyz + acc * dt;
      if (drag > 0.0) { vel *= max(0.0, 1.0 - drag * dt); }
      var pos = p.pos.xyz + vel * dt;
      var respawned = false;
      // DEPTH-BUFFER collision: last frame's depth under last frame's
      // matrices (one frame late \u2014 invisible). d == 0 means no data
      // (zero-initialised texture on the first frame / after resize).
      if (u.hit.x > 0.5) {
        let clip = u.prevVP * vec4f(pos, 1.0);
        if (clip.w > 0.01) {
          let ndc = clip.xyz / clip.w;
          if (abs(ndc.x) < 1.0 && abs(ndc.y) < 1.0 && ndc.z > 0.0 && ndc.z < 1.0) {
            let px = vec2i(
              i32((ndc.x * 0.5 + 0.5) * u.screen.x),
              i32((0.5 - ndc.y * 0.5) * u.screen.y),
            );
            let d = loadDepth(px);
            if (d > 0.0 && d < 1.0) {
              let sceneDist = u.softp.w / (u.softp.z + d);
              let partDist = clip.w;
              // Contact = behind the surface along the ray AND within
              // thickness of the actual surface POINT in 3D. The ray test
              // alone over-triggers at GRAZING incidence (near the horizon
              // a ray skims the ground, so a huge stretch of air sits
              // within thickness ray-units of it \u2014 Rich's "the floor rose
              // up and rain vanished below the horizon"); it survives as a
              // cheap pre-filter because |partDist - sceneDist| never
              // exceeds |pos - surface| (triangle inequality).
              let sp = unproject(vec2f(px), d);
              if (partDist > sceneDist - 0.02 && partDist - sceneDist < u.hit.w
                  && distance(pos, sp) < u.hit.w) {
                if (u.hit.x > 1.5 && u.hit.x < 2.5) {
                  p.pos.w = p.vel.w; // kill on contact
                } else if (u.hit.x > 3.5) {
                  // RESPAWN on contact: re-run the spawn init \u2014 the drop
                  // dies at the surface and is instantly reborn (infinite
                  // rain from one burst, nothing accumulates or floats).
                  p = spawn(i);
                  // FLUX-PRESERVING rebirth: re-enter at the box face
                  // OPPOSITE the emission direction (rain: the top). A
                  // uniform-volume rebirth makes each column's cycle time
                  // depend on its first-hit height \u2014 the sky's rain
                  // density then paints a ghost image of the ground's
                  // height map (Rich caught it: object shapes visible in
                  // the fresh rain). Uniform influx per face area = a
                  // uniform sky. Omni emitters keep the volume rebirth.
                  let ad = abs(u.dir.xyz);
                  if (max(ad.x, max(ad.y, ad.z)) > 1e-4) {
                    let hf = u.box.xyz * 0.5;
                    if (ad.y >= ad.x && ad.y >= ad.z) {
                      p.pos.y = u.origin.y - sign(u.dir.y) * hf.y;
                    } else if (ad.x >= ad.z) {
                      p.pos.x = u.origin.x - sign(u.dir.x) * hf.x;
                    } else {
                      p.pos.z = u.origin.z - sign(u.dir.z) * hf.z;
                    }
                  }
                  respawned = true;
                } else {
                  // Surface normal from depth neighbours, unprojected.
                  let p0 = sp;
                  let d1 = loadDepth(px + vec2i(2, 0));
                  let d2 = loadDepth(px + vec2i(0, 2));
                  var nrm = vec3f(0.0, 1.0, 0.0);
                  if (d1 > 0.0 && d1 < 1.0 && d2 > 0.0 && d2 < 1.0) {
                    let p1 = unproject(vec2f(px + vec2i(2, 0)), d1);
                    let p2 = unproject(vec2f(px + vec2i(0, 2)), d2);
                    let cr = cross(p1 - p0, p2 - p0);
                    if (length(cr) > 1e-9) { nrm = normalize(cr); }
                  }
                  if (dot(nrm, vel) > 0.0) { nrm = -nrm; }
                  let vn = dot(vel, nrm);
                  let tangential = vel - nrm * vn;
                  vel = (tangential * (1.0 - u.hit.z) - nrm * vn * u.hit.y);
                  pos = p.pos.xyz; // stay put this step: never tunnel in
                  // Rest mode: once the bounce has bled the speed off, the
                  // particle COMES TO REST \u2014 freeze it where it lies.
                  if (u.hit.x > 2.5 && length(vel) < 0.3) {
                    vel = vec3f(0.0);
                    p.ext.w = p.pos.w;
                  }
                }
              }
            }
          }
        }
      }
      // WRAP: fold the position back into a box around the emitter origin,
      // torus-style \u2014 the infinite-field illusion. Move the emitter with
      // the camera and a bounded pool covers any world size: particles
      // recycle across the trailing edge, fallers wrap back to the top.
      if (u.wrapv.w > 0.5 && !respawned) {
        let ext = u.wrapv.xyz;
        let half = ext * 0.5;
        let rel = pos - u.origin.xyz + half;
        let safe = max(ext, vec3f(1e-5));
        let folded = u.origin.xyz + (fract(rel / safe) * safe - half);
        pos = select(pos, folded, ext > vec3f(0.0));
      }
      if (!respawned) {
        p.vel = vec4f(vel, p.vel.w);
        p.pos = vec4f(pos, p.pos.w);
      }
    }
  }
  // ALPHA emitters (screen.w bit 1) draw in STABLE POOL ORDER: compaction
  // via atomicAdd is nondeterministic across workgroups, so unsorted
  // translucency re-composites in a DIFFERENT order every frame \u2014 dense
  // alpha smoke shimmers/flickers. Stable mode maps alive[i] = i and draws
  // the whole pool (dead slots emit degenerate clipped quads \u2014 no
  // fragments); additive emitters keep the tight compacted draw (additive
  // blending is order-independent). args.live carries the true count.
  if (p.vel.w > 0.0 && p.pos.w < p.vel.w) {
    atomicAdd(&args.live, 1u);
    if (u.screen.w < 1.5) {
      let slot = atomicAdd(&args.instanceCount, 1u);
      alive[slot] = i;
    }
  }
  if (u.screen.w >= 1.5) { alive[i] = i; }
  parts[i] = p;
}

@compute @workgroup_size(1)
fn reset() {
  atomicStore(&args.instanceCount, select(0u, u32(u.shape.w), u.screen.w >= 1.5));
  atomicStore(&args.live, 0u);
}
`}function Xc(t){return`
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,        // fogNear, fogFar, fogOn, TIME
  lightDir: vec4f,
  camRight: vec4f,
  camUp: vec4f,
}
${Nc}
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uvn: vec2f,
  @location(1) uv: vec2f,
  @location(2) color: vec4f,
  @location(3) world: vec3f,
  @location(4) viewDist: f32,
  @location(5) rest: f32,          // 1 = lying on geometry (disables soft fade)
}
@group(0) @binding(0) var<uniform> w: U;
@group(0) @binding(1) var<uniform> u: EU;
@group(0) @binding(2) var<storage, read> parts: array<P>;
@group(0) @binding(3) var<storage, read> alive: array<u32>;
@group(0) @binding(4) var samp: sampler;
@group(0) @binding(5) var tex: texture_2d<f32>;
@group(0) @binding(6) ${t?"var depthTex: texture_depth_multisampled_2d;":"var depthTex: texture_depth_2d;"}

fn rampAt(t: f32) -> vec4f {
  let n = max(1.0, u.ramp[7].w);              // stop count stashed in the last slot's w
  let ci = clamp(t, 0.0, 1.0) * (n - 1.0);
  let i0 = u32(clamp(floor(ci), 0.0, 6.0));
  let i1 = min(i0 + 1u, u32(n - 1.0));
  let c0 = u.ramp[i0];
  let c1 = u.ramp[i1];
  return vec4f(mix(c0.rgb, c1.rgb, ci - floor(ci)), 1.0);
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let p = parts[alive[ii]];
  // Stable-order draws cover the WHOLE pool \u2014 dead slots become degenerate
  // clipped quads (z > w) and never reach the fragment stage.
  if (p.vel.w <= 0.0 || p.pos.w >= p.vel.w) {
    var dead: VSOut;
    dead.pos = vec4f(0.0, 0.0, 2.0, 1.0);
    return dead;
  }
  let t = clamp(p.pos.w / max(0.001, p.vel.w), 0.0, 1.0);
  // Rested particles freeze their animation clock at the rest age and
  // blend (over 0.2s) from camera-facing to LYING FLAT in the world plane.
  let rested = p.ext.w > 0.0;
  let effAge = select(p.pos.w, p.ext.w, rested);
  let restK = select(0.0, clamp((p.pos.w - p.ext.w) / 0.2, 0.0, 1.0), rested);
  var size = p.ext.x * mix(1.0, u.look.x, t);
  var a = u.look.z;
  // fade = the FRACTION of life over which alpha eases out at the end
  // (1 = the whole life, the old linear behaviour; 0.12 = only the last 12%).
  if (u.look.y > 0.0) { a *= clamp((1.0 - t) / u.look.y, 0.0, 1.0); }
  if (u.look.w > 0.0) {
    a *= 1.0 - u.look.w * (0.5 + 0.5 * sin(u.softp.y * 11.0 + p.ext.y * 271.0));
  }
  var rgb = u.ramp[0].rgb;
  if (u.look2.w > 1.5) {
    // palette: a per-particle stop picked by seed
    let n = max(1.0, u.ramp[7].w);
    rgb = u.ramp[u32(min(p.ext.y * n, n - 1.0))].rgb;
  } else if (u.look2.w > 0.5) {
    rgb = rampAt(t).rgb;
  }
  // TUMBLE: fake the quad turning over in 3D \u2014 squash its OWN across-axis
  // on a per-particle cosine (thin when edge-on) and dim it slightly. The
  // squash happens BEFORE the spin rotation, so it reads as the petal
  // flipping about its long axis however it has spun.
  var tsy = 1.0;
  if (u.flut.z > 0.0) {
    let tc = cos((effAge * u.flut.w + p.ext.y * 7.0) * 6.2831853);
    tsy = mix(1.0, max(0.12, abs(tc)), u.flut.z);
    rgb *= mix(mix(1.0, 0.72 + 0.28 * abs(tc), u.flut.z), 1.0, restK);
    tsy = mix(tsy, 1.0, restK);        // a resting petal opens fully flat
  }
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  var off = c01 - 0.5;
  off = vec2f(off.x, off.y * tsy);
  let rot = p.ext.z * effAge;
  let cr = cos(rot);
  let sr = sin(rot);
  off = vec2f(off.x * cr - off.y * sr, off.x * sr + off.y * cr);
  var world: vec3f;
  let speed = length(p.vel.xyz);
  if (u.look2.z > 0.0 && speed > 0.05) {
    // Velocity stretch: align the quad's x-axis with the velocity's
    // screen-parallel component and elongate by speed.
    let viewDir = normalize(p.pos.xyz - w.camPos.xyz);
    var axisX = p.vel.xyz - viewDir * dot(p.vel.xyz, viewDir);
    if (length(axisX) < 1e-5) { axisX = w.camRight.xyz; }
    axisX = normalize(axisX);
    let axisY = normalize(cross(viewDir, axisX));
    let raw = c01 - 0.5;
    let stretchLen = size * (1.0 + u.look2.z * speed);
    world = p.pos.xyz + (axisX * raw.x * stretchLen + axisY * raw.y * tsy * size) * 2.0;
  } else {
    let facing = p.pos.xyz + (w.camRight.xyz * off.x + w.camUp.xyz * off.y) * (size * 2.0);
    // Rested: blend to a quad lying FLAT in the world XZ plane (keeping its
    // frozen in-plane rotation) \u2014 a petal on the ground, not a billboard.
    let flat = p.pos.xyz + vec3f(off.x, 0.0, off.y) * (size * 2.0);
    world = mix(facing, flat, restK);
  }
  var out: VSOut;
  out.pos = w.viewProj * vec4f(world, 1.0);
  out.uvn = c01;
  out.uv = vec2f(mix(u.uv.x, u.uv.z, c01.x), mix(u.uv.y, u.uv.w, 1.0 - c01.y));
  out.color = vec4f(rgb, a);
  out.world = world;
  out.viewDist = out.pos.w;
  out.rest = restK;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  // in.pos is the @builtin(position) \u2014 fragment coordinates in this stage.
  let tx = textureSample(tex, samp, in.uv);   // unconditional: uniform control flow
  let dd = length(in.uvn - 0.5) * 2.0;
  var rgb = in.color.rgb;
  var a = in.color.a;
  // screen.w packs two bits: 1 = textured frame, 2 = stable draw order.
  if ((u32(u.screen.w + 0.5) & 1u) == 1u) {
    rgb *= tx.rgb;
    a *= tx.a;
  } else {
    let crisp = 1.0 - smoothstep(0.9, 1.0, dd);
    let glow = exp(-dd * dd * 5.0) * smoothstep(1.0, 0.7, dd);
    a *= mix(crisp, glow, clamp(u.look2.y, 0.0, 1.0));
  }
  // SOFT PARTICLES: fade where the quad nears scene depth (this frame's
  // opaque depth, bound read-only in the translucent pass).
  if (u.softp.x > 0.0) {
    let d = textureLoad(depthTex, vec2i(in.pos.xy), 0);
    if (d < 1.0) {
      let sceneDist = u.softp.w / (u.softp.z + d);
      // Rested particles LIE ON the geometry \u2014 soft fade would erase them.
      a *= mix(clamp((sceneDist - in.viewDist) / u.softp.x, 0.0, 1.0), 1.0, in.rest);
    }
  }
  let add = u.look2.x;
  if (w.params.z > 0.5) {
    let f = smoothstep(w.params.x, w.params.y, distance(w.camPos.xyz, in.world));
    rgb = mix(rgb, w.fogColor.rgb * (1.0 - add), f);
  }
  return vec4f(rgb * a, a * (1.0 - add));
}
`}function S0(){return`
${Aa}
struct Blade { posH: vec4f, dir: vec4f, col: vec4f }
@group(0) @binding(1) var<storage, read_write> blades: array<Blade>;
${$c}
${jc}
@compute @workgroup_size(${za})
fn cs(@builtin(global_invocation_id) gid: vec3u) {
  let cells = u32(g.win.y);
  let total = cells * cells;
  if (gid.x >= total) { return; }
  let spacing = g.win.x;
  let cx = f32(gid.x % cells);
  let cz = f32(gid.x / cells);
  let halfSpan = g.win.z;
  // FAN window: the lattice centre slides FORWARD along the view direction by
  // viewBias\xB7halfSpan (0 = a disc centred on the camera, unchanged). The grid
  // still snaps to WHOLE world cells, so every blade is pinned to an absolute
  // cell and never swims \u2014 only the SET of live cells re-aims as you turn.
  let ctrX = g.camPos.x + g.view.x * (g.view.z * halfSpan);
  let ctrZ = g.camPos.z + g.view.y * (g.view.z * halfSpan);
  let ox = floor(ctrX / spacing) - g.win.y * 0.5;
  let oz = floor(ctrZ / spacing) - g.win.y * 0.5;
  let wcx = ox + cx;
  let wcz = oz + cz;
  let jit = hash2(vec2f(wcx, wcz));
  let bx = (wcx + 0.5 + (jit.x - 0.5) * 0.9) * spacing;
  let bz = (wcz + 0.5 + (jit.y - 0.5) * 0.9) * spacing;
  // Two distances: from the forward-shifted CENTRE (edgeR) and from the CAMERA
  // (dCam). With viewBias 0 the centre IS the camera and edgeR == dCam == the
  // old distance, so the default look is byte-identical.
  let er = vec2f(bx - ctrX, bz - ctrZ);
  let edgeR = sqrt(dot(er, er));
  let dx = bx - g.camPos.x; let dz = bz - g.camPos.z;
  let dCam = sqrt(dx * dx + dz * dz);
  // A small FEET DISC around the camera is always kept (in every direction), so
  // the window can be pushed FAR forward (viewBias > 1) without baring the
  // ground under you. Outside it, membership is the forward disc.
  let nearR = halfSpan * 0.28;
  if (edgeR > halfSpan && dCam > nearR) { return; }
  // Angular fan cull (skipped when fanCos \u2264 -1 \u2192 disc, or inside the feet disc).
  if (g.view.w > -1.0 && dCam > nearR) {
    if (dot(vec2f(dx, dz) / max(dCam, 1e-4), vec2f(g.view.x, g.view.y)) < g.view.w) { return; }
  }
  // Fades key off whichever is closer \u2014 camera OR forward centre \u2014 so feet stay
  // full height even when the centre is pushed way ahead.
  let fadeR = min(edgeR, dCam);
  // Never spawn past the terrain edge (else grass floats over the void
  // against the sky at the world boundary \u2014 the "crazy billboards" bug).
  let ext = g.terr.x * 0.5;
  if (abs(bx) > ext || abs(bz) > ext) { return; }
  // The full-height inner zone widens with viewBias so the ground near the
  // camera (now off-centre in the shifted disc) still reads as full grass.
  let inner = min(0.3 + g.view.z, 0.82);
  // dynamic (terr.w) is the fraction of cells that become real blades \u2014 the
  // rest are left to the billboard cards. Times a distance thinning so the
  // outer blades are sparse where the cards ramp up (they CROSS-FADE).
  let keepProb = g.terr.w * mix(1.0, 0.12, smoothstep(halfSpan * inner, halfSpan, fadeR));
  if (rand(vec2f(wcx * 7.1, wcz * 3.3)) > keepProb) { return; }
  let gy = groundAt(bx, bz);
  // Frustum cull (generous top margin \u2014 blades are tall).
  let clip = g.viewProj * vec4f(bx, gy, bz, 1.0);
  if (clip.w <= 0.0) { return; }
  let ndc = clip.xyz / clip.w;
  if (abs(ndc.x) > 1.25 || ndc.y < -1.6 || ndc.y > 1.25) { return; }
  // Grow only on GRASSY ground (green in the colormap).
  let tuv = vec2f(bx / g.terr.x + 0.5, bz / g.terr.x + 0.5);
  let base = textureSampleLevel(colormap, samp, tuv, 0.0).rgb;
  let grassy = smoothstep(0.0, 0.05, base.g - max(base.r, base.b));
  if (grassy < 0.25) { return; }

  // Height ALSO tapers with distance (full only in the inner third, shrinking
  // to nothing at the edge) \u2014 so far blades are both SPARSER and SHORTER, which
  // is what reads as "thinning out" as the cards take over.
  let edgeFade = smoothstep(halfSpan, halfSpan * (inner + 0.05), fadeR);
  let hgt = g.blade.x * (0.6 + rand(vec2f(wcz, wcx)) * 0.7) * grassy * edgeFade;
  if (hgt < 0.03) { return; }
  let yaw = jit.x * 6.28318 + rand(vec2f(wcx * 1.3, wcz)) * 0.6;
  let facing = vec2f(sin(yaw), cos(yaw));
  let bend = 0.1 + jit.y * 0.22;
  // Width varies per blade \u2014 some fat, some slender (uniform width read as
  // synthetic). Taller blades run a touch thinner.
  let wdt = g.blade.y * (0.6 + rand(vec2f(wcx * 5.3, wcz)) * 0.9);
  // Tint: grass green blended toward the ground colour so blades relate to
  // the terrain, with per-blade brightness AND a little hue variation.
  let hueV = (rand(vec2f(wcx * 2.7, wcz * 1.9)) - 0.5) * 0.12;
  let tintV = mix(g.tint.rgb, base, g.terr.z) * (0.82 + rand(vec2f(wcx, wcz * 2.1)) * 0.36) + vec3f(hueV * 0.5, hueV, -hueV * 0.5);
  let phase = rand(vec2f(wcz * 3.7, wcx)) * 6.28318;

  let slot = atomicAdd(&args.inst, 1u);
  blades[slot].posH = vec4f(bx, gy, bz, hgt);
  blades[slot].dir = vec4f(facing, bend, wdt);
  blades[slot].col = vec4f(max(tintV, vec3f(0.0)), phase);
}
`}function M0(){return`
${Aa}
struct Card { posH: vec4f, sw: vec4f, col: vec4f }
@group(0) @binding(1) var<storage, read_write> cards: array<Card>;
${$c}
${jc}
@compute @workgroup_size(${za})
fn csCards(@builtin(global_invocation_id) gid: vec3u) {
  let cells = u32(g.far.y);
  if (gid.x >= cells * cells) { return; }
  let spacing = g.far.x;
  let cx = f32(gid.x % cells);
  let cz = f32(gid.x / cells);
  let ox = floor(g.camPos.x / spacing) - g.far.y * 0.5;
  let oz = floor(g.camPos.z / spacing) - g.far.y * 0.5;
  let wcx = ox + cx;
  let wcz = oz + cz;
  let jit = hash2(vec2f(wcx * 1.7, wcz * 2.3));
  let bx = (wcx + 0.5 + (jit.x - 0.5) * 0.9) * spacing;
  let bz = (wcz + 0.5 + (jit.y - 0.5) * 0.9) * spacing;
  let dx = bx - g.camPos.x; let dz = bz - g.camPos.z;
  let dist = sqrt(dx * dx + dz * dz);
  let halfSpan = g.far.z;
  // CARDS ARE ETERNAL and NOT fanned. The fan is for the EXPENSIVE blades (~10
  // verts each) whose radius is mostly wasted behind you; the cards are cheap
  // (4 verts) and their FULL-DISC coverage is the whole point \u2014 it's what keeps
  // the horizon seamless as you turn. Existence depends ONLY on WORLD position
  // (grassy ground, inside the terrain, within the fog window), never on the
  // camera \u2014 a camera-distance OR view-direction term makes cards flicker/mow.
  if (dist > halfSpan) { return; }
  let ext = g.terr.x * 0.5;
  if (abs(bx) > ext || abs(bz) > ext) { return; }   // never past the terrain edge
  let gy = groundAt(bx, bz);
  // Frustum cull \u2014 but NEVER for close cards: near the camera clip.w is
  // small, so NDC explodes and even an on-screen clump fails any fixed
  // margin. Close cards are few; keep them all, cull only far ones (their
  // NDC is well-behaved, a modest margin holds through rotation).
  if (dist > 30.0) {
    let clip = g.viewProj * vec4f(bx, gy + g.blade.w, bz, 1.0);
    if (clip.w <= 0.0) { return; }
    let ndc = clip.xyz / clip.w;
    if (abs(ndc.x) > 1.6 || ndc.y < -1.8 || ndc.y > 1.6) { return; }
  }
  let tuv = vec2f(bx / g.terr.x + 0.5, bz / g.terr.x + 0.5);
  let base = textureSampleLevel(colormap, samp, tuv, 0.0).rgb;
  let grassy = smoothstep(0.0, 0.05, base.g - max(base.r, base.b));
  if (grassy < 0.25) { return; }
  // World-anchored density: the grassy mask, tapering only at the FAR window
  // edge (150-180u out \u2014 deep in fog, so the taper ring is imperceptible; a
  // hard cliff there could read as a faint line). No near-field camera terms.
  let keepP = grassy * (1.0 - smoothstep(halfSpan * 0.85, halfSpan, dist));
  if (rand(vec2f(wcx * 9.3, wcz * 5.7)) > keepP) { return; }
  let fade = 1.0;
  let wdt = g.blade.z * (0.7 + rand(vec2f(wcx * 3.1, wcz)) * 0.6);
  let hgt = g.blade.w * (0.7 + rand(vec2f(wcz * 2.2, wcx)) * 0.6);
  let hueV = (rand(vec2f(wcx * 2.7, wcz * 1.9)) - 0.5) * 0.1;
  let tintV = mix(g.tint.rgb, base, max(g.terr.z, 0.35)) * (0.82 + rand(vec2f(wcx, wcz)) * 0.32) + vec3f(hueV * 0.5, hueV, -hueV * 0.5);
  let phase = rand(vec2f(wcz * 3.7, wcx)) * 6.28318;
  // Frame pick: 0 = grass clump (the default). Flowers (frames 1..flowerFrames)
  // only appear inside LOW-FREQUENCY patches (vnoise) so blooms grow in drifts,
  // and only a fraction of the clumps within a patch flower \u2014 the rest stay
  // grass so the colour reads as a sprinkle, not a solid bed.
  var frame = 0u;
  let fflowers = u32(g.veg.y);
  if (fflowers > 0u && g.veg.z > 0.001) {
    let drift = vnoise(vec2f(bx, bz) * 0.05);
    if (drift > 1.0 - g.veg.z && rand(vec2f(wcx * 5.9, wcz * 8.1)) < 0.5) {
      frame = 1u + (u32(rand(vec2f(wcz * 1.3, wcx * 4.4)) * f32(fflowers)) % fflowers);
    }
  }
  let slot = atomicAdd(&args.inst, 1u);
  cards[slot].posH = vec4f(bx, gy, bz, hgt);
  cards[slot].sw = vec4f(wdt, phase, fade, f32(frame));
  cards[slot].col = vec4f(max(tintV, vec3f(0.0)), 0.0);
}
`}function E0(){return`
${Aa}
${Yc}
struct Blade { posH: vec4f, dir: vec4f, col: vec4f }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<uniform> g: GU;
@group(0) @binding(2) var<storage, read> blades: array<Blade>;

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) normal: vec3f,
  @location(1) world: vec3f,
  @location(2) color: vec3f,
  @location(3) t: f32,          // 0 base \u2192 1 tip (for AO + tip lightening)
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let b = blades[ii];
  let base = b.posH.xyz;
  let height = b.posH.w;
  let facing = b.dir.xy;
  let bend = b.dir.z;
  let width = b.dir.w;
  let phase = b.col.w;

  let seg = vi / 2u;
  let side = f32(vi % 2u) * 2.0 - 1.0;      // -1 / +1 across the blade
  let t = f32(seg) / ${w0}.0;

  // Wind: a GUST WAVE travelling across the field (coherent, so you see the
  // breeze roll through) PLUS a small per-blade flutter (so it's alive, not
  // one monolithic lean). The wave dominates; the flutter breaks uniformity.
  let travel = sin(dot(base.xz, g.wind.xy) * 0.35 - g.camPos.w * 1.3);
  let flutter = sin(g.camPos.w * 2.4 + phase);
  let sway = (travel * 0.75 + flutter * 0.25) * g.wind.z;
  let lean = bend + sway * 0.3;

  // Blade curve: rises in Y, leans along the facing dir, arcs toward the tip.
  let fwd = lean * t * t;
  let y = height * (t - 0.12 * t * t);
  let sideDir = vec3f(-facing.y, 0.0, facing.x);
  let taper = width * (1.0 - t * 0.85);
  let center = base + vec3f(facing.x * fwd, y, facing.y * fwd);
  let world = center + sideDir * taper * side;

  // Normal: perpendicular to the blade's tangent, curved across the width
  // (GoT trick) so a flat blade reads as a rounded one under the sun.
  let tangent = normalize(vec3f(facing.x * (2.0 * lean * t), height * (1.0 - 0.24 * t) + 1e-3, facing.y * (2.0 * lean * t)));
  var nrm = normalize(cross(sideDir, tangent));
  nrm = normalize(nrm + sideDir * side * 0.4);

  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.normal = nrm;
  out.world = world;
  out.color = b.col.rgb;
  out.t = t;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  var n = normalize(in.normal);
  let v = normalize(u.camPos.xyz - in.world);
  // Double-sided: face the normal toward the viewer.
  if (dot(n, v) < 0.0) { n = -n; }
  // Root\u2192tip gradient: deep green at the base, brighter + a touch warmer at
  // the tip. A LIFTED root (0.7, not near-black) so the gaps between blades
  // don't read as stubble/soil shadow.
  let root = in.color * 0.70;
  let tip = in.color * 1.18 * vec3f(1.04, 1.06, 0.82);
  var albedo = mix(root, tip, in.t * in.t);
  // Straw dryness: warm the blade toward hay-yellow, preserving its light/dark
  // structure (luminance) so a thin dry field reads golden, not flat-recoloured.
  let dluma = dot(albedo, vec3f(0.3333));
  albedo = mix(albedo, dluma * vec3f(1.35, 1.12, 0.5), g.veg.w);
  let rough = 0.82;
  // Sky-biased ambient with a high floor: a blade is a thin thing that catches
  // skylight regardless of which way its face points, so don't let a sideways
  // normal drag the ambient down to the dark ground term (that + shadow was
  // the "blades go really dark over a hill" \u2014 cards use the same formula now).
  let ambient = mix(u.ambGround.rgb, u.ambSky.rgb, n.y * 0.35 + 0.65) * u.fogColor.a;
  // NO cascade shadow on grass: the shadow map re-centres on the camera each
  // frame, so its 40u box became a dark patch that followed you (tall blades
  // self-shadow-acne at the base inside it, while far cards outside it stayed
  // bright). Grass just takes ambient + the direct sun.
  // WRAPPED diffuse on a mostly-UP normal \u2014 NOT opaque-slab PBR. The blade
  // cross-normal is viewer-flipped (double-sided), so looking sunward turned
  // whole patches to NL=0 ambient-black (Rich's roaming black spots). A thin
  // translucent blade scatters light through itself: light it like the MEADOW
  // surface (up) with 35% of the cross-normal for shape, half-Lambert wrap so
  // it can never hit zero.
  let nLit = normalize(mix(n, vec3f(0.0, 1.0, 0.0), 0.65));
  let nl = clamp((dot(nLit, -u.lightDir.xyz) + 0.5) / 1.5, 0.0, 1.0);
  var rgb = albedo * ambient + albedo * u.sunCol.rgb * u.sunCol.w * nl;
  // Translucency glow: back-lit blades pass a little sun through.
  let trans = pow(max(dot(-v, -u.lightDir.xyz), 0.0), 2.0) * in.t;
  rgb += albedo * u.sunCol.rgb * u.sunCol.w * trans * 0.5;
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  return vec4f(rgb, 1.0);
}
`}function P0(){return`
${Aa}
${Yc}
struct Card { posH: vec4f, sw: vec4f, col: vec4f }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<uniform> g: GU;
@group(0) @binding(2) var<storage, read> cards: array<Card>;
@group(0) @binding(3) var cardTex: texture_2d_array<f32>;
@group(0) @binding(4) var cardSamp: sampler;

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) world: vec3f,
  @location(2) color: vec3f,
  @location(3) fade: f32,
  @location(4) up: f32,
  @location(5) @interpolate(flat) frame: u32,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let c = cards[ii];
  let side = f32(vi & 1u) * 2.0 - 1.0;   // -1 / +1 across
  let up = f32(vi >> 1u);                // 0 base / 1 top
  // Y-axis billboard: right vector is the camera's right flattened to level.
  let right = normalize(vec3f(u.right.x, 0.0, u.right.z) + vec3f(1e-4, 0.0, 0.0));
  // Wind: the top of the card leans with the same travelling gust as blades.
  let travel = sin(dot(c.posH.xz, g.wind.xy) * 0.35 - g.camPos.w * 1.3);
  let windDir = normalize(g.wind.xy + vec2f(1e-4, 0.0));
  let sway = travel * g.wind.z * c.posH.w * 0.18 * up;
  let world = c.posH.xyz + right * c.sw.x * side
    + vec3f(0.0, c.posH.w * up, 0.0)
    + vec3f(windDir.x, 0.0, windDir.y) * sway;
  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.uv = vec2f(side * 0.5 + 0.5, 1.0 - up);
  out.world = world;
  out.color = c.col.rgb;
  out.fade = c.sw.z;
  out.up = up;
  out.frame = u32(c.sw.w + 0.5);
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let tex = textureSample(cardTex, cardSamp, in.uv, i32(in.frame));
  // HARD alpha test (binary in/out per pixel), NOT alpha-to-coverage: a2c
  // resolves a partial-coverage silhouette edge as a blend with whatever's
  // behind it, which lit up as a bright halo against the dusk horizon (Rich).
  // The fade dither a2c replaced is gone anyway now that cards are eternal
  // (fade is always 1), so a hard test is both correct and halo-free.
  if (tex.a < 0.5) { discard; }
  var albedo: vec3f;
  if (in.frame == 0u) {
    // GRASS clump (frame 0): texture is SHAPE only; colour is the terrain-
    // coherent tint with a root->tip gradient like the blades. dryness warms
    // it toward straw-yellow (luminance-preserving) for a dry/hay field.
    var col = in.color * mix(0.55, 1.2, in.up);
    let luma = dot(col, vec3f(0.3333));
    albedo = mix(col, luma * vec3f(1.35, 1.12, 0.5), g.veg.w);
  } else {
    // FLOWER clump (frame 1..): the procedural texture RGB IS the albedo \u2014 the
    // petal colours. It's albedo (not baked shading), so ambient+sun light it
    // like any surface and the colour pops instead of crushing to black.
    albedo = tex.rgb;
  }
  // Same ambient + sun as the blades, NO cascade shadow (grass never samples
  // the camera-following shadow box).
  // IDENTICAL wrap-lit formula to the blades (up normal, half-Lambert wrap)
  // so cards and blades are brightness twins under any sun angle.
  let n = vec3f(0.0, 1.0, 0.0);
  let ambient = mix(u.ambGround.rgb, u.ambSky.rgb, n.y * 0.35 + 0.65) * u.fogColor.a;
  let nl = clamp((dot(n, -u.lightDir.xyz) + 0.5) / 1.5, 0.0, 1.0);
  var rgb = albedo * ambient + albedo * u.sunCol.rgb * u.sunCol.w * nl;
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  return vec4f(rgb, 1.0);
}
`}function z0(t){return`
// Per element: (t along sun->centre axis, size px, type, alpha)
const EA = array<vec4f, ${_o}>(
  vec4f(0.0, 150.0, 2.0, 0.42),   // anamorphic streak
  vec4f(0.0, 52.0, 0.0, 0.75),    // core glow
  vec4f(0.0, 105.0, 1.0, 0.2),    // halo ring
  vec4f(0.32, 20.0, 3.0, 0.28),   // ghost chain...
  vec4f(0.52, 10.0, 3.0, 0.24),
  vec4f(0.78, 30.0, 3.0, 0.18),
  vec4f(1.22, 46.0, 0.0, 0.14),   // ...through the centre
  vec4f(1.55, 16.0, 3.0, 0.2),
);
const EC = array<vec4f, ${_o}>(
  vec4f(1.0, 0.95, 0.85, 0.0),
  vec4f(1.0, 0.97, 0.9, 0.0),
  vec4f(1.0, 0.85, 0.65, 0.0),
  vec4f(0.65, 1.0, 0.75, 0.0),
  vec4f(0.6, 0.85, 1.0, 0.0),
  vec4f(0.85, 0.65, 1.0, 0.0),
  vec4f(1.0, 0.8, 0.6, 0.0),
  vec4f(0.6, 1.0, 0.95, 0.0),
);

struct FU {
  sun: vec4f,   // sun ndc x, y, visibility, unused
  scr: vec4f,   // screenW, screenH, sunPxX, sunPxY
  color: vec4f, // sun rgb + unused
}
@group(0) @binding(0) var<uniform> fu: FU;
@group(0) @binding(1) ${t?"var depthTex: texture_depth_multisampled_2d;":"var depthTex: texture_depth_2d;"}

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec4f,
  @location(2) kind: f32,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  var corners = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),
    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),
  );
  let e = EA[ii];
  // OCCLUSION: how much of a 3x3 patch around the sun's pixel is SKY.
  var occ = 0.0;
  for (var oy = -1; oy <= 1; oy = oy + 1) {
    for (var ox = -1; ox <= 1; ox = ox + 1) {
      let px = vec2i(
        clamp(i32(fu.scr.z) + ox * 7, 0, i32(fu.scr.x) - 1),
        clamp(i32(fu.scr.w) + oy * 7, 0, i32(fu.scr.y) - 1),
      );
      occ += step(0.99995, textureLoad(depthTex, px, 0));
    }
  }
  occ /= 9.0;
  let vis = fu.sun.z * occ;
  let c = corners[vi];
  // Position: slide along the sun -> screen-centre axis by the element's t.
  let anchor = fu.sun.xy * (1.0 - e.x);
  var half = vec2f(e.y / fu.scr.x * 2.0, e.y / fu.scr.y * 2.0);
  if (e.z > 1.5 && e.z < 2.5) { half.x *= 6.0; half.y *= 0.55; }   // streak
  var out: VSOut;
  out.pos = vec4f(anchor + c * half * step(0.001, vis), 0.0, 1.0);
  out.uv = c;
  out.color = vec4f(EC[ii].rgb * fu.color.rgb, e.w * vis);
  out.kind = e.z;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let r = length(in.uv);
  var a = 0.0;
  if (in.kind < 0.5) {                                   // soft glow disc
    a = pow(smoothstep(1.0, 0.0, r), 2.2);
  } else if (in.kind < 1.5) {                            // halo ring
    a = smoothstep(0.16, 0.0, abs(r - 0.7));
  } else if (in.kind < 2.5) {                            // anamorphic streak
    a = pow(max(1.0 - abs(in.uv.x), 0.0), 1.7) * pow(max(1.0 - abs(in.uv.y), 0.0), 2.5);
  } else {                                               // ghost disc
    a = smoothstep(1.0, 0.45, r) * (0.75 + 0.25 * smoothstep(0.0, 0.4, r));
  }
  let al = a * in.color.a;
  return vec4f(in.color.rgb * al, al);
}
`}function k0(t){return`
const SEGS = ${Jc}u;
const TAU = 6.2831853;

struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  lin: vec4f,          // projA, projB, softDist, unused  (viewDist = projB/(projA+depth))
}
struct Inst {
  apex: vec4f,         // x, y, z, length
  axis: vec4f,         // dir xyz (normalised on CPU), base radius
  color: vec4f,        // rgb, intensity (additive core strength)
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) ${t?"var depthTex: texture_depth_multisampled_2d;":"var depthTex: texture_depth_2d;"}

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) nrm: vec3f,
  @location(2) axial: f32,        // 0 at the lamp (apex) \u2192 1 at the base
  @location(3) viewDist: f32,     // linear eye distance of this fragment
  @location(4) color: vec4f,      // rgb + intensity
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let b = inst[ii];
  let seg = vi / 3u;
  let corner = vi % 3u;
  let apex = b.apex.xyz;
  let L = b.apex.w;
  let axis = normalize(b.axis.xyz);
  let R = b.axis.w;
  // An orthonormal basis across the axis (guard the near-parallel up vector).
  var up = vec3f(0.0, 1.0, 0.0);
  if (abs(axis.y) > 0.99) { up = vec3f(1.0, 0.0, 0.0); }
  let uu = normalize(cross(up, axis));
  let vv = cross(axis, uu);
  let baseC = apex + axis * L;
  let a0 = f32(seg) / f32(SEGS) * TAU;
  let a1 = f32(seg + 1u) / f32(SEGS) * TAU;

  var world: vec3f;
  var axial: f32;
  var nrm: vec3f;
  if (corner == 0u) {
    world = apex;
    axial = 0.0;
    let am = (a0 + a1) * 0.5;                       // mid radial for the apex vertex
    nrm = cos(am) * uu + sin(am) * vv;
  } else {
    let ang = select(a0, a1, corner == 2u);
    let radial = cos(ang) * uu + sin(ang) * vv;
    world = baseC + radial * R;
    axial = 1.0;
    // Cone side normal: radial tilted toward the apex by the slope R/L.
    nrm = normalize(radial * L - axis * R);
  }
  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.world = world;
  out.nrm = nrm;
  out.axial = axial;
  out.viewDist = out.pos.w;                          // clip w = linear eye distance
  out.color = b.color;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let V = normalize(u.camPos.xyz - in.world);
  let N = normalize(in.nrm);
  // Bright down the CORE, soft at the silhouette: |N\xB7V| ~1 where a wall faces
  // the eye (the middle of the cone, near + far walls both adding), ~0 grazing.
  let face = abs(dot(N, V));
  var a = in.color.a * face * face;
  // Fade along the shaft (brightest at the lamp) and soften the exact apex.
  a *= mix(1.0, 0.16, in.axial);
  a *= smoothstep(0.0, 0.06, in.axial);
  // SOFT DEPTH FADE \u2014 dissolve as the shaft nears a solid (no cut-through).
  let d = textureLoad(depthTex, vec2i(in.pos.xy), 0);
  if (d < 1.0) {
    let sceneDist = u.lin.y / (u.lin.x + d);
    a *= clamp((sceneDist - in.viewDist) / max(u.lin.z, 0.001), 0.0, 1.0);
  }
  // Premultiplied additive: alpha channel 0 keeps the blend purely additive.
  return vec4f(in.color.rgb * a, 0.0);
}
`}function zo(t,e){return"@group(0) @binding("+e+`) var<storage, read> visIdx: array<u32>;
`+t.replace("let d = inst[ii];","let d = inst[visIdx[ii]];")}function L0(t){return`
struct DU {
  win: vec4f,     // window centre x, z; 1/window; res
  under: vec4f,   // exposed under-layer rgb; rim strength
  fx: vec4f,      // sparkle, max carve depth, texel world size, sink cap
  pcut: vec4f,    // patch cut disc: centre x, z; radius; on (the high-poly
                  // snow layer REPLACES the base terrain inside this disc)
}
@group(0) @binding(7) var<uniform> du: DU;
@group(0) @binding(8) var deformTex: texture_2d<f32>;

// Carve depth at a world XZ \u2014 manual bilinear over texel centres, fading
// to 0 in the outer 6% of the window so trails dissolve (never pop) as
// the window scrolls away. DeformMap.depthAt is the exact CPU replica.
fn deformAt(wx: f32, wz: f32) -> f32 {
  let uu = (wx - du.win.x) * du.win.z + 0.5;
  let vv = (wz - du.win.y) * du.win.z + 0.5;
  let edge = min(min(uu, 1.0 - uu), min(vv, 1.0 - vv));
  if (edge <= 0.0) { return 0.0; }
  let g = vec2f(uu, vv) * du.win.w - 0.5;
  let g0 = floor(g);
  let f = g - g0;
  let hi = i32(du.win.w) - 1;
  let x0 = clamp(i32(g0.x), 0, hi); let x1 = clamp(i32(g0.x) + 1, 0, hi);
  let z0 = clamp(i32(g0.y), 0, hi); let z1 = clamp(i32(g0.y) + 1, 0, hi);
  let a = textureLoad(deformTex, vec2i(x0, z0), 0).r;
  let b = textureLoad(deformTex, vec2i(x1, z0), 0).r;
  let c = textureLoad(deformTex, vec2i(x0, z1), 0).r;
  let e = textureLoad(deformTex, vec2i(x1, z1), 0).r;
  let bi = mix(mix(a, b, f.x), mix(c, e, f.x), f.y);
  return bi * smoothstep(0.0, 0.06, edge);
}
`+t.replace("@location(7) bump: f32,",`@location(7) bump: f32,
  @location(8) carve: f32,`).replace("let world = rotate(vpos * d.size.xyz, d.pos.w, d.size.w, d.rot.x) + d.pos.xyz;",`var world = rotate(vpos * d.size.xyz, d.pos.w, d.size.w, d.rot.x) + d.pos.xyz;
  let carve = deformAt(world.x, world.z);
  world.y -= min(carve, du.fx.w);`).replace("out.bump = d.extra.x;",`out.bump = d.extra.x;
  out.carve = carve;`).replace("let duv1 = dpdx(in.uv); let duv2 = dpdy(in.uv);",`let duv1 = dpdx(in.uv); let duv2 = dpdy(in.uv);
  if (du.pcut.w > 0.5 && distance(in.world.xz, du.pcut.xy) < du.pcut.z) { discard; }
  let foot = (length(dp1.xz) + length(dp2.xz)) * 0.5;
  let carveF = (deformAt(in.world.x, in.world.z)
    + deformAt(in.world.x + dp1.x * 0.5, in.world.z + dp1.z * 0.5)
    + deformAt(in.world.x - dp1.x * 0.5, in.world.z - dp1.z * 0.5)
    + deformAt(in.world.x + dp2.x * 0.5, in.world.z + dp2.z * 0.5)
    + deformAt(in.world.x - dp2.x * 0.5, in.world.z - dp2.z * 0.5)) * 0.2;
  let te = max(max(du.fx.z, 1e-3), foot * 0.75);
  let dcx = deformAt(in.world.x + te, in.world.z) - deformAt(in.world.x - te, in.world.z);
  let dcz = deformAt(in.world.x, in.world.z + te) - deformAt(in.world.x, in.world.z - te);
  n = normalize(n + vec3f(dcx, 0.0, dcz) * (du.under.w / (2.0 * te)));
  let lodT = clamp(foot / (max(du.fx.z, 1e-3) * 3.0), 0.0, 1.0);
  let trench = clamp(carveF / max(du.fx.y, 1e-4), 0.0, 1.0);
  let tmix = smoothstep(mix(0.3, 0.02, lodT), mix(0.85, 0.3, lodT), trench);`).replace("let albedo = in.color.rgb * t.rgb;","let albedo = mix(in.color.rgb * t.rgb, du.under.rgb * (1.0 - 0.3 * trench), tmix * 0.95);").replace("  rgb += albedo * in.mr.z;",`  if (du.fx.x > 0.0) {
    let sp = in.world.xz * 7.0;
    let cell = floor(sp);
    let hs = fract(sin(dot(cell, vec2f(127.1, 311.7))) * 43758.547);
    let pnt = cell + vec2f(hs, fract(hs * 91.17));
    let hv = normalize(v - u.lightDir.xyz);
    let fac = pow(max(dot(n, hv), 0.0), 6.0);
    let gl = smoothstep(0.16, 0.02, length(sp - pnt)) * step(0.6, fract(hs * 13.7)) * fac;
    rgb += u.sunCol.rgb * u.sunCol.w * gl * du.fx.x * 2.2 * (1.0 - trench);
  }
  rgb += albedo * in.mr.z;`)}function Dc(t,e,s){return"@group("+s+") @binding("+e+`) var<storage, read> palettes: array<mat4x4f>;
@group(`+s+") @binding("+(e+1)+`) var<storage, read> paletteBase: array<u32>;
`+t.replace("@location(2) vuv: vec2f, @builtin(instance_index) ii: u32)","@location(2) vuv: vec2f, @location(3) vjoints: vec4u, @location(4) vweights: vec4f, @builtin(instance_index) ii: u32)").replace("let d = inst[ii];",`let d = inst[ii];
  let pb = paletteBase[ii];
  var sp3 = vec3f(0.0);
  var sn3 = vec3f(0.0);
  for (var k = 0u; k < 4u; k = k + 1u) {
    let wgt = vweights[k];
    if (wgt > 0.0) {
      let pm = palettes[pb + vjoints[k]];
      sp3 = sp3 + wgt * (pm * vec4f(vpos, 1.0)).xyz;
      sn3 = sn3 + wgt * (mat3x3f(pm[0].xyz, pm[1].xyz, pm[2].xyz) * vnorm);
    }
  }
  let vposS = sp3;
  let vnormS = normalize(sn3);
`).replace("rotate(vpos * d.size.xyz","rotate(vposS * d.size.xyz").replace("rotate(vnorm, d.pos.w","rotate(vnormS, d.pos.w")}function Pa(t,e,s,i,a=!1){if(!a&&Math.max(t,e)>i.max||s<-.5||s>=i.fade)return null;let r=Math.max(0,s)/i.fade,o=.6*(1-.3*r);return{rx:t*o,rz:e*o,alpha:i.alpha*(1-r)}}function oh(t,e,s,i,a=0){let r=i??new Float32Array(e*4),o=t.length,n=new Float64Array(o);for(let h=1;h<o;h++){let f=t[h-1],u=t[h];n[h]=n[h-1]+Math.hypot(u.x-f.x,u.y-f.y,u.z-f.z)}let l=o?n[o-1]:0,c=o-1;for(let h=0;h<e;h++){let f=l*(1-h/(e-1));for(;c>0&&n[c-1]>=f;)c--;let u=Math.max(0,c-1),p=n[c]-n[u],d=p>0?(n[c]-f)/p:0,m=t[c],v=t[u],g=a+h*4;r[g]=m.x+(v.x-m.x)*d,r[g+1]=m.y+(v.y-m.y)*d,r[g+2]=m.z+(v.z-m.z)*d;let y=m.age+(v.age-m.age)*d;r[g+3]=Math.max(0,Math.min(1,1-y/s))}return r}function O0(t,e,s){let i=Math.min(1,Math.max(0,s))*(e-1),a=Math.min(Math.floor(i),e-1),r=i-Math.floor(i),o=Math.max(a,1)-1,n=Math.min(a+1,e-1),l=Math.min(a+2,e-1),c=[0,0,0,0];for(let h=0;h<4;h++){let f=t[o*4+h],u=t[a*4+h],p=t[n*4+h],d=t[l*4+h];c[h]=.5*(2*u+(p-f)*r+(2*f-5*u+4*p-d)*r*r+(3*u-3*p+d-f)*r**3)}return c}function W0(t){return`
struct RU {
  sun: vec4f,     // sun uv (0..1), intensity, decay
  info: vec4f,    // halfW, halfH, fullW, fullH
  color: vec4f,   // sun rgb + aspect
}
@group(0) @binding(0) var<uniform> ru: RU;
@group(0) @binding(1) ${t?"var depthTex: texture_depth_multisampled_2d;":"var depthTex: texture_depth_2d;"}

struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var out: VSOut;
  out.pos = vec4f(p[vi], 0.0, 1.0);
  out.uv = vec2f(p[vi].x * 0.5 + 0.5, 0.5 - p[vi].y * 0.5);
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let sunUV = ru.sun.xy;
  // March from THIS pixel toward the sun. THE MASK IS THE SUN REGION, not
  // "any sky": a sample only pours in light if it is sky AND near the sun
  // \u2014 that is what turns a diffuse wash into defined BEAMS radiating
  // through the gaps in a silhouette (the first cut accumulated all sky
  // along the path and vanished into the already-bright horizon).
  let STEPS = 28.0;
  let delta = (sunUV - in.uv) / STEPS;
  var p = in.uv;
  var acc = 0.0;
  var w = 1.0;
  var norm = 0.0;
  for (var i = 0; i < 28; i = i + 1) {
    p += delta;
    let px = vec2i(clamp(p, vec2f(0.0), vec2f(0.9999)) * ru.info.zw);
    let d = textureLoad(depthTex, px, 0);
    let sd = length((p - sunUV) * vec2f(ru.color.w, 1.0));
    acc += step(0.99995, d) * smoothstep(0.42, 0.05, sd) * w;
    norm += w;
    w *= ru.sun.w;
  }
  // Radial falloff: shafts live NEAR the sun, not across the whole frame.
  let dist = length((in.uv - sunUV) * vec2f(ru.color.w, 1.0));
  let fall = smoothstep(1.05, 0.12, dist);
  return vec4f(acc / max(norm, 1e-4) * ru.sun.z * fall, 0.0, 0.0, 1.0);
}
`}var h0,u0,d0,Oc,N,Ea,Nc,y0,Hc,x0,qc,b0,Lc,w0,T0,za,Yc,Aa,jc,$c,Kc,_o,Zc,Jc,A0,Fc,Si,_0,Je,R0,Ro,Qc,th,C0,F0,Bc,yt,Mi,eh,D0,Ta,Ao,Sa,B0,I0,sh,ih,Ei,G0,ah,Pi,V0,rh,Co,zi,U0,nh,N0,Ic,X0,H0,ko,q0,Lo,Gc,ch=te(()=>{"use strict";ne();Ts();$i();Po();h0=8,u0={accel:1,drag:2,curl:3,attract:4,vortex:5,orbit:6};d0=.25;Oc=12,N={spawn:0,origin:4,dir:8,box:12,motion:16,shape:20,look:24,look2:28,uv:32,hit:36,softp:40,screen:44,flut:48,wrapv:52,forces:56,prevVP:120,prevInv:136,ramp:152},Ea=184,Nc=`
struct EU {
  spawn: vec4f,     // spawn0, spawnN, seed, dt
  origin: vec4f,    // x, y, z, spawnRadius
  dir: vec4f,       // dir xyz (zero = omni), spread
  box: vec4f,       // box w/h/d, ring radius
  motion: vec4f,    // speed, speedVar, life, lifeVar
  shape: vec4f,     // size, sizeVar, spin, capacity
  look: vec4f,      // endSize, fade, alpha, twinkle
  look2: vec4f,     // add, soft, stretch, rampMode (0 solid / 1 life / 2 palette)
  uv: vec4f,        // atlas frame rect
  hit: vec4f,       // collideMode (0 off / 1 bounce / 2 kill), bounce, friction, thickness
  softp: vec4f,     // softFade, time, projA, projB (viewDist = projB / (projA + depth))
  screen: vec4f,    // depthW, depthH, forceCount, frameMode
  flut: vec4f,      // flutter, flutterFreq, tumble, tumbleSpeed
  wrapv: vec4f,     // wrap extents w/h/d (0 = that axis unwrapped), on flag
  forces: array<vec4f, 16>,
  prevVP: mat4x4f,
  prevInv: mat4x4f,
  ramp: array<vec4f, 8>,
}
struct P {
  pos: vec4f,       // xyz + age
  vel: vec4f,       // xyz + life (0 = never lived)
  ext: vec4f,       // size, seed, spin, restAge (0 = live; else the age it came to rest)
}
fn pcg(v: u32) -> u32 {
  let state = v * 747796405u + 2891336453u;
  let word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}
fn rand01(h: u32) -> f32 {
  return f32(h) * 2.3283064365386963e-10;
}
`,y0=`
fn latticeHash(x: i32, y: i32, z: i32, seed: u32) -> u32 {
  let h = (bitcast<u32>(x) * 1597334677u) ^ (bitcast<u32>(y) * 3812015801u) ^ (bitcast<u32>(z) * 2798796415u) ^ seed;
  return pcg(h);
}
fn vnoise3(p: vec3f, seed: u32) -> f32 {
  let i = vec3i(floor(p));
  let f = p - floor(p);
  let u = f * f * (3.0 - 2.0 * f);
  let c000 = rand01(latticeHash(i.x, i.y, i.z, seed));
  let c100 = rand01(latticeHash(i.x + 1, i.y, i.z, seed));
  let c010 = rand01(latticeHash(i.x, i.y + 1, i.z, seed));
  let c110 = rand01(latticeHash(i.x + 1, i.y + 1, i.z, seed));
  let c001 = rand01(latticeHash(i.x, i.y, i.z + 1, seed));
  let c101 = rand01(latticeHash(i.x + 1, i.y, i.z + 1, seed));
  let c011 = rand01(latticeHash(i.x, i.y + 1, i.z + 1, seed));
  let c111 = rand01(latticeHash(i.x + 1, i.y + 1, i.z + 1, seed));
  let x00 = mix(c000, c100, u.x);
  let x10 = mix(c010, c110, u.x);
  let x01 = mix(c001, c101, u.x);
  let x11 = mix(c011, c111, u.x);
  return mix(mix(x00, x10, u.y), mix(x01, x11, u.y), u.z);
}
fn curl3(p: vec3f, seed: u32) -> vec3f {
  let e = 0.25;
  let k = 1.0 / (2.0 * e);
  let dzy = (vnoise3(p + vec3f(0.0, e, 0.0), seed + 71u) - vnoise3(p - vec3f(0.0, e, 0.0), seed + 71u)) * k;
  let dyz = (vnoise3(p + vec3f(0.0, 0.0, e), seed + 37u) - vnoise3(p - vec3f(0.0, 0.0, e), seed + 37u)) * k;
  let dxz = (vnoise3(p + vec3f(0.0, 0.0, e), seed + 11u) - vnoise3(p - vec3f(0.0, 0.0, e), seed + 11u)) * k;
  let dzx = (vnoise3(p + vec3f(e, 0.0, 0.0), seed + 71u) - vnoise3(p - vec3f(e, 0.0, 0.0), seed + 71u)) * k;
  let dyx = (vnoise3(p + vec3f(e, 0.0, 0.0), seed + 37u) - vnoise3(p - vec3f(e, 0.0, 0.0), seed + 37u)) * k;
  let dxy = (vnoise3(p + vec3f(0.0, e, 0.0), seed + 11u) - vnoise3(p - vec3f(0.0, e, 0.0), seed + 11u)) * k;
  return vec3f(dzy - dyz, dxz - dzx, dyx - dxy);
}
`;Hc=class{x;y;z;rate;opts;capacity;alive=0;dead=!1;cursor=0;acc=0;burstN=0;res=null;seedCounter=Math.random()*4294967295>>>0;constructor(t){this.opts=t,this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.rate=t.rate??0,this.capacity=Math.max(64,Math.min(1<<21,Math.ceil(t.capacity??65536)))}burst(t){this.burstN+=Math.max(0,t)}kill(){this.dead=!0}},x0=64,qc=class{format;sampleCount;filter;emitters=[];device;computePipeline;resetPipeline;renderPipeline;computeLayout;renderLayout;sampler;uniformScratch=new Float32Array(Ea);depthTex=null;depthView=null;pendingMaps=[];constructor(t,e,s,i){this.format=e,this.sampleCount=s,this.filter=i,this.rebuild(t)}get list(){return this.emitters}get count(){let t=0;for(let e of this.emitters)t+=e.alive;return t}emitter(t){let e=new Hc(t);return this.allocate(e),this.emitters.push(e),e}rebuild(t){this.device=t;let e=this.sampleCount>1;this.computeLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_COMPUTE,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}},{binding:2,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}},{binding:3,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}},{binding:4,visibility:b.STAGE_COMPUTE,texture:{sampleType:"depth",multisampled:e}}]}),this.renderLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:2,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:3,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:4,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:5,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:6,visibility:b.STAGE_FRAGMENT,texture:{sampleType:"depth",multisampled:e}}]});let s=$(t,Wc(e),"GpuParticles compute"),i=$(t,Xc(e),"GpuParticles render"),a=t.createPipelineLayout({bindGroupLayouts:[this.computeLayout]});this.computePipeline=t.createComputePipeline({layout:a,compute:{module:s,entryPoint:"cs"}}),this.resetPipeline=t.createComputePipeline({layout:a,compute:{module:s,entryPoint:"reset"}}),this.renderPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.renderLayout]}),vertex:{module:i,entryPoint:"vs"},fragment:{module:i,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-strip"},multisample:{count:this.sampleCount}}),this.sampler=t.createSampler({magFilter:this.filter,minFilter:this.filter});for(let r of this.emitters)this.allocate(r)}allocate(t){let e=this.device,s=e.createBuffer({size:t.capacity*Oc*4,usage:b.STORAGE}),i=e.createBuffer({size:t.capacity*4,usage:b.STORAGE}),a=e.createBuffer({size:32,usage:b.STORAGE|b.INDIRECT|b.COPY_DST|b.COPY_SRC});e.queue.writeBuffer(a,0,new Uint32Array([4,0,0,0,0,0,0,0])),t.res={parts:s,alive:i,args:a,uniform:e.createBuffer({size:Ea*4,usage:b.UNIFORM|b.COPY_DST}),staging:[e.createBuffer({size:32,usage:b.MAP_READ|b.COPY_DST}),e.createBuffer({size:32,usage:b.MAP_READ|b.COPY_DST})],stagingBusy:[!1,!1],computeBind:null,renderBind:null,boundDepth:null,boundTex:null},t.cursor=0,t.acc=0}release(t){let e=t.res;if(e){e.parts.destroy(),e.alive.destroy(),e.args.destroy(),e.uniform.destroy();for(let s of e.staging)s.destroy();t.res=null}}packUniform(t,e,s,i,a,r,o,n,l,c,h,f,u){let p=this.uniformScratch;p.fill(0);let d=t.opts;p[N.spawn]=i,p[N.spawn+1]=a,p[N.spawn+2]=r,p[N.spawn+3]=e,p[N.origin]=t.x,p[N.origin+1]=t.y,p[N.origin+2]=t.z,p[N.origin+3]=d.spawnRadius??0;let m=d.dir;p[N.dir]=m?.x??0,p[N.dir+1]=m?.y??0,p[N.dir+2]=m?.z??0,p[N.dir+3]=d.radial?-1:d.spread??Math.PI*2,p[N.box]=d.box?.w??0,p[N.box+1]=d.box?.h??0,p[N.box+2]=d.box?.d??0,p[N.box+3]=d.ring??0;let v=d.speed??3;p[N.motion]=v,p[N.motion+1]=d.speedVar??v*.4,p[N.motion+2]=d.life??2,p[N.motion+3]=d.lifeVar??(d.life??2)*.3;let g=d.size??.06;p[N.shape]=g,p[N.shape+1]=d.sizeVar??g*.4,p[N.shape+2]=d.spin??0,p[N.shape+3]=t.capacity,p[N.look]=typeof d.shrink=="number"?Math.max(0,d.shrink):d.shrink??!0?0:1,p[N.look+1]=typeof d.fade=="number"?Math.min(1,Math.max(0,d.fade)):d.fade??!0?1:0,p[N.look+2]=d.alpha??1,p[N.look+3]=d.twinkle??0,p[N.look2]=d.add??!0?1:0,p[N.look2+1]=d.soft??1,p[N.look2+2]=d.stretch??0,p[N.look2+3]=d.ramp?1:d.colors?2:0;let y=u.frames[d.frame!=null&&d.frame>=0?d.frame:0];y&&(p[N.uv]=y.u0,p[N.uv+1]=y.v0,p[N.uv+2]=y.u1,p[N.uv+3]=y.v1);let T=d.collide===!0?{}:d.collide||null;p[N.hit]=T&&l?T.kill?2:T.respawn?4:T.rest?3:1:0,p[N.hit+1]=T?.bounce??.5,p[N.hit+2]=T?.friction??.1,p[N.hit+3]=T?.thickness??.5,p[N.softp]=d.softFade??.25,p[N.softp+1]=s,p[N.softp+2]=h,p[N.softp+3]=f;let w=d.forces??[];if(p[N.screen]=o,p[N.screen+1]=n,p[N.screen+2]=Math.min(8,w.length),p[N.screen+3]=(d.frame!=null&&d.frame>=0?1:0)+(d.add??!0?0:2),p[N.flut]=d.flutter??0,p[N.flut+1]=d.flutterFreq??.7,p[N.flut+2]=Math.min(1,Math.max(0,d.tumble??0)),p[N.flut+3]=d.tumbleSpeed??.6,d.wrap){let P=d.wrap===!0?d.box??{}:d.wrap;p[N.wrapv]=P.w??0,p[N.wrapv+1]=P.h??0,p[N.wrapv+2]=P.d??0,p[N.wrapv+3]=1}p.set(Vc(w),N.forces),l&&p.set(l,N.prevVP),c&&p.set(c,N.prevInv);let E=d.ramp?Xe(d.ramp):d.colors?d.colors.map(P=>B(P)):[B(d.color??"#ffffff")],z=Math.min(8,E.length);for(let P=0;P<z;P++)p[N.ramp+P*4]=E[P][0],p[N.ramp+P*4+1]=E[P][1],p[N.ramp+P*4+2]=E[P][2],p[N.ramp+P*4+3]=E[P][3];return p[N.ramp+28+3]=z,p}compute(t,e,s,i,a,r,o,n,l){for(let h=this.emitters.length-1;h>=0;h--)this.emitters[h].dead&&(this.release(this.emitters[h]),this.emitters.splice(h,1));if(!this.emitters.length)return;if(this.depthTex!==i){this.depthTex=i,this.depthView=i.createView();for(let h of this.emitters)h.res&&(h.res.computeBind=null,h.res.renderBind=null)}let c=this.depthView;for(let h of this.emitters){let f=h.res;h.acc+=h.rate*e+h.burstN,h.burstN=0;let u=Math.floor(h.acc);h.acc-=u,u>h.capacity&&(u=h.capacity);let p=h.cursor;h.cursor=(h.cursor+u)%h.capacity,h.seedCounter=h.seedCounter+1>>>0;let d=this.packUniform(h,e,s,p,u,Qe(h.seedCounter),i.width,i.height,a,r,o,n,l);this.device.queue.writeBuffer(f.uniform,0,d.buffer,0,Ea*4),(!f.computeBind||f.boundDepth!==c)&&(f.computeBind=this.device.createBindGroup({layout:this.computeLayout,entries:[{binding:0,resource:{buffer:f.uniform}},{binding:1,resource:{buffer:f.parts}},{binding:2,resource:{buffer:f.alive}},{binding:3,resource:{buffer:f.args}},{binding:4,resource:c}]}),f.boundDepth=c,f.renderBind=null);let m=f.stagingBusy[0]?f.stagingBusy[1]?-1:1:0;m>=0&&(t.copyBufferToBuffer(f.args,0,f.staging[m],0,32),f.stagingBusy[m]=!0,this.pendingMaps.push({e:h,r:f,si:m}));let v=t.beginComputePass();v.setPipeline(this.resetPipeline),v.setBindGroup(0,f.computeBind),v.dispatchWorkgroups(1),v.setPipeline(this.computePipeline),v.setBindGroup(0,f.computeBind),v.dispatchWorkgroups(Math.ceil(h.capacity/x0)),v.end()}}render(t,e,s){if(!this.emitters.length||!s)return;let i=!1;for(let a of this.emitters){let r=a.res;r.boundDepth&&((!r.renderBind||r.boundTex!==s)&&(r.renderBind=this.device.createBindGroup({layout:this.renderLayout,entries:[{binding:0,resource:{buffer:e}},{binding:1,resource:{buffer:r.uniform}},{binding:2,resource:{buffer:r.parts}},{binding:3,resource:{buffer:r.alive}},{binding:4,resource:this.sampler},{binding:5,resource:s},{binding:6,resource:r.boundDepth}]}),r.boundTex=s),i||(t.setPipeline(this.renderPipeline),i=!0),t.setBindGroup(0,r.renderBind),t.drawIndirect(r.args,0))}}afterSubmit(){for(let t of this.pendingMaps){let e=t.r.staging[t.si];e.mapAsync(1).then(()=>{t.e.alive=new Uint32Array(e.getMappedRange())[4],e.unmap(),t.r.stagingBusy[t.si]=!1}).catch(()=>{t.r.stagingBusy[t.si]=!1})}this.pendingMaps.length=0}clear(){for(let t of this.emitters)this.release(t),t.dead=!0;this.emitters=[]}},b0={P_FLOATS:Oc,EU_TOTAL:Ea,offsets:N},Lc=12,w0=4,T0=10,za=64,Yc=`
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,
  lightDir: vec4f,
  right: vec4f,
  up: vec4f,
  ambSky: vec4f,
  ambGround: vec4f,
  sunCol: vec4f,
}
struct LU {
  view: mat4x4f,
  shadowVP: mat4x4f,
  params: vec4f,
  grid: vec4f,
  proj: vec4f,
  shadow: vec4f,
}
@group(1) @binding(0) var<uniform> lu: LU;
@group(1) @binding(1) var<storage, read> lights: array<vec4f>;
@group(1) @binding(2) var<storage, read> clusters: array<u32>;
@group(1) @binding(3) var shadowMap: texture_depth_2d;
@group(1) @binding(4) var shadowSamp: sampler_comparison;

fn pbrDirect(nrm: vec3f, v: vec3f, l: vec3f, albedo: vec3f, metallic: f32, rough: f32, radiance: vec3f) -> vec3f {
  let h = normalize(v + l);
  let NL = max(dot(nrm, l), 0.0);
  let NV = max(dot(nrm, v), 1e-4);
  let NH = max(dot(nrm, h), 0.0);
  let VH = max(dot(v, h), 0.0);
  let a2 = rough * rough * rough * rough;
  let dd2 = NH * NH * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159 * dd2 * dd2);
  let kk = (rough + 1.0) * (rough + 1.0) / 8.0;
  let G = (NV / (NV * (1.0 - kk) + kk)) * (NL / (NL * (1.0 - kk) + kk));
  let F0 = mix(vec3f(0.04), albedo, metallic);
  let F = F0 + (1.0 - F0) * pow(1.0 - VH, 5.0);
  let spec = D * G * F / (4.0 * NV * NL + 1e-4);
  let kd = (vec3f(1.0) - F) * (1.0 - metallic);
  return (kd * albedo / 3.14159 + spec) * NL * radiance;
}
const POISSON8 = array<vec2f, 8>(
  vec2f(-0.326, -0.406), vec2f(-0.840, -0.074), vec2f(-0.696, 0.457), vec2f(-0.203, 0.621),
  vec2f(0.962, -0.195), vec2f(0.473, -0.480), vec2f(0.519, 0.767), vec2f(0.185, -0.893),
);
fn shadowFactor(world: vec3f, nrm: vec3f) -> f32 {
  let NL = max(dot(nrm, -u.lightDir.xyz), 0.0);
  let slope = sqrt(max(1.0 - NL * NL, 0.0)) / max(NL, 0.15);
  let off = lu.shadow.w * min(1.0 + slope, 6.0);
  let sc = lu.shadowVP * vec4f(world + nrm * off, 1.0);
  let ndc = sc.xyz / sc.w;
  if (abs(ndc.x) >= 1.0 || abs(ndc.y) >= 1.0 || ndc.z <= 0.0 || ndc.z >= 1.0) { return 1.0; }
  let uv = vec2f(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  let refZ = ndc.z - lu.shadow.y;
  let hh = fract(sin(dot(world, vec3f(12.9898, 78.233, 37.719))) * 43758.547);
  let ca = cos(hh * 6.28318); let sa = sin(hh * 6.28318);
  var sum = textureSampleCompareLevel(shadowMap, shadowSamp, uv, refZ);
  for (var i = 0; i < 8; i = i + 1) {
    let p = POISSON8[i] * (lu.shadow.z * 2.5);
    let r = vec2f(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
    sum += textureSampleCompareLevel(shadowMap, shadowSamp, uv + r, refZ);
  }
  return sum / 9.0;
}
`,Aa=`
struct GU {
  viewProj: mat4x4f,
  camPos: vec4f,      // xyz + time
  win: vec4f,         // spacing, cells, halfSpan, baseY
  terr: vec4f,        // terrainSize, terrainRes, groundTint, unused
  wind: vec4f,        // dirX, dirZ, strength, unused
  blade: vec4f,       // baseHeight, width, cardWidth, cardHeight
  tint: vec4f,        // grass green rgb + unused
  far: vec4f,         // farSpacing, farCells, farHalfSpan, innerFade
  view: vec4f,        // fwdX, fwdZ, viewBias, fanCos  (fan window; fanCos<=-1 = disc)
  veg: vec4f,         // frameCount, flowerFrames, flowerAmount, dryness
}
`,jc=`
fn hash2(p: vec2f) -> vec2f {
  let k = fract(sin(vec2f(dot(p, vec2f(127.1, 311.7)), dot(p, vec2f(269.5, 183.3)))) * 43758.5453);
  return k;
}
fn rand(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(419.2, 71.9))) * 43758.5453); }
// Smooth value noise (0..1) for LOW-FREQUENCY masks \u2014 e.g. flower patches so
// blooms cluster in drifts instead of an even spray.
fn vnoise(p: vec2f) -> f32 {
  let i = floor(p); let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let a = rand(i); let b = rand(i + vec2f(1.0, 0.0));
  let c = rand(i + vec2f(0.0, 1.0)); let d = rand(i + vec2f(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
// Terrain height at world XZ \u2014 manual bilinear over the baked r32float
// heightfield (dim = res+1; texel i maps to world (i/res - 0.5)\xB7size).
fn groundAt(wx: f32, wz: f32) -> f32 {
  let res = g.terr.y;
  let fx = (wx / g.terr.x + 0.5) * res;
  let fz = (wz / g.terr.x + 0.5) * res;
  let hi = i32(res);
  let x0 = clamp(i32(floor(fx)), 0, hi); let x1 = min(x0 + 1, hi);
  let z0 = clamp(i32(floor(fz)), 0, hi); let z1 = min(z0 + 1, hi);
  let tx = fract(fx); let tz = fract(fz);
  let a = textureLoad(heightTex, vec2i(x0, z0), 0).r;
  let b = textureLoad(heightTex, vec2i(x1, z0), 0).r;
  let c = textureLoad(heightTex, vec2i(x0, z1), 0).r;
  let d = textureLoad(heightTex, vec2i(x1, z1), 0).r;
  return mix(mix(a, b, tx), mix(c, d, tx), tz);
}
`,$c=`
struct Args { vtx: u32, inst: atomic<u32>, firstV: u32, firstI: u32 }
@group(0) @binding(0) var<uniform> g: GU;
@group(0) @binding(2) var<storage, read_write> args: Args;
@group(0) @binding(3) var heightTex: texture_2d<f32>;
@group(0) @binding(4) var colormap: texture_2d<f32>;
@group(0) @binding(5) var samp: sampler;
`;Kc=class{field;colormapView;sampler;format;sampleCount;lightsLayout;device;computePipeline;renderPipeline;uniformBuf;bladeBuf;showBlades=!0;showCards=!0;argsBuf;heightTex;computeBind;renderBind;computeLayout;renderLayout;cardComputePipeline;cardRenderPipeline;cardBuf;cardArgs;cardTex;cardComputeBind;cardRenderBind;cardRenderLayout;span;cells;capacity;height;width;windDir;windStr;dynamic;groundTint;viewBias;fanCos;green;farSpan;farCells;cardCap;cardW;cardH;flowerCount;cardFrames=1;flowerAmount=0;dryness=0;uni=new Float32Array(52);constructor(t,e,s,i,a,r,o={}){this.field=t,this.colormapView=e,this.sampler=s,this.format=i,this.sampleCount=a,this.lightsLayout=r,this.span=o.span??44,this.cells=o.cells??320,this.capacity=this.cells*this.cells,this.dynamic=o.dynamic??.5,this.height=o.height??1.1,this.width=o.width??.03,this.windDir=o.windDir??.6,this.windStr=o.wind??.25,this.groundTint=o.groundTint??.3;let n=B(o.color??"#6db544");this.green=[n[0],n[1],n[2]],this.farSpan=o.farSpan??360,this.farCells=o.farCells??300,this.cardCap=this.farCells*this.farCells,this.cardW=o.cardWidth??.7,this.cardH=o.cardHeight??this.height,this.flowerCount=Math.max(0,Math.round(o.flowers??0)),this.viewBias=o.viewBias??0;let l=o.fanAngle??360;this.fanCos=l>=360?-2:Math.cos(l*.5*Math.PI/180)}setColormap(t){this.colormapView=t}rebuild(t,e){this.device=t,e&&(this.lightsLayout=e);let s=this.field.res+1;this.heightTex=t.createTexture({size:{width:s,height:s},format:"r32float",usage:b.TEXTURE_BINDING|2}),t.queue.writeTexture({texture:this.heightTex},this.field.heights,{bytesPerRow:s*4},{width:s,height:s}),this.cardTex=this.makeCardTexture(t),this.uniformBuf=t.createBuffer({size:this.uni.byteLength,usage:b.UNIFORM|b.COPY_DST}),this.bladeBuf=t.createBuffer({size:this.capacity*Lc*4,usage:b.STORAGE}),this.argsBuf=t.createBuffer({size:16,usage:b.STORAGE|b.INDIRECT|b.COPY_DST}),t.queue.writeBuffer(this.argsBuf,0,new Uint32Array([T0,0,0,0])),this.cardBuf=t.createBuffer({size:this.cardCap*Lc*4,usage:b.STORAGE}),this.cardArgs=t.createBuffer({size:16,usage:b.STORAGE|b.INDIRECT|b.COPY_DST}),t.queue.writeBuffer(this.cardArgs,0,new Uint32Array([4,0,0,0])),this.computeLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_COMPUTE,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}},{binding:2,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}},{binding:3,visibility:b.STAGE_COMPUTE,texture:{sampleType:"unfilterable-float"}},{binding:4,visibility:b.STAGE_COMPUTE,texture:{}},{binding:5,visibility:b.STAGE_COMPUTE,sampler:{}}]}),this.renderLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:2,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]}),this.cardRenderLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:2,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{viewDimension:"2d-array"}},{binding:4,visibility:b.STAGE_FRAGMENT,sampler:{}}]}),this.computePipeline=t.createComputePipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.computeLayout]}),compute:{module:$(t,S0(),"Grass3d blade compute"),entryPoint:"cs"}}),this.cardComputePipeline=t.createComputePipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.computeLayout]}),compute:{module:$(t,M0(),"Grass3d card compute"),entryPoint:"csCards"}});let i=$(t,E0(),"Grass3d render");this.renderPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.renderLayout,this.lightsLayout]}),vertex:{module:i,entryPoint:"vs"},fragment:{module:i,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-strip",cullMode:"none"},multisample:{count:this.sampleCount}});let a=$(t,P0(),"Grass3d card render");this.cardRenderPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.cardRenderLayout,this.lightsLayout]}),vertex:{module:a,entryPoint:"vs"},fragment:{module:a,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-strip",cullMode:"none"},multisample:{count:this.sampleCount}}),this.computeBind=t.createBindGroup({layout:this.computeLayout,entries:[{binding:0,resource:{buffer:this.uniformBuf}},{binding:1,resource:{buffer:this.bladeBuf}},{binding:2,resource:{buffer:this.argsBuf}},{binding:3,resource:this.heightTex.createView()},{binding:4,resource:this.colormapView},{binding:5,resource:this.sampler}]}),this.cardComputeBind=t.createBindGroup({layout:this.computeLayout,entries:[{binding:0,resource:{buffer:this.uniformBuf}},{binding:1,resource:{buffer:this.cardBuf}},{binding:2,resource:{buffer:this.cardArgs}},{binding:3,resource:this.heightTex.createView()},{binding:4,resource:this.colormapView},{binding:5,resource:this.sampler}]}),this.worldUniforms&&this.buildRenderBind()}makeCardTexture(t){let s=(a,r,o=1234.5)=>{let n=document.createElement("canvas");n.width=n.height=256;let l=n.getContext("2d");l.clearRect(0,0,256,256);let c=o;a(l,()=>(c=(c*16807+7)%2147483647,c%1e4/1e4));let f=l.getImageData(0,0,256,256).data;for(let u=0;u<f.length;u+=4){let p=f[u+3]/255;f[u]=f[u]*p+r[0]*(1-p),f[u+1]=f[u+1]*p+r[1]*(1-p),f[u+2]=f[u+2]*p+r[2]*(1-p)}return new Uint8Array(f.buffer.slice(0))},i=[s((a,r)=>this.drawGrassClump(a,256,r),[46,92,38])];for(let a=0;a<this.flowerCount;a++)i.push(s((r,o)=>this.drawFlowerClump(r,256,o,a),[46,92,38],811.3+a*131.7));return this.cardFrames=i.length,this.makeArrayTexture(t,i,256)}drawGrassClump(t,e,s){for(let a=0;a<17;a++){let r=(.1+s()*.8)*e,o=(.02+s()*.35)*e,n=(.018+s()*.028)*e,l=(s()-.5)*.3*e,c=t.createLinearGradient(0,e,0,o),h=.55+s()*.3;c.addColorStop(0,`rgba(${34*h|0}, ${70*h|0}, ${28*h|0}, 1)`),c.addColorStop(1,`rgba(${120*h|0}, ${180*h|0}, ${70*h|0}, 1)`),t.fillStyle=c,t.beginPath(),t.moveTo(r-n,e),t.lineTo(r+n,e),t.quadraticCurveTo(r+l*.5,(e+o)*.5,r+l,o),t.closePath(),t.fill()}}drawFlowerClump(t,e,s,i){for(let n=0;n<8;n++){let l=(.12+s()*.76)*e,c=(.28+s()*.32)*e,h=(.014+s()*.02)*e,f=(s()-.5)*.24*e,u=.5+s()*.25;t.fillStyle=`rgba(${40*u|0}, ${86*u|0}, ${34*u|0}, 1)`,t.beginPath(),t.moveTo(l-h,e),t.lineTo(l+h,e),t.quadraticCurveTo(l+f*.5,(e+c)*.5,l+f,c),t.closePath(),t.fill()}let a=[{petal:[214,42,34],centre:[30,18,12],petals:5,r:.11},{petal:[244,244,232],centre:[240,198,44],petals:12,r:.085},{petal:[78,96,214],centre:[40,40,70],petals:8,r:.075},{petal:[248,208,44],centre:[200,150,24],petals:8,r:.09},{petal:[226,118,176],centre:[230,220,90],petals:6,r:.09},{petal:[178,96,214],centre:[236,214,80],petals:7,r:.08}],r=a[i%a.length],o=3+(s()*4|0);for(let n=0;n<o;n++){let l=(.2+s()*.6)*e,c=(.08+s()*.34)*e,h=r.r*e*(.8+s()*.5);t.strokeStyle="rgba(46, 96, 40, 1)",t.lineWidth=.012*e,t.beginPath(),t.moveTo(l+(s()-.5)*.06*e,e),t.quadraticCurveTo(l,(c+e)*.5,l,c),t.stroke(),t.fillStyle=`rgb(${r.petal[0]}, ${r.petal[1]}, ${r.petal[2]})`;for(let f=0;f<r.petals;f++){let u=f/r.petals*Math.PI*2+s()*.2;t.save(),t.translate(l,c),t.rotate(u),t.beginPath(),t.ellipse(0,-h*.72,h*.34,h*.72,0,0,Math.PI*2),t.fill(),t.restore()}t.fillStyle=`rgb(${r.centre[0]}, ${r.centre[1]}, ${r.centre[2]})`,t.beginPath(),t.arc(l,c,h*.42,0,Math.PI*2),t.fill()}}makeArrayTexture(t,e,s){let i=Math.floor(Math.log2(s))+1,a=t.createTexture({size:{width:s,height:s,depthOrArrayLayers:e.length},format:"rgba8unorm-srgb",mipLevelCount:i,usage:b.TEXTURE_BINDING|2});return e.forEach((r,o)=>{t.queue.writeTexture({texture:a,mipLevel:0,origin:{x:0,y:0,z:o}},r,{bytesPerRow:s*4,rowsPerImage:s},{width:s,height:s});let n=r,l=s;for(let c=1;c<i;c++){let h=Math.max(1,l>>1),f=new Uint8Array(h*h*4);for(let u=0;u<h;u++)for(let p=0;p<h;p++){let d=p*2,m=u*2;for(let v=0;v<4;v++){let g=(y,T)=>n[(Math.min(y,l-1)*l+Math.min(T,l-1))*4+v];f[(u*h+p)*4+v]=g(m,d)+g(m,d+1)+g(m+1,d)+g(m+1,d+1)+2>>2}}t.queue.writeTexture({texture:a,mipLevel:c,origin:{x:0,y:0,z:o}},f,{bytesPerRow:h*4,rowsPerImage:h},{width:h,height:h}),n=f,l=h}}),a}buildRenderBind(){this.renderBind=this.device.createBindGroup({layout:this.renderLayout,entries:[{binding:0,resource:{buffer:this.worldUniforms}},{binding:1,resource:{buffer:this.uniformBuf}},{binding:2,resource:{buffer:this.bladeBuf}}]}),this.cardRenderBind=this.device.createBindGroup({layout:this.cardRenderLayout,entries:[{binding:0,resource:{buffer:this.worldUniforms}},{binding:1,resource:{buffer:this.uniformBuf}},{binding:2,resource:{buffer:this.cardBuf}},{binding:3,resource:this.cardTex.createView({dimension:"2d-array"})},{binding:4,resource:this.sampler}]})}worldUniforms=null;setWorldUniforms(t){this.worldUniforms===t&&this.renderBind||(this.worldUniforms=t,this.device&&this.buildRenderBind())}compute(t,e,s,i,a,r,o=0,n=0){let l=this.uni;for(let f=0;f<16;f++)l[f]=e[f];l[16]=s,l[17]=i,l[18]=a,l[19]=r,l[20]=this.span/this.cells,l[21]=this.cells,l[22]=this.span*.5,l[23]=this.field.baseY,l[24]=this.field.size,l[25]=this.field.res,l[26]=this.groundTint,l[27]=this.dynamic,l[28]=Math.sin(this.windDir),l[29]=Math.cos(this.windDir),l[30]=this.windStr,l[31]=0,l[32]=this.height,l[33]=this.width,l[34]=this.cardW,l[35]=this.cardH,l[36]=this.green[0],l[37]=this.green[1],l[38]=this.green[2],l[39]=0,l[40]=this.farSpan/this.farCells,l[41]=this.farCells,l[42]=this.farSpan*.5,l[43]=this.span*.5;let c=Math.hypot(o,n)||1;l[44]=o/c,l[45]=n/c,l[46]=this.viewBias,l[47]=this.fanCos,l[48]=this.cardFrames,l[49]=this.flowerCount,l[50]=this.flowerAmount,l[51]=this.dryness,this.device.queue.writeBuffer(this.uniformBuf,0,l.buffer,0,l.byteLength),t.clearBuffer(this.argsBuf,4,4),t.clearBuffer(this.cardArgs,4,4);let h=t.beginComputePass();h.setPipeline(this.computePipeline),h.setBindGroup(0,this.computeBind),h.dispatchWorkgroups(Math.ceil(this.capacity/za)),h.setPipeline(this.cardComputePipeline),h.setBindGroup(0,this.cardComputeBind),h.dispatchWorkgroups(Math.ceil(this.cardCap/za)),h.end()}render(t,e){this.renderBind&&(this.showCards&&(t.setPipeline(this.cardRenderPipeline),t.setBindGroup(0,this.cardRenderBind),t.setBindGroup(1,e),t.drawIndirect(this.cardArgs,0)),this.showBlades&&(t.setPipeline(this.renderPipeline),t.setBindGroup(0,this.renderBind),t.setBindGroup(1,e),t.drawIndirect(this.argsBuf,0)))}destroy(){this.uniformBuf?.destroy(),this.bladeBuf?.destroy(),this.argsBuf?.destroy(),this.cardBuf?.destroy(),this.cardArgs?.destroy(),this.cardTex?.destroy(),this.heightTex?.destroy()}},_o=8;Zc=class{format;sampleCount;msDepth;device;pipeline;layout;buf;bind=null;depthView=null;data=new Float32Array(12);visible=!1;constructor(t,e,s,i){this.format=e,this.sampleCount=s,this.msDepth=i,this.rebuild(t)}rebuild(t){this.device=t,this.bind=null,this.depthView=null,this.buf=t.createBuffer({size:this.data.byteLength,usage:b.UNIFORM|b.COPY_DST});let e=$(t,z0(this.msDepth),"flare3d");this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.VERTEX,texture:{sampleType:"depth",multisampled:this.msDepth}}]}),this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"},multisample:{count:this.sampleCount}})}update(t,e,s,i,a,r,o){if(this.visible=s>.002,!this.visible)return;(o!==this.depthView||!this.bind)&&(this.depthView=o,this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.buf}},{binding:1,resource:o}]}));let n=(t*.5+.5)*a,l=(.5-e*.5)*r,c=this.data;c.set([t,e,s,0],0),c.set([a,r,n,l],4),c.set([i[0],i[1],i[2],0],8),this.device.queue.writeBuffer(this.buf,0,c)}draw(t){!this.visible||!this.bind||(t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(6,_o))}},Jc=40,A0=Jc*3,Fc=24,Si=12;_0=class{format;sampleCount;msDepth;device;pipeline;layout;ubuf;ibuf;bind=null;depthView=null;udata=new Float32Array(Fc);idata=new Float32Array(64*Si);count=0;constructor(t,e,s,i){this.format=e,this.sampleCount=s,this.msDepth=i,this.rebuild(t)}rebuild(t){this.device=t,this.bind=null,this.depthView=null,this.ubuf=t.createBuffer({size:Fc*4,usage:b.UNIFORM|b.COPY_DST}),this.ibuf=t.createBuffer({size:this.idata.byteLength,usage:b.STORAGE|b.COPY_DST});let e=$(t,k0(this.msDepth),"beam3d");this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth",multisampled:this.msDepth}}]}),this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"none"},multisample:{count:this.sampleCount}})}update(t,e,s,i,a,r,o,n,l){if(this.count=0,!t.length)return;if(t.length*Si>this.idata.length){let h=this.idata.length;for(;h<t.length*Si;)h*=2;this.idata=new Float32Array(h),this.ibuf.destroy(),this.ibuf=this.device.createBuffer({size:this.idata.byteLength,usage:b.STORAGE|b.COPY_DST}),this.bind=null}for(let h of t){let f=h.light,u=h.opts.length??f.radius,p=Math.hypot(f.dir.x,f.dir.y,f.dir.z)||1,d=u*Math.tan(Math.min(1.45,Math.max(.01,f.cone.outer))),m=h.opts.rgb,v=this.count*Si,g=this.idata;g[v]=f.x,g[v+1]=f.y,g[v+2]=f.z,g[v+3]=u,g[v+4]=f.dir.x/p,g[v+5]=f.dir.y/p,g[v+6]=f.dir.z/p,g[v+7]=d,g[v+8]=m[0],g[v+9]=m[1],g[v+10]=m[2],g[v+11]=h.opts.intensity??.6,this.count++}let c=this.udata;c.set(e,0),c[16]=s,c[17]=i,c[18]=a,c[19]=0,c[20]=r,c[21]=o,c[22]=n,c[23]=0,this.device.queue.writeBuffer(this.ubuf,0,c),this.device.queue.writeBuffer(this.ibuf,0,this.idata.buffer,0,this.count*Si*4),(l!==this.depthView||!this.bind)&&(this.depthView=l,this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.ubuf}},{binding:1,resource:{buffer:this.ibuf}},{binding:2,resource:l}]}))}draw(t){!this.count||!this.bind||(t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(A0,this.count))}},Je=class{x;y;z;w;h;d;yaw;pitch;roll;color;alpha;gloss;metallic;rough;texture;normalMap;tile;bump;emissive;grain;blob;static;paletteBase=0;parent;inputEnabled=!1;dead=!1;constructor(t={}){this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1,this.h=t.h??1,this.d=t.d??1,this.yaw=t.yaw??0,this.pitch=t.pitch??0,this.roll=t.roll??0,this.color=t.color??(t.texture!=null&&t.texture>=0?"#ffffff":"#8a93b5"),this.alpha=t.alpha??1,this.gloss=t.gloss??0,this.metallic=t.metallic??0,this.rough=t.rough??null,this.texture=t.texture??-1,this.normalMap=t.normalMap??-1,this.tile=t.tile??1,this.bump=t.bump??1,this.emissive=t.emissive??0,this.grain=0,this.blob=t.blob,this.static=t.static??!1,this.parent=t.parent??null}kill(){this.dead=!0}},R0=Je,Ro=class{x;y;z;yaw;pitch;roll;scale;parent;constructor(t={}){this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.yaw=t.yaw??0,this.pitch=t.pitch??0,this.roll=t.roll??0,this.scale=t.scale??1,this.parent=t.parent??null}lookAt(t,e,s){let i=we(this.x,this.y,this.z,t,e,s);this.yaw=i.yaw,this.pitch=i.pitch}},Qc=class{frame;x;y;z;w;h;tint;flipX;dead=!1;constructor(t){this.frame=t.frame,this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1,this.h=t.h??1,this.tint=t.tint,this.flipX=t.flipX??!1}kill(){this.dead=!0}},th=class{x;y;z;w;d;yaw;alpha;parent;dead=!1;constructor(t={}){this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1,this.d=t.d??1,this.yaw=t.yaw??0,this.alpha=t.alpha??null,this.parent=t.parent??null}kill(){this.dead=!0}},C0=`
struct CU {
  planes: array<vec4f, 12>,   // 6 camera + 6 shadow (zeroed when off)
  flags: vec4f,               // x shadowOn
}
struct GeoInfo { counts: vec4f }   // x instanceCount (per bucket)
struct Inst {
  pos: vec4f, size: vec4f, color: vec4f, rot: vec4f,
  texRect: vec4f, normRect: vec4f, extra: vec4f,
}
struct Indirect { vertexCount: u32, instanceCount: atomic<u32>, firstVertex: u32, firstInstance: u32 }
@group(0) @binding(0) var<uniform> cu: CU;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var<storage, read_write> visIdx: array<u32>;
@group(0) @binding(3) var<storage, read_write> indirect: Indirect;
@group(0) @binding(4) var<uniform> geoInfo: GeoInfo;

fn inVolume(base: u32, p: vec3f, r: f32) -> bool {
  for (var k = 0u; k < 6u; k = k + 1u) {
    let pl = cu.planes[base + k];
    if (dot(pl.xyz, p) + pl.w < -r) { return false; }
  }
  return true;
}

@compute @workgroup_size(64)
fn cs(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= u32(geoInfo.counts.x)) { return; }
  let d = inst[i];
  let r = 0.55 * length(d.size.xyz);
  var vis = inVolume(0u, d.pos.xyz, r);
  if (!vis && cu.flags.x > 0.5) { vis = inVolume(6u, d.pos.xyz, r); }
  if (vis) {
    let slot = atomicAdd(&indirect.instanceCount, 1u);
    visIdx[slot] = i;
  }
}
`;F0=`
struct U {
  viewProj: mat4x4f, camPos: vec4f, fogColor: vec4f, params: vec4f,
  lightDir: vec4f, right: vec4f, up: vec4f, ambSky: vec4f, ambGround: vec4f, sunCol: vec4f,
}
struct PU {
  region: vec4f,  // patchCx, patchCz, patchWin, cells
  win: vec4f,     // deform winCx, winCz, 1/deformWindow, deformRes
  terra: vec4f,   // terrainSize, terrainRes, cutR, maxDepth
  under: vec4f,   // exposed-under rgb, sparkle
  albedo: vec4f,  // surface roughness, berm lift, 0, sink cap
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<uniform> pu: PU;
@group(0) @binding(2) var baseTex: texture_2d<f32>;    // base heightfield (res+1)^2
@group(0) @binding(3) var deformTex: texture_2d<f32>;  // carve window
@group(0) @binding(4) var samp: sampler;
@group(0) @binding(5) var colormap: texture_2d<f32>;   // the terrain's band colormap
@group(0) @binding(6) var envTex: texture_2d<f32>;     // env equirect (IBL-lite)

// LIGHTING PARITY with the base terrain (group 1 = the shared lighting
// binds). The patch replaces the base inside its disc \u2014 ANY shading
// difference reads as a giant disc sliding over the mountain (Rich: "a
// big shadow following me"), so the sun term, shadows and env reflection
// below are copied VERBATIM from MESH_WGSL. Clustered locals are skipped
// (thin snow in the open; revisit for night scenes).
struct LU {
  view: mat4x4f,
  shadowVP: mat4x4f,
  params: vec4f,
  grid: vec4f,
  proj: vec4f,
  shadow: vec4f,
}
@group(1) @binding(0) var<uniform> lu: LU;
@group(1) @binding(1) var<storage, read> lights: array<vec4f>;
@group(1) @binding(2) var<storage, read> clusters: array<u32>;
@group(1) @binding(3) var shadowMap: texture_depth_2d;
@group(1) @binding(4) var shadowSamp: sampler_comparison;

fn pbrDirect(nrm: vec3f, v: vec3f, l: vec3f, albedo: vec3f, metallic: f32, rough: f32, radiance: vec3f) -> vec3f {
  let h = normalize(v + l);
  let NL = max(dot(nrm, l), 0.0);
  let NV = max(dot(nrm, v), 1e-4);
  let NH = max(dot(nrm, h), 0.0);
  let VH = max(dot(v, h), 0.0);
  let a2 = rough * rough * rough * rough;
  let dd2 = NH * NH * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159 * dd2 * dd2);
  let kk = (rough + 1.0) * (rough + 1.0) / 8.0;
  let G = (NV / (NV * (1.0 - kk) + kk)) * (NL / (NL * (1.0 - kk) + kk));
  let F0 = mix(vec3f(0.04), albedo, metallic);
  let F = F0 + (1.0 - F0) * pow(1.0 - VH, 5.0);
  let spec = D * G * F / (4.0 * NV * NL + 1e-4);
  let kd = (vec3f(1.0) - F) * (1.0 - metallic);
  return (kd * albedo / 3.14159 + spec) * NL * radiance;
}

const POISSON8 = array<vec2f, 8>(
  vec2f(-0.326, -0.406), vec2f(-0.840, -0.074), vec2f(-0.696, 0.457), vec2f(-0.203, 0.621),
  vec2f(0.962, -0.195), vec2f(0.473, -0.480), vec2f(0.519, 0.767), vec2f(0.185, -0.893),
);

fn shadowFactor(world: vec3f, nrm: vec3f) -> f32 {
  let NL = max(dot(nrm, -u.lightDir.xyz), 0.0);
  let slope = sqrt(max(1.0 - NL * NL, 0.0)) / max(NL, 0.15);
  let off = lu.shadow.w * min(1.0 + slope, 6.0);
  let sc = lu.shadowVP * vec4f(world + nrm * off, 1.0);
  let ndc = sc.xyz / sc.w;
  if (abs(ndc.x) >= 1.0 || abs(ndc.y) >= 1.0 || ndc.z <= 0.0 || ndc.z >= 1.0) { return 1.0; }
  let uv = vec2f(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  let refZ = ndc.z - lu.shadow.y;
  let h = fract(sin(dot(world, vec3f(12.9898, 78.233, 37.719))) * 43758.547);
  let ca = cos(h * 6.28318); let sa = sin(h * 6.28318);
  var sum = textureSampleCompareLevel(shadowMap, shadowSamp, uv, refZ);
  for (var i = 0; i < 8; i = i + 1) {
    let p = POISSON8[i] * (lu.shadow.z * 2.5);
    let r = vec2f(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
    sum += textureSampleCompareLevel(shadowMap, shadowSamp, uv + r, refZ);
  }
  return sum / 9.0;
}

// TRIANGLE-EXACT heightfield read: the same two-triangles-per-quad rule as
// Heightfield.heightAt and chunkVerts, so the patch surface lies ON the
// base mesh (not the bilinear approximation of it \u2014 mid-quad those differ,
// and that difference was part of the shimmering disc).
fn baseHeightAt(wx: f32, wz: f32) -> f32 {
  let res = pu.terra.y;
  let g = clamp(vec2f(wx / pu.terra.x + 0.5, wz / pu.terra.x + 0.5), vec2f(0.0), vec2f(1.0)) * res;
  let g0 = min(floor(g), vec2f(res - 1.0));
  let f = g - g0;
  let hi = i32(res);
  let x0 = clamp(i32(g0.x), 0, hi); let x1 = clamp(i32(g0.x) + 1, 0, hi);
  let z0 = clamp(i32(g0.y), 0, hi); let z1 = clamp(i32(g0.y) + 1, 0, hi);
  let a = textureLoad(baseTex, vec2i(x0, z0), 0).r;
  let b = textureLoad(baseTex, vec2i(x1, z0), 0).r;
  let c = textureLoad(baseTex, vec2i(x0, z1), 0).r;
  let dd = textureLoad(baseTex, vec2i(x1, z1), 0).r;
  if (f.x + f.y <= 1.0) { return a + (b - a) * f.x + (c - a) * f.y; }
  return dd + (c - dd) * (1.0 - f.x) + (b - dd) * (1.0 - f.y);
}
fn carveAt(wx: f32, wz: f32) -> f32 {
  let uu = (wx - pu.win.x) * pu.win.z + 0.5;
  let vv = (wz - pu.win.y) * pu.win.z + 0.5;
  let edge = min(min(uu, 1.0 - uu), min(vv, 1.0 - vv));
  if (edge <= 0.0) { return 0.0; }
  let g = vec2f(uu, vv) * pu.win.w - 0.5;
  let g0 = floor(g); let f = g - g0;
  let hi = i32(pu.win.w) - 1;
  let x0 = clamp(i32(g0.x), 0, hi); let x1 = clamp(i32(g0.x) + 1, 0, hi);
  let z0 = clamp(i32(g0.y), 0, hi); let z1 = clamp(i32(g0.y) + 1, 0, hi);
  let a = textureLoad(deformTex, vec2i(x0, z0), 0).r;
  let b = textureLoad(deformTex, vec2i(x1, z0), 0).r;
  let c = textureLoad(deformTex, vec2i(x0, z1), 0).r;
  let e = textureLoad(deformTex, vec2i(x1, z1), 0).r;
  return mix(mix(a, b, f.x), mix(c, e, f.x), f.y) * smoothstep(0.0, 0.06, edge);
}
// The surface: base minus the carve, plus the BERM \u2014 displaced snow piles
// into raised lips along the carve's skirt (where the stamp falls off but
// hasn't reached depth), which is the crisp SSX ridge line either side of
// the board cut. Toward the cut circle everything fades to the base
// pipeline's sink cap so a trail crossing the boundary lines up exactly.
fn surfAt(wx: f32, wz: f32) -> f32 {
  let c = carveAt(wx, wz);
  let s = c / max(pu.terra.w, 1e-4);
  let berm = pu.albedo.y * smoothstep(0.02, 0.2, s) * (1.0 - smoothstep(0.2, 0.6, s));
  let r = distance(vec2f(wx, wz), pu.region.xy) / max(pu.terra.z, 1e-3);
  let k = smoothstep(0.75, 0.98, r);
  return baseHeightAt(wx, wz) - mix(c, min(c, pu.albedo.w), k) + berm * (1.0 - k);
}

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) carve: f32,
}
@vertex
fn vs(@location(0) vpos: vec3f, @location(1) vnorm: vec3f, @location(2) vuv: vec2f) -> VSOut {
  let wx = vpos.x * pu.region.z + pu.region.x;
  let wz = vpos.z * pu.region.z + pu.region.y;
  // Analytic normal from 4 neighbours of the displaced height, ~1.5 cells
  // out \u2014 narrower than one cell flips normals cell-to-cell (sawtooth),
  // much wider blurs the narrow board cut away.
  let e = pu.region.z / pu.region.w * 1.5;
  let hL = surfAt(wx - e, wz); let hR = surfAt(wx + e, wz);
  let hD = surfAt(wx, wz - e); let hU = surfAt(wx, wz + e);
  var out: VSOut;
  let world = vec3f(wx, surfAt(wx, wz), wz);
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.world = world;
  out.normal = normalize(vec3f(hL - hR, 2.0 * e, hD - hU));
  out.carve = carveAt(wx, wz);
  return out;
}
@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  // The patch exists ONLY inside the cut disc (+ a hair of overlap \u2014 the
  // base discards r < cutR, we draw to 1.02\xB7cutR so float differences
  // between the two shaders' worlds can't open sky-cracks at the seam)
  // and never past the terrain edge (it would skirt off the island).
  let half = pu.terra.x * 0.5;
  if (abs(in.world.x) > half || abs(in.world.z) > half) { discard; }
  if (distance(in.world.xz, pu.region.xy) > pu.terra.z * 1.02) { discard; }
  let n = normalize(in.normal);
  let v = normalize(u.camPos.xyz - in.world);
  let amb = mix(u.ambGround.rgb, u.ambSky.rgb, n.y * 0.5 + 0.5) * u.fogColor.a;
  // Sample the SAME band colormap the base terrain uses (world XZ \u2192 uv), so
  // the patch is indistinguishable from the terrain beyond it \u2014 no visible
  // circle scrolling down the slope (Rich, esp. on sand).
  let cuv = vec2f(in.world.x / pu.terra.x + 0.5, in.world.z / pu.terra.x + 0.5);
  var albedo = textureSampleLevel(colormap, samp, cuv, 0.0).rgb;
  // Exposed under-layer in the deep trench (gated so the skirts stay snow).
  let trench = clamp(in.carve / max(pu.terra.w, 1e-4), 0.0, 1.0);
  let tmix = smoothstep(0.25, 0.8, trench);
  albedo = mix(albedo, pu.under.rgb * (1.0 - 0.3 * trench), tmix * 0.92);
  // Base-terrain-PARITY shading: same ambient, same shadowed PBR sun,
  // same env reflection \u2014 any difference is a visible sliding disc.
  let rough = clamp(pu.albedo.x, 0.045, 1.0);
  var sunVis = 1.0;
  if (lu.shadow.x > 0.5) { sunVis = shadowFactor(in.world, n); }
  var rgb = albedo * amb
    + pbrDirect(n, v, -u.lightDir.xyz, albedo, 0.0, rough, u.sunCol.rgb * (3.14159 * u.sunCol.w)) * sunVis;
  if (u.ambSky.w > 0.001) {
    let R = reflect(-v, n);
    let eu = atan2(R.x, R.z) / 6.28318530718 + 0.5;
    let ev = 0.5 - asin(clamp(R.y, -1.0, 1.0)) / 3.14159265;
    let mips = f32(textureNumLevels(envTex));
    let env = textureSampleLevel(envTex, samp, vec2f(eu, ev), rough * (mips - 1.0)).rgb;
    let NV = max(dot(n, v), 0.0);
    let F0amb = vec3f(0.04);
    let Fe = F0amb + (max(vec3f(1.0 - rough), F0amb) - F0amb) * pow(1.0 - NV, 5.0);
    rgb += env * Fe * u.ambSky.w * (1.0 - rough * 0.6);
  }
  // Snow sparkle: sub-texel point glints (not lit cells).
  if (pu.under.w > 0.0) {
    let sp = in.world.xz * 7.0;
    let cell = floor(sp);
    let hs = fract(sin(dot(cell, vec2f(127.1, 311.7))) * 43758.547);
    let pnt = cell + vec2f(hs, fract(hs * 91.17));
    let hv = normalize(v - u.lightDir.xyz);
    let fac = pow(max(dot(n, hv), 0.0), 6.0);
    let gl = smoothstep(0.16, 0.02, length(sp - pnt)) * step(0.6, fract(hs * 13.7)) * fac;
    rgb += u.sunCol.rgb * u.sunCol.w * gl * pu.under.w * 2.2 * (1.0 - trench);
  }
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  return vec4f(rgb, 1.0);
}
`;Bc=[{arrayStride:44,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"},{shaderLocation:3,offset:32,format:"uint16x4"},{shaderLocation:4,offset:40,format:"unorm8x4"}]}],yt=28,Mi=16,eh=`
struct PU { viewProj: mat4x4f }
struct Inst { pos: vec4f, size: vec4f, color: vec4f, rot: vec4f, texRect: vec4f, normRect: vec4f, extra: vec4f }
struct PB { base: u32, occlude: u32 }
@group(0) @binding(0) var<uniform> u: PU;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var<uniform> pb: PB;
@group(0) @binding(3) var<storage, read> enabled: array<u32>;   // 1 = pickable
fn rotate(v: vec3f, yaw: f32, pitch: f32, roll: f32) -> vec3f {
  var p = v;
  let cr = cos(roll); let sr = sin(roll);
  p = vec3f(p.x * cr - p.y * sr, p.x * sr + p.y * cr, p.z);
  let cp = cos(pitch); let sp = sin(pitch);
  p = vec3f(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
  let cy = cos(yaw); let sy = sin(yaw);
  return vec3f(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy);   // right-hand-turn yaw (increasing yaw \u2192 turn right)
}
struct VSOut { @builtin(position) pos: vec4f, @location(0) @interpolate(flat) id: u32, @location(1) @interpolate(flat) on: u32 }
@vertex fn vs(@location(0) vpos: vec3f, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let world = rotate(vpos * d.size.xyz, d.pos.w, d.size.w, d.rot.x) + d.pos.xyz;
  var o: VSOut;
  o.pos = u.viewProj * vec4f(world, 1.0);
  o.id = pb.base + ii;
  o.on = enabled[ii];
  return o;
}
// Non-pickable geometry: in OCCLUDE mode it still writes depth (so it blocks
// clicks on enabled things behind it) but reports the "no hit" sentinel; in
// SEE-THROUGH mode it discards entirely (no depth, no id) so the ray passes
// through to the nearest enabled mesh.
@fragment fn fs(@location(0) @interpolate(flat) id: u32, @location(1) @interpolate(flat) on: u32) -> @location(0) u32 {
  if (on == 0u) {
    if (pb.occlude == 0u) { discard; }
    return 0xffffffffu;
  }
  return id;
}
`,D0=(`@group(0) @binding(4) var<storage, read> visIdx: array<u32>;
`+eh).replace("let d = inst[ii];",`let k = visIdx[ii];
  let d = inst[k];`).replace("o.id = pb.base + ii;","o.id = pb.base + k;").replace("o.on = enabled[ii];","o.on = enabled[k];"),Ta=`
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,      // rgb + ambient in .a
  params: vec4f,        // fogNear, fogFar, fogOn, unused
  lightDir: vec4f,
  right: vec4f,         // camera basis (shared layout with the quad shaders)
  up: vec4f,
  ambSky: vec4f,        // hemisphere ambient: colour from ABOVE (rgb); w = env strength
  ambGround: vec4f,     // ...and from BELOW \u2014 blended by the normal's y
  sunCol: vec4f,        // direct-sun colour (rgb) x intensity (w) \u2014 day/night dims + warms it
  uwC: vec4f,           // UNDERWATER caustics: on(0/1), surfaceY(level), worldScale, speedNow
  uwC2: vec4f,          // caustic strengthNow, maxDepth, rgbSplit, downwelling sigma (green)
}
struct Inst {
  pos: vec4f,           // xyz + yaw
  size: vec4f,          // whd + pitch
  color: vec4f,
  rot: vec4f,           // roll, ground-grain strength, tileX, tileY
  texRect: vec4f,       // diffuse frame's atlas rect (white frame = untextured)
  normRect: vec4f,      // normal-map frame's atlas rect
  extra: vec4f,         // bump strength (0 = no normal map), metallic, rough, emissive
}
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) normal: vec3f,
  @location(1) world: vec3f,
  @location(2) color: vec4f,
  @location(3) mr: vec3f,           // metallic, roughness, emissive
  @location(4) uv: vec2f,           // tiled unwrap coords (fract in fs)
  @location(5) texRect: vec4f,
  @location(6) normRect: vec4f,
  @location(7) bump: f32,
  @location(9) grain: f32,          // (8 is the deform variant's carve)
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;
@group(0) @binding(4) var ntex: texture_2d<f32>;   // normal map (atlas view, a standalone image, or the 1x1 flat normal)
@group(0) @binding(5) var envTex: texture_2d<f32>; // ENV equirect, mipped (IBL-lite)
@group(0) @binding(6) var mrTex: texture_2d<f32>;  // metallicRoughness (g=rough, b=metal)

// LIGHTING 2.0 (group 1, shared with the cluster kernel \u2014 lights3d.ts):
// clustered point/spot lights in VIEW space + the directional shadow map.
struct LU {
  view: mat4x4f,
  shadowVP: mat4x4f,
  params: vec4f,      // lightCount, slices, near, far
  grid: vec4f,        // tilesX, tilesY, screenW, screenH
  proj: vec4f,        // tanHalfX, tanHalfY, 0, 0
  shadow: vec4f,      // on, biasNdc, texelUv, normalOffWorld
}
@group(1) @binding(0) var<uniform> lu: LU;
@group(1) @binding(1) var<storage, read> lights: array<vec4f>;
@group(1) @binding(2) var<storage, read> clusters: array<u32>;
@group(1) @binding(3) var shadowMap: texture_depth_2d;
@group(1) @binding(4) var shadowSamp: sampler_comparison;
@group(1) @binding(5) var causticTex: texture_2d<f32>;  // baked tileable caustic (underwater3d)
@group(1) @binding(6) var causticSamp: sampler;         // repeat + mipped
@group(1) @binding(7) var grainTex: texture_2d<f32>;    // baked ground grain (terrain3d)

// One PBR-lite direct-light evaluation (GGX + Schlick fresnel +
// Smith-Schlick geometry) \u2014 the sun and every clustered light share it.
fn pbrDirect(nrm: vec3f, v: vec3f, l: vec3f, albedo: vec3f, metallic: f32, rough: f32, radiance: vec3f) -> vec3f {
  let h = normalize(v + l);
  let NL = max(dot(nrm, l), 0.0);
  let NV = max(dot(nrm, v), 1e-4);
  let NH = max(dot(nrm, h), 0.0);
  let VH = max(dot(v, h), 0.0);
  let a2 = rough * rough * rough * rough;
  let dd2 = NH * NH * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159 * dd2 * dd2);
  let kk = (rough + 1.0) * (rough + 1.0) / 8.0;
  let G = (NV / (NV * (1.0 - kk) + kk)) * (NL / (NL * (1.0 - kk) + kk));
  let F0 = mix(vec3f(0.04), albedo, metallic);
  let F = F0 + (1.0 - F0) * pow(1.0 - VH, 5.0);
  let spec = D * G * F / (4.0 * NV * NL + 1e-4);
  let kd = (vec3f(1.0) - F) * (1.0 - metallic);
  return (kd * albedo / 3.14159 + spec) * NL * radiance;
}

const POISSON8 = array<vec2f, 8>(
  vec2f(-0.326, -0.406), vec2f(-0.840, -0.074), vec2f(-0.696, 0.457), vec2f(-0.203, 0.621),
  vec2f(0.962, -0.195), vec2f(0.473, -0.480), vec2f(0.519, 0.767), vec2f(0.185, -0.893),
);

// Dithered poisson PCF against the directional shadow map. World-space input; the
// normal offset (shadow.w = 1.5 shadow texels in world units) does the
// anti-acne work so the depth bias (shadow.y) can stay tiny enough that
// shadows stay glued to their casters at low sun. The offset is SLOPE-
// SCALED (Holbert normal-offset shadows): when the light grazes a
// surface, one shadow texel spans a long stretch of receiver depth and a
// fixed offset leaves sawtooth acne bands \u2014 the offset must grow with
// tan(angle to the light), clamped so steep walls don't push the lookup
// visibly off the surface.
fn shadowFactor(world: vec3f, nrm: vec3f) -> f32 {
  let NL = max(dot(nrm, -u.lightDir.xyz), 0.0);
  let slope = sqrt(max(1.0 - NL * NL, 0.0)) / max(NL, 0.15);
  let off = lu.shadow.w * min(1.0 + slope, 6.0);
  let sc = lu.shadowVP * vec4f(world + nrm * off, 1.0);
  let ndc = sc.xyz / sc.w;
  if (abs(ndc.x) >= 1.0 || abs(ndc.y) >= 1.0 || ndc.z <= 0.0 || ndc.z >= 1.0) { return 1.0; }
  let uv = vec2f(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  let refZ = ndc.z - lu.shadow.y;
  // DITHERED rotated-poisson PCF (9 taps, ~2.5 texel radius). A grid PCF
  // averages the texel STAIRCASE of a shadow edge into visible bands \u2014
  // worst under eaves, where the edge runs near-parallel to the light and
  // one texel of quantisation moves it a long way down the wall. Rotating
  // the disk by a WORLD-anchored hash turns the bands into fine static
  // grain (no swimming when the camera moves).
  let h = fract(sin(dot(world, vec3f(12.9898, 78.233, 37.719))) * 43758.547);
  let ca = cos(h * 6.28318); let sa = sin(h * 6.28318);
  var sum = textureSampleCompareLevel(shadowMap, shadowSamp, uv, refZ);
  for (var i = 0; i < 8; i = i + 1) {
    let p = POISSON8[i] * (lu.shadow.z * 2.5);
    let r = vec2f(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
    sum += textureSampleCompareLevel(shadowMap, shadowSamp, uv + r, refZ);
  }
  return sum / 9.0;
}

fn rotate(v: vec3f, yaw: f32, pitch: f32, roll: f32) -> vec3f {
  var p = v;
  let cr = cos(roll); let sr = sin(roll);
  p = vec3f(p.x * cr - p.y * sr, p.x * sr + p.y * cr, p.z);
  let cp = cos(pitch); let sp = sin(pitch);
  p = vec3f(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
  let cy = cos(yaw); let sy = sin(yaw);
  return vec3f(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy);   // right-hand-turn yaw (increasing yaw \u2192 turn right)
}

@vertex
fn vs(@location(0) vpos: vec3f, @location(1) vnorm: vec3f, @location(2) vuv: vec2f, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let world = rotate(vpos * d.size.xyz, d.pos.w, d.size.w, d.rot.x) + d.pos.xyz;
  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  // NB: non-uniform scale skews normals slightly; fine for our shading model.
  out.normal = rotate(vnorm, d.pos.w, d.size.w, d.rot.x);
  out.world = world;
  out.color = d.color;
  out.mr = d.extra.yzw;
  out.uv = vuv * d.rot.zw;
  out.texRect = d.texRect;
  out.normRect = d.normRect;
  out.bump = d.extra.x;
  out.grain = d.rot.y;
  return out;
}

// Tangent basis WITHOUT tangent attributes (Sch\xFCler's cotangent frame),
// built from the world-position and uv derivatives. The derivatives are
// taken in fs's top level (dpdx demands uniform control flow) and passed in.
fn perturbNormal(n: vec3f, dp1: vec3f, dp2: vec3f, duv1: vec2f, duv2: vec2f, uv: vec2f, rect: vec4f, bump: f32) -> vec3f {
  // fract() maps the tiled unwrap into the frame's atlas rect (the atlas has
  // no mips, so the seam's derivative jump can't ring).
  let nuv = rect.xy + fract(uv) * (rect.zw - rect.xy);
  let mn = textureSampleLevel(ntex, samp, nuv, 0.0).rgb * 2.0 - 1.0;
  let dp2perp = cross(dp2, n);
  let dp1perp = cross(n, dp1);
  let T = dp2perp * duv1.x + dp1perp * duv2.x;
  let B = dp2perp * duv1.y + dp1perp * duv2.y;
  let det = max(dot(T, T), dot(B, B));
  // NO epsilon threshold here: det is built from SCREEN-SPACE derivatives,
  // so close-ups (magnified texture \u2192 tiny per-pixel uv deltas) push it to
  // ~1e-14 and below \u2014 a cutoff paints albedo-only bands across the surface
  // that move with zoom (shipped once; Rich circled it in red). The max()
  // floor instead lets a flushed-to-zero det collapse T/B to zero, which
  // normalizes back to the geometric normal \u2014 the same fallback, per-texel
  // smooth instead of banded.
  let scale = inverseSqrt(max(det, 1e-30));
  return normalize(mat3x3f(T * scale, B * scale, n) * vec3f(mn.xy * bump, mn.z));
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  var n = normalize(in.normal);
  let dp1 = dpdx(in.world); let dp2 = dpdy(in.world);
  let duv1 = dpdx(in.uv); let duv2 = dpdy(in.uv);
  if (in.bump > 0.001) {
    n = perturbNormal(n, dp1, dp2, duv1, duv2, in.uv, in.normRect, in.bump);
  }
  let tuv = in.texRect.xy + fract(in.uv) * (in.texRect.zw - in.texRect.xy);
  let t = textureSampleLevel(tex, samp, tuv, 0.0);
  // PBR-LITE (the Phase-3 GLB decision, taken with Rich): GGX specular +
  // Schlick fresnel + Smith-Schlick geometry under ONE directional light +
  // a flat ambient. No IBL/env yet (Phase 7) \u2014 metals therefore read dark
  // away from the light; the ambient keeps them legible. The direct term
  // carries a pi gain so legacy scenes keep their brightness (the old
  // lambert term had no 1/pi).
  var albedo = in.color.rgb * t.rgb;
  // CLOSE-RANGE GROUND GRAIN (terrain chunks only \u2014 inst grain flag): the
  // colormap's texels span >1 world unit, so up close its magnified bilinear
  // texels read as lego bricks on the beach. A tiny tileable world-space
  // speckle carries the detail the colormap can't; the manual LOD rides the
  // pixel footprint, and the deep mips average to 0.5 so the grain fades
  // itself out with distance (far terrain is byte-identical). Gated to
  // SANDY albedo by the same warm/bright/low-green heuristic the colormap
  // speckle bake uses \u2014 grass and rock are untouched.
  // ONE tap. A second tap at another scale (tried, to hide the tile
  // period) produced MOIR\xC9 SEAMS: the two scales' octaves land at
  // near-coincident world frequencies (scale ratio ~2.44 vs the bake's
  // ~2.65 octave spacing) and beat into evenly-spaced stripes that read
  // as texture joins \u2014 each tap alone is clean, only the SUM stripes
  // (Rich's red-line shot). The bake's three decorrelated octaves hide
  // the 5.3-unit repeat on their own.
  let guv = in.world.xz * (1.0 / 5.3);
  let glod = clamp(log2(max(length(fwidth(guv)) * 256.0, 1e-5)), 0.0, 8.0);
  if (in.grain > 0.001) {
    let sandy = clamp(((albedo.r + albedo.g) * 0.5 - albedo.b - 0.04) / 0.12, 0.0, 1.0)
      * (1.0 - clamp((albedo.g - max(albedo.r, albedo.b)) / 0.08, 0.0, 1.0));
    if (sandy > 0.001) {
      let gr = textureSampleLevel(grainTex, causticSamp, guv, glod).r;
      albedo *= 1.0 + (gr - 0.5) * 0.34 * sandy * in.grain;
    }
  }
  // metallicRoughness texture MULTIPLIES the factors (glTF semantics;
  // the 1x1 white default multiplies by 1). DamagedHelmet-class models
  // keep ALL their material variation here.
  let mrT = textureSampleLevel(mrTex, samp, tuv, 0.0);
  let metallic = clamp(in.mr.x * mrT.b, 0.0, 1.0);
  let rough = clamp(in.mr.y * mrT.g, 0.045, 1.0);
  let v = normalize(u.camPos.xyz - in.world);
  let F0amb = mix(vec3f(0.04), albedo, metallic);
  // HEMISPHERE ambient: sky colour from above, ground colour from below,
  // blended by the surface normal (both default white = the old flat term).
  let ambient = mix(u.ambGround.rgb, u.ambSky.rgb, n.y * 0.5 + 0.5) * u.fogColor.a;
  // The directional sun (shadowed when the map is on) + hemisphere ambient.
  var sunVis = 1.0;
  if (lu.shadow.x > 0.5) { sunVis = shadowFactor(in.world, n); }
  var rgb = albedo * ambient * mix(1.0, 0.4, metallic) + F0amb * ambient * 0.6 * metallic
    + pbrDirect(n, v, -u.lightDir.xyz, albedo, metallic, rough, u.sunCol.rgb * (3.14159 * u.sunCol.w)) * sunVis;
  // UNDERWATER caustics \u2014 dappled sunlight on the seabed and any upward-facing
  // geometry below the still-water level. Uniform-gated by u.uwC.x (whole draw
  // pays nothing when off). The pattern is BAKED once into a small tileable
  // mipped texture at underwater-layer init (underwater3d.ts) \u2014 per fragment
  // this costs two filtered taps, min-blended at different scales/speeds (the
  // Zucconi recipe: min breaks the tiling repeat, the dual scroll IS the
  // animation). The old per-fragment procedural loops here covered the whole
  // visible seabed from a beach and ate the frame. The fade kills the term
  // above the surface, on downward faces, in shadow, past maxDepth and past a
  // camera-distance LOD (far seabed is subpixel dapple \u2014 fading it stops the
  // shimmer the mip chain doesn't already catch).
  if (u.uwC.x > 0.5) {
    let pd = u.uwC.y - in.world.y;                       // depth below the level
    let cf = clamp(n.y, 0.0, 1.0)
      * smoothstep(0.05, 0.6, pd)
      * smoothstep(u.uwC2.y, u.uwC2.y * 0.5, pd)
      * exp(-u.uwC2.w * max(pd, 0.0))
      * (1.0 - smoothstep(70.0, 170.0, distance(u.camPos.xyz, in.world)))
      * sunVis * u.uwC2.x;
    let sc = max(u.uwC.z, 0.1);
    let uv1 = in.world.xz / sc + u.uwC.w * u.params.w * vec2f(0.05, 0.03);
    // The second tap is AXIS-SWAPPED and at an unrelated scale: two taps of
    // the same pattern at 1.0x and 0.7x kept the motif aligned and the tile
    // repeated visibly every scale-width step (Rich could point at the bands).
    let uv2 = vec2f(in.world.z, -in.world.x) / (sc * 0.41) - u.uwC.w * u.params.w * vec2f(0.035, 0.05);
    // \xD72 undoes the value/2 the bake stores so >1 sparkle peaks survive u8.
    // (textureSample needs uniform control flow \u2014 the u.uwC.x branch is
    // uniform, same as the shadowFactor gate above.)
    let c = min(textureSample(causticTex, causticSamp, uv1).r,
                textureSample(causticTex, causticSamp, uv2).g) * 2.0;
    // A cheap per-channel skew off the single scalar reads as the chromatic
    // refraction split (u.uwC2.z) without paying for 3 taps per scale.
    let cc = clamp(vec3f(c) + vec3f(0.6, 0.0, -0.5) * (c * u.uwC2.z * 22.0), vec3f(0.0), vec3f(2.0));
    rgb += u.sunCol.rgb * cc * cf;
  }
  // CLUSTERED local lights: find this fragment's froxel, shade its list.
  if (lu.params.x > 0.5) {
    let vpos = (lu.view * vec4f(in.world, 1.0)).xyz;
    let vz = -vpos.z;
    if (vz > 0.0) {
      let nView = normalize((lu.view * vec4f(n, 0.0)).xyz);
      let vView = normalize(-vpos);
      let tx = min(u32(in.pos.x / lu.grid.z * lu.grid.x), u32(lu.grid.x) - 1u);
      let ty = min(u32(in.pos.y / lu.grid.w * lu.grid.y), u32(lu.grid.y) - 1u);
      // params.z is the CLUSTER near (clamped away from the camera near) \u2014
      // fragments inside it log to a negative slice; max() clamps to slice
      // 0, whose froxel extends to the camera in the binning kernel.
      let slice = min(u32(max(log(vz / lu.params.z) / log(lu.params.w / lu.params.z) * lu.params.y, 0.0)), u32(lu.params.y) - 1u);
      let cidx = ((slice * u32(lu.grid.y) + ty) * u32(lu.grid.x) + tx) * 128u;
      let nLights = clusters[cidx];
      for (var i = 0u; i < nLights; i = i + 1u) {
        let li = clusters[cidx + 1u + i];
        let l0 = lights[li * 4u];              // viewPos + radius
        let l1 = lights[li * 4u + 1u];         // colour\xB7intensity + type
        let toL = l0.xyz - vpos;
        let dist = length(toL);
        if (dist >= l0.w) { continue; }
        let ldir = toL / max(dist, 1e-4);
        // UE-style smooth falloff: zero exactly at the radius (the binning
        // radius must be honest or lights pop at cluster edges).
        let dr = dist / l0.w;
        var atten = (1.0 - dr * dr * dr * dr);
        atten = atten * atten / (dist * dist + 1.0);
        if (l1.w > 0.5) {                      // spot cone
          let l2 = lights[li * 4u + 2u];       // viewDir + cosOuter
          let l3 = lights[li * 4u + 3u];       // cosInner
          atten *= smoothstep(l2.w, l3.x, dot(-ldir, l2.xyz));
        }
        rgb += pbrDirect(nView, vView, ldir, albedo, metallic, rough, l1.rgb * atten * 3.14159);
      }
    }
  }
  // ENVIRONMENT reflections (IBL-lite): the reflected view samples the
  // equirect sky, roughness picks the mip (mirror -> sharp sky, matte ->
  // the blurred average), Fresnel weights it \u2014 metals reflect the world
  // instead of going black away from lights.
  if (u.ambSky.w > 0.001) {
    let R = reflect(-v, n);
    let eu = atan2(R.x, R.z) / 6.28318530718 + 0.5;
    let ev = 0.5 - asin(clamp(R.y, -1.0, 1.0)) / 3.14159265;
    let mips = f32(textureNumLevels(envTex));
    let env = textureSampleLevel(envTex, samp, vec2f(eu, ev), rough * (mips - 1.0)).rgb;
    let NV = max(dot(n, v), 0.0);
    let Fe = F0amb + (max(vec3f(1.0 - rough), F0amb) - F0amb) * pow(1.0 - NV, 5.0);
    rgb += env * Fe * u.ambSky.w * (1.0 - rough * 0.6);
  }
  // Self-illumination: unlit colour on top (bulbs/lava) \u2014 still fogged.
  rgb += albedo * in.mr.z;
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  let a = in.color.a * t.a;
  return vec4f(rgb * a, a);
}
`,Ao=`
struct SU { vp: mat4x4f }
struct Inst {
  pos: vec4f, size: vec4f, color: vec4f, rot: vec4f,
  texRect: vec4f, normRect: vec4f, extra: vec4f,
}
@group(0) @binding(0) var<uniform> su: SU;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;

fn rotate(v: vec3f, yaw: f32, pitch: f32, roll: f32) -> vec3f {
  var p = v;
  let cr = cos(roll); let sr = sin(roll);
  p = vec3f(p.x * cr - p.y * sr, p.x * sr + p.y * cr, p.z);
  let cp = cos(pitch); let sp = sin(pitch);
  p = vec3f(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
  let cy = cos(yaw); let sy = sin(yaw);
  return vec3f(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy);   // right-hand-turn yaw (increasing yaw \u2192 turn right)
}

@vertex
fn vs(@location(0) vpos: vec3f, @location(1) vnorm: vec3f, @location(2) vuv: vec2f, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f {
  let d = inst[ii];
  let world = rotate(vpos * d.size.xyz, d.pos.w, d.size.w, d.rot.x) + d.pos.xyz;
  return su.vp * vec4f(world, 1.0);
}
`,Sa=8,B0=`
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,
  lightDir: vec4f,
}
struct Blob {
  pos: vec4f,    // x, groundY, z, radiusX
  misc: vec4f,   // alpha, radiusZ, yaw
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> blobs: array<Blob>;
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) alpha: f32,
}
@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let b = blobs[ii];
  let corner = vec2f(f32(vi & 1u) * 2.0 - 1.0, f32(vi >> 1u) * 2.0 - 1.0);
  // Elliptical footprint, rotated with the caster (a thin wall gets a thin
  // shadow hugging it \u2014 a circle from its long side pokes out sideways).
  let e = vec2f(corner.x * b.pos.w, corner.y * b.misc.y);
  let cy = cos(b.misc.z); let sy = sin(b.misc.z);
  // b.pos.y already carries the ground clearance (a hair above the ground to
  // beat z-fighting, plus any footprint-scaled blobs.lift a sand/undulating
  // world dials in) -- the quad sits flat at that height.
  let world = vec3f(b.pos.x + e.x * cy - e.y * sy, b.pos.y, b.pos.z + e.x * sy + e.y * cy);   // right-hand-turn yaw (matches caster)
  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.uv = corner;
  out.alpha = b.misc.x;
  return out;
}
@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let d = length(in.uv);
  // Solid core out to ~60% of the radius, then a soft edge: the VISIBLE
  // part of a blob is the band OUTSIDE its caster's footprint \u2014 an early
  // fade leaves nothing to see.
  let a = in.alpha * smoothstep(1.0, 0.6, d);
  return vec4f(0.0, 0.0, 0.0, a);   // premultiplied: rgb 0 darkens
}
`;I0=`
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,
  lightDir: vec4f,      // unused here; layout shared
  camRight: vec4f,
  camUp: vec4f,
}
struct Inst { pos: vec4f, size: vec4f, color: vec4f, uv: vec4f }
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec4f,
  @location(2) world: vec3f,
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  let off = c01 - 0.5;
  // Anchor at the BASE (y offset 0..1): trees/characters stand on their point.
  let world = d.pos.xyz + u.camRight.xyz * (off.x * d.size.x) + u.camUp.xyz * (c01.y * d.size.y);
  var ux = c01.x;
  if (d.pos.w > 0.5) { ux = 1.0 - ux; }   // flipX
  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.uv = vec2f(mix(d.uv.x, d.uv.z, ux), mix(d.uv.y, d.uv.w, 1.0 - c01.y));
  out.color = d.color;
  out.world = world;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let t = textureSample(tex, samp, in.uv);
  let a = t.a * in.color.a;
  if (a < 0.5) { discard; }               // cutout: no sorting, depth just works
  var rgb = t.rgb * in.color.rgb;
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  return vec4f(rgb, 1.0);
}
`,sh=12,ih=40,Ei=20,G0=`
const SEGX = ${sh}u;
const SEGY = ${ih}u;
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,        // fogNear, fogFar, fogOn, TIME
  lightDir: vec4f,
  camRight: vec4f,
  camUp: vec4f,
}
struct Inst {
  pos: vec4f,           // x, y, z, twist (radians of full-noise rotation)
  size: vec4f,          // w, h, speed, wind (world units)
  color: vec4f,
  uv: vec4f,            // the noise frame's atlas rect
  misc: vec4f,          // remap lo, remap hi, yaw, unused
}
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uvn: vec2f,          // x across, fy UP the ribbon (0 base)
  @location(1) color: vec4f,
  @location(2) world: vec3f,
  @location(3) uvRect: vec4f,
  @location(4) wp: vec3f,           // lo, hi, t
  @location(5) face: f32,           // 1 face-on \u2026 0 edge-on (after twist)
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let corner = vi % 6u;
  let cell = vi / 6u;
  let cx = f32(cell % SEGX);
  let cy = f32(cell / SEGX);
  let o = vec2f(f32((0x1Au >> corner) & 1u), f32((0x34u >> corner) & 1u));
  let ux = (cx + o.x) / f32(SEGX);
  let fy = 1.0 - (cy + o.y) / f32(SEGY);                   // 0 base \u2192 1 top
  let t = u.params.w * d.size.z;
  let span = d.uv.zw - d.uv.xy;

  // TRUE Y-axis twist, angle sampled from a drifting noise column.
  let twn = textureSampleLevel(tex, samp, d.uv.xy + vec2f(0.5, fract(fy * 0.2 - t * 0.03)) * span, 0.0).r;
  let ang = twn * d.pos.w;
  var lp = vec3f((ux - 0.5) * d.size.x, fy * d.size.y, 0.0);
  let ca = cos(ang); let sa = sin(ang);
  lp = vec3f(lp.x * ca - lp.z * sa, lp.y, lp.x * sa + lp.z * ca);

  // Wind: two independent noise channels drive x/z, pinned at the base.
  let wx = textureSampleLevel(tex, samp, d.uv.xy + vec2f(0.25, fract(t * 0.02)) * span, 0.0).r - 0.5;
  let wz = textureSampleLevel(tex, samp, d.uv.xy + vec2f(0.75, fract(t * 0.02)) * span, 0.0).r - 0.5;
  lp += vec3f(wx, 0.0, wz) * fy * fy * d.size.w;

  // Y-BILLBOARD: the plane auto-faces the camera (upright), so it is never
  // seen edge-on \u2014 a single plane viewed down its own face collapses into a
  // column of twist crossings. misc.z is an extra yaw offset on top.
  let toCam = u.camPos.xz - d.pos.xz;
  // Right-hand-turn yaw: atan2(\u2212x,z) auto-face + new rotate below cancel to the
  // same facing, and misc.z (author yaw) now matches a mesh's yaw.
  let yaw = atan2(-toCam.x, toCam.y) + d.misc.z;
  let cy2 = cos(yaw); let sy2 = sin(yaw);
  let world = d.pos.xyz + vec3f(lp.x * cy2 - lp.z * sy2, lp.y, lp.x * sy2 + lp.z * cy2);

  // How face-on this vertex's TWISTED surface is to the viewer (1 = flat
  // on, 0 = edge-on) \u2014 the fragment fades edge-on slices out instead of
  // letting front+back overlap into a hard bright crossing line.
  let nl = vec3f(sa, 0.0, ca);                             // plane normal after twist
  let nw = vec3f(nl.x * cy2 - nl.z * sy2, 0.0, nl.x * sy2 + nl.z * cy2);
  let vd = normalize(u.camPos.xyz - world);
  let face = abs(dot(nw, vd));

  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.uvn = vec2f(ux, fy);
  out.color = d.color;
  out.world = world;
  out.uvRect = d.uv;
  out.wp = vec3f(d.misc.x, d.misc.y, t);
  out.face = face;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let span = in.uvRect.zw - in.uvRect.xy;
  let su = vec2f(fract(in.uvn.x * 0.5), fract(in.uvn.y * 0.3 - in.wp.z * 0.09));
  var s = textureSampleLevel(tex, samp, in.uvRect.xy + su * span, 0.0).r;
  s = smoothstep(in.wp.x, in.wp.y, s);
  s *= smoothstep(0.0, 0.1, in.uvn.x) * smoothstep(1.0, 0.9, in.uvn.x);
  s *= smoothstep(0.0, 0.1, in.uvn.y) * smoothstep(1.0, 0.4, in.uvn.y);
  s *= mix(0.15, 1.0, smoothstep(0.0, 0.35, in.face));     // edge-on slices dissolve
  var rgb = in.color.rgb;
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    rgb = mix(rgb, u.fogColor.rgb, f);
  }
  let a = s * in.color.a;
  return vec4f(rgb * a, a);
}
`,ah=class{frame;x;y;z;w;h;color;alpha;twist;wind;speed;remap;yaw;dead=!1;constructor(t){this.frame=t.frame,this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1.5,this.h=t.h??6,this.color=t.color??"#e8eef8",this.alpha=t.alpha??1,this.twist=t.twist??10,this.wind=t.wind??1.2,this.speed=t.speed??1,this.remap=t.remap??[.4,1],this.yaw=t.yaw??0}kill(){this.dead=!0}},Pi=16,V0=`
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,        // fogNear, fogFar, fogOn, TIME
  lightDir: vec4f,
  camRight: vec4f,
  camUp: vec4f,
}
struct Inst {
  pos: vec4f,           // xyz + size (half extent, world units)
  color: vec4f,         // straight rgba
  misc: vec4f,          // rot, mode (0 disc / 1 frame / 2 ring / 3 FLAT ring), add, p
  uv: vec4f,            // atlas rect (frame mode; white frame otherwise)
}
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uvn: vec2f,          // 0..1 across the quad (SDF space)
  @location(1) uv: vec2f,           // atlas coords (frame mode)
  @location(2) color: vec4f,
  @location(3) world: vec3f,
  @location(4) misc: vec4f,
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

// LIT PARTICLES: group(1) is the shared clustered-light structure (the
// mesh pipeline's LU) \u2014 smoke picks up lantern colour as it drifts.
struct LU {
  view: mat4x4f,
  shadowVP: mat4x4f,
  params: vec4f,      // lightCount, slices, near, far
  grid: vec4f,        // tilesX, tilesY, screenW, screenH
  proj: vec4f,
  shadow: vec4f,
}
@group(1) @binding(0) var<uniform> lu: LU;
@group(1) @binding(1) var<storage, read> lights: array<vec4f>;
@group(1) @binding(2) var<storage, read> clusters: array<u32>;
@group(1) @binding(3) var shadowMap: texture_depth_2d;
@group(1) @binding(4) var shadowSamp: sampler_comparison;

// Isotropic in-scattering from this fragment's froxel: no normal \u2014 a
// particle is a puff, it just SUMS what reaches it.
fn clusterGlow(world: vec3f, fragXY: vec2f) -> vec3f {
  var sum = vec3f(0.0);
  if (lu.params.x < 0.5) { return sum; }
  let vpos = (lu.view * vec4f(world, 1.0)).xyz;
  let vz = -vpos.z;
  if (vz <= 0.0) { return sum; }
  let tx = min(u32(fragXY.x / lu.grid.z * lu.grid.x), u32(lu.grid.x) - 1u);
  let ty = min(u32(fragXY.y / lu.grid.w * lu.grid.y), u32(lu.grid.y) - 1u);
  let slice = min(u32(max(log(vz / lu.params.z) / log(lu.params.w / lu.params.z) * lu.params.y, 0.0)), u32(lu.params.y) - 1u);
  let cidx = ((slice * u32(lu.grid.y) + ty) * u32(lu.grid.x) + tx) * 128u;
  let nLights = clusters[cidx];
  for (var i = 0u; i < nLights; i = i + 1u) {
    let li = clusters[cidx + 1u + i];
    let l0 = lights[li * 4u];
    let l1 = lights[li * 4u + 1u];
    let toL = l0.xyz - vpos;
    let dist = length(toL);
    if (dist >= l0.w) { continue; }
    let dr = dist / l0.w;
    var atten = (1.0 - dr * dr * dr * dr);
    atten = atten * atten / (dist * dist + 1.0);
    if (l1.w > 0.5) {
      let l2 = lights[li * 4u + 2u];
      let l3 = lights[li * 4u + 3u];
      atten *= smoothstep(l2.w, l3.x, dot(-normalize(toL), l2.xyz));
    }
    sum += l1.rgb * atten;
  }
  return sum;
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  var off = c01 - 0.5;
  let cr = cos(d.misc.x); let sr = sin(d.misc.x);
  off = vec2f(off.x * cr - off.y * sr, off.x * sr + off.y * cr);
  // CENTRED camera-facing expansion (billboards are base-anchored; a
  // particle's position is its middle). Mode 3 lies FLAT in the world XZ
  // plane instead (ground shockwaves \u2014 a ring that faces the camera reads
  // as a 2D effect pasted on the screen; one lying in the world reads 3D).
  var world = d.pos.xyz + (u.camRight.xyz * off.x + u.camUp.xyz * off.y) * (d.pos.w * 2.0);
  if (d.misc.y > 2.5) {
    world = d.pos.xyz + vec3f(off.x, 0.0, off.y) * (d.pos.w * 2.0);
  }
  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.uvn = c01;
  out.uv = vec2f(mix(d.uv.x, d.uv.z, c01.x), mix(d.uv.y, d.uv.w, 1.0 - c01.y));
  out.color = d.color;
  out.world = world;
  out.misc = d.misc;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  // Sample unconditionally (uniform control flow), then select by mode.
  let t = textureSample(tex, samp, in.uv);
  let dd = length(in.uvn - 0.5) * 2.0;                     // 0 centre \u2192 1 edge
  let mode = in.misc.y;
  var rgb = in.color.rgb;
  var a = in.color.a;
  if (mode < 0.5) {
    // Disc with a SOFT dial (misc.w): 0 = crisp AA disc, 1 = a gaussian
    // glow puff (the classic radial particle texture, analytically \u2014 no
    // asset needed). Both forced to true zero at the geometric edge.
    let crisp = 1.0 - smoothstep(0.9, 1.0, dd);
    let glow = exp(-dd * dd * 5.0) * smoothstep(1.0, 0.7, dd);
    a *= mix(crisp, glow, clamp(in.misc.w, 0.0, 1.0));
  } else if (mode < 1.5) {
    // Atlas frame (debris/petals/chunks) \u2014 tinted, its own alpha.
    rgb *= t.rgb;
    a *= t.a;
  } else {
    // SDF ring (modes 2 + 3): a band of thickness p (fraction of the
    // radius) at the rim.
    let inner = 1.0 - max(in.misc.w, 0.02);
    a *= smoothstep(inner - 0.08, inner + 0.02, dd) * (1.0 - smoothstep(0.94, 1.0, dd));
  }
  // misc.z packs add (bit 0) + lit (bit 1).
  let lit = select(0.0, 1.0, in.misc.z > 1.5);
  let add = in.misc.z - 2.0 * lit;
  if (lit > 0.5) {
    // Ambient + a flat sun term + the froxel's lights, straight multiply.
    rgb *= u.fogColor.a + 0.5 + clusterGlow(in.world, in.pos.xy) * 3.14159;
  }
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    // Additive content fades to BLACK in fog (adding fog colour would glow).
    rgb = mix(rgb, u.fogColor.rgb * (1.0 - add), f);
  }
  return vec4f(rgb * a, a * (1.0 - add));                  // add: alpha 0 = pure additive
}
`,rh=16,Co=48,zi=116,U0=`
// UP = 1: a vertical base-anchored WALL (Tron light-cycle); 0 = view-facing.
override UP: f32 = 0.0;
const SEGS = ${Co}u;
const PTS = ${rh}u;
struct U {
  viewProj: mat4x4f,
  camPos: vec4f,
  fogColor: vec4f,
  params: vec4f,        // fogNear, fogFar, fogOn, TIME
  lightDir: vec4f,
  camRight: vec4f,
  camUp: vec4f,
}
struct Inst {
  p0: vec4f,            // width, alpha, add, taper
  p1: vec4f,            // turbulence, erode, core, seed
  p2: vec4f,            // distHead, span (arc length), fiber, hard
  p3: vec4f,            // crackle, unused \xD73
  uv: vec4f,            // the noise frame's atlas rect
  c: array<vec4f, 8>,   // head\u2192tail colour stops
  pts: array<vec4f, PTS>, // xyz + fade k (1 head \u2192 0 tail), ARC-UNIFORM
}
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) sk: vec4f,           // s along (0 head), k fade, across, DIST
  @location(1) color: vec4f,
  @location(2) world: vec3f,
  @location(3) uvRect: vec4f,
  @location(4) misc: vec4f,         // erode, core, add, seed
  @location(5) fh: vec4f,           // fiber depth, edge hardness, crackle, 0
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

// Catmull-Rom through the control points at s in [0,1] (0 = head).
// Interpolates xyz AND the fade channel, so k is smooth along the curve.
fn cr(ii: u32, s: f32) -> vec4f {
  let f = clamp(s, 0.0, 1.0) * f32(PTS - 1u);
  let i1 = min(u32(floor(f)), PTS - 1u);
  let tt = f - floor(f);
  let i0 = max(i1, 1u) - 1u;
  let i2 = min(i1 + 1u, PTS - 1u);
  let i3 = min(i1 + 2u, PTS - 1u);
  let a = inst[ii].pts[i0];
  let b = inst[ii].pts[i1];
  let c = inst[ii].pts[i2];
  let d = inst[ii].pts[i3];
  let t2 = tt * tt;
  let t3 = t2 * tt;
  // EXACT twin of the exported crTrail() (dist-tested) \u2014 change both
  // together. The t\xB3 coefficient is (-a + 3b - 3c + d): for collinear evenly
  // spaced points it must vanish exactly \u2014 a sign slip here makes the curve
  // OSCILLATE between control points and the ribbon bowtie per cell.
  return 0.5 * (2.0 * b + (c - a) * tt
    + (2.0 * a - 5.0 * b + 4.0 * c - d) * t2
    + (3.0 * b - 3.0 * c + d - a) * t3);
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let corner = vi % 6u;
  let cell = vi / 6u;
  let o = vec2f(f32((0x1Au >> corner) & 1u), f32((0x34u >> corner) & 1u));
  let s = (f32(cell) + o.y) / f32(SEGS);                   // 0 head \u2192 1 tail
  let across = o.x;
  let p = cr(ii, s);
  let k = clamp(p.w, 0.0, 1.0);

  // Tangent by central difference on the SMOOTHED curve.
  let e = 1.0 / f32(SEGS);
  let tan3 = cr(ii, s + e).xyz - cr(ii, s - e).xyz;

  // THE AFTERIMAGE ANCHOR: absolute distance travelled at this vertex \u2014
  // constant for a fixed point on the path as the ribbon slides forward
  // (control points are arc-uniform, so it is linear in s). Keying noise on
  // s instead glues the pattern to the object like a painted appendage.
  let t = u.params.w;
  let dist = d.p2.x - s * d.p2.y;

  // Noise flutter: two channels shake the centreline, LAID DOWN IN PLACE
  // along the path (dist-keyed) and growing with age like dispersing smoke.
  let span = d.uv.zw - d.uv.xy;
  let seed = d.p1.w;
  let n1 = textureSampleLevel(tex, samp, d.uv.xy + fract(vec2f(dist * 0.09 - t * 0.05, seed)) * span, 0.0).r - 0.5;
  let n2 = textureSampleLevel(tex, samp, d.uv.xy + fract(vec2f(dist * 0.09 - t * 0.04, seed + 0.37)) * span, 0.0).r - 0.5;
  let center = p.xyz + (u.camRight.xyz * n1 + u.camUp.xyz * n2) * (d.p1.x * (1.0 - k) * 2.0);

  // Head swell: the ribbon emerges from INSIDE the object (35% width at the
  // very head, full by 15% along) \u2014 a trail must never outsize its emitter.
  var halfW = 0.5 * d.p0.x * mix(1.0, k, d.p0.w);
  halfW *= 0.35 + 0.65 * smoothstep(0.0, 0.15, s);
  var world: vec3f;
  if (UP > 0.5) {
    // Vertical WALL: base-anchored on the fed path, width tall, both sides
    // visible (this variant renders with culling OFF \u2014 a wall cannot
    // self-fold, its expansion axis is constant).
    world = center + vec3f(0.0, across * 2.0 * halfW, 0.0);
  } else {
    // Expand perpendicular to the VIEW \u2014 a motion ribbon, never edge-on.
    let viewDir = normalize(u.camPos.xyz - center);
    var side = cross(tan3, viewDir);
    let sl = length(side);
    if (sl < 1e-5) { side = u.camRight.xyz; } else { side = side / sl; }
    world = center + side * ((across - 0.5) * 2.0 * halfW);
  }

  // Head\u2192tail 4-stop gradient, evaluated per vertex (k varies smoothly).
  let ci = (1.0 - k) * 7.0;
  let i0c = u32(clamp(floor(ci), 0.0, 7.0));
  let col = mix(d.c[i0c], d.c[min(i0c + 1u, 7u)], fract(ci));

  var out: VSOut;
  out.pos = u.viewProj * vec4f(world, 1.0);
  out.sk = vec4f(s, k, across, dist);
  // NB no fade factor here \u2014 HOW the trail dies (dim vs shred) is the
  // fragment's 'erode' blend; a second fade stacked on top masks the dial.
  out.color = vec4f(col.rgb, col.a * d.p0.y);
  out.world = world;
  out.uvRect = d.uv;
  out.misc = vec4f(d.p1.y, d.p1.z, d.p0.z, seed);
  out.fh = vec4f(d.p2.z, d.p2.w, d.p3.x, 0.0);
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let s = in.sk.x;
  let k = in.sk.y;
  let dd = abs(in.sk.z - 0.5) * 2.0;                       // 0 centre \u2192 1 edge
  // Soft two-gaussian width profile \u2014 a wide dim halo under a narrow bright
  // body, forced to true zero at the geometric edge (no visible rim, ever).
  // Edge hardness blends the width profile: soft gaussian falloff (gas)
  // to a crisp flat-topped band of light (neon under bloom \u2014 the Tron wall).
  let soft = exp(-dd * dd * 4.0) * smoothstep(1.0, 0.6, dd);
  let body = mix(soft, smoothstep(1.0, 0.85, dd), in.fh.y);
  var a = in.color.a * body;
  // ONE anisotropic noise sample: slow along the length, a few features
  // across the width \u2014 long fibres PARALLEL to the motion, keyed on the
  // ABSOLUTE travelled distance (sk.w) so the pattern stays pinned to the
  // world path and the ribbon slides through it (the afterimage read).
  // Anything that varies fast along s while staying constant across the
  // width paints straight TRANSVERSE BARS (the "stack of quads") \u2014 never.
  let span = in.uvRect.zw - in.uvRect.xy;
  let t = u.params.w;
  let fib = textureSampleLevel(tex, samp, in.uvRect.xy + fract(vec2f(in.sk.w * 0.12 - t * 0.04, in.sk.z * 0.4 + in.misc.w)) * span, 0.0).r;
  a *= mix(1.0, mix(0.6, 1.4, smoothstep(0.2, 0.8, fib)), in.fh.x); // fibre depth (0 = clean light)
  // HOW THE TRAIL DIES \u2014 the 'erode' dial blends two fade mechanisms
  // (blend, never stack: stacked they overlap and the dial goes invisible):
  //   0 = DIMMING: a smooth silky fade to nothing;
  //   1 = SHREDDING: pieces keep full brightness until the rising noise
  //       threshold eats them, dim fibre gaps first \u2014 ragged fire.
  let fade = pow(k, 1.4);
  let th = (1.0 - k) * 1.4 + dd * 0.2;
  let gate = smoothstep(th - 0.25, th + 0.25, fib + 0.25);
  a *= mix(fade, gate, in.misc.x);
  // White-hot centre line \u2014 a tight gaussian core, strongest at the head.
  var rgb = mix(in.color.rgb, vec3f(1.0), in.misc.y * exp(-dd * dd * 18.0) * k);
  // CRACKLE \u2014 a SPARKLER inside the ribbon. LESSON (two invisible versions
  // shipped): never gate this on the TAIL of the noise distribution \u2014 the
  // fbm has almost no mass above ~0.7, so tail thresholds light nothing and
  // tuning them is guesswork. Instead the noise value is only a per-cell
  // PHASE, and every cell flashes on a staggered time sawtooth:
  // fract(noise\xB79.7 + t\xB7speed) thresholded near 1 \u2192 a guaranteed ~13% of
  // cells lit at any instant, each flaring for ~a quarter second then
  // cutting out, scattered along the ribbon (path-pinned cells, ~8px at
  // follow-cam distance). Glints OVERSHOOT the framebuffer (bloom flares
  // them on the white-hot head) and write a full alpha floor (they stay
  // lit through the eroded dim tail).
  let ck = textureSampleLevel(tex, samp, in.uvRect.xy + fract(vec2f(in.sk.w * 0.45, in.sk.z * 0.9 + in.misc.w)) * span, 0.0).r;
  let pulse = smoothstep(0.87, 0.99, fract(ck * 9.7 + t * 0.5));
  let glint = pulse * in.fh.z * body * mix(0.5, 1.0, k);
  rgb += vec3f(glint * 2.0);
  a = max(a, min(1.0, glint * 1.6) * in.color.a);
  let add = in.misc.z;
  if (u.params.z > 0.5) {
    let f = smoothstep(u.params.x, u.params.y, distance(u.camPos.xyz, in.world));
    // Additive content fades to BLACK in fog (adding fog colour would glow).
    rgb = mix(rgb, u.fogColor.rgb * (1.0 - add), f);
  }
  return vec4f(rgb * a, a * (1.0 - add));                  // add: alpha 0 = pure additive
}
`;nh=class{width;life;colors;add;taper;alpha;turbulence;erode;core;fiber;hard;crackle;facing;spacing;follow;offset;frame;seed;points=[];dead=!1;hx=0;hy=0;hz=0;hasHead=!1;dist=0;fx=null;sparks;shedAcc=0;constructor(t,e,s,i){let a=t.trail??{};this.width=s.width??(a.width??8)*.1,this.life=s.life??a.life??.5,this.colors=[...a.colors??["#ffffff"]],this.add=a.add??!1,this.taper=a.taper??!0,this.alpha=a.alpha??.8,this.turbulence=a.turbulence??.35,this.erode=a.erode??.55,this.core=a.core??.5,this.fiber=a.fiber??1,this.hard=a.hard??0,this.crackle=a.crackle??0,this.sparks=a.sparks??null,this.facing=s.facing??a.facing??"view",this.spacing=s.spacing??Math.max(.02,this.width*.25),this.follow=s.follow??null,this.offset={x:s.offset?.x??0,y:s.offset?.y??0,z:s.offset?.z??0},this.frame=e,this.seed=i}point(t,e,s){if(this.hasHead){let a=Math.hypot(t-this.hx,e-this.hy,s-this.hz);if(this.dist+=a,this.sparks&&this.fx&&a>0){let r=this.sparks,o=.1/(r.per??.25),n=(t-this.hx)/a,l=(e-this.hy)/a,c=(s-this.hz)/a,h=this.shedAcc+a;for(;h>=o;){h-=o;let f=a-h;this.fx.emit({x:this.hx+n*f,y:this.hy+l*f,z:this.hz+c*f,count:1,speed:(r.speed??30)*.1,speedVar:(r.speed??30)*.05,life:r.life??.45,lifeVar:(r.life??.45)*.3,size:(r.size??2)*.1,sizeVar:(r.size??2)*.04,colors:r.ramp?void 0:r.colors??this.colors,ramp:r.ramp,add:r.add??this.add,gravity:(r.gravity??0)*.1,drag:r.drag??1.5,twinkle:r.twinkle??.6})}this.shedAcc=h}}this.hx=t,this.hy=e,this.hz=s,this.hasHead=!0;let i=this.points[this.points.length-1];i&&Math.hypot(t-i.x,e-i.y,s-i.z)<this.spacing||this.points.push({x:t,y:e,z:s,age:0})}release(){this.dead=!0,this.follow=null}update(t){this.follow?.dead&&this.release();for(let e of this.points)e.age+=t;for(;this.points.length&&this.points[0].age>=this.life;)this.points.shift();return this.points.length>0||!this.dead}feedFollow(){this.follow&&!this.dead&&this.point(this.follow.x+this.offset.x,this.follow.y+this.offset.y,this.follow.z+this.offset.z)}get ready(){return this.points.length>=2||this.points.length===1&&this.hasHead}pack(t,e){let s=this.points,i=s[s.length-1];this.hasHead&&i&&(i.x!==this.hx||i.y!==this.hy||i.z!==this.hz)&&(s=[...s,{x:this.hx,y:this.hy,z:this.hz,age:0}]),oh(s,rh,this.life,t,e);let a=0;for(let r=1;r<s.length;r++){let o=s[r-1],n=s[r];a+=Math.hypot(n.x-o.x,n.y-o.y,n.z-o.z)}return a}},N0=class{format;atlas;camera={x:0,y:8,z:18,tx:0,ty:0,tz:0,fov:60,lookAt(t,e,s){this.tx=t,this.ty=e,this.tz=s},lookDir(t,e,s){this.tx=this.x+t,this.ty=this.y+e,this.tz=this.z+s},face(t,e=0){let s=ps(t,e);this.tx=this.x+s.x,this.ty=this.y+s.y,this.tz=this.z+s.z}};cull=!0;blobs={enabled:!0,alpha:.42,max:10,fade:4,ground:0,lift:0};physics=null;fog;sampleCount;fx=new Js;gpu=null;grassFields=[];animated=[];lights3d;shadowOpts=null;shadowTex=null;shadowPipeline;shadowLayout;shadowUni;curVp=null;curView=null;curProj=null;curBasis=null;curNear=.1;curFar=500;lastVp=null;lastInv=null;lastProjA=0;lastProjB=0;geos=new Map;bills=[];blobShadowsList=[];vecLayer=null;skyLayer=null;skyHandle=null;waterLayer=null;waters=[];voxelLayer=null;underwater3d=null;underwaterLayer=null;uwSavedFog=void 0;depthViewFor=null;depthViewCache=null;flareLayer=null;flareOn=null;sunScreenCache=null;ghostPipeline;skinPipeline;skinShadowPipeline;skinLayout;skinShadowLayout;cullPipeline;cullLayout;cullUni;staticPipeline;staticShadowPipeline;staticRescan=0;warnedDynamicScale=!1;staticMeshLayout;staticShadowLayout;deformStaticLayout;deformStaticPipeline;deformSurfaceLayout;deformSurfacePipeline;deformRecs=[];palettesData=new Float32Array(1024);palettesTop=0;palettesBuf;ghostShapes=[];agents3d=null;agentGizmos=null;beams=[];beamInput=[];beamLayer=null;blobData=new Float32Array(256*Sa);blobCount=0;blobBuf;blobBind;blobLayout;blobPipeline;wisps=[];trails=[];trailNoise=-1;trailSeed=0;animSeq=0;time=0;sun;filter;uniformData=new Float32Array(60);sunColData=[1,1,1,1];bbData=new Float32Array(256*Mi);wispData=new Float32Array(64*Ei);trailData=new Float32Array(16*zi);fxData=new Float32Array(4096*Pi);device;meshPipeline;meshBlendPipeline;bbPipeline;wispPipeline;trailPipeline;trailUpPipeline;fxPipeline;meshLayout;bbLayout;wispLayout;pickPipeline;pickLayout;pickStaticPipeline;pickStaticLayout;pickBaseBuf;pickTex;pickDepth;pickW=0;pickH=0;uniforms;bbBuf;wispBuf;trailBuf;fxBuf;sampler;bbBind=null;wispBind=null;trailBind=null;fxBind=null;textureView=null;whiteView;envView=null;envTex=null;envSource=null;envDirty=!0;envCustom=!1;envStrength=1;flatNormalView;constructor(t,e,s,i={}){this.format=e,this.atlas=s,this.camera.fov=i.fov??60,this.fog=i.fog===null?null:i.fog??{color:"#0b0e1a",near:25,far:90};let a=i.light??{};this.sun={x:a.x??.4,y:a.y??-.8,z:a.z??-.45,ambient:a.ambient??.35,sky:a.sky??"#ffffff",ground:a.ground??a.sky??"#ffffff"},this.sampleCount=i.msaa===!1?1:4,this.cull=i.cull??!0,i.blobShadows===!1?this.blobs.enabled=!1:typeof i.blobShadows=="object"&&Object.assign(this.blobs,i.blobShadows),this.filter=i.filter??"linear",this.lights3d=new qr(t),this.rebuild(t)}box(t={}){let{segs:e=1}=t;return this.mesh(`box:${e}`,()=>Ss(e),t)}sphere(t={}){let{segs:e=28,rings:s=18}=t;return this.mesh(`sphere:${e},${s}`,()=>Ms(e,s),t)}cylinder(t={}){let{segs:e=32,rTop:s=1,rBottom:i=1,open:a=!1,arc:r=1}=t;return this.mesh(`cylinder:${e},${s},${i},${a?1:0},${r}`,()=>Es(e,s,i,a,r),t)}torus(t={}){let{tube:e=.32,segs:s=36,sides:i=18,arc:a=1}=t,r=Math.min(.48,Math.max(.02,e))*.5;return this.mesh(`torus:${e},${s},${i},${a}`,()=>Ps(.5-r,r,s,i,a),t)}torusKnot(t={}){let{p:e=2,q:s=3,segs:i=96,sides:a=10,tube:r=.24}=t;return this.mesh(`torusKnot:${e},${s},${i},${a},${r}`,()=>Is(e,s,i,a,r),t)}roundedBox(t={}){let{r:e=.2,segs:s=7}=t;return this.mesh(`roundedBox:${e},${s}`,()=>zs(e,s),t)}cone(t={}){let{segs:e=32,open:s=!1,arc:i=1}=t;return this.mesh(`cone:${e},${s?1:0},${i}`,()=>As(e,s,i),t)}capsule(t={}){let{segs:e=24,rings:s=8,r:i=.25}=t;return this.mesh(`capsule:${e},${s},${i}`,()=>ks(e,s,i),t)}wedge(t={}){return this.mesh("wedge",_s,t)}plane(t={}){let{segs:e=1}=t;return this.mesh(`plane:${e}`,()=>Rs(e),t)}circle(t={}){let{segs:e=32,arc:s=1}=t;return this.mesh(`circle:${e},${s}`,()=>Fs(e,s),t)}ring(t={}){let{inner:e=.5,segs:s=32,arc:i=1}=t;return this.mesh(`ring:${e},${s},${i}`,()=>Ds(e,s,i),t)}panel(t={}){let{r:e=.35,segs:s=6}=t;return this.mesh(`panel:${e},${s}`,()=>Cs(e,s),t)}disc(t={}){let{fillet:e=.35,segs:s=40,filletSegs:i=6}=t;return this.mesh(`disc:${e},${s},${i}`,()=>Ls(e,s,i),t)}tetrahedron(t={}){let{detail:e=0}=t;return this.mesh(`tetrahedron:${e}`,()=>Lt("tetrahedron",e),t)}octahedron(t={}){let{detail:e=0}=t;return this.mesh(`octahedron:${e}`,()=>Lt("octahedron",e),t)}dodecahedron(t={}){let{detail:e=0}=t;return this.mesh(`dodecahedron:${e}`,()=>Lt("dodecahedron",e),t)}icosahedron(t={}){let{detail:e=0}=t;return this.mesh(`icosahedron:${e}`,()=>Lt("icosahedron",e),t)}lathe(t){let{points:e,segs:s=32,arc:i=1}=t;return this.mesh(`lathe:${s},${i},${JSON.stringify(e)}`,()=>Gs(e,s,i),t)}tube(t){let{path:e,r:s=.16,sides:i=12,closed:a=!1}=t;return this.mesh(`tube:${s},${i},${a?1:0},${JSON.stringify(e)}`,()=>Bs(e,s,i,a),t)}shape(t){let{outline:e}=t;return this.mesh(`shape:${JSON.stringify(e)}`,()=>Vs(e),t)}extrude(t){let{outline:e,bevel:s=0,bevelSegs:i=3}=t;return this.mesh(`extrude:${s},${i},${JSON.stringify(e)}`,()=>Us(e,s,i),t)}custom(t,e,s={}){return this.mesh(t,e,s)}terrainRecs=[];terrainSeq=0;terrain(t={}){let e=new ei(t),s=Ce[t.surface??"grass"]??Ce.grass,i=t.colormapRes??1024,a=ii(e,t.bands??s.bands,i,e.seed,t.groundDetail??0),r=document.createElement("canvas");r.width=r.height=i,r.getContext("2d").putImageData(new ImageData(a,i,i),0,0);let o=this.uploadTexture(r,!0),n=ai(e.res,t.chunks),l=t.static??!0,c=this.terrainSeq++,h=[],f=[];for(let d=0;d<n;d++)for(let m=0;m<n;m++){let v=si(e,m,d,n,i),g=`terrain:${c}:${m},${d}`,y=this.mesh(g,()=>v.verts,{x:v.x,y:v.y,z:v.z,w:v.w,h:v.h,d:v.d,color:"#ffffff",rough:s.rough,static:l,blob:!1});y.texture=-2,y.grain=1;let T=l?g+"|static":g,w=this.geos.get(T);w.colorView=o,w.bind=this.meshBindFor(w.buf,o,w.normalView,w.mrView),h.push(y),f.push(T)}let u={canvas:r,keys:f};this.terrainRecs.push(u);let p=new oi(e,h,()=>{for(let v of f){let g=this.geos.get(v);g&&(g.vbuf.destroy(),g.buf.destroy(),g.visBuf?.destroy(),g.indirectBuf?.destroy(),g.cullMetaBuf?.destroy(),this.geos.delete(v))}let d=this.terrainRecs.indexOf(u);d>=0&&this.terrainRecs.splice(d,1);let m=this.deformRecs.findIndex(v=>v.terrain===p);if(m>=0){let v=this.deformRecs[m];v.tex.destroy(),v.uni.destroy(),v.patchVbuf?.destroy(),v.baseTex?.destroy(),v.patchUni?.destroy(),this.deformRecs.splice(m,1)}for(let v=this.grassFields.length-1;v>=0;v--)this.grassFields[v].terrain===p&&(this.grassFields[v].grass.destroy(),this.grassFields.splice(v,1))},(d,m)=>{let v=t.surface??"grass",g={snow:"#aecbe8",sand:"#8a6f4f",grass:"#5d4a33",rock:"#48423a"}[v]??"#5d4a33",y=B(m.under??g),T={snow:"#eef4fb",sand:"#d8bd88",grass:"#6f8a52",rock:"#8a8276"}[v]??"#eef4fb",w=B(m.albedo??T),E={map:d,terrain:p,keys:f,under:[y[0],y[1],y[2]],rim:m.rim??1.6,sparkle:m.sparkle??(v==="snow"?.6:0),tex:this.makeDeformTex(d.res),uni:this.device.createBuffer({size:64,usage:b.UNIFORM|b.COPY_DST}),albedo:[w[0],w[1],w[2]],rough:s.rough,berm:d.maxDepth*.3,patchWin:m.patch??240,cells:Math.max(2,Math.round(m.cells??288))};d.thickness>0&&(E.patchVerts=ri(E.cells),E.patchVertCount=E.patchVerts.length/8,E.patchVbuf=this.device.createBuffer({size:E.patchVerts.byteLength,usage:b.VERTEX|b.COPY_DST}),this.device.queue.writeBuffer(E.patchVbuf,0,E.patchVerts.buffer,E.patchVerts.byteOffset,E.patchVerts.byteLength),E.baseTex=this.makeBaseHeightTex(p.field),E.patchUni=this.device.createBuffer({size:80,usage:b.UNIFORM|b.COPY_DST}),this.deformSurfaceBind(E)),this.deformRecs.push(E);for(let z of f){let P=this.geos.get(z);P&&(P.deform=E,P.staticDirty=!0)}},d=>{let m=this.geos.get(f[0])?.colorView??this.whiteView,v=new Kc({heights:e.heights,res:e.res,size:e.size,baseY:e.baseY},m,this.sampler,this.format,this.sampleCount,this.lights3d.layout,d);return v.rebuild(this.device),v.setWorldUniforms(this.uniforms),this.grassFields.push({terrain:p,grass:v,colorKey:f[0]}),v});return p}makeDeformTex(t){return this.device.createTexture({size:{width:t,height:t},format:"r32float",usage:b.TEXTURE_BINDING|2})}makeBaseHeightTex(t){let e=t.res+1,s=this.device.createTexture({size:{width:e,height:e},format:"r32float",usage:b.TEXTURE_BINDING|2});return this.device.queue.writeTexture({texture:s},t.heights,{bytesPerRow:e*4},{width:e,height:e}),s}deformSurfaceBind(t){let e=this.geos.get(t.keys[0])?.colorView??this.whiteView;t.patchBind=this.device.createBindGroup({layout:this.deformSurfaceLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:t.patchUni}},{binding:2,resource:t.baseTex.createView()},{binding:3,resource:t.tex.createView()},{binding:4,resource:this.sampler},{binding:5,resource:e},{binding:6,resource:this.envView??this.whiteView}]})}canvasEl=null;_fx=null;ssao(t=!0){this._fx?.ssao(t)}rays(t=!0){this._fx?.rays(t)}curInvVp=null;followCfg=null;rig=null;surface(t){for(let[,e]of this.geos){if(!e.list.includes(t))continue;if(!e.skinned)return new _e(e.verts);let s=Math.floor(e.verts.length/11),i=new Float32Array(s*8);for(let a=0;a<s;a++)for(let r=0;r<8;r++)i[a*8+r]=e.verts[a*11+r];return new _e(i)}throw new Error("world.surface(): mesh not found in any bucket")}lines(t,e={}){this.vecLayer||(this.vecLayer=new ya(this.device,this.format,this.sampleCount));let s=new Re(ti(t,e.closed),e);return this.vecLayer.shapes.push(s),s}updateAgentGizmos(){let t=this.agents3d;if(!t||!t.debug){if(this.agentGizmos)for(let n of Object.values(this.agentGizmos))n.segs.length=0;return}let e=this.agentGizmos??={vel:this.lines([],{color:"#66ff88",width:2}),force:this.lines([],{color:"#ffaa33",width:2}),feeler:this.lines([],{color:"#5cf0ff",width:1.5}),field:this.lines([],{color:"#ff55cc",width:1.5}),path:this.lines([],{color:"#b088ff",width:2})},s=e.vel.segs,i=e.force.segs,a=e.feeler.segs,r=e.field.segs,o=e.path.segs;s.length=0,i.length=0,a.length=0,r.length=0,o.length=0;for(let n of t.agents){let l=n.pos,c=n.speed;s.push([l.x,l.y,l.z,l.x+n.vel.x*.3,l.y+n.vel.y*.3,l.z+n.vel.z*.3]),i.push([l.x,l.y,l.z,l.x+n.force.x*.04,l.y+n.force.y*.04,l.z+n.force.z*.04]);let h=n.behaviors.find(u=>u.kind==="avoid");if(h&&c>.1){let u=(h.lookAhead??2)*(.5+.5*c/Math.max(n.maxSpeed,.001));a.push([l.x,l.y,l.z,l.x+n.vel.x/c*u,l.y+n.vel.y/c*u,l.z+n.vel.z/c*u])}let f=n.navPath;if(f)for(let u=0;u<f.length-1;u++)o.push([f[u].x,f[u].y+.4,f[u].z,f[u+1].x,f[u+1].y+.4,f[u+1].z])}for(let n of t.fields){let l=n.at(),c=n.radius,h=24;for(let f=0;f<h;f++){let u=f/h*Math.PI*2,p=(f+1)/h*Math.PI*2;r.push([l.x+Math.cos(u)*c,l.y,l.z+Math.sin(u)*c,l.x+Math.cos(p)*c,l.y,l.z+Math.sin(p)*c])}}}wireframeEdges(t,e=20){return ae(t,e)}async loadWireframe(t,e={}){this.vecLayer||(this.vecLayer=new ya(this.device,this.format,this.sampleCount));let s=[];if(/\.glb$/i.test(t)){let o=ga(await He(t));for(let n of o.primitives)s.push(n.verts);Ze(s,o.bounds)}else{let o=ma(await he(t));for(let n of o.groups)s.push(n.verts);Ze(s,o.bounds)}let i=[],a=0;for(let o of s)a+=o.length/24,i.push(...ae(o,e.angle??20));if(e.angle==null&&i.length<a*.3){i.length=0;for(let o of s)i.push(...ae(o,0))}let r=new Re(i,e);if(this.vecLayer.shapes.push(r),e.hiddenLine){let o=[];for(let n=0;n<s.length;n++){let l="ghost:"+t+"#"+n+"#"+this.ghostShapes.length,c=this.geos.get(l);c||(c=this.makeGeo(s[n]),c.depthOnly=!0,this.geos.set(l,c));let h=new Je({blob:!1});c.list.push(h),o.push(h)}this.ghostShapes.push({shape:r,parts:o})}return r}screenRay(t){if(!this.curVp||!this.canvasEl)return null;let e=this.canvasEl.getBoundingClientRect();if(!e.width||!e.height)return null;let s=(t.clientX-e.left)/e.width*2-1,i=1-(t.clientY-e.top)/e.height*2;this.curInvVp||(this.curInvVp=qt(this.curVp));let a=xs(this.curInvVp,s,i);return{...a,ground:(r=0)=>bs(a.origin,a.dir,r)}}async pick(t,e={}){if(!this.curVp||!this.canvasEl)return null;let s=this.canvasEl,i=s.width,a=s.height;if(!i||!a)return null;let r=s.getBoundingClientRect();if(!r.width||!r.height)return null;let o=Math.max(0,Math.min(i-1,Math.round((t.clientX-r.left)/r.width*i))),n=Math.max(0,Math.min(a-1,Math.round((t.clientY-r.top)/r.height*a))),l=e.occlude!==!1;this.ensurePickPipeline(),this.ensurePickTargets(i,a);let c=[],h=0,f=0,u=(w,E,z,P,k,M)=>{let x=new Uint32Array(E),S=!1;for(let A=0;A<E;A++){let _=P[A]?.inputEnabled?1:0;x[A]=_,S||=_===1}!S&&!l||((!w.pickFlagsBuf||(w.pickFlagsCap??0)<E)&&(w.pickFlagsBuf?.destroy(),w.pickFlagsBuf=this.device.createBuffer({size:Math.max(E*4,64),usage:b.STORAGE|b.COPY_DST}),w.pickFlagsCap=Math.max(E,16)),this.device.queue.writeBuffer(w.pickFlagsBuf,0,x),c.push({base:h,count:E,buf:z,vbuf:w.vbuf,vertCount:w.vertCount,map:P,flags:w.pickFlagsBuf,slot:f++,indirect:k,vis:M}),h+=E)};for(let[,w]of this.geos)if(!(w.skinned||w.deform||w.depthOnly)){if(w.isStatic){w.list.length&&w.visBuf&&w.indirectBuf&&u(w,w.list.length,w.buf,w.list.slice(),w.indirectBuf,w.visBuf);continue}w.drawCount&&w.packMap&&u(w,w.drawCount,w.buf,w.packMap.slice(0,w.drawCount)),w.transCount&&w.transBuf&&w.transMap&&u(w,w.transCount,w.transBuf,w.transMap.slice(0,w.transCount))}if(!c.length)return null;let p=c.length*256;(!this.pickBaseBuf||this.pickBaseBuf.size<p)&&(this.pickBaseBuf?.destroy(),this.pickBaseBuf=this.device.createBuffer({size:Math.max(p,256*16),usage:b.UNIFORM|b.COPY_DST}));let d=this.pickBaseBuf,m=new Uint32Array(2);m[1]=l?1:0;for(let w of c)m[0]=w.base,this.device.queue.writeBuffer(d,w.slot*256,m);let v=this.device.createCommandEncoder(),g=v.beginRenderPass({colorAttachments:[{view:this.pickTex.createView(),clearValue:{r:4294967295,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:this.pickDepth.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}});g.setScissorRect(o,n,1,1);for(let w of c){let E=[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:w.buf}},{binding:2,resource:{buffer:d,offset:0,size:256}},{binding:3,resource:{buffer:w.flags}}];w.indirect?(g.setPipeline(this.pickStaticPipeline),g.setBindGroup(0,this.device.createBindGroup({layout:this.pickStaticLayout,entries:[...E,{binding:4,resource:{buffer:w.vis}}]}),[w.slot*256]),g.setVertexBuffer(0,w.vbuf),g.drawIndirect(w.indirect,0)):(g.setPipeline(this.pickPipeline),g.setBindGroup(0,this.device.createBindGroup({layout:this.pickLayout,entries:E}),[w.slot*256]),g.setVertexBuffer(0,w.vbuf),g.draw(w.vertCount,w.count))}g.end();let y=this.device.createBuffer({size:256,usage:b.MAP_READ|b.COPY_DST});v.copyTextureToBuffer({texture:this.pickTex,origin:{x:o,y:n,z:0}},{buffer:y,bytesPerRow:256},{width:1,height:1}),this.device.queue.submit([v.finish()]),await y.mapAsync(1);let T=new Uint32Array(y.getMappedRange())[0];if(y.unmap(),y.destroy(),T===4294967295)return null;for(let w of c)if(T>=w.base&&T<w.base+w.count){let E=w.map[T-w.base];return E?{mesh:E,id:T}:null}return null}ensurePickPipeline(){if(this.pickPipeline)return;this.pickLayout=this.device.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:3,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let t=[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}],e={primitive:{topology:"triangle-list",cullMode:"back"},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},multisample:{count:1}},s=$(this.device,eh,"pick");this.pickPipeline=this.device.createRenderPipeline({layout:this.device.createPipelineLayout({bindGroupLayouts:[this.pickLayout]}),vertex:{module:s,entryPoint:"vs",buffers:t},fragment:{module:s,entryPoint:"fs",targets:[{format:"r32uint"}]},...e}),this.pickStaticLayout=this.device.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:3,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:4,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let i=$(this.device,D0,"pick-static");this.pickStaticPipeline=this.device.createRenderPipeline({layout:this.device.createPipelineLayout({bindGroupLayouts:[this.pickStaticLayout]}),vertex:{module:i,entryPoint:"vs",buffers:t},fragment:{module:i,entryPoint:"fs",targets:[{format:"r32uint"}]},...e})}ensurePickTargets(t,e){this.pickTex&&this.pickW===t&&this.pickH===e||(this.pickTex?.destroy(),this.pickDepth?.destroy(),this.pickTex=this.device.createTexture({size:[t,e],format:"r32uint",usage:b.RENDER_ATTACHMENT|1}),this.pickDepth=this.device.createTexture({size:[t,e],format:Y,usage:b.RENDER_ATTACHMENT}),this.pickW=t,this.pickH=e)}project(t,e,s){if(!this.curVp||!this.canvasEl)return null;let i=this.canvasEl.getBoundingClientRect(),a=gs(this.curVp,{x:t,y:e,z:s});return{x:(a.x*.5+.5)*i.width,y:(.5-a.y*.5)*i.height,depth:a.z,visible:Math.abs(a.x)<=1&&Math.abs(a.y)<=1&&a.z>0&&a.z<1}}follow(t,e={}){if(!t){this.followCfg=null;return}this.followCfg={target:t,offset:{x:e.offset?.x??0,y:e.offset?.y??10,z:e.offset?.z??14},look:{x:e.look?.x??0,y:e.look?.y??1.5,z:e.look?.z??0},ease:e.ease??3};let s=this.followCfg;this.camera.x=t.x+s.offset.x,this.camera.y=t.y+s.offset.y,this.camera.z=t.z+s.offset.z,this.camera.tx=t.x+s.look.x,this.camera.ty=t.y+s.look.y,this.camera.tz=t.z+s.look.z}orbit(t={}){if(!this.canvasEl)throw new Error("orbit(): no canvas \u2014 create the world via game.world3d()");return this.rig?.detach(),this.rig=new Zs(this,this.canvasEl,t),this.rig}tick(t){if(this.rig?.update(t),this.followCfg){let e=this.followCfg,s=this.camera,i=Math.min(1,e.ease*t);s.x+=(e.target.x+e.offset.x-s.x)*i,s.y+=(e.target.y+e.offset.y-s.y)*i,s.z+=(e.target.z+e.offset.z-s.z)*i,s.tx+=(e.target.x+e.look.x-s.tx)*i,s.ty+=(e.target.y+e.look.y-s.ty)*i,s.tz+=(e.target.z+e.look.z-s.tz)*i}this.time+=t,this.animated=this.animated.filter(e=>!e.parts[0]?.dead);for(let e of this.animated)e.update(t);for(let e=this.trails.length-1;e>=0;e--)this.trails[e].update(t)||this.trails.splice(e,1);this.fx.update(t),this.agents3d?.tick(t),this.updateAgentGizmos()}burst(t,e,s,i,a={}){this.fx.burst(ce(t),e,s,i,a)}emitter(t={}){return this.gpu||(this.gpu=new qc(this.device,this.format,this.sampleCount,this.filter)),this.gpu.emitter(t)}light(t={}){let e=this.lights3d.light(t);return t.beam&&(t.type??"point")==="spot"&&this.beams.push({light:e,opts:t.beam===!0?{}:t.beam}),e}shadows(t=!0){if(t===!1){this.shadowOpts=null,this.shadowTex?.destroy(),this.shadowTex=null,this.lights3d.setShadowMap(null),this.blobs.enabled=!0;return}let e=t===!0?{}:t;this.blobs.enabled=!1,this.shadowOpts={size:e.size??30,res:e.res??2048,bias:e.bias??3e-4},this.shadowTex?.destroy(),this.shadowTex=this.device.createTexture({size:{width:this.shadowOpts.res,height:this.shadowOpts.res},format:Y,usage:b.RENDER_ATTACHMENT|b.TEXTURE_BINDING}),this.lights3d.setShadowMap(this.shadowTex.createView())}sky(t={}){return this.skyLayer||(this.skyLayer=new jr(this.device,this.format,this.sampleCount)),this.skyHandle=new li(t),this.skyHandle}agents(t={}){return this.agents3d||(this.agents3d=new wi(t)),this.agents3d}water(t={}){this.waterLayer||(this.waterLayer=new to(this.device,this.format,this.sampleCount,this.lights3d.layout));let e=new ui(t);return this.waters.push(e),e}voxels(t={}){return this.voxelLayer||(this.voxelLayer=new oo(this.device,this.format,this.sampleCount,this.uniforms,this.camera,t)),this.voxelLayer}voxelEditor(t,e={}){return new xi(this,t,e)}underwater(t={}){this.underwaterLayer||(this.underwaterLayer=new co(this.device,this.format),this.lights3d.setCaustic(this.underwaterLayer.causticView));let e=t.water??this.waters.find(s=>s.kind==="grid")??null;return this.underwater3d=new bi(t,e),this.underwater3d}compositeUnderwater(t,e){this.underwaterLayer?.composite(t,e)}renderUnderwaterShafts(t,e,s,i){this.underwaterLayer?.renderShafts(t,e,s,i)}flare(t=!0){this.flareOn=t}get sunScreen(){return this.sunScreenCache}setSun(t,e,s,i){this.sun.x=t,this.sun.y=e,this.sun.z=s,i!=null&&(this.sun.ambient=i),this.envCustom||(this.envDirty=!0)}setAmbient(t,e,s){this.sun.ambient=t,e!=null&&(this.sun.sky=e),s!=null?this.sun.ground=s:e!=null&&(this.sun.ground=e),this.envCustom||(this.envDirty=!0)}group(t={}){return new Ro(t)}lookAt(t,e,s,i){let a=we(t.x,t.y,t.z,e,s,i);t.yaw=a.yaw,t.pitch=a.pitch}afterSubmit(){this.gpu?.afterSubmit()}trail(t,e={}){let s=e.noiseFrame;s==null&&(this.trailNoise<0&&(this.trailNoise=this.atlas.add(ws({size:256,cell:24,octaves:4,seed:11}))),s=this.trailNoise);let i=e.width;if(i==null&&e.follow){let r=e.follow,o=[r.w,r.h,r.d].filter(n=>typeof n=="number");o.length&&(i=o.reduce((n,l)=>n+l,0)/o.length)}let a=new nh(ce(t),s,{...e,width:i},this.trailSeed++%16/16);return a.fx=this.fx,this.trails.push(a),a}billboard(t){let e=new Qc(t);return this.bills.push(e),e}blobShadow(t={}){let e=new th(t);return this.blobShadowsList.push(e),e}wisp(t){let e=new ah(t);return this.wisps.push(e),e}get counts(){let t=0,e=0,s=0,i=(this.bills.length?1:0)+(this.wisps.length?1:0)+(this.trails.length?1:0)+(this.fx.count?1:0)+(this.blobCount?1:0)+this.waters.length;for(let r of this.geos.values()){if(r.isStatic){s+=r.list.length,r.list.length&&i++;continue}t+=r.list.length,e+=r.drawCount,r.drawCount&&i++}let a=this.gpu?.count??0;return i+=this.gpu?.list.length??0,i+=this.grassFields.length*2,this.vecLayer?.count&&i++,{meshes:t,drawn:e,culled:t-e,staticMeshes:s,billboards:this.bills.length,blobs:this.blobCount,lines:this.vecLayer?.count??0,wisps:this.wisps.length,trails:this.trails.length,particles:this.fx.count,gpuParticles:a,waters:this.waters.length,draws:i}}mesh(t,e,s){let i=s.static?t+"|static":t,a=this.geos.get(i);a||(a=this.makeGeo(e()),s.static&&(a.isStatic=!0,a.visBuf=this.device.createBuffer({size:256*4,usage:b.STORAGE|b.COPY_DST}),a.indirectBuf=this.device.createBuffer({size:16,usage:b.STORAGE|b.COPY_DST|b.INDIRECT}),a.cullMetaBuf=this.device.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST})),this.geos.set(i,a));let r=new Je(s);return a.list.push(r),a.isStatic&&(a.staticDirty=!0),r}makeGeo(t,e,s,i){let a=this.device.createBuffer({size:256*yt*4,usage:b.STORAGE|b.COPY_DST}),r=this.device.createBuffer({size:t.byteLength,usage:b.VERTEX|b.COPY_DST});this.device.queue.writeBuffer(r,0,t);let o=e?this.uploadTexture(e,!0):void 0,n=i?this.uploadTexture(i,!1):void 0,l=s?this.uploadTexture(s,!1):void 0;return{verts:t,vertCount:t.length/8,list:[],drawCount:0,data:new Float32Array(256*yt),vbuf:r,buf:a,bind:this.meshBindFor(a,o,l,n),colorSrc:e,normalSrc:s,mrSrc:i,colorView:o,normalView:l,mrView:n}}paletteAlloc(t){let e=this.palettesTop;if(this.palettesTop+=t,this.palettesTop*16>this.palettesData.length){let s=this.palettesData.length;for(;s<this.palettesTop*16;)s*=2;let i=new Float32Array(s);i.set(this.palettesData),this.palettesData=i,this.palettesBuf.destroy(),this.palettesBuf=this.device.createBuffer({size:s*4,usage:b.STORAGE|b.COPY_DST});for(let[,a]of this.geos)a.skinned&&(a.bind=this.skinBindFor(a),a.shadowBind=void 0)}return e}skinnedMesh(t,e,s,i,a,r){let o=this.geos.get(t);if(!o){let l=e(),c=this.device.createBuffer({size:l.byteLength,usage:b.VERTEX|b.COPY_DST});this.device.queue.writeBuffer(c,0,l);let h=this.device.createBuffer({size:256*yt*4,usage:b.STORAGE|b.COPY_DST});o={verts:new Float32Array(l),vertCount:l.byteLength/44,list:[],drawCount:0,data:new Float32Array(256*yt),vbuf:c,buf:h,bind:null,skinned:!0,basesData:new Uint32Array(256),colorSrc:s,normalSrc:i,mrSrc:a,colorView:s?this.uploadTexture(s,!0):void 0,normalView:i?this.uploadTexture(i,!1):void 0,mrView:a?this.uploadTexture(a,!1):void 0},o.basesBuf=this.device.createBuffer({size:256*4,usage:b.STORAGE|b.COPY_DST}),o.bind=this.skinBindFor(o),this.geos.set(t,o)}let n=new Je({blob:!1});return o.colorSrc&&(n.texture=-2),o.normalSrc&&(n.normalMap=-2),n.paletteBase=this.paletteAlloc(r),o.list.push(n),n}skinBindFor(t){return this.device.createBindGroup({layout:this.skinLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:t.buf}},{binding:2,resource:this.sampler},{binding:3,resource:t.colorView??this.textureView??this.whiteView},{binding:4,resource:t.normalView??this.textureView??this.flatNormalView},{binding:5,resource:this.envView??this.whiteView},{binding:6,resource:t.mrView??this.whiteView},{binding:7,resource:{buffer:this.palettesBuf}},{binding:8,resource:{buffer:t.basesBuf}}]})}modelMesh(t,e,s,i,a,r){let o=this.geos.get(t);o||(o=this.makeGeo(e,s,i,r),this.geos.set(t,o));let n=new Je(a);return o.colorSrc&&(n.texture=-2),o.normalSrc&&(n.normalMap=-2),o.list.push(n),n}async loadObj(t,e={}){let s=await ie(t);if(s.kind!=="obj")throw new Error(`loadObj: ${t} is not an OBJ`);let{data:i,mats:a,imgs:r}=s,o=[];for(let n=0;n<i.groups.length;n++){let l=i.groups[n],c=l.material?a[l.material]:void 0,h=r[n];o.push(this.modelMesh("obj:"+t+"#"+n,l.verts,h,void 0,{x:e.x,y:e.y,z:e.z,w:e.w,h:e.h,d:e.d,yaw:e.yaw,pitch:e.pitch,roll:e.roll,alpha:e.alpha,color:e.color??(h?"#ffffff":c?wt(c.color[0],c.color[1],c.color[2]):void 0),metallic:e.metallic??0,rough:e.rough??.75}))}return new me(o)}async loadGlb(t,e={}){let s=await ie(t);if(s.kind!=="glb")throw new Error(`loadGlb: ${t} is not a GLB`);let{data:i,fit:a,bitmaps:r}=s,o=!!i.rig,n=o?new Ro({x:e.x,y:e.y,z:e.z,yaw:e.yaw,pitch:e.pitch,roll:e.roll}):null,l=o?"glbanim:"+t+"#":"glb:"+t+"#",c=[],h=[],f=[];for(let u=0;u<i.primitives.length;u++){let p=i.primitives[u],d=p.material!=null?i.materials[p.material]:void 0,m=d?.colorImage!=null?r[d.colorImage]:void 0,v=d?.normalImage!=null?r[d.normalImage]:void 0,g=d?.mrImage!=null?r[d.mrImage]:void 0,y=p.skin!=null&&!!p.joints&&!!p.weights&&!!i.rig,T=p.verts,w;if(y&&i.rig){w=this.skinnedMesh(l+u,()=>{let E=T.length/8,z=new ArrayBuffer(E*44),P=new DataView(z),k=a.scale,M=a.center,x=p.joints,S=p.weights;for(let A=0;A<E;A++){let _=A*8,R=A*44;P.setFloat32(R,(T[_]-M[0])*k,!0),P.setFloat32(R+4,(T[_+1]-M[1])*k,!0),P.setFloat32(R+8,(T[_+2]-M[2])*k,!0),P.setFloat32(R+12,T[_+3],!0),P.setFloat32(R+16,T[_+4],!0),P.setFloat32(R+20,T[_+5],!0),P.setFloat32(R+24,T[_+6],!0),P.setFloat32(R+28,T[_+7],!0);for(let C=0;C<4;C++)P.setUint16(R+32+C*2,x[A*4+C],!0);for(let C=0;C<4;C++)P.setUint8(R+40+C,Math.max(0,Math.min(255,Math.round(S[A*4+C]*255))))}return z},m,v,g,i.rig.skins[p.skin].joints.length),Object.assign(w,{alpha:e.alpha??d?.color[3]??1,color:e.color??(d?wt(d.color[0],d.color[1],d.color[2]):"#ffffff"),metallic:e.metallic??d?.metallic??0,rough:e.rough??d?.rough??.8,bump:d?.normalScale??1,parent:n}),c.push(w),h.push({mesh:w,skin:p.skin,palette:new Float32Array(i.rig.skins[p.skin].joints.length*16)});continue}w=this.modelMesh(l+u,T,m,v,{x:o?0:e.x,y:o?0:e.y,z:o?0:e.z,w:o?1:e.w,h:o?1:e.h,d:o?1:e.d,yaw:o?0:e.yaw,pitch:o?0:e.pitch,roll:o?0:e.roll,alpha:e.alpha??d?.color[3],color:e.color??(d?wt(d.color[0],d.color[1],d.color[2]):"#ffffff"),metallic:e.metallic??d?.metallic??0,rough:e.rough??d?.rough??.8,bump:d?.normalScale??1,parent:n},g),c.push(w),!p.baked&&i.rig&&f.push({mesh:w,node:p.node})}if(o&&i.rig&&n){let u=new Qs(c,i.rig,n,h,f,a);return(e.w!=null||e.h!=null||e.d!=null)&&(u.size=e.w??e.h??e.d??1),this.animated.push(u),u}return new me(c)}async env(t=!0){if(t===!1){this.envStrength=0;return}if(typeof t=="object"&&!(t instanceof HTMLCanvasElement)){t.strength!=null&&(this.envStrength=t.strength);return}if(typeof t=="string"){let e=await Xt(t);e&&(this.envSource=e,this.envCustom=!0,this.envDirty=!0);return}t instanceof HTMLCanvasElement&&(this.envSource=t,this.envCustom=!0,this.envDirty=!0)}bakeProceduralEnv(){let s=document.createElement("canvas");s.width=256,s.height=128;let i=s.getContext("2d"),a=this.sun.sky==="#ffffff"?"#a8bce0":this.sun.sky,r=this.sun.ground==="#ffffff"?"#5a5248":this.sun.ground,o=B(a),n=B(r),l=(g,y,T=0)=>`rgb(${Math.min(255,g[0]*255*y+T)},${Math.min(255,g[1]*255*y+T)},${Math.min(255,g[2]*255*y+T)})`,c=i.createLinearGradient(0,0,0,128);c.addColorStop(0,l(o,.45)),c.addColorStop(.34,l(o,.9)),c.addColorStop(.485,l(o,1.05,90)),c.addColorStop(.5,l(o,1,120)),c.addColorStop(.505,l(n,.9)),c.addColorStop(.7,l(n,.55)),c.addColorStop(1,l(n,.3)),i.fillStyle=c,i.fillRect(0,0,256,128);let h=Math.hypot(this.sun.x,this.sun.y,this.sun.z)||1,f=-this.sun.x/h,u=-this.sun.y/h,p=-this.sun.z/h,d=(Math.atan2(f,p)/(Math.PI*2)+.5)*256,m=(.5-Math.asin(Math.max(-1,Math.min(1,u)))/Math.PI)*128,v=i.createRadialGradient(d,m,1,d,m,22);return v.addColorStop(0,"rgba(255,252,240,1)"),v.addColorStop(.12,"rgba(255,248,225,1)"),v.addColorStop(.4,"rgba(255,238,190,0.55)"),v.addColorStop(1,"rgba(255,238,190,0)"),i.fillStyle=v,i.fillRect(0,0,256,128),s}uploadEnv(){let t=this.envCustom&&this.envSource?this.envSource:this.bakeProceduralEnv();this.envCustom||(this.envSource=t);let e=Math.max(2,t.width),s=Math.max(1,t.height),i=1+Math.floor(Math.log2(Math.max(e,s)));this.envTex?.destroy(),this.envTex=this.device.createTexture({size:{width:e,height:s},format:"rgba8unorm-srgb",mipLevelCount:i,usage:b.TEXTURE_BINDING|2|b.RENDER_ATTACHMENT});let a=document.createElement("canvas");a.width=e,a.height=s,a.getContext("2d").drawImage(t,0,0,e,s);for(let r=0;r<i;r++)if(this.device.queue.copyExternalImageToTexture({source:a},{texture:this.envTex,mipLevel:r},{width:a.width,height:a.height}),r+1<i){let o=document.createElement("canvas");o.width=Math.max(1,a.width>>1),o.height=Math.max(1,a.height>>1),o.getContext("2d").drawImage(a,0,0,o.width,o.height),a=o}this.envView=this.envTex.createView();for(let[,r]of this.geos)r.bind=r.skinned?this.skinBindFor(r):this.meshBindFor(r.buf,r.colorView,r.normalView,r.mrView),r.transBuf&&(r.transBind=this.meshBindFor(r.transBuf,r.colorView,r.normalView,r.mrView)),r.isStatic&&r.visBuf&&this.staticBinds(r);for(let r of this.deformRecs)r.patchUni&&this.deformSurfaceBind(r);this.envDirty=!1}meshBindFor(t,e,s,i){return this.device.createBindGroup({layout:this.meshLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:t}},{binding:2,resource:this.sampler},{binding:3,resource:e??this.textureView??this.whiteView},{binding:4,resource:s??this.textureView??this.flatNormalView},{binding:5,resource:this.envView??this.whiteView},{binding:6,resource:i??this.whiteView}]})}uploadTexture(t,e){let s=this.device.createTexture({size:{width:t.width,height:t.height},format:e?"rgba8unorm-srgb":"rgba8unorm",usage:b.TEXTURE_BINDING|2|b.RENDER_ATTACHMENT});return this.device.queue.copyExternalImageToTexture({source:t},{texture:s},{width:t.width,height:t.height}),s.createView()}rebuild(t){this.device=t,this.uniforms=t.createBuffer({size:this.uniformData.byteLength,usage:b.UNIFORM|b.COPY_DST}),this.bbBuf=t.createBuffer({size:this.bbData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.wispBuf=t.createBuffer({size:this.wispData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.trailBuf=t.createBuffer({size:this.trailData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.fxBuf=t.createBuffer({size:this.fxData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.sampler=t.createSampler({magFilter:this.filter,minFilter:this.filter,mipmapFilter:"linear"});let e=t.createTexture({size:{width:1,height:1},format:"rgba8unorm",usage:b.TEXTURE_BINDING|2});t.queue.writeTexture({texture:e},new Uint8Array([255,255,255,255]),{bytesPerRow:256},{width:1,height:1}),this.whiteView=e.createView();let s=t.createTexture({size:{width:1,height:1},format:"rgba8unorm",usage:b.TEXTURE_BINDING|2});t.queue.writeTexture({texture:s},new Uint8Array([128,128,255,255]),{bytesPerRow:256},{width:1,height:1}),this.flatNormalView=s.createView(),this.meshLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:4,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:5,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:6,visibility:b.STAGE_FRAGMENT,texture:{}}]}),this.bbLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}}]}),this.wispLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,texture:{}}]}),this.shadowLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let i=t.createShaderModule({code:Ao});this.shadowPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.shadowLayout]}),vertex:{module:i,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"none"}}),this.shadowUni=t.createBuffer({size:64,usage:b.UNIFORM|b.COPY_DST}),this.shadowTex=null,this.lights3d.rebuild(t);let a=t.createShaderModule({code:Ta});this.vecLayer?.rebuild(t),this.envTex=null,this.envView=null,this.envDirty=!0,this.blobLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]}),this.blobBuf=t.createBuffer({size:this.blobData.byteLength,usage:b.STORAGE|b.COPY_DST});let r=$(t,B0,"World3d blobs");this.blobPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.blobLayout]}),vertex:{module:r,entryPoint:"vs"},fragment:{module:r,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-strip"},multisample:{count:this.sampleCount}}),this.blobBind=t.createBindGroup({layout:this.blobLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.blobBuf}}]});let o=t.createShaderModule({code:I0}),n=t.createShaderModule({code:G0}),l=t.createShaderModule({code:U0}),c=t.createShaderModule({code:V0});for(let g of[a,o,n,l,c])g.getCompilationInfo().then(y=>{for(let T of y.messages)T.type==="error"&&console.error(`World3d WGSL ${T.lineNum}:${T.linePos} ${T.message}`)});this.meshPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.meshLayout,this.lights3d.layout]}),vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},fragment:{module:a,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}}),this.meshBlendPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.meshLayout,this.lights3d.layout]}),vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},fragment:{module:a,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}}),this.skinLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:4,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:5,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:6,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:7,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:8,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let h=$(t,Dc(Ta,7,0),"World3d skinned mesh");this.skinPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.skinLayout,this.lights3d.layout]}),vertex:{module:h,entryPoint:"vs",buffers:Bc},fragment:{module:h,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}}),this.skinShadowLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:3,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let f=$(t,Dc(Ao,2,0),"World3d skinned shadow");this.skinShadowPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.skinShadowLayout]}),vertex:{module:f,entryPoint:"vs",buffers:Bc},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"none"}}),this.palettesBuf=t.createBuffer({size:this.palettesData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.cullLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_COMPUTE,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_COMPUTE,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}},{binding:3,visibility:b.STAGE_COMPUTE,buffer:{type:"storage"}},{binding:4,visibility:b.STAGE_COMPUTE,buffer:{type:"uniform"}}]}),this.cullPipeline=t.createComputePipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.cullLayout]}),compute:{module:$(t,C0,"World3d GPU cull"),entryPoint:"cs"}}),this.cullUni=t.createBuffer({size:208,usage:b.UNIFORM|b.COPY_DST});let u=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:4,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:5,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:6,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:9,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});this.staticMeshLayout=u;let p=$(t,zo(Ta,9),"World3d static mesh");this.staticPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[u,this.lights3d.layout]}),vertex:{module:p,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},fragment:{module:p,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}}),this.deformStaticLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:4,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:5,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:6,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:7,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:8,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,texture:{sampleType:"unfilterable-float"}},{binding:9,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]}),this.deformSurfaceLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:2,visibility:b.STAGE_VERTEX,texture:{sampleType:"unfilterable-float"}},{binding:3,visibility:b.STAGE_VERTEX,texture:{sampleType:"unfilterable-float"}},{binding:4,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:5,visibility:b.STAGE_FRAGMENT,texture:{}},{binding:6,visibility:b.STAGE_FRAGMENT,texture:{}}]});let d=$(t,F0,"World3d snow layer");this.deformSurfacePipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.deformSurfaceLayout,this.lights3d.layout]}),vertex:{module:d,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},fragment:{module:d,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}});let m=$(t,zo(L0(Ta),9),"World3d deform terrain");this.deformStaticPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.deformStaticLayout,this.lights3d.layout]}),vertex:{module:m,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},fragment:{module:m,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}}),this.staticShadowLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let v=$(t,zo(Ao,2),"World3d static shadow");this.staticShadowPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.staticShadowLayout]}),vertex:{module:v,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"none"}}),this.ghostPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.meshLayout,this.lights3d.layout]}),vertex:{module:a,entryPoint:"vs",buffers:[{arrayStride:32,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"}]}]},fragment:{module:a,entryPoint:"fs",targets:[{format:this.format,writeMask:0}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}}),this.bbPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.bbLayout]}),vertex:{module:o,entryPoint:"vs"},fragment:{module:o,entryPoint:"fs",targets:[{format:this.format}]},depthStencil:{format:Y,depthWriteEnabled:!0,depthCompare:"less-equal"},primitive:{topology:"triangle-strip"},multisample:{count:this.sampleCount}}),this.wispPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.wispLayout]}),vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"none"},multisample:{count:this.sampleCount}}),this.trailPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.wispLayout]}),vertex:{module:l,entryPoint:"vs"},fragment:{module:l,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"back"},multisample:{count:this.sampleCount}}),this.trailUpPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.wispLayout]}),vertex:{module:l,entryPoint:"vs",constants:{UP:1}},fragment:{module:l,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list",cullMode:"none"},multisample:{count:this.sampleCount}}),this.fxPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.bbLayout,this.lights3d.layout]}),vertex:{module:c,entryPoint:"vs"},fragment:{module:c,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-strip"},multisample:{count:this.sampleCount}});for(let[,g]of this.geos)g.vbuf=t.createBuffer({size:g.verts.byteLength,usage:b.VERTEX|b.COPY_DST}),t.queue.writeBuffer(g.vbuf,0,g.verts),g.buf=t.createBuffer({size:Math.max(g.data.byteLength,256*yt*4),usage:b.STORAGE|b.COPY_DST}),g.colorView=g.colorSrc?this.uploadTexture(g.colorSrc,!0):void 0,g.mrView=g.mrSrc?this.uploadTexture(g.mrSrc,!1):void 0,g.normalView=g.normalSrc?this.uploadTexture(g.normalSrc,!1):void 0,g.skinned?(g.basesBuf=t.createBuffer({size:Math.max(4,g.basesData.length)*4,usage:b.STORAGE|b.COPY_DST}),g.bind=this.skinBindFor(g)):g.isStatic?(g.visBuf=t.createBuffer({size:Math.max(256,g.list.length)*4,usage:b.STORAGE|b.COPY_DST}),g.indirectBuf=t.createBuffer({size:16,usage:b.STORAGE|b.COPY_DST|b.INDIRECT}),g.cullMetaBuf=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),g.staticDirty=!0,g.bind=this.meshBindFor(g.buf,g.colorView,g.normalView,g.mrView)):g.bind=this.meshBindFor(g.buf,g.colorView,g.normalView,g.mrView),g.shadowBind=void 0,g.transBuf=void 0,g.transBind=void 0,g.transCount=0;for(let g of this.terrainRecs){let y=this.uploadTexture(g.canvas,!0);for(let T of g.keys){let w=this.geos.get(T);w&&(w.colorView=y,w.bind=this.meshBindFor(w.buf,y,w.normalView,w.mrView))}for(let T of this.grassFields)g.keys.includes(T.colorKey)&&T.grass.setColormap(y)}for(let g of this.grassFields)g.grass.rebuild(t,this.lights3d.layout),g.grass.setWorldUniforms(this.uniforms);for(let g of this.deformRecs)g.tex=this.makeDeformTex(g.map.res),g.uni=t.createBuffer({size:64,usage:b.UNIFORM|b.COPY_DST}),g.map.fullDirty=!0,g.patchVerts&&(g.patchVbuf=t.createBuffer({size:g.patchVerts.byteLength,usage:b.VERTEX|b.COPY_DST}),t.queue.writeBuffer(g.patchVbuf,0,g.patchVerts.buffer,g.patchVerts.byteOffset,g.patchVerts.byteLength),g.baseTex=this.makeBaseHeightTex(g.terrain.field),g.patchUni=t.createBuffer({size:80,usage:b.UNIFORM|b.COPY_DST}),this.deformSurfaceBind(g));this.bbBind=null,this.wispBind=null,this.trailBind=null,this.fxBind=null,this.textureView=null,this.gpu?.rebuild(t),this.skyLayer?.rebuild(t),this.waterLayer?.rebuild(t),this.underwaterLayer?.rebuild(t),this.underwaterLayer&&this.lights3d.setCaustic(this.underwaterLayer.causticView),this.voxelLayer?.rebuild(t,this.uniforms),this.flareLayer?.rebuild(t),this.depthViewFor=null,this.depthViewCache=null,this.lastVp=null,this.lastInv=null}setTexture(t){this.textureView=t;for(let[,e]of this.geos)e.bind=this.meshBindFor(e.buf,e.colorView,e.normalView),e.isStatic&&(e.staticDirty=!0);this.bbBind=this.device.createBindGroup({layout:this.bbLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.bbBuf}},{binding:2,resource:this.sampler},{binding:3,resource:this.textureView}]}),this.wispBind=this.device.createBindGroup({layout:this.wispLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.wispBuf}},{binding:2,resource:this.sampler},{binding:3,resource:this.textureView}]}),this.trailBind=this.device.createBindGroup({layout:this.wispLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.trailBuf}},{binding:2,resource:this.sampler},{binding:3,resource:this.textureView}]}),this.fxBind=this.device.createBindGroup({layout:this.bbLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.fxBuf}},{binding:2,resource:this.sampler},{binding:3,resource:this.textureView}]})}prepare(t,e,s,i,a,r){let o=this.camera,n={x:o.x,y:o.y,z:o.z},l=Te(n,{x:o.tx,y:o.ty,z:o.tz}),c=.1,h=this.uwSavedFog!==void 0?this.uwSavedFog:this.fog,f=h?h.far*2:500,u=ms(o.fov,e,c,f),p=Se(u,l);this.curVp=p,this.curInvVp=null,this.curView=l,this.curProj=u,this.curNear=c,this.curFar=f;let d=ys(l);if(this.curBasis=d,this.skyHandle&&this.skyLayer){let x=this.skyHandle,S=x.tick(s);if(x.drive){let C=Math.min(1,Math.max(0,x.storm));this.sun.x=S.sunDir[0],this.sun.y=S.sunDir[1],this.sun.z=S.sunDir[2],this.sun.ambient=S.ambient*(1-.25*C),this.sun.sky=wt(S.ambSky[0],S.ambSky[1],S.ambSky[2]),this.sun.ground=wt(S.ambGround[0],S.ambGround[1],S.ambGround[2]);let D=S.sunI*(1-.65*C);if(this.sunColData=[S.sunColor[0],S.sunColor[1],S.sunColor[2],D],this.fog){let F=1-.3*C;this.fog.color=wt(S.fog[0]*F,S.fog[1]*F,S.fog[2]*F)}!this.envCustom&&Math.abs(S.sunPos[1]-x.lastBakeY)>.04&&(this.envDirty=!0,x.lastBakeY=S.sunPos[1])}let A={x:o.tx-n.x,y:o.ty-n.y,z:o.tz-n.z},_=Math.hypot(A.x,A.y,A.z)||1,R=Math.tan(o.fov*Math.PI/360);this.skyLayer.write(S,x,this.time,[A.x/_,A.y/_,A.z/_],[d.right.x,d.right.y,d.right.z],[d.up.x,d.up.y,d.up.z],R*e,R)}if(this.underwater3d&&this.underwaterLayer&&!this.underwater3d.dead){let x=this.underwater3d,S=x.water&&!x.water.dead?x.water:this.waters.find(R=>R.kind==="grid"&&!R.dead)??null;x.water=S;let A=this.skyHandle?Math.min(1,Math.max(0,this.skyHandle.storm)):0,_=this.sunColData[3]??1;S?(S.timeNow=this.time,x.tick(n.x,n.y,n.z,S.heightAt(n.x,n.z),A,_)):x.tick(n.x,n.y,n.z,-1e9,A,_),x.submerged?(this.uwSavedFog===void 0&&(this.uwSavedFog=this.fog),this.fog=x.fogNow):this.uwSavedFog!==void 0&&(this.fog=this.uwSavedFog,this.uwSavedFog=void 0),this.underwaterLayer.pack(x,p,n,this.sun,_,this.time,A)}let m=this.fog?B(this.fog.color):[0,0,0,0],v=this.uniformData;v.set(p,0),v.set([n.x,n.y,n.z,0],16),v.set([m[0],m[1],m[2],this.sun.ambient],20),v.set([this.fog?.near??0,this.fog?.far??1,this.fog?1:0,this.time],24);let g=Math.hypot(this.sun.x,this.sun.y,this.sun.z)||1;v.set([this.sun.x/g,this.sun.y/g,this.sun.z/g,0],28),v.set([d.right.x,d.right.y,d.right.z,0],32),v.set([d.up.x,d.up.y,d.up.z,0],36);let y=B(this.sun.sky),T=B(this.sun.ground);v.set([y[0],y[1],y[2],this.envView?this.envStrength:0],40),v.set([T[0],T[1],T[2],0],44),v.set(this.sunColData,48);let w=this.underwater3d;w&&w.causticActive&&w.water?(v.set([1,w.water.levelNow(),w.caustics.scale,w.causticSpeedNow],52),v.set([w.causticStrengthNow,w.caustics.maxDepth,w.caustics.rgbSplit,w.sunSigma[1]],56)):(v.set([0,0,1,1],52),v.set([1,20,0,.05],56)),this.device.queue.writeBuffer(this.uniforms,0,v),this.voxelLayer?.remeshDirty();{let x=n.x-this.sun.x/g*1e3,S=n.y-this.sun.y/g*1e3,A=n.z-this.sun.z/g*1e3,_=p[3]*x+p[7]*S+p[11]*A+p[15];if(_>.001){let R=(p[0]*x+p[4]*S+p[8]*A+p[12])/_,C=(p[1]*x+p[5]*S+p[9]*A+p[13])/_,D=G=>Math.min(1,Math.max(0,(1.25-Math.abs(G))/.4)),F=this.sunColData[3]*D(R)*D(C);this.sunScreenCache=F>.002?{x:R*.5+.5,y:.5-C*.5,ndcX:R,ndcY:C,intensity:F,color:[this.sunColData[0],this.sunColData[1],this.sunColData[2]]}:null}else this.sunScreenCache=null}if((this.flareOn??this.skyHandle?.flare??!1)&&this.sunScreenCache){this.flareLayer||(this.flareLayer=new Zc(this.device,this.format,this.sampleCount,this.sampleCount>1)),this.depthViewFor!==i&&(this.depthViewFor=i,this.depthViewCache=i.createView());let x=this.sunScreenCache;this.flareLayer.update(x.ndcX,x.ndcY,Math.min(1,x.intensity),x.color,a,r,this.depthViewCache)}else this.flareLayer&&(this.flareLayer.visible=!1);let E=null;if(this.shadowOpts&&this.shadowTex){let x=this.shadowOpts,S={x:this.sun.x/g,y:this.sun.y/g,z:this.sun.z/g},A={x:o.tx,y:o.ty,z:o.tz},_=Te({x:A.x-S.x*x.size*2,y:A.y-S.y*x.size*2,z:A.z-S.z*x.size*2},A,Math.abs(S.y)>.99?{x:0,y:0,z:1}:{x:0,y:1,z:0});E=Se(vs(-x.size,x.size,-x.size,x.size,.1,x.size*4),_)}let z=this.cull?ue(p):null,P=this.cull&&E?ue(E):null;if(this.palettesTop>0){for(let x of this.animated)x.writePalettes(this.palettesData);this.device.queue.writeBuffer(this.palettesBuf,0,this.palettesData.buffer,0,this.palettesTop*16*4)}this.ghostShapes=this.ghostShapes.filter(x=>{if(x.shape.dead){for(let S of x.parts)S.kill();return!1}for(let S of x.parts)S.x=x.shape.x,S.y=x.shape.y,S.z=x.shape.z,S.yaw=x.shape.yaw,S.pitch=x.shape.pitch,S.roll=x.shape.roll,S.w=S.h=S.d=x.shape.scale;return!0}),this.blobCount=0;let k=this.blobs.enabled;for(let[,x]of this.geos){if(x.isStatic||(x.list=x.list.filter(A=>!A.dead),x.drawCount=0,!x.list.length))continue;if(x.list.length*yt>x.data.length){let A=x.data.length;for(;A<x.list.length*yt;)A*=2;x.data=new Float32Array(A),x.buf.destroy(),x.buf=this.device.createBuffer({size:A*4,usage:b.STORAGE|b.COPY_DST}),x.bind=this.meshBindFor(x.buf,x.colorView,x.normalView,x.mrView)}let S=0;for(let A of x.list){let _,R,C,D,F,G,W,X,I;if(A.parent){let O=ee(A.x,A.y,A.z,A.yaw,A.pitch,A.roll,A.parent);_=O.x,R=O.y,C=O.z,D=O.yaw,F=O.pitch,G=O.roll,W=A.w*O.scale,X=A.h*O.scale,I=A.d*O.scale}else _=A.x,R=A.y,C=A.z,D=A.yaw,F=A.pitch,G=A.roll,W=A.w,X=A.h,I=A.d;if(z){let O=.55*Math.hypot(W,X,I);if(!se(z,_,R,C,O)&&!(P&&se(P,_,R,C,O)))continue}if(k&&A.blob!==!1){let O=Pa(W,I,R-X*.5-this.blobs.ground,this.blobs,A.blob===!0);O&&this.pushBlob(_,C,O.rx,O.rz,D,O.alpha)}if(x.skinned){if(x.drawCount>=x.basesData.length){let O=new Uint32Array(x.basesData.length*2);O.set(x.basesData),x.basesData=O,x.basesBuf.destroy(),x.basesBuf=this.device.createBuffer({size:O.length*4,usage:b.STORAGE|b.COPY_DST}),x.bind=this.skinBindFor(x),x.shadowBind=void 0}x.basesData[x.drawCount]=A.paletteBase}let L=x.data,V;if(A.alpha<1&&!x.skinned){let O=x.list.length*yt;(!x.transData||x.transData.length<O)&&(x.transData=new Float32Array(O)),L=x.transData,V=S++*yt,(x.transMap??=[])[S-1]=A}else V=x.drawCount++*yt,(x.packMap??=[])[x.drawCount-1]=A;let Q=B(A.color);L[V]=_,L[V+1]=R,L[V+2]=C,L[V+3]=D,L[V+4]=W,L[V+5]=X,L[V+6]=I,L[V+7]=F,L[V+12]=G,L[V+8]=Q[0],L[V+9]=Q[1],L[V+10]=Q[2],L[V+11]=A.alpha*Q[3];let ot=typeof A.tile=="number"?{x:A.tile,y:A.tile}:A.tile;if(L[V+13]=A.grain,L[V+14]=ot.x??1,L[V+15]=ot.y??1,A.texture===-2)L[V+16]=0,L[V+17]=0,L[V+18]=1,L[V+19]=1;else{let O=this.atlas.frames[A.texture>=0?A.texture:0];O?(L[V+16]=O.u0,L[V+17]=O.v0,L[V+18]=O.u1,L[V+19]=O.v1):(L[V+16]=0,L[V+17]=0,L[V+18]=0,L[V+19]=0)}let U=!1;if(A.normalMap===-2)L[V+20]=0,L[V+21]=0,L[V+22]=1,L[V+23]=1,U=!0;else{let O=A.normalMap>=0?this.atlas.frames[A.normalMap]:void 0;O?(L[V+20]=O.u0,L[V+21]=O.v0,L[V+22]=O.u1,L[V+23]=O.v1,U=!0):(L[V+20]=0,L[V+21]=0,L[V+22]=0,L[V+23]=0)}L[V+24]=U?A.bump:0,L[V+25]=A.metallic,L[V+26]=A.rough??1-Math.min(1,Math.max(0,A.gloss))*.85,L[V+27]=A.emissive}if(x.drawCount&&(this.device.queue.writeBuffer(x.buf,0,x.data.buffer,0,x.drawCount*yt*4),x.skinned&&this.device.queue.writeBuffer(x.basesBuf,0,x.basesData.buffer,0,x.drawCount*4)),x.transCount=S,S){let A=S*yt*4;(!x.transBuf||x.transBuf.size<A)&&(x.transBuf?.destroy(),x.transBuf=this.device.createBuffer({size:Math.max(A,yt*4*8),usage:b.STORAGE|b.COPY_DST}),x.transBind=this.meshBindFor(x.transBuf,x.colorView,x.normalView,x.mrView)),this.device.queue.writeBuffer(x.transBuf,0,x.transData.buffer,0,A)}}if(this.bills=this.bills.filter(x=>!x.dead),this.bills.length&&this.bbBind){if(this.bills.length*Mi>this.bbData.length){let x=this.bbData.length;for(;x<this.bills.length*Mi;)x*=2;this.bbData=new Float32Array(x),this.bbBuf.destroy(),this.bbBuf=this.device.createBuffer({size:x*4,usage:b.STORAGE|b.COPY_DST}),this.textureView&&this.setTexture(this.textureView)}this.bills.forEach((x,S)=>{if(k){let D=Pa(x.w*.7,x.w*.7,x.y-this.blobs.ground,this.blobs);D&&this.pushBlob(x.x,x.z,D.rx,D.rz,0,D.alpha)}let A=S*Mi,_=this.atlas.frames[x.frame],R=x.tint?B(x.tint):[1,1,1,1],C=this.bbData;C[A]=x.x,C[A+1]=x.y,C[A+2]=x.z,C[A+3]=x.flipX?1:0,C[A+4]=x.w,C[A+5]=x.h,C[A+6]=0,C[A+7]=0,C[A+8]=R[0],C[A+9]=R[1],C[A+10]=R[2],C[A+11]=R[3],_&&(C[A+12]=_.u0,C[A+13]=_.v0,C[A+14]=_.u1,C[A+15]=_.v1)}),this.device.queue.writeBuffer(this.bbBuf,0,this.bbData.buffer,0,this.bills.length*Mi*4)}if(this.blobShadowsList=this.blobShadowsList.filter(x=>!x.dead),k)for(let x of this.blobShadowsList){let S=x.x,A=x.z,_=x.y,R=x.yaw,C=x.w,D=x.d;if(x.parent){let W=ee(x.x,x.y,x.z,x.yaw,0,0,x.parent);S=W.x,_=W.y,A=W.z,R=W.yaw,C=x.w*W.scale,D=x.d*W.scale}let F=x.alpha==null?this.blobs:{...this.blobs,alpha:x.alpha},G=Pa(C,D,_-this.blobs.ground,F,!0);G&&this.pushBlob(S,A,G.rx,G.rz,R,G.alpha)}if(!this.warnedDynamicScale){let x=0;for(let[,S]of this.geos)S.isStatic||(x+=S.list.length);x>2e4&&(this.warnedDynamicScale=!0,console.warn(`World3d: ${x} DYNAMIC meshes are CPU-packed every frame. Mark world geometry that never moves with static: true \u2014 it packs once and is frustum-culled on the GPU (buildings/terrain/props static; characters/pickups dynamic). See skills/world3d.md.`))}this.staticRescan=this.staticRescan+1&31;let M=!1;for(let[,x]of this.geos)x.isStatic&&(this.staticRescan===0&&!x.staticDirty&&x.list.some(S=>S.dead)&&(x.staticDirty=!0),x.staticDirty&&this.packStatic(x),x.list.length&&(M=!0));if(M){let x=new Float32Array(52);x.set(z??ue(p),0),P&&x.set(P,24),x[48]=P?1:0,this.device.queue.writeBuffer(this.cullUni,0,x);let S=t.beginComputePass();S.setPipeline(this.cullPipeline);for(let[,A]of this.geos)!A.isStatic||!A.list.length||(this.device.queue.writeBuffer(A.indirectBuf,0,new Uint32Array([A.vertCount,0,0,0])),S.setBindGroup(0,A.cullBind),S.dispatchWorkgroups(Math.ceil(A.list.length/64)));S.end()}if(this.blobCount&&this.device.queue.writeBuffer(this.blobBuf,0,this.blobData.buffer,0,this.blobCount*Sa*4),this.envDirty&&typeof document<"u"&&this.uploadEnv(),this.waterLayer&&this.waters.length&&(this.waters=this.waters.filter(x=>!x.dead),this.depthViewFor!==i&&(this.depthViewFor=i,this.depthViewCache=i.createView()),this.waterLayer.update(this.waters,this.uniforms,this.sampler,this.envView??this.whiteView,this.depthViewCache,f/(c-f),c*f/(c-f),a,r,this.time,t,o.x,o.z,s)),this.beams=this.beams.filter(x=>!x.light.dead),this.beams.length){this.depthViewFor!==i&&(this.depthViewFor=i,this.depthViewCache=i.createView()),this.beamInput.length=0;for(let x of this.beams){let S=B(x.opts.color??x.light.color);this.beamInput.push({light:x.light,opts:{length:x.opts.length,intensity:x.opts.intensity,rgb:[S[0],S[1],S[2]]}})}this.beamLayer||(this.beamLayer=new _0(this.device,this.format,this.sampleCount,this.sampleCount>1)),this.beamLayer.update(this.beamInput,p,o.x,o.y,o.z,f/(c-f),c*f/(c-f),f*.04,this.depthViewCache)}for(let x of this.deformRecs){x.terrain.stepCarvers(s);let S=x.map;if(S.fullDirty)this.device.queue.writeTexture({texture:x.tex},S.data,{bytesPerRow:S.res*4},{width:S.res,height:S.res});else if(S.dirtyX1>S.dirtyX0&&S.dirtyZ1>S.dirtyZ0){let _=S.dirtyX1-S.dirtyX0,R=S.dirtyZ1-S.dirtyZ0,C=new Float32Array(_*R);for(let D=0;D<R;D++){let F=(S.dirtyZ0+D)*S.res+S.dirtyX0;C.set(S.data.subarray(F,F+_),D*_)}this.device.queue.writeTexture({texture:x.tex,origin:{x:S.dirtyX0,y:S.dirtyZ0}},C,{bytesPerRow:_*4},{width:_,height:R})}S.clearDirty();let A=x.patchUni?x.patchWin*.5*.92:0;this.device.queue.writeBuffer(x.uni,0,new Float32Array([S.cx,S.cz,1/S.window,S.res,x.under[0],x.under[1],x.under[2],x.rim,x.sparkle,S.maxDepth,S.texel,S.sink,S.patchCx,S.patchCz,A,A>0?1:0])),x.patchUni&&this.device.queue.writeBuffer(x.patchUni,0,new Float32Array([S.patchCx,S.patchCz,x.patchWin,x.cells,S.cx,S.cz,1/S.window,S.res,x.terrain.size,x.terrain.field.res,A,S.maxDepth,x.under[0],x.under[1],x.under[2],x.sparkle,x.rough,x.berm,0,S.sink]))}this.vecLayer?.prepare(p,a,r,c),this.lights3d.update(t,l,c,f,Math.tan(o.fov*Math.PI/360)*e,Math.tan(o.fov*Math.PI/360),a,r,E,this.shadowOpts?.bias??3e-4,this.shadowOpts?1/this.shadowOpts.res:0,this.shadowOpts?2*this.shadowOpts.size/this.shadowOpts.res*1.5:0),this.gpu?.compute(t,s,this.time,i,this.lastVp,this.lastInv,this.lastProjA,this.lastProjB,this.atlas);for(let x of this.grassFields)x.grass.compute(t,p,o.x,o.y,o.z,this.time,o.tx-o.x,o.tz-o.z);if(this.lastVp=p,this.lastInv=this.gpu?qt(p):null,this.lastProjA=f/(c-f),this.lastProjB=c*f/(c-f),E&&this.shadowTex){this.device.queue.writeBuffer(this.shadowUni,0,E);let x=t.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:this.shadowTex.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}}),S=null;for(let[,A]of this.geos){if(!A.drawCount)continue;let _=A.skinned?this.skinShadowPipeline:this.shadowPipeline;_!==S&&(x.setPipeline(_),S=_),(!A.shadowBind||A.shadowBindBuf!==A.buf)&&(A.shadowBind=this.device.createBindGroup({layout:A.skinned?this.skinShadowLayout:this.shadowLayout,entries:A.skinned?[{binding:0,resource:{buffer:this.shadowUni}},{binding:1,resource:{buffer:A.buf}},{binding:2,resource:{buffer:this.palettesBuf}},{binding:3,resource:{buffer:A.basesBuf}}]:[{binding:0,resource:{buffer:this.shadowUni}},{binding:1,resource:{buffer:A.buf}}]}),A.shadowBindBuf=A.buf),x.setBindGroup(0,A.shadowBind),x.setVertexBuffer(0,A.vbuf),x.draw(A.vertCount,A.drawCount)}for(let[,A]of this.geos)!A.isStatic||!A.list.length||!A.staticShadowBind||(S!==this.staticShadowPipeline&&(x.setPipeline(this.staticShadowPipeline),S=this.staticShadowPipeline),x.setBindGroup(0,A.staticShadowBind),x.setVertexBuffer(0,A.vbuf),x.drawIndirect(A.indirectBuf,0));x.end()}}get projInfo(){return this.curProj?{proj:this.curProj,projA:this.curFar/(this.curNear-this.curFar),projB:this.curNear*this.curFar/(this.curNear-this.curFar)}:null}renderOpaque(t){let e=null;for(let[,a]of this.geos){if(!a.drawCount)continue;let r=a.skinned?this.skinPipeline:a.depthOnly?this.ghostPipeline:this.meshPipeline;r!==e&&(t.setPipeline(r),e||t.setBindGroup(1,this.lights3d.bind),e=r),t.setBindGroup(0,a.bind),t.setVertexBuffer(0,a.vbuf),t.draw(a.vertCount,a.drawCount)}let s=null;for(let[,a]of this.geos){if(!a.isStatic||!a.list.length||!a.staticBind)continue;let r=a.deform?this.deformStaticPipeline:this.staticPipeline;r!==s&&(t.setPipeline(r),s||t.setBindGroup(1,this.lights3d.bind),s=r),t.setBindGroup(0,a.staticBind),t.setVertexBuffer(0,a.vbuf),t.drawIndirect(a.indirectBuf,0)}let i=!1;for(let a of this.deformRecs)!a.patchBind||!a.patchVbuf||(i||(t.setPipeline(this.deformSurfacePipeline),t.setBindGroup(1,this.lights3d.bind),i=!0),t.setBindGroup(0,a.patchBind),t.setVertexBuffer(0,a.patchVbuf),t.draw(a.patchVertCount));for(let a of this.grassFields)a.grass.setWorldUniforms(this.uniforms),a.grass.render(t,this.lights3d.bind);this.voxelLayer?.render(t),this.bills.length&&this.bbBind&&(t.setPipeline(this.bbPipeline),t.setBindGroup(0,this.bbBind),t.draw(4,this.bills.length)),this.skyHandle&&this.skyLayer&&this.skyLayer.draw(t)}packStatic(t){t.list=t.list.filter(i=>!i.dead);let e=t.list.length;if(e*yt>t.data.length){let i=t.data.length;for(;i<e*yt;)i*=2;t.data=new Float32Array(i),t.buf.destroy(),t.buf=this.device.createBuffer({size:i*4,usage:b.STORAGE|b.COPY_DST})}e*4>t.visBuf.size&&(t.visBuf.destroy(),t.visBuf=this.device.createBuffer({size:Math.max(256,e)*4,usage:b.STORAGE|b.COPY_DST}));let s=t.data;for(let i=0;i<e;i++){let a=t.list[i],r=i*yt,o=B(a.color),n=a.x,l=a.y,c=a.z,h=a.yaw,f=a.pitch,u=a.roll,p=a.w,d=a.h,m=a.d;if(a.parent){let y=ee(a.x,a.y,a.z,a.yaw,a.pitch,a.roll,a.parent);n=y.x,l=y.y,c=y.z,h=y.yaw,f=y.pitch,u=y.roll,p=a.w*y.scale,d=a.h*y.scale,m=a.d*y.scale}s[r]=n,s[r+1]=l,s[r+2]=c,s[r+3]=h,s[r+4]=p,s[r+5]=d,s[r+6]=m,s[r+7]=f,s[r+8]=o[0],s[r+9]=o[1],s[r+10]=o[2],s[r+11]=a.alpha*o[3],s[r+12]=u;let v=typeof a.tile=="number"?{x:a.tile,y:a.tile}:a.tile;if(s[r+13]=a.grain,s[r+14]=v.x??1,s[r+15]=v.y??1,a.texture===-2)s[r+16]=0,s[r+17]=0,s[r+18]=1,s[r+19]=1;else{let y=this.atlas.frames[a.texture>=0?a.texture:0];y?(s[r+16]=y.u0,s[r+17]=y.v0,s[r+18]=y.u1,s[r+19]=y.v1):(s[r+16]=0,s[r+17]=0,s[r+18]=0,s[r+19]=0)}let g=!1;if(a.normalMap===-2)s[r+20]=0,s[r+21]=0,s[r+22]=1,s[r+23]=1,g=!0;else{let y=a.normalMap>=0?this.atlas.frames[a.normalMap]:void 0;y?(s[r+20]=y.u0,s[r+21]=y.v0,s[r+22]=y.u1,s[r+23]=y.v1,g=!0):(s[r+20]=0,s[r+21]=0,s[r+22]=0,s[r+23]=0)}s[r+24]=g?a.bump:0,s[r+25]=a.metallic,s[r+26]=a.rough??1-Math.min(1,Math.max(0,a.gloss))*.85,s[r+27]=a.emissive}e&&this.device.queue.writeBuffer(t.buf,0,t.data.buffer,0,e*yt*4),this.device.queue.writeBuffer(t.cullMetaBuf,0,new Float32Array([e,0,0,0])),this.staticBinds(t),t.staticDirty=!1}staticBinds(t){let e=[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:t.buf}},{binding:2,resource:this.sampler},{binding:3,resource:t.colorView??this.textureView??this.whiteView},{binding:4,resource:t.normalView??this.textureView??this.flatNormalView},{binding:5,resource:this.envView??this.whiteView},{binding:6,resource:t.mrView??this.whiteView},{binding:9,resource:{buffer:t.visBuf}}];t.deform&&e.push({binding:7,resource:{buffer:t.deform.uni}},{binding:8,resource:t.deform.tex.createView()}),t.staticBind=this.device.createBindGroup({layout:t.deform?this.deformStaticLayout:this.staticMeshLayout,entries:e}),t.staticShadowBind=this.device.createBindGroup({layout:this.staticShadowLayout,entries:[{binding:0,resource:{buffer:this.shadowUni}},{binding:1,resource:{buffer:t.buf}},{binding:2,resource:{buffer:t.visBuf}}]}),t.cullBind=this.device.createBindGroup({layout:this.cullLayout,entries:[{binding:0,resource:{buffer:this.cullUni}},{binding:1,resource:{buffer:t.buf}},{binding:2,resource:{buffer:t.visBuf}},{binding:3,resource:{buffer:t.indirectBuf}},{binding:4,resource:{buffer:t.cullMetaBuf}}]})}pushBlob(t,e,s,i,a,r){if((this.blobCount+1)*Sa>this.blobData.length){let c=new Float32Array(this.blobData.length*2);c.set(this.blobData),this.blobData=c,this.blobBuf.destroy(),this.blobBuf=this.device.createBuffer({size:c.byteLength,usage:b.STORAGE|b.COPY_DST}),this.blobBind=this.device.createBindGroup({layout:this.blobLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.blobBuf}}]})}let o=this.blobCount++*Sa,n=this.blobData,l=.02+Math.max(s,i)*this.blobs.lift;n[o]=t,n[o+1]=this.blobs.ground+l,n[o+2]=e,n[o+3]=s,n[o+4]=r,n[o+5]=i,n[o+6]=a,n[o+7]=0}renderTranslucent(t){this.blobCount&&(t.setPipeline(this.blobPipeline),t.setBindGroup(0,this.blobBind),t.draw(4,this.blobCount)),this.waterLayer&&this.waters.length&&this.waterLayer.draw(t,this.lights3d.bind);let e=!1;for(let[,r]of this.geos)!r.transCount||!r.transBind||(e||(t.setPipeline(this.meshBlendPipeline),t.setBindGroup(1,this.lights3d.bind),e=!0),t.setBindGroup(0,r.transBind),t.setVertexBuffer(0,r.vbuf),t.draw(r.vertCount,r.transCount));this.beamLayer?.draw(t),this.vecLayer?.draw(t);for(let r of this.trails)r.feedFollow();let s=this.trails.filter(r=>r.ready),i=[...s.filter(r=>r.facing!=="up"),...s.filter(r=>r.facing==="up")],a=i.length-s.filter(r=>r.facing==="up").length;if(i.length&&this.trailBind){if(i.length*zi>this.trailData.length){let r=this.trailData.length;for(;r<i.length*zi;)r*=2;this.trailData=new Float32Array(r),this.trailBuf.destroy(),this.trailBuf=this.device.createBuffer({size:r*4,usage:b.STORAGE|b.COPY_DST}),this.textureView&&this.setTexture(this.textureView)}i.forEach((r,o)=>{let n=o*zi,l=this.atlas.frames[r.frame],c=this.trailData;c[n]=r.width,c[n+1]=r.alpha,c[n+2]=r.add?1:0,c[n+3]=r.taper?1:0,c[n+4]=r.turbulence,c[n+5]=r.erode,c[n+6]=r.core,c[n+7]=r.seed,c[n+12]=r.crackle,c[n+13]=0,c[n+14]=0,c[n+15]=0,l&&(c[n+16]=l.u0,c[n+17]=l.v0,c[n+18]=l.u1,c[n+19]=l.v1);for(let f=0;f<8;f++){let u=B(r.colors[Math.min(f,r.colors.length-1)]??"#ffffff");c.set(u,n+20+f*4)}let h=r.pack(c,n+52);c[n+8]=r.dist,c[n+9]=h,c[n+10]=r.fiber,c[n+11]=r.hard}),this.device.queue.writeBuffer(this.trailBuf,0,this.trailData.buffer,0,i.length*zi*4),a>0&&(t.setPipeline(this.trailPipeline),t.setBindGroup(0,this.trailBind),t.draw(Co*6,a)),i.length>a&&(t.setPipeline(this.trailUpPipeline),t.setBindGroup(0,this.trailBind),t.draw(Co*6,i.length-a,0,a))}if(this.fxBind){let r=this.atlas,o=0,n=this.fxData,l=()=>n.length/Pi|0;this.fx.pack((c,h,f,u,p,d,m,v,g,y,T,w,E,z)=>{if(o>=l()){let M=new Float32Array(n.length*2);M.set(n),n=this.fxData=M}let P=o*Pi;n[P]=c,n[P+1]=h,n[P+2]=f,n[P+3]=u,n[P+4]=m,n[P+5]=v,n[P+6]=g,n[P+7]=y,n[P+8]=p,n[P+9]=d,n[P+10]=(T?1:0)+(z?2:0),n[P+11]=E;let k=r.frames[d===1&&w>=0?w:0];k&&(n[P+12]=k.u0,n[P+13]=k.v0,n[P+14]=k.u1,n[P+15]=k.v1),o++}),o>0&&(o*Pi*4>this.fxBuf.size&&(this.fxBuf.destroy(),this.fxBuf=this.device.createBuffer({size:this.fxData.byteLength,usage:b.STORAGE|b.COPY_DST}),this.textureView&&this.setTexture(this.textureView)),this.device.queue.writeBuffer(this.fxBuf,0,this.fxData.buffer,0,o*Pi*4),t.setPipeline(this.fxPipeline),t.setBindGroup(0,this.fxBind),t.setBindGroup(1,this.lights3d.bind),t.draw(4,o))}if(this.gpu?.render(t,this.uniforms,this.textureView),this.wisps=this.wisps.filter(r=>!r.dead),this.wisps.length&&this.wispBind){if(this.wisps.length*Ei>this.wispData.length){let r=this.wispData.length;for(;r<this.wisps.length*Ei;)r*=2;this.wispData=new Float32Array(r),this.wispBuf.destroy(),this.wispBuf=this.device.createBuffer({size:r*4,usage:b.STORAGE|b.COPY_DST}),this.textureView&&this.setTexture(this.textureView)}this.wisps.forEach((r,o)=>{let n=o*Ei,l=this.atlas.frames[r.frame],c=B(r.color),h=this.wispData;h[n]=r.x,h[n+1]=r.y,h[n+2]=r.z,h[n+3]=r.twist,h[n+4]=r.w,h[n+5]=r.h,h[n+6]=r.speed,h[n+7]=r.wind,h[n+8]=c[0],h[n+9]=c[1],h[n+10]=c[2],h[n+11]=r.alpha*c[3],l&&(h[n+12]=l.u0,h[n+13]=l.v0,h[n+14]=l.u1,h[n+15]=l.v1),h[n+16]=r.remap[0],h[n+17]=r.remap[1],h[n+18]=r.yaw,h[n+19]=0}),this.device.queue.writeBuffer(this.wispBuf,0,this.wispData.buffer,0,this.wisps.length*Ei*4),t.setPipeline(this.wispPipeline),t.setBindGroup(0,this.wispBind),t.draw(sh*ih*6,this.wisps.length)}this.flareLayer?.draw(t)}},Ic=12;X0=`
struct CU { color: vec4f }   // sun rgb + unused
@group(0) @binding(0) var samp: sampler;
@group(0) @binding(1) var rays: texture_2d<f32>;
@group(0) @binding(2) var<uniform> cu: CU;

struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var out: VSOut;
  out.pos = vec4f(p[vi], 0.0, 1.0);
  out.uv = vec2f(p[vi].x * 0.5 + 0.5, 0.5 - p[vi].y * 0.5);
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let r = textureSample(rays, samp, in.uv).r;
  return vec4f(cu.color.rgb * r, 0.0);   // additive: dst + src
}
`,H0=class{format;opts={strength:.9,decay:.94};enabled=!1;device;marchPipeline;marchPipelineMS;marchLayout;marchLayoutMS;compPipeline;compLayout;sampler;uniforms;compUniforms;target=null;compBind=null;rendered=!1;data=new Float32Array(Ic);constructor(t,e){this.format=e,this.rebuild(t)}render(t,e,s,i,a){if(this.rendered=!1,!this.enabled||s.intensity<=.001)return;let r=Math.max(1,i>>1),o=Math.max(1,a>>1);(!this.target||this.target.width!==r||this.target.height!==o)&&(this.target?.destroy(),this.target=this.device.createTexture({size:{width:r,height:o},format:"r8unorm",usage:b.RENDER_ATTACHMENT|b.TEXTURE_BINDING}),this.compBind=null);let n=this.data;n.set([s.x,s.y,s.intensity*this.opts.strength,this.opts.decay],0),n.set([r,o,i,a],4),n.set([s.color[0],s.color[1],s.color[2],i/a],8),this.device.queue.writeBuffer(this.uniforms,0,n),this.device.queue.writeBuffer(this.compUniforms,0,new Float32Array([s.color[0],s.color[1],s.color[2],0]));let l=e.sampleCount>1,c=this.device.createBindGroup({layout:l?this.marchLayoutMS:this.marchLayout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:e.createView()}]}),h=t.beginRenderPass({colorAttachments:[{view:this.target.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});h.setPipeline(l?this.marchPipelineMS:this.marchPipeline),h.setBindGroup(0,c),h.draw(3),h.end(),this.rendered=!0}composite(t){!this.enabled||!this.rendered||!this.target||(this.compBind||(this.compBind=this.device.createBindGroup({layout:this.compLayout,entries:[{binding:0,resource:this.sampler},{binding:1,resource:this.target.createView()},{binding:2,resource:{buffer:this.compUniforms}}]})),t.setPipeline(this.compPipeline),t.setBindGroup(0,this.compBind),t.draw(3))}rebuild(t){this.device=t,this.target=null,this.compBind=null,this.rendered=!1,this.sampler=t.createSampler({magFilter:"linear",minFilter:"linear"}),this.uniforms=t.createBuffer({size:Ic*4,usage:b.UNIFORM|b.COPY_DST}),this.compUniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST});let e=a=>t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth",multisampled:a}}]});this.marchLayout=e(!1),this.marchLayoutMS=e(!0);let s=(a,r)=>{let o=$(t,W0(a),a?"rays-ms":"rays");return t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[r]}),vertex:{module:o,entryPoint:"vs"},fragment:{module:o,entryPoint:"fs",targets:[{format:"r8unorm"}]},primitive:{topology:"triangle-list"}})};this.marchPipeline=s(!1,this.marchLayout),this.marchPipelineMS=s(!0,this.marchLayoutMS),this.compLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]});let i=$(t,X0,"rays-composite");this.compPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.compLayout]}),vertex:{module:i,entryPoint:"vs"},fragment:{module:i,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"}})}},ko=Math.SQRT2,q0=class{res;cell;ox;oz;height;walk;maxStep;slopePenalty;constructor(t){let e=this.res=Math.max(2,Math.floor(t.res??64)),s=t.center?.x??0,i=t.center?.z??0;this.cell=t.size/e,this.ox=s-t.size/2+this.cell/2,this.oz=i-t.size/2+this.cell/2,this.maxStep=t.maxStep??this.cell*1.2,this.slopePenalty=t.slopePenalty??3;let a=e*e;this.height=new Float32Array(a),this.walk=new Uint8Array(a);for(let r=0;r<e;r++)for(let o=0;o<e;o++){let n=this.ox+o*this.cell,l=this.oz+r*this.cell,c=t.heightAt(n,l),h=r*e+o;this.height[h]=c;let f=!0;t.minY!==void 0&&c<t.minY&&(f=!1),f&&t.blocked&&t.blocked(n,l)&&(f=!1),this.walk[h]=f?1:0}}idx(t,e){return e*this.res+t}inBounds(t,e){return t>=0&&e>=0&&t<this.res&&e<this.res}cellCenter(t,e){let s=this.idx(t,e);return{x:this.ox+t*this.cell,y:this.height[s],z:this.oz+e*this.cell}}worldToCell(t,e){return{ix:Math.min(this.res-1,Math.max(0,Math.round((t-this.ox)/this.cell))),iz:Math.min(this.res-1,Math.max(0,Math.round((e-this.oz)/this.cell)))}}walkableCell(t,e){return this.inBounds(t,e)&&this.walk[this.idx(t,e)]===1}nearestWalkable(t,e){if(this.walkableCell(t,e))return{ix:t,iz:e};for(let s=1;s<this.res;s++)for(let i=-s;i<=s;i++)for(let a=-s;a<=s;a++)if(Math.max(Math.abs(a),Math.abs(i))===s&&this.walkableCell(t+a,e+i))return{ix:t+a,iz:e+i};return null}edgeOk(t,e){return this.walk[t]!==1||this.walk[e]!==1?!1:Math.abs(this.height[t]-this.height[e])<=this.maxStep}astar(t,e,s,i){let a=this.worldToCell(t,e),r=this.worldToCell(s,i),o=this.nearestWalkable(a.ix,a.iz),n=this.nearestWalkable(r.ix,r.iz);if(!o||!n)return null;let l=this.res,c=l*l,h=this.idx(o.ix,o.iz),f=this.idx(n.ix,n.iz),u=new Float32Array(c).fill(1/0),p=new Float32Array(c).fill(1/0),d=new Int32Array(c).fill(-1),m=new Gc(c),v=new Uint8Array(c),g=this.cell,y=this.slopePenalty,T=f%l,w=f/l|0,E=z=>{let P=Math.abs(z%l-T),k=Math.abs((z/l|0)-w),M=Math.min(P,k),x=Math.max(P,k);return(ko*M+(x-M))*g};for(u[h]=0,p[h]=E(h),m.push(h,p[h]),v[h]=1;m.size>0;){let z=m.pop();if(v[z]=0,z===f)return this.reconstruct(d,z);let P=z%l,k=z/l|0;for(let M=-1;M<=1;M++)for(let x=-1;x<=1;x++){if(x===0&&M===0)continue;let S=P+x,A=k+M;if(S<0||A<0||S>=l||A>=l)continue;let _=A*l+S;if(!this.edgeOk(z,_)||x!==0&&M!==0&&(!this.edgeOk(z,k*l+S)||!this.edgeOk(z,A*l+P)))continue;let R=(x!==0&&M!==0?ko:1)*g,C=Math.abs(this.height[_]-this.height[z]),D=u[z]+R*(1+y*C/g);D<u[_]&&(d[_]=z,u[_]=D,p[_]=D+E(_),v[_]?m.decrease(_,p[_]):(m.push(_,p[_]),v[_]=1))}}return null}reconstruct(t,e){let s=[e];for(;t[e]!==-1;)e=t[e],s.push(e);return s.reverse(),s}lineOfSight(t,e){let s=this.res,i=t%s,a=t/s|0,r=e%s,o=e/s|0,n=Math.abs(r-i),l=Math.abs(o-a),c=i<r?1:-1,h=a<o?1:-1,f=n-l,u=this.idx(i,a);for(;;){let p=this.idx(i,a);if(!this.edgeOk(u,p))return!1;if(u=p,i===r&&a===o)break;let d=2*f;d>-l&&(f-=l,i+=c),d<n&&(f+=n,a+=h)}return!0}stringPull(t){if(t.length<=2)return t;let e=[t[0]],s=0;for(let i=2;i<t.length;i++)this.lineOfSight(t[s],t[i])||(e.push(t[i-1]),s=i-1);return e.push(t[t.length-1]),e}path(t,e){let s=this.astar(t.x,t.z,e.x,e.z);if(!s)return[];let i=this.stringPull(s),a=this.res;return i.map(r=>this.cellCenter(r%a,r/a|0))}flowField(t){let e=this.res,s=e*e,i=this.worldToCell(t.x,t.z),a=this.nearestWalkable(i.ix,i.iz),r=new Float32Array(s).fill(1/0),o=new Float32Array(s),n=new Float32Array(s);if(!a)return new Lo(this,r,o,n);let l=this.idx(a.ix,a.iz),c=this.cell,h=this.slopePenalty,f=new Gc(s);for(r[l]=0,f.push(l,0);f.size>0;){let u=f.pop(),p=u%e,d=u/e|0;for(let m=-1;m<=1;m++)for(let v=-1;v<=1;v++){if(v===0&&m===0)continue;let g=p+v,y=d+m;if(g<0||y<0||g>=e||y>=e)continue;let T=y*e+g;if(!this.edgeOk(u,T)||v!==0&&m!==0&&(!this.edgeOk(u,d*e+g)||!this.edgeOk(u,y*e+p)))continue;let w=(v!==0&&m!==0?ko:1)*c,E=Math.abs(this.height[T]-this.height[u]),z=r[u]+w*(1+h*E/c);z<r[T]&&(r[T]=z,f.push(T,z))}}for(let u=0;u<e;u++)for(let p=0;p<e;p++){let d=u*e+p;if(this.walk[d]!==1||r[d]===1/0)continue;let m=r[d],v=0,g=0;for(let T=-1;T<=1;T++)for(let w=-1;w<=1;w++){if(w===0&&T===0)continue;let E=p+w,z=u+T;if(E<0||z<0||E>=e||z>=e)continue;let P=z*e+E;this.edgeOk(d,P)&&r[P]<m&&(m=r[P],v=w,g=T)}let y=Math.hypot(v,g)||1;o[d]=v/y,n[d]=g/y}return new Lo(this,r,o,n)}},Lo=class{grid;cost;dirx;dirz;constructor(t,e,s,i){this.grid=t,this.cost=e,this.dirx=s,this.dirz=i}dirAt(t,e){let{ix:s,iz:i}=this.grid.worldToCell(t,e),a=this.grid.idx(s,i);return{x:this.dirx[a],z:this.dirz[a]}}reachable(t,e){let{ix:s,iz:i}=this.grid.worldToCell(t,e);return this.cost[this.grid.idx(s,i)]<1/0}},Gc=class{items;prio;pos;size=0;constructor(t){this.items=new Int32Array(t),this.prio=new Float32Array(t),this.pos=new Int32Array(t).fill(-1)}push(t,e){let s=this.size++;this.items[s]=t,this.prio[s]=e,this.pos[t]=s,this.up(s)}decrease(t,e){let s=this.pos[t];s<0||e>=this.prio[s]||(this.prio[s]=e,this.up(s))}pop(){let t=this.items[0];this.pos[t]=-1;let e=--this.size;return e>0&&(this.items[0]=this.items[e],this.prio[0]=this.prio[e],this.pos[this.items[0]]=0,this.down(0)),t}up(t){for(;t>0;){let e=t-1>>1;if(this.prio[t]>=this.prio[e])break;this.swap(t,e),t=e}}down(t){for(;;){let e=t*2+1,s=e+1,i=t;if(e<this.size&&this.prio[e]<this.prio[i]&&(i=e),s<this.size&&this.prio[s]<this.prio[i]&&(i=s),i===t)break;this.swap(t,i),t=i}}swap(t,e){let s=this.items[t];this.items[t]=this.items[e],this.items[e]=s;let i=this.prio[t];this.prio[t]=this.prio[e],this.prio[e]=i,this.pos[this.items[t]]=t,this.pos[this.items[e]]=e}}});var Wo={};Ka(Wo,{BB_FLOATS:()=>fp,BEAM_INST_FLOATS:()=>lp,BEAM_SEGS:()=>op,BEAM_VERTS:()=>np,BLOB_FLOATS:()=>dp,Billboard3d:()=>pu,BlobShadow3d:()=>mu,Box3d:()=>mp,FLARE_ELEMS:()=>sp,FX_FLOATS:()=>pp,GL_MAX_LIGHTS3D:()=>Y0,GRASS_BLADE_FLOATS:()=>rp,GRASS_BLADE_VERTS:()=>ap,GRASS_SEG:()=>ip,GlGrass3d:()=>du,GlUnderwaterLayer:()=>fu,GlVoxels3d:()=>hu,GlWaterLayer:()=>uu,GlWorld3d:()=>gp,Group3d:()=>Uo,MESH_FLOATS:()=>up,Mesh3d:()=>ki,TRAIL_FLOATS:()=>Z0,TRAIL_PTS:()=>$0,TRAIL_SEGS:()=>K0,TRAIL_TEXELS:()=>J0,Trail3d:()=>cu,WISP_FLOATS:()=>ep,WISP_SEGX:()=>Q0,WISP_SEGY:()=>tp,Wisp3d:()=>vu,blobParams:()=>Fa,buildGlBeamFragGLSL:()=>iu,buildGlBeamVertGLSL:()=>su,buildGlBillboardFragGLSL:()=>xh,buildGlBillboardVertGLSL:()=>yh,buildGlBlobFragGLSL:()=>wh,buildGlBlobVertGLSL:()=>bh,buildGlDeformPatchFragGLSL:()=>eu,buildGlDeformPatchVertGLSL:()=>tu,buildGlFlareFragGLSL:()=>Lh,buildGlFlareVertGLSL:()=>Ch,buildGlFoamDecayFragGLSL:()=>Wh,buildGlFoamStampFragGLSL:()=>Hh,buildGlFoamStampVertGLSL:()=>Xh,buildGlFullscreenVertGLSL:()=>Da,buildGlFxFragGLSL:()=>Sh,buildGlFxVertGLSL:()=>Th,buildGlGrassCardFragGLSL:()=>ru,buildGlGrassCardVertGLSL:()=>au,buildGlGrassFragGLSL:()=>Jh,buildGlGrassVertGLSL:()=>Zh,buildGlLine3dFragGLSL:()=>zh,buildGlLine3dVertGLSL:()=>Ph,buildGlMeshFragGLSL:()=>Ca,buildGlMeshVertGLSL:()=>Ra,buildGlPickFragGLSL:()=>nu,buildGlPickVertGLSL:()=>ou,buildGlRaysCompositeFragGLSL:()=>Uh,buildGlRaysFragGLSL:()=>Vh,buildGlShadowFragGLSL:()=>Go,buildGlShadowVertGLSL:()=>Io,buildGlShaftFragGLSL:()=>Kh,buildGlShaftVertGLSL:()=>$h,buildGlSkyFragGLSL:()=>Eh,buildGlSkyVertGLSL:()=>Mh,buildGlSsaoBlurFragGLSL:()=>Ih,buildGlSsaoCompositeFragGLSL:()=>Gh,buildGlSsaoFragGLSL:()=>Bh,buildGlSunProbeFragGLSL:()=>Dh,buildGlSunProbeVertGLSL:()=>Fh,buildGlTrailFragGLSL:()=>Bo,buildGlTrailVertGLSL:()=>Do,buildGlUnderwaterAddFragGLSL:()=>jh,buildGlUnderwaterMulFragGLSL:()=>Yh,buildGlVoxelFragGLSL:()=>kh,buildGlVoxelVertGLSL:()=>Ah,buildGlWaterFragGLSL:()=>Nh,buildGlWaterVertGLSL:()=>Vo,buildGlWispFragGLSL:()=>Rh,buildGlWispVertGLSL:()=>_h,loadModelData:()=>ie,resampleTrail:()=>lu});function lu(t,e,s,i,a=0){let r=i??new Float32Array(e*4),o=t.length,n=new Float64Array(o);for(let h=1;h<o;h++){let f=t[h-1],u=t[h];n[h]=n[h-1]+Math.hypot(u.x-f.x,u.y-f.y,u.z-f.z)}let l=o?n[o-1]:0,c=o-1;for(let h=0;h<e;h++){let f=l*(1-h/(e-1));for(;c>0&&n[c-1]>=f;)c--;let u=Math.max(0,c-1),p=n[c]-n[u],d=p>0?(n[c]-f)/p:0,m=t[c],v=t[u],g=a+h*4;r[g]=m.x+(v.x-m.x)*d,r[g+1]=m.y+(v.y-m.y)*d,r[g+2]=m.z+(v.z-m.z)*d;let y=m.age+(v.age-m.age)*d;r[g+3]=Math.max(0,Math.min(1,1-y/s))}return r}function Fe(t,e,s){let i=t*374761393+e*668265263+s*1274126177|0;return i=Math.imul(i^i>>>13,1274126177),i=(i^i>>>16)>>>0,i/4294967296}function ph(t,e){return No(Math.sin(t*127.1+e*311.7)*43758.5453)}function mh(t,e){return No(Math.sin(t*269.5+e*183.3)*43758.5453)}function ft(t,e){return No(Math.sin(t*419.2+e*71.9)*43758.5453)}function Fa(t,e,s,i,a=!1){if(!a&&Math.max(t,e)>i.max||s<-.5||s>=i.fade)return null;let r=Math.max(0,s)/i.fade,o=.6*(1-.3*r);return{rx:t*o,rz:e*o,alpha:i.alpha*(1-r)}}function yp(t){let e=Math.floor(t.length/8);if(!e)return null;let s=1/0,i=1/0,a=1/0,r=-1/0,o=-1/0,n=-1/0;for(let l=0;l<e;l++){let c=l*8,h=t[c],f=t[c+1],u=t[c+2];h<s&&(s=h),h>r&&(r=h),f<i&&(i=f),f>o&&(o=f),u<a&&(a=u),u>n&&(n=u)}return{cx:(s+r)/2,cy:(i+o)/2,cz:(a+n)/2,hx:(r-s)/2,hy:(o-i)/2,hz:(n-a)/2}}var Y0,Oo,gh,Ra,Ca,yh,xh,bh,wh,Th,Sh,La,j0,Mh,Eh,Ph,zh,$0,K0,Z0,J0,Do,Bo,Ah,kh,Q0,tp,ep,_h,Rh,Io,Go,sp,Ch,Lh,Fh,Dh,Da,Bh,Ih,Gh,Vh,Uh,Oh,Vo,Nh,Wh,Xh,Hh,qh,Yh,jh,$h,Kh,ip,ap,rp,Zh,Jh,Qh,tu,eu,op,np,lp,su,iu,au,ru,ou,nu,cu,hu,cp,ka,_a,hh,ts,Le,uu,uh,fu,fh,dh,hp,No,Ai,du,up,fp,dp,pp,ki,mp,Uo,pu,mu,vu,vp,vh,gp,Xo=te(()=>{"use strict";ne();Ts();$i();Po();Sr();Y0=8,Oo=`
vec3 rotate3d(vec3 v, float yaw, float pitch, float roll) {
  vec3 p = v;
  float cr = cos(roll); float sr = sin(roll);
  p = vec3(p.x * cr - p.y * sr, p.x * sr + p.y * cr, p.z);
  float cp = cos(pitch); float sp = sin(pitch);
  p = vec3(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
  float cy = cos(yaw); float sy = sin(yaw);
  return vec3(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy);
}
`,gh=`
uniform vec4 uDU[4];
uniform highp sampler2D uDeformTex;    // R32F carve window (manual bilinear)
float deformAt(float wx, float wz) {
  float uu = (wx - uDU[0].x) * uDU[0].z + 0.5;
  float vv = (wz - uDU[0].y) * uDU[0].z + 0.5;
  float edge = min(min(uu, 1.0 - uu), min(vv, 1.0 - vv));
  if (edge <= 0.0) { return 0.0; }
  vec2 g = vec2(uu, vv) * uDU[0].w - 0.5;
  vec2 g0 = floor(g);
  vec2 f = g - g0;
  int hi = int(uDU[0].w) - 1;
  int x0 = clamp(int(g0.x), 0, hi); int x1 = clamp(int(g0.x) + 1, 0, hi);
  int z0 = clamp(int(g0.y), 0, hi); int z1 = clamp(int(g0.y) + 1, 0, hi);
  float a = texelFetch(uDeformTex, ivec2(x0, z0), 0).r;
  float b = texelFetch(uDeformTex, ivec2(x1, z0), 0).r;
  float c = texelFetch(uDeformTex, ivec2(x0, z1), 0).r;
  float e = texelFetch(uDeformTex, ivec2(x1, z1), 0).r;
  float bi = mix(mix(a, b, f.x), mix(c, e, f.x), f.y);
  return bi * smoothstep(0.0, 0.06, edge);
}
`,Ra=(t=!1,e=!1)=>Z+(e?gh:"")+`
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNorm;
layout(location=2) in vec2 aUv;
${t?`layout(location=3) in uvec4 aJoints;
layout(location=4) in vec4 aWeights;
layout(location=5) in float iPalBase;   // per-instance palette base (mat4 units)
uniform highp sampler2D uPalette;       // RGBA32F, 4 texels per mat4 (one row each)
mat4 paletteMat(int m) {
  return mat4(
    texelFetch(uPalette, ivec2(0, m), 0),
    texelFetch(uPalette, ivec2(1, m), 0),
    texelFetch(uPalette, ivec2(2, m), 0),
    texelFetch(uPalette, ivec2(3, m), 0));
}
`:""}layout(location=8) in vec4 iPos;      // xyz + yaw
layout(location=9) in vec4 iSize;     // whd + pitch
layout(location=10) in vec4 iColor;
layout(location=11) in vec4 iRot;     // roll, grain (unused on GL), tileX, tileY
layout(location=12) in vec4 iTexRect;
layout(location=13) in vec4 iNormRect;
layout(location=14) in vec4 iExtra;   // bump, metallic, rough, emissive
uniform mat4 uViewProj;
out vec3 vNormal;
out vec3 vWorld;
out vec4 vColor;
out vec3 vMr;
out vec2 vUv;
out vec4 vTexRect;
out vec4 vNormRect;
out float vBump;
${Oo}
void main() {
${t?`  // VS skinning (skinnedVariant port): pose the vertex from its palette
  // slice BEFORE the ordinary instance transform runs.
  vec3 sp3 = vec3(0.0);
  vec3 sn3 = vec3(0.0);
  int pb = int(iPalBase + 0.5);
  for (int k = 0; k < 4; k++) {
    float wgt = aWeights[k];
    if (wgt > 0.0) {
      mat4 pm = paletteMat(pb + int(aJoints[k]));
      sp3 += wgt * (pm * vec4(aPos, 1.0)).xyz;
      sn3 += wgt * (mat3(pm) * aNorm);
    }
  }
  vec3 vpos = sp3;
  vec3 vnorm = normalize(sn3);
`:`  vec3 vpos = aPos;
  vec3 vnorm = aNorm;
`}  vec3 world = rotate3d(vpos * iSize.xyz, iPos.w, iSize.w, iRot.x) + iPos.xyz;
${e?`  // Geometry sinks only to the CAP (deformVariant: the trench LOOK is
  // fragment work; a full-depth vertex drop tents wide at coarse verts).
  world.y -= min(deformAt(world.x, world.z), uDU[2].w);
`:""}  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;      // WebGPU z01 \u2192 GL z[-1,1]
  gl_Position = clip;
  vNormal = rotate3d(vnorm, iPos.w, iSize.w, iRot.x);
  vWorld = world;
  vColor = iColor;
  vMr = iExtra.yzw;
  vUv = aUv * iRot.zw;
  vTexRect = iTexRect;
  vNormRect = iNormRect;
  vBump = iExtra.x;
}
`,Ca=(t=!1)=>j+(t?gh:"")+`
in vec3 vNormal;
in vec3 vWorld;
in vec4 vColor;
in vec3 vMr;                          // metallic, roughness, emissive
in vec2 vUv;
in vec4 vTexRect;
in vec4 vNormRect;
in float vBump;
uniform sampler2D uTex;               // colour (atlas / standalone / 1\xD71 white)
uniform sampler2D uNormTex;           // normal map (atlas / standalone / 1\xD71 flat)
uniform sampler2D uMrTex;             // metallicRoughness (g=rough, b=metal; white default)
uniform vec4 uCamPos;
uniform vec4 uFogColor;               // rgb + ambient intensity
uniform vec4 uParams;                 // fogNear, fogFar, fogOn, time
uniform vec4 uLightDir;               // direction the sun light TRAVELS (unit)
uniform vec4 uAmbSky;                 // hemisphere ambient from above
uniform vec4 uAmbGround;              // ...and from below
uniform vec4 uSunCol;                 // sun rgb \xD7 intensity (w)
uniform vec4 uLights[32]; // 4 vec4 per light: pos+radius | rgbI+type | dir+cosOuter | cosInner
uniform float uLightCount;
uniform sampler2D uEnv;               // env equirect, CPU-mipped (IBL-lite)
uniform float uEnvMips;
// Directional SHADOW MAP (world.shadows()) \u2014 the map is a compare-mode depth
// texture, so each Poisson tap gets 2\xD72 hardware PCF for free. Gated by the
// uShadow.x uniform (no recompile to toggle).
uniform mediump sampler2DShadow uShadowMap;
uniform mat4 uShadowVP;
uniform vec4 uShadow;                 // on, biasNdc, texelUv, normalOffWorld
// UNDERWATER caustics \u2014 MESH_WGSL's uwC block (baked RG tile, two scrolled
// min-blended taps; uniform-gated so a world without water pays nothing).
uniform mediump sampler2D uCaustic;   // repeat + mips; R and G are two phases
uniform vec4 uUwC;                    // on, surfaceY, worldScale, speedNow
uniform vec4 uUwC2;                   // strengthNow, maxDepth, rgbSplit, downwelling sigma
out vec4 outColor;

const vec2 POISSON8[8] = vec2[8](
  vec2(-0.326, -0.406), vec2(-0.840, -0.074), vec2(-0.696, 0.457), vec2(-0.203, 0.621),
  vec2(0.962, -0.195), vec2(0.473, -0.480), vec2(0.519, 0.767), vec2(0.185, -0.893));

// Dithered rotated-poisson PCF with the slope-scaled normal offset \u2014
// MESH_WGSL's shadowFactor, verbatim except the uv: the GL shadow map is
// rendered bottom-up, so v = ndc.y*0.5+0.5 (the WGSL flips it).
float shadowFactor(vec3 world, vec3 nrm) {
  float NL = max(dot(nrm, -uLightDir.xyz), 0.0);
  float slope = sqrt(max(1.0 - NL * NL, 0.0)) / max(NL, 0.15);
  float off = uShadow.w * min(1.0 + slope, 6.0);
  vec4 sc = uShadowVP * vec4(world + nrm * off, 1.0);
  vec3 ndc = sc.xyz / sc.w;
  if (abs(ndc.x) >= 1.0 || abs(ndc.y) >= 1.0 || ndc.z <= 0.0 || ndc.z >= 1.0) { return 1.0; }
  vec2 uv = ndc.xy * 0.5 + 0.5;
  float refZ = ndc.z - uShadow.y;
  float h = fract(sin(dot(world, vec3(12.9898, 78.233, 37.719))) * 43758.547);
  float ca = cos(h * 6.28318); float sa = sin(h * 6.28318);
  float sum = texture(uShadowMap, vec3(uv, refZ));
  for (int i = 0; i < 8; i++) {
    vec2 p = POISSON8[i] * (uShadow.z * 2.5);
    vec2 r = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
    sum += texture(uShadowMap, vec3(uv + r, refZ));
  }
  return sum / 9.0;
}

// One PBR-lite direct-light evaluation \u2014 MESH_WGSL's pbrDirect, verbatim.
vec3 pbrDirect(vec3 nrm, vec3 v, vec3 l, vec3 albedo, float metallic, float rough, vec3 radiance) {
  vec3 h = normalize(v + l);
  float NL = max(dot(nrm, l), 0.0);
  float NV = max(dot(nrm, v), 1e-4);
  float NH = max(dot(nrm, h), 0.0);
  float VH = max(dot(v, h), 0.0);
  float a2 = rough * rough * rough * rough;
  float dd2 = NH * NH * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159 * dd2 * dd2);
  float kk = (rough + 1.0) * (rough + 1.0) / 8.0;
  float G = (NV / (NV * (1.0 - kk) + kk)) * (NL / (NL * (1.0 - kk) + kk));
  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - VH, 5.0);
  vec3 spec = D * G * F / (4.0 * NV * NL + 1e-4);
  vec3 kd = (vec3(1.0) - F) * (1.0 - metallic);
  return (kd * albedo / 3.14159 + spec) * NL * radiance;
}

// Tangent basis WITHOUT tangent attributes (Sch\xFCler) \u2014 MESH_WGSL's
// perturbNormal, incl. the no-epsilon det floor (close-up banding lesson).
vec3 perturbNormal(vec3 n, vec3 dp1, vec3 dp2, vec2 duv1, vec2 duv2, vec2 uv, vec4 rect, float bump) {
  vec2 nuv = rect.xy + fract(uv) * (rect.zw - rect.xy);
  vec3 mn = textureLod(uNormTex, nuv, 0.0).rgb * 2.0 - 1.0;
  vec3 dp2perp = cross(dp2, n);
  vec3 dp1perp = cross(n, dp1);
  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
  float det = max(dot(T, T), dot(B, B));
  float scale = inversesqrt(max(det, 1e-30));
  return normalize(mat3(T * scale, B * scale, n) * vec3(mn.xy * bump, mn.z));
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 dp1 = dFdx(vWorld);
  vec3 dp2 = dFdy(vWorld);
  vec2 duv1 = dFdx(vUv);
  vec2 duv2 = dFdy(vUv);
${t?`  // THE HOLE: the high-poly snow patch replaces this terrain inside its cut
  // disc (one surface, never two \u2014 the z-fight lesson). After the derivative
  // reads above. Then the DISTANCE-LOD filtered carve (5 taps over the pixel
  // footprint), the rim normal tilt and the trench tint gate \u2014 deformVariant.
  if (uDU[3].w > 0.5 && distance(vWorld.xz, uDU[3].xy) < uDU[3].z) { discard; }
  float foot = (length(dp1.xz) + length(dp2.xz)) * 0.5;
  float carveF = (deformAt(vWorld.x, vWorld.z)
    + deformAt(vWorld.x + dp1.x * 0.5, vWorld.z + dp1.z * 0.5)
    + deformAt(vWorld.x - dp1.x * 0.5, vWorld.z - dp1.z * 0.5)
    + deformAt(vWorld.x + dp2.x * 0.5, vWorld.z + dp2.z * 0.5)
    + deformAt(vWorld.x - dp2.x * 0.5, vWorld.z - dp2.z * 0.5)) * 0.2;
  float te = max(max(uDU[2].z, 1e-3), foot * 0.75);
  float dcx = deformAt(vWorld.x + te, vWorld.z) - deformAt(vWorld.x - te, vWorld.z);
  float dcz = deformAt(vWorld.x, vWorld.z + te) - deformAt(vWorld.x, vWorld.z - te);
  n = normalize(n + vec3(dcx, 0.0, dcz) * (uDU[1].w / (2.0 * te)));
  float lodT = clamp(foot / (max(uDU[2].z, 1e-3) * 3.0), 0.0, 1.0);
  float trench = clamp(carveF / max(uDU[2].y, 1e-4), 0.0, 1.0);
  float tmix = smoothstep(mix(0.3, 0.02, lodT), mix(0.85, 0.3, lodT), trench);
`:""}  if (vBump > 0.001) {
    n = perturbNormal(n, dp1, dp2, duv1, duv2, vUv, vNormRect, vBump);
  }
  vec2 tuv = vTexRect.xy + fract(vUv) * (vTexRect.zw - vTexRect.xy);
  vec4 t = textureLod(uTex, tuv, 0.0);
${t?`  // Under-layer tint, gated (the pale-halo + skylight-loss lessons).
  vec3 albedo = mix(vColor.rgb * t.rgb, uDU[1].rgb * (1.0 - 0.3 * trench), tmix * 0.95);`:"  vec3 albedo = vColor.rgb * t.rgb;"}
  vec4 mrT = textureLod(uMrTex, tuv, 0.0);
  float metallic = clamp(vMr.x * mrT.b, 0.0, 1.0);
  float rough = clamp(vMr.y * mrT.g, 0.045, 1.0);
  vec3 v = normalize(uCamPos.xyz - vWorld);
  vec3 F0amb = mix(vec3(0.04), albedo, metallic);
  vec3 ambient = mix(uAmbGround.rgb, uAmbSky.rgb, n.y * 0.5 + 0.5) * uFogColor.a;
  // The directional sun, shadowed when the map is on (uniform-gated).
  float sunVis = 1.0;
  if (uShadow.x > 0.5) { sunVis = shadowFactor(vWorld, n); }
  vec3 rgb = albedo * ambient * mix(1.0, 0.4, metallic) + F0amb * ambient * 0.6 * metallic
    + pbrDirect(n, v, -uLightDir.xyz, albedo, metallic, rough, uSunCol.rgb * (3.14159 * uSunCol.w)) * sunVis;
  // UNDERWATER caustics \u2014 dappled sunlight on the seabed (uniform-gated;
  // two scrolled taps of the baked pattern, min-blended \u2014 the Zucconi
  // recipe; \xD72 undoes the bake's value/2 store).
  if (uUwC.x > 0.5) {
    float pd = uUwC.y - vWorld.y;
    float cf = clamp(n.y, 0.0, 1.0)
      * smoothstep(0.05, 0.6, pd)
      * smoothstep(uUwC2.y, uUwC2.y * 0.5, pd)
      * exp(-uUwC2.w * max(pd, 0.0))
      * (1.0 - smoothstep(70.0, 170.0, distance(uCamPos.xyz, vWorld)))
      * sunVis * uUwC2.x;
    float csc = max(uUwC.z, 0.1);
    vec2 cuv1 = vWorld.xz / csc + uUwC.w * uParams.w * vec2(0.05, 0.03);
    vec2 cuv2 = vec2(vWorld.z, -vWorld.x) / (csc * 0.41) - uUwC.w * uParams.w * vec2(0.035, 0.05);
    float cc0 = min(texture(uCaustic, cuv1).r, texture(uCaustic, cuv2).g) * 2.0;
    vec3 ccc = clamp(vec3(cc0) + vec3(0.6, 0.0, -0.5) * (cc0 * uUwC2.z * 22.0), vec3(0.0), vec3(2.0));
    rgb += uSunCol.rgb * ccc * cf;
  }
  // Local lights: the clustered loop's shading, over a flat 8-light array.
  int nl = int(uLightCount + 0.5);
  for (int i = 0; i < 8; i++) {
    if (i >= nl) { break; }
    vec4 l0 = uLights[i * 4];
    vec4 l1 = uLights[i * 4 + 1];
    vec3 toL = l0.xyz - vWorld;
    float dist = length(toL);
    if (dist >= l0.w) { continue; }
    vec3 ldir = toL / max(dist, 1e-4);
    float dr = dist / l0.w;
    float atten = 1.0 - dr * dr * dr * dr;
    atten = atten * atten / (dist * dist + 1.0);
    if (l1.w > 0.5) {                  // spot cone
      vec4 l2 = uLights[i * 4 + 2];
      vec4 l3 = uLights[i * 4 + 3];
      atten *= smoothstep(l2.w, l3.x, dot(-ldir, l2.xyz));
    }
    rgb += pbrDirect(n, v, ldir, albedo, metallic, rough, l1.rgb * atten * 3.14159);
  }
  // ENVIRONMENT reflections (IBL-lite) \u2014 MESH_WGSL's env block verbatim: the
  // reflected view samples the equirect sky, roughness picks the mip (mirror
  // -> sharp sky, matte -> the blurred average), Fresnel weights it \u2014 metals
  // reflect the world instead of going black away from lights.
  if (uAmbSky.w > 0.001) {
    vec3 R = reflect(-v, n);
    float eu = atan(R.x, R.z) / 6.28318530718 + 0.5;
    float ev = 0.5 - asin(clamp(R.y, -1.0, 1.0)) / 3.14159265;
    vec3 env = textureLod(uEnv, vec2(eu, ev), rough * (uEnvMips - 1.0)).rgb;
    float NV = max(dot(n, v), 0.0);
    vec3 Fe = F0amb + (max(vec3(1.0 - rough), F0amb) - F0amb) * pow(1.0 - NV, 5.0);
    rgb += env * Fe * uAmbSky.w * (1.0 - rough * 0.6);
  }
${t?`  // SNOW SPARKLE: pin-point sub-texel glints on the sun half-vector, dimmed
  // inside the compressed trench (deformVariant's "huge pixels" fix).
  if (uDU[2].x > 0.0) {
    vec2 sp = vWorld.xz * 7.0;
    vec2 cell = floor(sp);
    float hs = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.547);
    vec2 pnt = cell + vec2(hs, fract(hs * 91.17));
    vec3 hvS = normalize(v - uLightDir.xyz);
    float fac = pow(max(dot(n, hvS), 0.0), 6.0);
    float glint = smoothstep(0.16, 0.02, length(sp - pnt)) * step(0.6, fract(hs * 13.7)) * fac;
    rgb += uSunCol.rgb * uSunCol.w * glint * uDU[2].x * 2.2 * (1.0 - trench);
  }
`:""}  rgb += albedo * vMr.z;               // self-illumination (still fogged)
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  float a = vColor.a * t.a;
  outColor = vec4(rgb * a, a);
}
`,yh=()=>Z+`
layout(location=0) in vec4 iPos;      // xyz + flipX
layout(location=1) in vec4 iSize;
layout(location=2) in vec4 iColor;
layout(location=3) in vec4 iUv;
uniform mat4 uViewProj;
uniform vec4 uRight;                  // camera basis
uniform vec4 uUp;
out vec2 vUv;
out vec4 vColor;
out vec3 vWorld;
void main() {
  vec2 c01 = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 off = c01 - 0.5;
  // Anchor at the BASE (y offset 0..1): trees/characters stand on their point.
  vec3 world = iPos.xyz + uRight.xyz * (off.x * iSize.x) + uUp.xyz * (c01.y * iSize.y);
  float ux = c01.x;
  if (iPos.w > 0.5) { ux = 1.0 - ux; } // flipX
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vUv = vec2(mix(iUv.x, iUv.z, ux), mix(iUv.y, iUv.w, 1.0 - c01.y));
  vColor = iColor;
  vWorld = world;
}
`,xh=()=>j+`
in vec2 vUv;
in vec4 vColor;
in vec3 vWorld;
uniform sampler2D uTex;
uniform vec4 uCamPos;
uniform vec4 uFogColor;
uniform vec4 uParams;
out vec4 outColor;
void main() {
  vec4 t = texture(uTex, vUv);
  float a = t.a * vColor.a;
  if (a < 0.5) { discard; }            // cutout: no sorting, depth just works
  vec3 rgb = t.rgb * vColor.rgb;
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  outColor = vec4(rgb, 1.0);
}
`,bh=()=>Z+`
layout(location=0) in vec4 iPos;      // x, groundY, z, radiusX
layout(location=1) in vec4 iMisc;     // alpha, radiusZ, yaw
uniform mat4 uViewProj;
out vec2 vUv;
out float vAlpha;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1) * 2.0 - 1.0, float(gl_VertexID >> 1) * 2.0 - 1.0);
  vec2 e = vec2(corner.x * iPos.w, corner.y * iMisc.y);
  float cy = cos(iMisc.z); float sy = sin(iMisc.z);
  vec3 world = vec3(iPos.x + e.x * cy - e.y * sy, iPos.y, iPos.z + e.x * sy + e.y * cy);
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vUv = corner;
  vAlpha = iMisc.x;
}
`,wh=()=>j+`
in vec2 vUv;
in float vAlpha;
out vec4 outColor;
void main() {
  float d = length(vUv);
  // Solid core to ~60% of the radius, then a soft edge (see BLOB_WGSL).
  float a = vAlpha * smoothstep(1.0, 0.6, d);
  outColor = vec4(0.0, 0.0, 0.0, a);   // premultiplied: rgb 0 darkens
}
`,Th=()=>Z+`
layout(location=0) in vec4 iPos;      // xyz + size (half extent)
layout(location=1) in vec4 iColor;
layout(location=2) in vec4 iMisc;     // rot, mode, add(+2 lit), p
layout(location=3) in vec4 iUv;
uniform mat4 uViewProj;
uniform vec4 uRight;
uniform vec4 uUp;
out vec2 vUvn;
out vec2 vUv;
out vec4 vColor;
out vec3 vWorld;
out vec4 vMisc;
void main() {
  vec2 c01 = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 off = c01 - 0.5;
  float cr = cos(iMisc.x); float sr = sin(iMisc.x);
  off = vec2(off.x * cr - off.y * sr, off.x * sr + off.y * cr);
  // Centred camera-facing expansion; mode 3 lies FLAT in the world XZ plane.
  vec3 world = iPos.xyz + (uRight.xyz * off.x + uUp.xyz * off.y) * (iPos.w * 2.0);
  if (iMisc.y > 2.5) {
    world = iPos.xyz + vec3(off.x, 0.0, off.y) * (iPos.w * 2.0);
  }
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vUvn = c01;
  vUv = vec2(mix(iUv.x, iUv.z, c01.x), mix(iUv.y, iUv.w, 1.0 - c01.y));
  vColor = iColor;
  vWorld = world;
  vMisc = iMisc;
}
`,Sh=()=>j+`
in vec2 vUvn;
in vec2 vUv;
in vec4 vColor;
in vec3 vWorld;
in vec4 vMisc;
uniform sampler2D uTex;
uniform vec4 uCamPos;
uniform vec4 uFogColor;               // rgb + ambient
uniform vec4 uParams;
uniform vec4 uLights[32]; // the mesh shader's 8-light array
uniform float uLightCount;
out vec4 outColor;
void main() {
  vec4 t = texture(uTex, vUv);
  float dd = length(vUvn - 0.5) * 2.0;
  float mode = vMisc.y;
  vec3 rgb = vColor.rgb;
  float a = vColor.a;
  if (mode < 0.5) {
    // Soft disc: crisp AA disc \u2192 gaussian glow puff by the misc.w dial.
    float crisp = 1.0 - smoothstep(0.9, 1.0, dd);
    float glow = exp(-dd * dd * 5.0) * smoothstep(1.0, 0.7, dd);
    a *= mix(crisp, glow, clamp(vMisc.w, 0.0, 1.0));
  } else if (mode < 1.5) {
    rgb *= t.rgb;                      // atlas frame (debris/petals/chunks)
    a *= t.a;
  } else {
    // SDF ring (modes 2 + 3): a band of thickness p at the rim.
    float inner = 1.0 - max(vMisc.w, 0.02);
    a *= smoothstep(inner - 0.08, inner + 0.02, dd) * (1.0 - smoothstep(0.94, 1.0, dd));
  }
  // misc.z packs add (bit 0) + lit (bit 1). Lit particles take ambient + the
  // flat sun stand-in + the 8-light array \u2014 clusterGlow's formula over the
  // fallback's flat lights (same falloff + spot cone), so smoke still picks
  // up lantern colour.
  float lit = vMisc.z > 1.5 ? 1.0 : 0.0;
  float add = vMisc.z - 2.0 * lit;
  if (lit > 0.5) {
    vec3 glow = vec3(0.0);
    int nl = int(uLightCount + 0.5);
    for (int i = 0; i < 8; i++) {
      if (i >= nl) { break; }
      vec4 l0 = uLights[i * 4];
      vec4 l1 = uLights[i * 4 + 1];
      vec3 toL = l0.xyz - vWorld;
      float dist = length(toL);
      if (dist >= l0.w) { continue; }
      float dr = dist / l0.w;
      float atten = 1.0 - dr * dr * dr * dr;
      atten = atten * atten / (dist * dist + 1.0);
      if (l1.w > 0.5) {
        vec4 l2 = uLights[i * 4 + 2];
        vec4 l3 = uLights[i * 4 + 3];
        atten *= smoothstep(l2.w, l3.x, dot(-normalize(toL), l2.xyz));
      }
      glow += l1.rgb * atten;
    }
    rgb *= uFogColor.a + 0.5 + glow * 3.14159;
  }
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb * (1.0 - add), f);
  }
  outColor = vec4(rgb * a, a * (1.0 - add)); // add: alpha 0 = pure additive
}
`,La=ci(),j0=`const vec4 CSTARS[${La.length}] = vec4[${La.length}](${La.map(t=>`vec4(${t.x.toFixed(6)}, ${t.y.toFixed(6)}, ${t.z.toFixed(6)}, ${t.b.toFixed(3)})`).join(", ")});`,Mh=()=>Z+`
out vec2 vNdc;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2) * 2.0 - 1.0, float(gl_VertexID & 2) * 2.0 - 1.0);
  gl_Position = vec4(p, 1.0, 1.0);
  vNdc = p;
}
`,Eh=()=>j+`
${j0}
in vec2 vNdc;
uniform vec4 uSky[12];
out vec4 outColor;

float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float h31(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }

float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = h21(i); float b = h21(i + vec2(1.0, 0.0));
  float c = h21(i + vec2(0.0, 1.0)); float d = h21(i + vec2(1.0, 1.0));
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}

// Rotated-octave fbm \u2014 billows, not plaid (see SKY_WGSL).
float fbm(vec2 p0) {
  vec2 p = p0;
  float s = 0.0; float amp = 0.5; float norm = 0.0;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int o = 0; o < 5; o++) {
    s += vnoise(p) * amp;
    norm += amp;
    amp *= 0.55;
    p = rot * p * 2.05 + vec2(17.3, 9.1);
  }
  return s / norm;
}

// One cloud plane: (opacity, litness, body) \u2014 the BILLOW recipe.
vec3 cloudLayer(vec3 ray, float scale, vec2 windT, float cutoff, vec2 sunXZ) {
  vec2 uv = ray.xz / (ray.y + 0.10) * scale + windT;
  float warp = fbm(uv * 1.9 + vec2(31.7, 11.3)) - 0.5;
  vec2 wuv = uv + vec2(warp * 0.9);
  float n = (fbm(wuv) - 0.5) * 1.9 + 0.5;
  float detail = fbm(wuv * 3.3 + windT * 0.4) - 0.5;
  float dens = n + detail * 0.3;
  float c = smoothstep(cutoff, cutoff + 0.24, dens);
  float body = smoothstep(cutoff, cutoff + 0.55, dens);
  float n2 = fbm(wuv + sunXZ * 0.16);
  float lit = clamp(0.55 + (n - n2) * 4.0, 0.0, 1.3);
  return vec3(c, lit, body);
}

void main() {
  vec3 ray = normalize(uSky[0].xyz + uSky[1].xyz * (vNdc.x * uSky[0].w) + uSky[2].xyz * (vNdc.y * uSky[1].w));
  float h = ray.y;
  float time = uSky[2].w;

  // Gradient: horizon \u2192 zenith, with a sun-weighted glow band.
  vec3 col = mix(uSky[6].rgb, uSky[5].rgb, pow(clamp(h, 0.0, 1.0), 0.55));
  vec3 flatSun = normalize(vec3(uSky[3].x, 0.0, uSky[3].z) + vec3(1e-5));
  vec3 flatRay = normalize(vec3(ray.x, 0.0, ray.z) + vec3(1e-5));
  float sunSide = dot(flatSun, flatRay) * 0.5 + 0.5;
  col += uSky[7].rgb * exp(-abs(h) * 8.0) * (0.3 + 0.7 * sunSide);
  col = mix(col, uSky[11].rgb * 0.75, smoothstep(0.0, -0.22, h));

  // Clouds FIRST (composited last): the celestial bodies attenuate by them.
  float alpha0 = 0.0; float alpha1 = 0.0;
  vec3 cc0 = vec3(0.0); vec3 cc1 = vec3(0.0);
  if (uSky[10].z > 0.5 && h > 0.006) {
    float cutoff = uSky[6].w;
    float density = uSky[7].w;
    float scale = uSky[8].w;
    vec2 wt = uSky[10].xy * (time * uSky[9].w);
    vec2 sunXZ = uSky[3].xz;
    float fade = smoothstep(0.006, 0.045, h);
    vec3 c1 = cloudLayer(ray, scale * 2.6, wt * 1.6 + vec2(53.0), cutoff + 0.16, sunXZ);
    cc1 = mix(uSky[9].rgb, uSky[8].rgb, c1.y);
    alpha1 = min(c1.x * density * 0.4, 0.55) * fade;
    vec3 c0 = cloudLayer(ray, scale, wt, cutoff, sunXZ);
    float litCore = clamp(c0.y + c0.z * 0.35, 0.0, 1.35);
    cc0 = mix(uSky[9].rgb, uSky[8].rgb, litCore);
    alpha0 = min(c0.x * (0.55 + 0.45 * c0.z) * density, 0.96) * fade;
  }
  float clearSky = 1.0 - min(alpha0 + alpha1, 1.0);

  // Stars (night, above the horizon, BEHIND the clouds \u2014 steep snuff curve).
  float starVis = smoothstep(0.55, 0.95, clearSky);
  if (uSky[5].w > 0.001 && h > 0.0 && starVis > 0.01) {
    vec3 ax = normalize(vec3(0.16, 1.0, 0.09));
    float ca = cos(uSky[11].w); float sa = sin(uSky[11].w);
    vec3 sray = ray * ca + cross(ax, ray) * sa + ax * dot(ax, ray) * (1.0 - ca);
    float horizFade = smoothstep(0.0, 0.12, h) * uSky[5].w * starVis;
    vec3 sp = sray * 340.0;
    vec3 cell = floor(sp);
    float rz = h31(cell + vec3(0.5));
    if (rz > 0.93) {
      vec3 jitter = vec3(h31(cell + vec3(11.0)), h31(cell + vec3(23.0)), h31(cell + vec3(37.0)));
      float d = length(fract(sp) - 0.5 - (jitter - 0.5) * 0.5);
      float twr = h31(cell + vec3(71.3));
      float tw = 0.92 + 0.08 * sin(time * (0.4 + twr * 1.4) + twr * 44.0);
      float glint = step(0.8, twr) * pow(max(sin(time * (0.5 + twr * 0.9) + twr * 91.0), 0.0), 28.0) * 0.9;
      col += vec3(smoothstep(0.28, 0.0, d)) * (rz - 0.93) * 12.0 * (tw + glint) * horizFade;
    }
    for (int i = 0; i < ${La.length}; i++) {
      vec4 cs = CSTARS[i];
      float dd = dot(sray, cs.xyz);
      col += vec3(0.92, 0.95, 1.0) * (smoothstep(0.9999985, 0.9999995, dd) * 1.25 + pow(max(dd, 0.0), 300000.0) * 0.22) * cs.w * horizFade;
    }
  }

  // The sun: hard disc + tight glow + wide haze (dims behind cloud).
  float sd = dot(ray, uSky[3].xyz);
  float sunI = uSky[3].w;
  float sunClear = 0.12 + 0.88 * clearSky;
  col += uSky[4].rgb * smoothstep(0.99955, 0.99985, sd) * (1.6 + sunI * 2.2) * sunClear;
  col += uSky[4].rgb * pow(max(sd, 0.0), 220.0) * 0.55 * sunI * sunClear;
  col += uSky[4].rgb * pow(max(sd, 0.0), 7.0) * 0.14 * (0.25 + sunI);

  // The moon: the antipode, cool, mostly night.
  float moonA = uSky[4].w;
  if (moonA > 0.001) {
    float md = dot(ray, -uSky[3].xyz);
    vec3 moonCol = vec3(0.86, 0.9, 0.98);
    col += moonCol * smoothstep(0.99975, 0.99991, md) * 1.4 * moonA * sunClear;
    col += moonCol * pow(max(md, 0.0), 300.0) * 0.3 * moonA;
  }

  // Composite the decks over everything.
  col = mix(col, cc1, alpha1);
  col = mix(col, cc0, alpha0);
  outColor = vec4(col, 1.0);
}
`,Ph=()=>Z+`
layout(location=0) in vec4 iPosA;    // endpoint a (xyz) + core half-width px
layout(location=1) in vec4 iPosB;    // endpoint b (xyz) + capped
layout(location=2) in vec4 iC0;      // rgba at a
layout(location=3) in vec4 iC1;      // rgba at b
uniform mat4 uViewProj;
uniform vec4 uScreen;                // w, h, cameraNear, 0
out vec2 vLocal;                     // pixel space: along, across
out float vLen;
out float vCoreHalf;
out vec4 vC0;
out vec4 vC1;
out float vCapped;
void main() {
  vec4 ca = uViewProj * vec4(iPosA.xyz, 1.0);
  vec4 cb = uViewProj * vec4(iPosB.xyz, 1.0);
  // Near-plane clip in (WebGPU-convention) clip space \u2014 see vector3d.ts.
  if (ca.z < 0.0 && cb.z < 0.0) {
    gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
    vLocal = vec2(0.0); vLen = 1.0; vCoreHalf = 0.0;
    vC0 = vec4(0.0); vC1 = vec4(0.0); vCapped = 0.0;
    return;
  }
  if (ca.z < 0.0) { ca = mix(ca, cb, ca.z / (ca.z - cb.z)); }
  else if (cb.z < 0.0) { cb = mix(cb, ca, cb.z / (cb.z - ca.z)); }
  vec2 half_ = vec2(uScreen.x, uScreen.y) * 0.5;
  vec2 pa = (ca.xy / ca.w) * half_;    // pixel space, y up \u2014 SDF only
  vec2 pb = (cb.xy / cb.w) * half_;
  vec2 ab = pb - pa;
  float len = max(1e-4, length(ab));
  vec2 dir = ab / len;
  vec2 n = vec2(-dir.y, dir.x);
  float reach = iPosA.w + 2.0;
  vec2 c01 = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  float along = mix(-reach, len + reach, c01.x);
  float across = (c01.y - 0.5) * 2.0 * reach;
  vec2 px = pa + dir * along + n * across;
  float tz = clamp(c01.x, 0.0, 1.0);
  float cw = mix(ca.w, cb.w, tz);
  // World-proportional depth bias toward the camera (vector3d.ts's lesson:
  // a constant NDC bias outweighs whole models at range).
  float cz = mix(ca.z, cb.z, tz) - (0.05 * uScreen.z) / cw;
  gl_Position = vec4(px / half_ * cw, cz * 2.0 - cw, cw);  // WebGPU z -> GL z
  vLocal = vec2(along, across);
  vLen = len;
  vCoreHalf = iPosA.w;
  vC0 = iC0;
  vC1 = iC1;
  vCapped = iPosB.w;
}
`,zh=()=>j+`
in vec2 vLocal;
in float vLen;
in float vCoreHalf;
in vec4 vC0;
in vec4 vC1;
in float vCapped;
out vec4 outColor;
void main() {
  float ax = vLocal.x;
  if (vCapped < 0.5) { ax = clamp(ax, 0.0, vLen); }
  vec2 q = vec2(ax - clamp(ax, 0.0, vLen), vLocal.y);
  float dist = length(q);
  float a = 1.0 - smoothstep(vCoreHalf - 0.5, vCoreHalf + 0.5, dist);
  if (vCapped < 0.5 && (vLocal.x < 0.0 || vLocal.x > vLen)) { a = 0.0; }
  float t = clamp(vLocal.x / max(vLen, 1e-4), 0.0, 1.0);
  vec4 c = mix(vC0, vC1, t);
  float alpha = c.a * a;
  outColor = vec4(c.rgb * alpha, alpha);   // premultiplied
}
`,$0=16,K0=48,Z0=116,J0=116/4,Do=(t=!1)=>Z+`
const float UP = ${t?"1.0":"0.0"};
const int SEGS = 48;
const int PTS = 16;
uniform highp sampler2D uTrail;      // RGBA32F, one row per trail (29 texels)
uniform sampler2D uTex;              // the shared atlas (tileable noise frame)
uniform int uRowBase;                // firstInstance stand-in (no baseInstance in GL)
uniform mat4 uViewProj;
uniform vec4 uCamPos;
uniform vec4 uParams;                // fogNear, fogFar, fogOn, TIME
uniform vec4 uRight;
uniform vec4 uUp;
out vec4 vSk;                        // s along (0 head), k fade, across, DIST
out vec4 vColor;
out vec3 vWorld;
out vec4 vUvRect;
out vec4 vMisc;                      // erode, core, add, seed
out vec4 vFh;                        // fiber depth, edge hardness, crackle, 0
vec4 T(int row, int i) { return texelFetch(uTrail, ivec2(i, row), 0); }
// Catmull-Rom through the control points at s in [0,1] \u2014 the EXACT twin of
// world3d.ts's cr()/crTrail() (the t\xB3 sign lesson applies here too).
vec4 cr(int row, float s) {
  float f = clamp(s, 0.0, 1.0) * float(PTS - 1);
  int i1 = min(int(floor(f)), PTS - 1);
  float tt = f - floor(f);
  int i0 = max(i1, 1) - 1;
  int i2 = min(i1 + 1, PTS - 1);
  int i3 = min(i1 + 2, PTS - 1);
  vec4 a = T(row, 13 + i0);
  vec4 b = T(row, 13 + i1);
  vec4 c = T(row, 13 + i2);
  vec4 d = T(row, 13 + i3);
  float t2 = tt * tt;
  float t3 = t2 * tt;
  return 0.5 * (2.0 * b + (c - a) * tt
    + (2.0 * a - 5.0 * b + 4.0 * c - d) * t2
    + (3.0 * b - 3.0 * c + d - a) * t3);
}
void main() {
  int row = gl_InstanceID + uRowBase;
  vec4 p0 = T(row, 0);
  vec4 p1 = T(row, 1);
  vec4 p2 = T(row, 2);
  vec4 uvR = T(row, 4);
  int corner = gl_VertexID % 6;
  int cell = gl_VertexID / 6;
  vec2 o = vec2(float((0x1A >> corner) & 1), float((0x34 >> corner) & 1));
  float s = (float(cell) + o.y) / float(SEGS);             // 0 head \u2192 1 tail
  float across = o.x;
  vec4 p = cr(row, s);
  float k = clamp(p.w, 0.0, 1.0);

  // Tangent by central difference on the SMOOTHED curve.
  float e = 1.0 / float(SEGS);
  vec3 tan3 = cr(row, s + e).xyz - cr(row, s - e).xyz;

  // The afterimage anchor: absolute distance travelled at this vertex.
  float t = uParams.w;
  float dist = p2.x - s * p2.y;

  // Noise flutter \u2014 laid down IN PLACE along the path, growing with age.
  vec2 span = uvR.zw - uvR.xy;
  float seed = p1.w;
  float n1 = textureLod(uTex, uvR.xy + fract(vec2(dist * 0.09 - t * 0.05, seed)) * span, 0.0).r - 0.5;
  float n2 = textureLod(uTex, uvR.xy + fract(vec2(dist * 0.09 - t * 0.04, seed + 0.37)) * span, 0.0).r - 0.5;
  vec3 center = p.xyz + (uRight.xyz * n1 + uUp.xyz * n2) * (p1.x * (1.0 - k) * 2.0);

  // Head swell: emerge from INSIDE the emitter (35% width at the very head).
  float halfW = 0.5 * p0.x * mix(1.0, k, p0.w);
  halfW *= 0.35 + 0.65 * smoothstep(0.0, 0.15, s);
  vec3 world;
  if (UP > 0.5) {
    world = center + vec3(0.0, across * 2.0 * halfW, 0.0);
  } else {
    vec3 viewDir = normalize(uCamPos.xyz - center);
    vec3 side = cross(tan3, viewDir);
    float sl = length(side);
    side = sl < 1e-5 ? uRight.xyz : side / sl;
    world = center + side * ((across - 0.5) * 2.0 * halfW);
  }

  // Head\u2192tail 4-stop gradient (8 stored stops), evaluated per vertex.
  float ci = (1.0 - k) * 7.0;
  int i0c = int(clamp(floor(ci), 0.0, 7.0));
  vec4 col = mix(T(row, 5 + i0c), T(row, 5 + min(i0c + 1, 7)), fract(ci));

  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vSk = vec4(s, k, across, dist);
  vColor = vec4(col.rgb, col.a * p0.y);
  vWorld = world;
  vUvRect = uvR;
  vMisc = vec4(p1.y, p1.z, p0.z, seed);
  vFh = vec4(p2.z, p2.w, T(row, 3).x, 0.0);
}
`,Bo=()=>j+`
in vec4 vSk;
in vec4 vColor;
in vec3 vWorld;
in vec4 vUvRect;
in vec4 vMisc;
in vec4 vFh;
uniform sampler2D uTex;
uniform vec4 uCamPos;
uniform vec4 uFogColor;
uniform vec4 uParams;
out vec4 outColor;
void main() {
  float k = vSk.y;
  float dd = abs(vSk.z - 0.5) * 2.0;                       // 0 centre \u2192 1 edge
  // Soft two-gaussian width profile, blended toward a crisp neon band by
  // the edge-hardness dial (the Tron wall).
  float soft = exp(-dd * dd * 4.0) * smoothstep(1.0, 0.6, dd);
  float body = mix(soft, smoothstep(1.0, 0.85, dd), vFh.y);
  float a = vColor.a * body;
  // ONE anisotropic fibre sample, keyed on absolute travelled distance.
  vec2 span = vUvRect.zw - vUvRect.xy;
  float t = uParams.w;
  float fib = textureLod(uTex, vUvRect.xy + fract(vec2(vSk.w * 0.12 - t * 0.04, vSk.z * 0.4 + vMisc.w)) * span, 0.0).r;
  a *= mix(1.0, mix(0.6, 1.4, smoothstep(0.2, 0.8, fib)), vFh.x);
  // HOW THE TRAIL DIES \u2014 dim vs shred, BLENDED by the erode dial.
  float fade = pow(k, 1.4);
  float th = (1.0 - k) * 1.4 + dd * 0.2;
  float gate = smoothstep(th - 0.25, th + 0.25, fib + 0.25);
  a *= mix(fade, gate, vMisc.x);
  // White-hot centre line, strongest at the head.
  vec3 rgb = mix(vColor.rgb, vec3(1.0), vMisc.y * exp(-dd * dd * 18.0) * k);
  // CRACKLE \u2014 per-cell phase + staggered time sawtooth (never a tail
  // threshold on the noise; see world3d.ts's two-invisible-versions lesson).
  float ck = textureLod(uTex, vUvRect.xy + fract(vec2(vSk.w * 0.45, vSk.z * 0.9 + vMisc.w)) * span, 0.0).r;
  float pulse = smoothstep(0.87, 0.99, fract(ck * 9.7 + t * 0.5));
  float glint = pulse * vFh.z * body * mix(0.5, 1.0, k);
  rgb += vec3(glint * 2.0);
  a = max(a, min(1.0, glint * 1.6) * vColor.a);
  float add = vMisc.z;
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb * (1.0 - add), f);       // additive fogs to black
  }
  outColor = vec4(rgb * a, a * (1.0 - add));               // add: alpha 0 = pure additive
}
`,Ah=()=>Z+`
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUv;
layout(location=2) in float aLayer;
layout(location=3) in float aFace;
layout(location=4) in float aAo;
uniform mat4 uViewProj;
out vec3 vWorld;
out vec2 vUv;
flat out int vLayer;
flat out int vFace;
out float vAo;
void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vWorld = aPos;
  vUv = aUv;
  vLayer = int(aLayer + 0.5);
  vFace = int(aFace + 0.5);
  vAo = aAo;
}
`,kh=()=>j+`
in vec3 vWorld;
in vec2 vUv;
flat in int vLayer;
flat in int vFace;
in float vAo;
uniform mediump sampler2DArray uAtlas;
uniform vec4 uCamPos;
uniform vec4 uFogColor;              // rgb + ambient
uniform vec4 uParams;
uniform vec4 uAmbSky;
uniform vec4 uAmbGround;
uniform vec4 uSunCol;
out vec4 outColor;
// Fixed per-face brightness (the Minecraft trick \u2014 see VOXEL_WGSL):
//                       +X    -X    +Y    -Y    +Z    -Z
const float FACE[6] = float[6](0.82, 0.82, 1.0, 0.58, 0.92, 0.92);
void main() {
  vec4 tex = texture(uAtlas, vec3(vUv, float(vLayer)));
  if (tex.a < 0.5) { discard; }                            // cutout (leaves/glass)
  float day = clamp(uSunCol.w, 0.0, 1.0);
  vec3 tone = mix(uAmbSky.rgb * 0.55, uSunCol.rgb, day) + uAmbGround.rgb * (uFogColor.a * 0.22);
  vec3 rgb = tex.rgb * tone * FACE[vFace] * vAo;
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  outColor = vec4(rgb, 1.0);
}
`,Q0=12,tp=40,ep=20,_h=()=>Z+`
const int SEGX = 12;
const int SEGY = 40;
layout(location=0) in vec4 iPos;      // x, y, z, twist
layout(location=1) in vec4 iSize;     // w, h, speed, wind
layout(location=2) in vec4 iColor;
layout(location=3) in vec4 iUv;       // the noise frame's atlas rect
layout(location=4) in vec4 iMisc;     // remap lo, remap hi, yaw
uniform sampler2D uTex;
uniform mat4 uViewProj;
uniform vec4 uCamPos;
uniform vec4 uParams;                 // fogNear, fogFar, fogOn, TIME
out vec2 vUvn;
out vec4 vColor;
out vec3 vWorld;
out vec4 vUvRect;
out vec3 vWp;                         // lo, hi, t
out float vFace;
void main() {
  int corner = gl_VertexID % 6;
  int cell = gl_VertexID / 6;
  float cx = float(cell % SEGX);
  float cy = float(cell / SEGX);
  vec2 o = vec2(float((0x1A >> corner) & 1), float((0x34 >> corner) & 1));
  float ux = (cx + o.x) / float(SEGX);
  float fy = 1.0 - (cy + o.y) / float(SEGY);               // 0 base \u2192 1 top
  float t = uParams.w * iSize.z;
  vec2 span = iUv.zw - iUv.xy;

  // TRUE Y-axis twist, angle sampled from a drifting noise column.
  float twn = textureLod(uTex, iUv.xy + vec2(0.5, fract(fy * 0.2 - t * 0.03)) * span, 0.0).r;
  float ang = twn * iPos.w;
  vec3 lp = vec3((ux - 0.5) * iSize.x, fy * iSize.y, 0.0);
  float ca = cos(ang); float sa = sin(ang);
  lp = vec3(lp.x * ca - lp.z * sa, lp.y, lp.x * sa + lp.z * ca);

  // Wind: two independent noise channels drive x/z, pinned at the base.
  float wx = textureLod(uTex, iUv.xy + vec2(0.25, fract(t * 0.02)) * span, 0.0).r - 0.5;
  float wz = textureLod(uTex, iUv.xy + vec2(0.75, fract(t * 0.02)) * span, 0.0).r - 0.5;
  lp += vec3(wx, 0.0, wz) * fy * fy * iSize.w;

  // Y-BILLBOARD toward the camera (never seen edge-on); iMisc.z adds yaw.
  vec2 toCam = uCamPos.xz - iPos.xz;
  float yaw = atan(-toCam.x, toCam.y) + iMisc.z;
  float cy2 = cos(yaw); float sy2 = sin(yaw);
  vec3 world = iPos.xyz + vec3(lp.x * cy2 - lp.z * sy2, lp.y, lp.x * sy2 + lp.z * cy2);

  // How face-on the TWISTED surface is (edge-on slices dissolve in the fs).
  vec3 nl = vec3(sa, 0.0, ca);
  vec3 nw = vec3(nl.x * cy2 - nl.z * sy2, 0.0, nl.x * sy2 + nl.z * cy2);
  vec3 vd = normalize(uCamPos.xyz - world);
  float face = abs(dot(nw, vd));

  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vUvn = vec2(ux, fy);
  vColor = iColor;
  vWorld = world;
  vUvRect = iUv;
  vWp = vec3(iMisc.x, iMisc.y, t);
  vFace = face;
}
`,Rh=()=>j+`
in vec2 vUvn;
in vec4 vColor;
in vec3 vWorld;
in vec4 vUvRect;
in vec3 vWp;
in float vFace;
uniform sampler2D uTex;
uniform vec4 uCamPos;
uniform vec4 uFogColor;
uniform vec4 uParams;
out vec4 outColor;
void main() {
  vec2 span = vUvRect.zw - vUvRect.xy;
  vec2 su = vec2(fract(vUvn.x * 0.5), fract(vUvn.y * 0.3 - vWp.z * 0.09));
  float s = textureLod(uTex, vUvRect.xy + su * span, 0.0).r;
  s = smoothstep(vWp.x, vWp.y, s);
  s *= smoothstep(0.0, 0.1, vUvn.x) * smoothstep(1.0, 0.9, vUvn.x);
  s *= smoothstep(0.0, 0.1, vUvn.y) * smoothstep(1.0, 0.4, vUvn.y);
  s *= mix(0.15, 1.0, smoothstep(0.0, 0.35, vFace));       // edge-on dissolves
  vec3 rgb = vColor.rgb;
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  float a = s * vColor.a;
  outColor = vec4(rgb * a, a);
}
`,Io=(t=!1)=>Z+`
layout(location=0) in vec3 aPos;
${t?`layout(location=3) in uvec4 aJoints;
layout(location=4) in vec4 aWeights;
layout(location=5) in float iPalBase;
uniform highp sampler2D uPalette;
mat4 paletteMat(int m) {
  return mat4(
    texelFetch(uPalette, ivec2(0, m), 0),
    texelFetch(uPalette, ivec2(1, m), 0),
    texelFetch(uPalette, ivec2(2, m), 0),
    texelFetch(uPalette, ivec2(3, m), 0));
}
`:""}layout(location=8) in vec4 iPos;      // xyz + yaw
layout(location=9) in vec4 iSize;     // whd + pitch
layout(location=11) in vec4 iRot;     // roll, ...
uniform mat4 uViewProj;               // the LIGHT's ortho viewProj
${Oo}
void main() {
${t?`  vec3 sp3 = vec3(0.0);
  int pb = int(iPalBase + 0.5);
  for (int k = 0; k < 4; k++) {
    float wgt = aWeights[k];
    if (wgt > 0.0) { sp3 += wgt * (paletteMat(pb + int(aJoints[k])) * vec4(aPos, 1.0)).xyz; }
  }
  vec3 vpos = sp3;
`:`  vec3 vpos = aPos;
`}  vec3 world = rotate3d(vpos * iSize.xyz, iPos.w, iSize.w, iRot.x) + iPos.xyz;
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;      // WebGPU z01 \u2192 GL z[-1,1]
  gl_Position = clip;
}
`,Go=()=>j+`
void main() {}
`,sp=8,Ch=()=>Z+`
// Per element: (t along sun->centre axis, size px, type, alpha)
const vec4 EA[8] = vec4[8](
  vec4(0.0, 150.0, 2.0, 0.42),   // anamorphic streak
  vec4(0.0, 52.0, 0.0, 0.75),    // core glow
  vec4(0.0, 105.0, 1.0, 0.2),    // halo ring
  vec4(0.32, 20.0, 3.0, 0.28),   // ghost chain...
  vec4(0.52, 10.0, 3.0, 0.24),
  vec4(0.78, 30.0, 3.0, 0.18),
  vec4(1.22, 46.0, 0.0, 0.14),   // ...through the centre
  vec4(1.55, 16.0, 3.0, 0.2));
const vec4 EC[8] = vec4[8](
  vec4(1.0, 0.95, 0.85, 0.0),
  vec4(1.0, 0.97, 0.9, 0.0),
  vec4(1.0, 0.85, 0.65, 0.0),
  vec4(0.65, 1.0, 0.75, 0.0),
  vec4(0.6, 0.85, 1.0, 0.0),
  vec4(0.85, 0.65, 1.0, 0.0),
  vec4(1.0, 0.8, 0.6, 0.0),
  vec4(0.6, 1.0, 0.95, 0.0));
uniform vec4 uSun;                    // sun ndc x, y, visibility (incl. occlusion)
uniform vec4 uScr;                    // screenW, screenH
uniform vec4 uColor;                  // sun rgb
out vec2 vUv;
out vec4 vColor;
out float vKind;
void main() {
  vec2 corners[6] = vec2[6](
    vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(-1.0, 1.0),
    vec2(-1.0, 1.0), vec2(1.0, -1.0), vec2(1.0, 1.0));
  vec4 e = EA[gl_InstanceID];
  float vis = uSun.z;
  vec2 c = corners[gl_VertexID];
  vec2 anchor = uSun.xy * (1.0 - e.x);
  vec2 half_ = vec2(e.y / uScr.x * 2.0, e.y / uScr.y * 2.0);
  if (e.z > 1.5 && e.z < 2.5) { half_.x *= 6.0; half_.y *= 0.55; }   // streak
  gl_Position = vec4(anchor + c * half_ * step(0.001, vis), 0.0, 1.0);
  vUv = c;
  vColor = vec4(EC[gl_InstanceID].rgb * uColor.rgb, e.w * vis);
  vKind = e.z;
}
`,Lh=()=>j+`
in vec2 vUv;
in vec4 vColor;
in float vKind;
out vec4 outColor;
void main() {
  float r = length(vUv);
  float a = 0.0;
  if (vKind < 0.5) {                                       // soft glow disc
    a = pow(smoothstep(1.0, 0.0, r), 2.2);
  } else if (vKind < 1.5) {                                // halo ring
    a = smoothstep(0.16, 0.0, abs(r - 0.7));
  } else if (vKind < 2.5) {                                // anamorphic streak
    a = pow(max(1.0 - abs(vUv.x), 0.0), 1.7) * pow(max(1.0 - abs(vUv.y), 0.0), 2.5);
  } else {                                                 // ghost disc
    a = smoothstep(1.0, 0.45, r) * (0.75 + 0.25 * smoothstep(0.0, 0.4, r));
  }
  float al = a * vColor.a;
  outColor = vec4(vColor.rgb * al, al);
}
`,Fh=()=>Z+`
uniform vec4 uSunPos;                 // ndc x, y, half w (ndc), half h (ndc)
void main() {
  vec2 c = vec2(float(gl_VertexID & 1) * 2.0 - 1.0, float(gl_VertexID >> 1) * 2.0 - 1.0);
  gl_Position = vec4(uSunPos.xy + c * uSunPos.zw, 1.0, 1.0);
}
`,Dh=()=>j+`
out vec4 outColor;
void main() { outColor = vec4(0.0); }
`,Da=()=>Z+`
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2) * 2.0 - 1.0, float(gl_VertexID & 2) * 2.0 - 1.0);
  gl_Position = vec4(p, 0.0, 1.0);
  vUv = p * 0.5 + 0.5;
}
`,Bh=t=>j+`
uniform mat4 uInvProj;                // camera inverse PROJECTION (view space)
uniform mat4 uProj;
uniform vec4 uParams;                 // radius (view units), strength, power
uniform vec4 uDepthP;                 // projA, projB, far
uniform highp sampler2D uDepth;       // the full-res scene depth COPY
in vec2 vUv;
out vec4 outColor;
const vec2 KERNEL[${t.length}] = vec2[${t.length}](
  ${t.map(([e,s])=>`vec2(${e.toFixed(8)}, ${s.toFixed(8)})`).join(`,
  `)});

vec3 viewPos(vec2 uv, float d) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, d, 1.0);   // d stays in the [0,1] convention
  vec4 p = uInvProj * ndc;
  return p.xyz / p.w;
}

// Deterministic full-res texel + its CENTRE uv \u2014 depth and uv must describe
// the SAME point (ssao.ts's banding lesson).
vec4 surfAt(ivec2 c, ivec2 dims, vec2 fdims) {
  ivec2 cc = clamp(c, ivec2(0), dims - 1);
  float d = texelFetch(uDepth, cc, 0).r;
  vec2 tuv = (vec2(cc) + 0.5) / fdims;
  return vec4(viewPos(tuv, d), d);
}

void main() {
  ivec2 dims = textureSize(uDepth, 0);
  vec2 fdims = vec2(dims);
  ivec2 base = ivec2(gl_FragCoord.xy) * 2;   // half-res pixel \u2192 full-res texel
  vec4 s0 = surfAt(base, dims, fdims);
  float d = s0.w;
  vec3 P = s0.xyz;

  // View normal from the CLOSER neighbour per axis (silhouette-safe).
  vec3 Pr = surfAt(base + ivec2(2, 0), dims, fdims).xyz;
  vec3 Pl = surfAt(base - ivec2(2, 0), dims, fdims).xyz;
  vec3 Pu = surfAt(base + ivec2(0, 2), dims, fdims).xyz;
  vec3 Pd = surfAt(base - ivec2(0, 2), dims, fdims).xyz;
  vec3 ddx_ = abs(Pr.z - P.z) < abs(Pl.z - P.z) ? Pr - P : P - Pl;
  vec3 ddy_ = abs(Pu.z - P.z) < abs(Pd.z - P.z) ? Pu - P : P - Pd;
  vec3 N = normalize(cross(ddy_, ddx_));
  if (N.z < 0.0) { N = -N; }

  if (d <= 0.0 || d >= 1.0) { outColor = vec4(1.0); return; }   // sky: no AO

  // Interleaved-gradient-noise rotation \u2014 load-bearing against banding.
  float ign = fract(52.9829189 * fract(0.06711056 * gl_FragCoord.x + 0.00583715 * gl_FragCoord.y));
  float ang = ign * 6.28318530718;
  float ca = cos(ang);
  float sa = sin(ang);

  vec3 up = abs(N.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 T0 = normalize(cross(up, N));
  vec3 B0 = cross(N, T0);
  vec3 T = T0 * ca + B0 * sa;
  vec3 B = B0 * ca - T0 * sa;

  // ALCHEMY estimator: occlusion along the normal (grazing-angle-safe).
  float radius = uParams.x;
  float bias = 0.02 + 0.002 * abs(P.z);
  float occ = 0.0;
  for (int i = 0; i < ${t.length}; i++) {
    vec2 k = KERNEL[i];
    vec3 S = P + (T * k.x + B * k.y) * radius;
    vec4 sc = uProj * vec4(S, 1.0);
    if (sc.w <= 0.0) { continue; }
    vec2 sndc = sc.xy / sc.w;
    vec2 suv = sndc * 0.5 + 0.5;
    if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) { continue; }
    vec4 sq = surfAt(ivec2(suv * fdims), dims, fdims);
    if (sq.w <= 0.0 || sq.w >= 1.0) { continue; }
    vec3 v = sq.xyz - P;
    float vv = dot(v, v);
    float vn = dot(v, N);
    occ += max(0.0, vn - bias) * radius / (vv + 0.04 * radius * radius);
  }
  float ao = clamp(1.0 - uParams.y * 2.0 * occ / ${t.length}.0, 0.0, 1.0);
  float zn = clamp(-P.z / uDepthP.z, 0.0, 1.0);
  outColor = vec4(pow(ao, uParams.z), zn, 0.0, 1.0);
}
`,Ih=()=>j+`
uniform vec4 uTexel;                  // xy = one-texel step along the axis
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 s = uTexel.xy;
  vec4 c0 = texture(uSrc, vUv);
  float acc = c0.r;
  float wsum = 1.0;
  for (int i = -2; i <= 2; i++) {
    if (i == 0) { continue; }
    vec4 t = texture(uSrc, vUv + s * float(i));
    float w = max(0.0, 1.0 - abs(t.g - c0.g) * 24.0);      // depth-similar only
    acc += t.r * w;
    wsum += w;
  }
  outColor = vec4(acc / wsum, c0.g, 0.0, 1.0);
}
`,Gh=()=>j+`
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
void main() {
  float ao = texture(uSrc, vUv).r;
  outColor = vec4(ao, ao, ao, 1.0);
}
`,Vh=()=>j+`
uniform vec4 uSun;                    // sun uv (v-up), intensity\xB7strength, decay
uniform vec4 uInfo;                   // halfW, halfH, fullW, fullH
uniform vec4 uColor;                  // sun rgb + aspect
uniform highp sampler2D uDepth;       // full-res scene depth copy
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 sunUV = uSun.xy;
  // March from THIS pixel toward the sun; a sample pours in light only when
  // it is sky AND near the sun (beams, not a wash \u2014 rays.ts's lesson).
  const float STEPS = 28.0;
  vec2 delta = (sunUV - vUv) / STEPS;
  vec2 p = vUv;
  float acc = 0.0;
  float w = 1.0;
  float norm = 0.0;
  for (int i = 0; i < 28; i++) {
    p += delta;
    ivec2 px = ivec2(clamp(p, vec2(0.0), vec2(0.9999)) * uInfo.zw);
    float d = texelFetch(uDepth, px, 0).r;
    float sd = length((p - sunUV) * vec2(uColor.w, 1.0));
    acc += step(0.99995, d) * smoothstep(0.42, 0.05, sd) * w;
    norm += w;
    w *= uSun.w;
  }
  float dist = length((vUv - sunUV) * vec2(uColor.w, 1.0));
  float fall = smoothstep(1.05, 0.12, dist);
  outColor = vec4(acc / max(norm, 1e-4) * uSun.z * fall, 0.0, 0.0, 1.0);
}
`,Uh=()=>j+`
uniform sampler2D uSrc;
uniform vec4 uColor;                  // sun rgb
in vec2 vUv;
out vec4 outColor;
void main() {
  float r = texture(uSrc, vUv).r;
  outColor = vec4(uColor.rgb * r, 0.0);
}
`,Oh=`
uniform vec4 uWP[32];
uniform mat4 uViewProj;
uniform vec4 uCamPos;
uniform vec4 uFogColor;
uniform vec4 uParams;                 // fogNear, fogFar, fogOn, time
uniform vec4 uLightDir;
uniform vec4 uAmbSky;                 // rgb + env strength
uniform vec4 uAmbGround;
uniform vec4 uSunCol;
uniform highp sampler2D uDepth;       // the scene depth COPY (1\xD71 white when absent)
`,Vo=t=>Z+Oh+`
${t?"layout(location=0) in vec2 aGrid;":`layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUv;
layout(location=2) in float aSlope;`}
uniform highp sampler2D uGround;      // baked terrain heights (R32F; VS lerps)
out vec3 vWorld;
out vec3 vNormal;
out vec2 vUv;                         // grid: world-scaled ripple uv; ribbon: (arc, across)
out float vCrest;
out float vSlope;
out float vFade;
out float vShoal;
out float vDepthB;                    // baked still-water depth (<0 = no bake)

// Bilinear ground-height read (R32F is unfilterable \u2014 lerp by hand).
float groundAt(float wx, float wz) {
  float gs = uWP[6].w;
  float gu = clamp((wx - uWP[0].x) / uWP[0].z + 0.5, 0.0, 1.0) * (gs - 1.0);
  float gv = clamp((wz - uWP[0].y) / uWP[0].w + 0.5, 0.0, 1.0) * (gs - 1.0);
  float fu = floor(gu); float fv = floor(gv);
  float fx = gu - fu; float fy = gv - fv;
  int mxi = int(gs) - 1;
  int ix = int(fu); int iy = int(fv);
  float a = texelFetch(uGround, ivec2(min(ix, mxi), min(iy, mxi)), 0).r;
  float b = texelFetch(uGround, ivec2(min(ix + 1, mxi), min(iy, mxi)), 0).r;
  float c = texelFetch(uGround, ivec2(min(ix, mxi), min(iy + 1, mxi)), 0).r;
  float d = texelFetch(uGround, ivec2(min(ix + 1, mxi), min(iy + 1, mxi)), 0).r;
  return mix(mix(a, b, fx), mix(c, d, fx), fy);
}

void main() {
  float t = uParams.w;
${t?`
  // CAMERA-FOLLOWING TESSELLATION (see water3d.ts's essay): the radial warp
  // packs ~3\xD7 density into the middle, which follows the camera snapped to
  // the finest cell. Vertex position is pure sampling density.
  vec2 span = vec2(uWP[0].z, uWP[0].w);
  vec2 lo = vec2(uWP[0].x, uWP[0].y) - span * 0.5;
  vec2 hi = vec2(uWP[0].x, uWP[0].y) + span * 0.5;
  float resG = max(uWP[7].y, 32.0);
  vec2 cell0 = span * (0.3 / resG);
  vec2 ctr = floor(clamp(uCamPos.xz, lo, hi) / cell0) * cell0;
  vec2 warped = aGrid * (vec2(0.3) + 2.8 * aGrid * aGrid);
  vec2 pxz = clamp(ctr + warped * span, lo, hi);
  vec3 p = vec3(pxz.x, uWP[1].x, pxz.y);
  vec2 cellV = (vec2(0.3) + 8.4 * aGrid * aGrid) * (span / resG);
  float cellW = max(cellV.x, cellV.y);
  // SHOALING: exact baked depth when a ground fn was passed; the frame's
  // depth-buffer estimate otherwise (occlusion is not shallowness).
  float shoal = 1.0;
  float dry = -1000.0;
  float bakedDepth = -1.0;
  if (uWP[6].w > 0.5) {
    float gnd = groundAt(p.x, p.z);
    bakedDepth = uWP[1].x - gnd;
    float rampW = max(uWP[6].y * 1.2, 1.8);
    float smoothK = smoothstep(6.0, 24.0, cellW);
    float gd = gnd;
    if (smoothK > 0.001 && (uWP[1].x - gnd) < rampW * 2.0) {
      gd = mix(gnd, (gnd
        + groundAt(p.x + cellW, p.z) + groundAt(p.x - cellW, p.z)
        + groundAt(p.x, p.z + cellW) + groundAt(p.x, p.z - cellW)) * 0.2, smoothK);
    }
    float depth = uWP[1].x - gd;
    shoal = smoothstep(0.22, rampW, depth);
    dry = gnd;
  } else {
    vec4 clip0 = uViewProj * vec4(p, 1.0);
    if (clip0.w > 0.01) {
      vec3 ndc = clip0.xyz / clip0.w;          // WebGPU-convention z in [0,1]
      if (abs(ndc.x) < 1.0 && abs(ndc.y) < 1.0 && ndc.z > 0.0 && ndc.z < 1.0) {
        ivec2 px = ivec2((ndc.xy * 0.5 + 0.5) * uWP[5].zw);   // GL v-up, no flip
        float sceneD = texelFetch(uDepth, px, 0).r;
        float sceneZ = uWP[5].y / (uWP[5].x + sceneD);
        float waterZ = uWP[5].y / (uWP[5].x + ndc.z);
        float diff = sceneZ - waterZ;
        if (diff > -6.0) {
          float along = max(diff, 0.0);
          vec3 toCam = uCamPos.xyz - p;
          float vd = along * clamp(abs(toCam.y) / max(length(toCam), 1e-3), 0.06, 1.0);
          shoal = smoothstep(0.05, max(uWP[6].y * 1.2, 1.6), vd + 0.25);
        }
      }
    }
  }
  // HORIZON LOD + the wave sum with the Nyquist guards (verbatim).
  float camD = distance(uCamPos.xyz, p);
  float fade = 1.0 - smoothstep(700.0, 2400.0, camD);
  vec3 nrm = vec3(0.0, 1.0, 0.0);
  float lift = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 wa = uWP[16 + i * 2];
    vec4 wb = uWP[17 + i * 2];
    if (wa.z < 1e-5) { continue; }
    vec2 d = normalize(vec2(wa.x, wa.y) + vec2(1e-6));
    float k = 6.2831853 / max(wa.w, 1e-3);
    float ph = k * dot(d, vec2(p.x, p.z)) - k * wb.x * t;
    float s = sin(ph); float c = cos(ph);
    float cl = cellW / max(wa.w, 1e-3);
    float rep = 1.0 - smoothstep(0.3, 0.55, cl);
    float srep = 1.0 - smoothstep(0.12, 0.3, cl);
    float amp = wa.z * shoal * fade * rep;
    float sharp = wb.y * srep;
    float q = sharp / (k * wa.z * 6.0);
    p.x += q * amp * d.x * c;
    p.z += q * amp * d.y * c;
    p.y += amp * s;
    lift += amp * s;
    nrm.x -= d.x * amp * k * c;
    nrm.z -= d.y * amp * k * c;
    nrm.y -= sharp * amp * k * s / 6.0;
  }
  // DRY SAND: continuous sink below the waterline (no chunk popping).
  if (dry > -999.0) {
    float above = dry - uWP[1].x;
    if (above > 0.0) {
      p.y = min(p.y, mix(uWP[1].x, dry - 0.6, smoothstep(0.0, 0.6, above)));
    }
  }
  // WATER WELLS: dry oriented boxes (boat hulls), feathered outside.
  for (int wi = 0; wi < 4; wi++) {
    vec4 wA = uWP[8 + wi * 2];
    vec4 wB = uWP[9 + wi * 2];
    if (wB.w < 0.5) { continue; }
    float cy = cos(wA.z); float sy = sin(wA.z);
    vec2 dw = vec2(p.x - wA.x, p.z - wA.y);
    float lx = abs(cy * dw.x - sy * dw.y);
    float lz = abs(sy * dw.x + cy * dw.y);
    float fe = max(wB.z, 1e-3);
    float k2 = (1.0 - smoothstep(wB.x, wB.x + fe, lx)) * (1.0 - smoothstep(wB.y, wB.y + fe, lz));
    p.y = mix(p.y, min(p.y, wA.w), k2);
  }
  vWorld = p;
  vec4 clip = uViewProj * vec4(p, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vNormal = normalize(nrm);
  vUv = p.xz * 0.22;
  vCrest = lift / max(uWP[6].y, 1e-4);
  vSlope = 0.0;
  vFade = fade;
  vShoal = shoal;
  vDepthB = bakedDepth;
`:`
  vec3 p = aPos;
  // A whisper of bob so still sections aren't glass.
  p.y += sin(aUv.x * 1.7 - t * uWP[6].x * 0.8) * 0.03;
  vWorld = p;
  vec4 clip = uViewProj * vec4(p, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vNormal = vec3(0.0, 1.0, 0.0);
  vUv = aUv;
  vCrest = 0.0;
  vSlope = aSlope;
  vFade = 1.0;
  vShoal = 1.0;
  vDepthB = -1.0;
`}}
`,Nh=()=>j+Oh+`
uniform sampler2D uEnv;               // env equirect (mipped)
uniform float uEnvMips;
uniform sampler2D uRipple;            // baked tileable ripple field (repeat + mips)
uniform sampler2D uFoam;              // camera-following foam stamp (R8, clamp)
uniform vec4 uLights[32];
uniform float uLightCount;
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
in float vCrest;
in float vSlope;
in float vFade;
in float vShoal;
in float vDepthB;
out vec4 outColor;

// Point/spot lights on the surface (clusterWater over the 8-light array \u2014
// world space, same falloff/cone/searchlight-streak maths).
vec3 lightsWater(vec3 world, vec3 n, vec3 v, vec3 base) {
  vec3 sum = vec3(0.0);
  int nl = int(uLightCount + 0.5);
  for (int i = 0; i < 8; i++) {
    if (i >= nl) { break; }
    vec4 l0 = uLights[i * 4];
    vec4 l1 = uLights[i * 4 + 1];
    vec3 toL = l0.xyz - world;
    float dist = length(toL);
    if (dist >= l0.w) { continue; }
    vec3 ld = toL / max(dist, 1e-4);
    float dr = dist / l0.w;
    float atten = 1.0 - dr * dr * dr * dr;
    atten = atten * atten / (dist * dist + 1.0);
    if (l1.w > 0.5) {
      vec4 l2 = uLights[i * 4 + 2];
      vec4 l3 = uLights[i * 4 + 3];
      atten *= smoothstep(l2.w, l3.x, dot(-ld, l2.xyz));
    }
    float ndl = max(dot(n, ld), 0.0);
    vec3 hv = normalize(ld + v);
    float spec = pow(max(dot(n, hv), 0.0), 260.0) * 3.0;
    sum += l1.rgb * atten * (base * ndl + vec3(spec));
  }
  return sum;
}

vec4 ripTap(vec2 p, float bias) {
  return texture(uRipple, p * 0.0625, bias);   // p / RIPPLE_TILE
}

void main() {
  float t = uParams.w;
  bool ribbon = uWP[4].w > 0.5;
  if (uWP[7].x > 0.5 && uWP[7].x < 1.5) {
    outColor = vec4(mix(vec3(0.9, 0.1, 0.1), vec3(0.1, 0.8, 0.2), vShoal), 1.0);
    return;
  }

  // Detail ripple normals: two counter-scrolled fields of the baked gradient.
  vec2 ruv = vUv;
  vec2 flowT = vec2(t * 0.06, t * 0.045);
  if (ribbon) {
    ruv = vec2(vUv.x * 0.55 - t * uWP[6].x * 0.6, vUv.y * 2.6);
    flowT = vec2(0.0);
  }
  float rip = uWP[1].z * (0.25 + 0.75 * vFade);
  vec4 rT0 = ripTap(ruv + flowT, -1.0);
  vec4 rT1 = ripTap(ruv * 1.7 - flowT * 1.3 + vec2(51.0), -1.0);
  vec2 dn = (rT0.rg - 0.5) * 0.8
          + (rT1.rg - 0.5) * 0.8 * smoothstep(0.3, 0.45, vFade);
  dn *= smoothstep(0.0, 0.06, vFade);
  float foamN = ripTap(vUv * 5.0 + vec2(t * 0.14, -t * 0.1), 0.0).b;
  float streakN = ripTap(vec2(vUv.x * 0.8 - t * uWP[6].x * 0.85, vUv.y * 5.0), 0.0).b;
  float glintK = 1.0 / (1.0 + dot(fwidth(ruv), vec2(1.0)) * 3.0);
  vec3 gN = vNormal;
  gN.y = max(gN.y, 0.35);
  vec3 n = normalize(gN + vec3(dn.x * rip * 2.2, 0.0, dn.y * rip * 2.2));

  // \u2500\u2500 SURFACE FROM BELOW \u2014 Snell's window (see water3d.ts's saga notes).
  if (!ribbon && uCamPos.y < uWP[1].x) {
    vec3 vb = normalize(uCamPos.xyz - vWorld);
    float nvb = dot(n, vb);
    vec2 fuvU = (vWorld.xz - vec2(uWP[7].z, uWP[7].w)) / 360.0 + 0.5;
    float inbU = step(0.0, fuvU.x) * step(fuvU.x, 1.0) * step(0.0, fuvU.y) * step(fuvU.y, 1.0);
    float foamU = smoothstep(0.05, 0.8, textureLod(uFoam, fuvU, 0.0).r * inbU);
    float ci = clamp(-nvb, 0.0, 1.0);
    vec3 r = refract(-vb, -n, 1.333);
    float ripC = textureLod(uRipple, (ruv + flowT) * 0.0625, 1.5).b;
    vec3 bright = sqrt(uFogColor.rgb);
    vec3 mirror = bright * (0.68 + 0.75 * ripC);
    float sinT = 1.333 * sqrt(max(1.0 - ci * ci, 0.0));
    float windowK = smoothstep(1.12, 0.8, sinT);
    float skyLum = 0.35;
    if (dot(r, r) >= 1e-5) {
      vec3 rr = normalize(r);
      rr.y = max(rr.y, 0.3);
      float eu = atan(rr.x, rr.z) / 6.28318530718 + 0.5;
      float ev = 0.5 - asin(clamp(rr.y, -1.0, 1.0)) / 3.14159265;
      vec3 sky = textureLod(uEnv, vec2(eu, ev), 3.0).rgb;
      skyLum = dot(sky, vec3(0.3, 0.55, 0.15));
    }
    vec3 col = mirror * (1.0 + windowK * (0.25 + 0.9 * skyLum));
    vec3 hv2 = normalize(vb - uLightDir.xyz);
    col += uSunCol.rgb * uSunCol.w * pow(max(dot(-n, hv2), 0.0), 48.0) * 0.5;
    col = mix(col, uFogColor.rgb, 0.18);
    col *= 0.82 + 0.38 * ripC;
    ivec2 udims = textureSize(uDepth, 0);
    ivec2 upx = clamp(ivec2(gl_FragCoord.xy), ivec2(0), udims - 1);
    float behind = texelFetch(uDepth, upx, 0).r;
    float ab = 0.95;
    if (behind < 0.99999) {
      ab = mix(0.95, 0.4, windowK);
      ab = clamp(ab + (ripC - 0.5) * 0.3, 0.35, 0.98);
    }
    col = mix(col, vec3(0.92, 0.96, 0.97), foamU * 0.75);
    ab = max(ab, foamU * 0.95);
    if (uParams.z > 0.5) {
      float fb = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
      col = mix(col, uFogColor.rgb, fb);
    }
    outColor = vec4(col * ab, ab);
    return;
  }
  if (uWP[7].x > 1.5 && uWP[7].x < 2.5) { outColor = vec4(0.1, 0.8, 0.2, 1.0); return; }

  // \u2500\u2500 Scene thickness from the depth copy (soft shoreline). GL depth ==
  // the engine's z01 (the z remap), so the linearisation is unchanged.
  ivec2 px = ivec2(gl_FragCoord.xy);
  float sceneD = texelFetch(uDepth, px, 0).r;
  float sceneZ = uWP[5].y / (uWP[5].x + sceneD);
  float waterZ = uWP[5].y / (uWP[5].x + gl_FragCoord.z);
  float thickView = max(sceneZ - waterZ, 0.0);
  float thick = thickView;
  if (vDepthB >= 0.0) {
    float thickBaked = max(vWorld.y - (uWP[1].x - vDepthB), 0.0);
    thick = mix(thickBaked, thickView, glintK);
  }

  // \u2500\u2500 Base colour + opacity by optical depth.
  float absorb = uWP[1].w;
  float depthK = 1.0 - exp(-thick * absorb);
  vec3 base = mix(uWP[2].rgb, uWP[3].rgb, depthK);
  float alpha = mix(0.3, uWP[1].y, 1.0 - exp(-thick * absorb * 1.7));
  float edge = smoothstep(0.0, 0.45, thick);
  if (ribbon) {
    base = mix(uWP[2].rgb, uWP[3].rgb, 0.45);
    alpha = uWP[1].y * (0.55 + 0.45 * vSlope);
    alpha *= smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
  }
  if (uWP[7].x > 2.5 && uWP[7].x < 3.5) { outColor = vec4(base, 1.0); return; }

  // \u2500\u2500 Lighting: ambient + sun + env fresnel + glint (far-field ripple
  // normal for the razor terms \u2014 the teeth saga's final fix, verbatim).
  vec3 v = normalize(uCamPos.xyz - vWorld);
  vec4 farT = ripTap(vWorld.xz * 0.021 + flowT * 2.0, 0.0);
  vec3 farN = normalize(vec3((farT.r - 0.5) * 1.1, 1.0, (farT.g - 0.5) * 1.1));
  vec3 nS = normalize(mix(farN, n, glintK * glintK));
  float NV = max(dot(nS, v), 1e-3);
  vec3 ambient = mix(uAmbGround.rgb, uAmbSky.rgb, 0.85) * uFogColor.a;
  vec3 rgb = base * (ambient + uSunCol.rgb * uSunCol.w * max(dot(nS, -uLightDir.xyz), 0.0) * 0.55);
  if (uAmbSky.w > 0.001) {
    vec3 R = reflect(-v, nS);
    R.y = max(R.y, 0.035);                     // water reflects SKY, never ground
    float eu = atan(R.x, R.z) / 6.28318530718 + 0.5;
    float ev = 0.5 - asin(clamp(R.y, -1.0, 1.0)) / 3.14159265;
    vec3 env = textureLod(uEnv, vec2(eu, ev), 1.0).rgb;
    float F = 0.02 + 0.98 * pow(1.0 - NV, 5.0);
    rgb = mix(rgb, env * uAmbSky.w, clamp(F * 2.4, 0.0, 0.75));
    alpha = min(alpha + F * 0.5, 1.0);
  }
  vec3 hv = normalize(v - uLightDir.xyz);
  rgb += uSunCol.rgb * uSunCol.w * pow(max(dot(nS, hv), 0.0), 340.0) * 2.4 * glintK;
  rgb += lightsWater(vWorld, n, v, base);
  if (uWP[7].x > 3.5 && uWP[7].x < 4.5) { outColor = vec4(rgb, 1.0); return; }

  // \u2500\u2500 Foam: shore band, footprint-faded whitecaps, marching surf, hull stamp.
  float foam = 0.0;
  if (!ribbon && vFade > 0.04) {
    float fw = uWP[2].w;
    float shore = 1.0 - smoothstep(0.0, fw, thick + (foamN - 0.5) * fw * 0.9);
    float crest = smoothstep(uWP[3].w, uWP[3].w + 0.35, vCrest) * smoothstep(0.45, 0.72, foamN) * uWP[6].z * glintK;
    float surfLen = fw * 2.8;
    float sd = vDepthB >= 0.0 ? max(vDepthB, 0.0) : thick;
    float surf = 0.0;
    if (sd < surfLen * 2.4) {
      float ph = fract(sd / surfLen + t * 0.2 + (foamN - 0.5) * 0.35);
      float band = smoothstep(0.8, 0.94, ph) * smoothstep(1.0, 0.97, ph);
      surf = band * smoothstep(0.42, 0.68, foamN)
        * (1.0 - sd / (surfLen * 2.4))
        * (0.3 + 0.7 * uWP[6].z) * 0.85;
    }
    foam = max(max(shore * 0.9, crest * 0.8), surf);
    vec2 fuvL = (vWorld.xz - vec2(uWP[7].z, uWP[7].w)) / 360.0 + 0.5;
    float inb = step(0.0, fuvL.x) * step(fuvL.x, 1.0) * step(0.0, fuvL.y) * step(fuvL.y, 1.0);
    float stampF = textureLod(uFoam, fuvL, 0.0).r * inb;
    foam = max(foam, smoothstep(0.05, 0.85, stampF) * (0.35 + 0.65 * smoothstep(0.28, 0.6, foamN + stampF * 0.25)));
  } else if (ribbon) {
    float edges = 1.0 - smoothstep(0.05, 0.3, min(vUv.y, 1.0 - vUv.y));
    foam = clamp(vSlope * 1.6 * smoothstep(0.3, 0.75, streakN) + edges * 0.4 * smoothstep(0.4, 0.7, streakN), 0.0, 1.0);
  }
  rgb = mix(rgb, uWP[4].rgb * (0.35 + ambient * 0.9 + uSunCol.w * 0.5), foam);
  alpha = max(alpha, foam * 0.9);
  if (uWP[7].x > 4.5 && uWP[7].x < 5.5) { outColor = vec4(rgb, 1.0); return; }
  if (!ribbon) { alpha *= edge; }               // the seam dissolve, LAST

  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  outColor = vec4(rgb * alpha, alpha);
}
`,Wh=()=>j+`
uniform vec4 uShift;                  // uv shift.xy, decay factor, texel size
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 uv = vUv + uShift.xy;
  float o = uShift.w * 2.6;
  float v = textureLod(uSrc, uv, 0.0).r * 0.44
    + (textureLod(uSrc, uv + vec2(o, 0.0), 0.0).r
     + textureLod(uSrc, uv - vec2(o, 0.0), 0.0).r
     + textureLod(uSrc, uv + vec2(0.0, o), 0.0).r
     + textureLod(uSrc, uv - vec2(0.0, o), 0.0).r) * 0.14;
  float inb = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  outColor = vec4(v * uShift.z * inb, 0.0, 0.0, 1.0);
}
`,Xh=()=>Z+`
uniform vec4 uStamps[8];              // 4 stamps \xD72: (u, v, yaw, inten), (halfU, halfV, 0, 0)
out vec2 vLocal;
out float vInten;
void main() {
  vec4 a = uStamps[gl_InstanceID * 2];
  vec4 b = uStamps[gl_InstanceID * 2 + 1];
  vec2 corners[6] = vec2[6](
    vec2(-1.0, -1.0), vec2(-1.0, 1.0), vec2(1.0, -1.0),
    vec2(1.0, -1.0), vec2(-1.0, 1.0), vec2(1.0, 1.0));
  vec2 corner = corners[gl_VertexID];
  float cy = cos(a.z); float sy = sin(a.z);
  vec2 ext = corner * vec2(b.x, b.y);
  vec2 uv = vec2(a.x + cy * ext.x + sy * ext.y, a.y - sy * ext.x + cy * ext.y);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
  vLocal = corner;
  vInten = a.w;
}
`,Hh=()=>j+`
in vec2 vLocal;
in float vInten;
out vec4 outColor;
void main() {
  float d = length(vLocal);
  outColor = vec4(smoothstep(1.0, 0.5, d) * vInten, 0.0, 0.0, 1.0);
}
`,qh=`
uniform mat4 uInvVP;
uniform vec4 uCam;                    // xyz camera, w = on (0/1)
uniform vec4 uSigma;                  // rgb view extinction, w = surfaceY
uniform vec4 uSunSigma;               // rgb downwelling, w = fullUnder (0..1)
uniform vec4 uWater;                  // rgb murk colour, w = grade
uniform vec4 uScreen;                 // feather, meniscus, vignette, wobble
uniform highp sampler2D uDepth;       // the scene depth copy
in vec2 vUv;
out vec4 outColor;

vec3 worldAt(vec2 uv, float d) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, d, 1.0);
  vec4 w = uInvVP * ndc;
  return w.xyz / w.w;
}

// terms() \u2014 underwaterWGSL verbatim: reconstruction, the clamped underwater
// ray span, transmittances, the RAY-BASED waterline mask + meniscus.
vec4 termsA(out vec3 transmit, out vec3 inscat) {
  ivec2 dims = textureSize(uDepth, 0);
  ivec2 px = clamp(ivec2(vUv * vec2(dims)), ivec2(0), dims - 1);
  float d = texelFetch(uDepth, px, 0).r;
  vec3 world = worldAt(vUv, d);
  float viewDist = max(distance(uCam.xyz, world), 1e-4);
  vec3 rayDir = (world - uCam.xyz) / viewDist;
  float wDist = viewDist;
  if (rayDir.y > 1e-4) {
    wDist = min(wDist, max(uSigma.w - uCam.y, 0.0) / rayDir.y);
  }
  vec3 hit = uCam.xyz + rayDir * wDist;
  float pd = max(0.0, uSigma.w - hit.y);
  vec3 sunTint = exp(-uSunSigma.rgb * pd);
  vec3 viewTrans = exp(-uSigma.rgb * wDist);
  float r = length((vUv - vec2(0.5, 0.44)) * vec2(1.15, 1.0));
  float vig = 1.0 - uScreen.z * smoothstep(0.28, 0.85, r);
  transmit = sunTint * viewTrans * vig;
  inscat = uWater.rgb * (1.0 - viewTrans);
  float rayY = uCam.y + rayDir.y * 0.35;
  float below = smoothstep(-0.08, 0.08, uSigma.w - rayY);
  below = max(below, uSunSigma.w);
  float men = smoothstep(0.16, 0.0, abs(uSigma.w - rayY));
  return vec4(below * uCam.w, men * uScreen.y * (1.0 - uSunSigma.w) * uCam.w, 0.0, 0.0);
}
`,Yh=()=>j+qh+`
void main() {
  vec3 transmit; vec3 inscat;
  vec4 t = termsA(transmit, inscat);
  vec3 m = mix(vec3(1.0), transmit, t.x);
  outColor = vec4(m, 1.0);
}
`,jh=()=>j+qh+`
uniform sampler2D uShaft;             // half-res billboard shaft target (clamp+linear)
void main() {
  vec3 transmit; vec3 inscat;
  vec4 t = termsA(transmit, inscat);
  vec3 add = inscat * t.x + uWater.rgb * (t.y * 0.6) + vec3(t.y * 0.25);
  // 9-tap bilinear blur of the half-res shafts (~7\xD77 full-res kernel).
  vec2 ts = 1.0 / vec2(textureSize(uShaft, 0));
  float sh = textureLod(uShaft, vUv, 0.0).r * 0.2;
  sh += textureLod(uShaft, vUv + vec2(1.5 * ts.x, 0.5 * ts.y), 0.0).r * 0.1;
  sh += textureLod(uShaft, vUv + vec2(-1.5 * ts.x, -0.5 * ts.y), 0.0).r * 0.1;
  sh += textureLod(uShaft, vUv + vec2(-0.5 * ts.x, 1.5 * ts.y), 0.0).r * 0.1;
  sh += textureLod(uShaft, vUv + vec2(0.5 * ts.x, -1.5 * ts.y), 0.0).r * 0.1;
  sh += textureLod(uShaft, vUv + vec2(2.5 * ts.x, -1.5 * ts.y), 0.0).r * 0.1;
  sh += textureLod(uShaft, vUv + vec2(-2.5 * ts.x, 1.5 * ts.y), 0.0).r * 0.1;
  sh += textureLod(uShaft, vUv + vec2(1.5 * ts.x, 2.5 * ts.y), 0.0).r * 0.1;
  sh += textureLod(uShaft, vUv + vec2(-1.5 * ts.x, -2.5 * ts.y), 0.0).r * 0.1;
  vec3 shaftCol = mix(vec3(1.0), uWater.rgb, 0.45);
  add += shaftCol * sh;
  outColor = vec4(add, 0.0);
}
`,$h=()=>Z+`
layout(location=0) in vec4 iP0;       // baseX, baseZ, length, width
layout(location=1) in vec4 iP1;       // phase, brightness, flickerSpeed, 0
uniform mat4 uViewProj;
uniform vec4 uCam;
uniform vec4 uSun;                    // xyz refracted sun-DOWN dir, w = intensity
uniform vec4 uSunCol;                 // rgb (unused \u2014 composite tints), w = time
uniform vec4 uParm;                   // level, band, sunSigma, depthCap
uniform vec4 uFade;                   // nearStart, softK, farFade, flicker
out vec2 vUv;
out vec3 vWorld;
out float vBright;
void main() {
  vec2 corners[6] = vec2[6](
    vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0),
    vec2(0.0, 1.0), vec2(1.0, 0.0), vec2(1.0, 1.0));
  vec2 uv = corners[gl_VertexID];
  vec3 base = vec3(iP0.x, uParm.x - uParm.y, iP0.y);
  vec3 axis = normalize(uSun.xyz + vec3(0.0, -1e-3, 0.0));
  vec3 toCam = uCam.xyz - base;
  vec3 right = cross(axis, toCam);
  float rl = length(right);
  right = rl > 1e-4 ? right / rl : vec3(1.0, 0.0, 0.0);
  float along = uv.y * iP0.z;
  float widen = 1.0 - uv.y * 0.35;
  vec3 world = base + axis * along + right * (uv.x - 0.5) * iP0.w * widen;
  float time = uSunCol.w;
  float flick = clamp(uFade.w, 0.0, 2.0);
  float spd = max(iP1.z, 0.3) * (0.7 + 0.3 * flick);
  float t2 = time * spd;
  float raw = smoothstep(-0.35, 0.65, sin(t2 + iP1.x) + 0.55 * sin(t2 * 0.63 + iP1.x * 2.1));
  float pulse = mix(1.0, raw, min(flick, 1.0));
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vUv = uv;
  vWorld = world;
  vBright = iP1.y * pulse;
}
`,Kh=()=>j+`
uniform mat4 uInvVP;
uniform vec4 uCam;
uniform vec4 uSun;
uniform vec4 uParm;                   // level, band, sunSigma, depthCap
uniform vec4 uFade;                   // nearStart, softK, farFade, flicker
uniform highp sampler2D uDepth;       // full-res scene depth copy
in vec2 vUv;
in vec3 vWorld;
in float vBright;
out vec4 outColor;
vec3 worldAt(vec2 uv, float d) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, d, 1.0);
  vec4 w = uInvVP * ndc;
  return w.xyz / w.w;
}
void main() {
  float level = uParm.x;
  float sunSig = uParm.z;
  float cap = uParm.w;
  float edge = smoothstep(0.5, 0.1, abs(vUv.x - 0.5));
  float lenF = smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.5, 1.0, vUv.y));
  float depthBelow = max(level - vWorld.y, 0.0);
  float beer = exp(-sunSig * depthBelow);
  float capF = 1.0 - smoothstep(cap * 0.55, cap, depthBelow);
  // Soft depth occlusion: half-res fragcoord \xD72 = full-res depth texel.
  ivec2 dims = textureSize(uDepth, 0);
  ivec2 px = clamp(ivec2(gl_FragCoord.xy * 2.0), ivec2(0), dims - 1);
  float sceneD = texelFetch(uDepth, px, 0).r;
  vec3 sceneW = worldAt(gl_FragCoord.xy * 2.0 / vec2(dims), sceneD);
  float fragDist = distance(uCam.xyz, vWorld);
  float sceneDist = distance(uCam.xyz, sceneW);
  float softZ = smoothstep(0.0, uFade.y, sceneDist - fragDist);
  float nearF = smoothstep(uFade.x, uFade.x + 24.0, fragDist);
  float farF = 1.0 - smoothstep(uFade.z * 0.75, uFade.z, distance(uCam.xz, vWorld.xz));
  float a = 0.5 * edge * lenF * beer * capF * softZ * nearF * farF * vBright * uSun.w;
  outColor = vec4(a, 0.0, 0.0, 1.0);
}
`,ip=4,ap=10,rp=12,Zh=()=>Z+`
layout(location=0) in vec4 iPosH;     // base xyz + height
layout(location=1) in vec4 iDir;      // facing.xy, bend, width
layout(location=2) in vec4 iCol;      // rgb + wind phase
uniform mat4 uViewProj;
uniform vec4 uParams;                 // fogNear, fogFar, fogOn, time
uniform vec4 uWind;                   // dirX, dirZ, strength, dryness
out vec3 vNormal;
out vec3 vWorld;
out vec3 vColor;
out float vT;
void main() {
  vec3 base = iPosH.xyz;
  float height = iPosH.w;
  vec2 facing = iDir.xy;
  float bend = iDir.z;
  float width = iDir.w;
  float phase = iCol.w;
  int seg = gl_VertexID / 2;
  float side = float(gl_VertexID % 2) * 2.0 - 1.0;
  float t = float(seg) / 4.0;
  // Wind: a coherent gust wave + per-blade flutter (grass3d verbatim; the
  // original packs time in camPos.w \u2014 here it rides uParams.w).
  float time = uParams.w;
  float travel = sin(dot(base.xz, uWind.xy) * 0.35 - time * 1.3);
  float flutter = sin(time * 2.4 + phase);
  float sway = (travel * 0.75 + flutter * 0.25) * uWind.z;
  float lean = bend + sway * 0.3;
  float fwd = lean * t * t;
  float y = height * (t - 0.12 * t * t);
  vec3 sideDir = vec3(-facing.y, 0.0, facing.x);
  float taper = width * (1.0 - t * 0.85);
  vec3 center = base + vec3(facing.x * fwd, y, facing.y * fwd);
  vec3 world = center + sideDir * taper * side;
  vec3 tangent = normalize(vec3(facing.x * (2.0 * lean * t), height * (1.0 - 0.24 * t) + 1e-3, facing.y * (2.0 * lean * t)));
  vec3 nrm = normalize(cross(sideDir, tangent));
  nrm = normalize(nrm + sideDir * side * 0.4);
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vNormal = nrm;
  vWorld = world;
  vColor = iCol.rgb;
  vT = t;
}
`,Jh=()=>j+`
in vec3 vNormal;
in vec3 vWorld;
in vec3 vColor;
in float vT;
uniform vec4 uCamPos;
uniform vec4 uFogColor;               // rgb + ambient
uniform vec4 uParams;
uniform vec4 uLightDir;
uniform vec4 uAmbSky;
uniform vec4 uAmbGround;
uniform vec4 uSunCol;
uniform vec4 uWind;                   // w = dryness
out vec4 outColor;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uCamPos.xyz - vWorld);
  if (dot(n, v) < 0.0) { n = -n; }               // double-sided
  // Root\u2192tip gradient with the lifted root (no soil-shadow stubble).
  vec3 root = vColor * 0.70;
  vec3 tip = vColor * 1.18 * vec3(1.04, 1.06, 0.82);
  vec3 albedo = mix(root, tip, vT * vT);
  float dluma = dot(albedo, vec3(0.3333));
  albedo = mix(albedo, dluma * vec3(1.35, 1.12, 0.5), uWind.w);   // straw dryness
  // Sky-biased high-floor ambient; NO shadow map on grass (grass3d's rule).
  vec3 ambient = mix(uAmbGround.rgb, uAmbSky.rgb, n.y * 0.35 + 0.65) * uFogColor.a;
  // Wrapped diffuse on a mostly-UP normal \u2014 thin translucent blades never
  // hit NL = 0 (the roaming-black-spots lesson, verbatim).
  vec3 nLit = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.65));
  float nl = clamp((dot(nLit, -uLightDir.xyz) + 0.5) / 1.5, 0.0, 1.0);
  vec3 rgb = albedo * ambient + albedo * uSunCol.rgb * uSunCol.w * nl;
  // Translucency glow: back-lit blades pass a little sun through.
  float trans = pow(max(dot(-v, -uLightDir.xyz), 0.0), 2.0) * vT;
  rgb += albedo * uSunCol.rgb * uSunCol.w * trans * 0.5;
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  outColor = vec4(rgb, 1.0);
}
`,Qh=`
uniform vec4 uPU[5];
uniform mat4 uViewProj;
uniform vec4 uCamPos;
uniform vec4 uFogColor;
uniform vec4 uParams;
uniform vec4 uLightDir;
uniform vec4 uAmbSky;
uniform vec4 uAmbGround;
uniform vec4 uSunCol;
uniform highp sampler2D uBase;        // base heightfield (res+1)\xB2 R32F
uniform highp sampler2D uDeform;      // carve window R32F

// TRIANGLE-EXACT heightfield read (the shimmering-disc lesson).
float baseHeightAt(float wx, float wz) {
  float res = uPU[2].y;
  vec2 g = clamp(vec2(wx / uPU[2].x + 0.5, wz / uPU[2].x + 0.5), vec2(0.0), vec2(1.0)) * res;
  vec2 g0 = min(floor(g), vec2(res - 1.0));
  vec2 f = g - g0;
  int hi = int(res);
  int x0 = clamp(int(g0.x), 0, hi); int x1 = clamp(int(g0.x) + 1, 0, hi);
  int z0 = clamp(int(g0.y), 0, hi); int z1 = clamp(int(g0.y) + 1, 0, hi);
  float a = texelFetch(uBase, ivec2(x0, z0), 0).r;
  float b = texelFetch(uBase, ivec2(x1, z0), 0).r;
  float c = texelFetch(uBase, ivec2(x0, z1), 0).r;
  float dd = texelFetch(uBase, ivec2(x1, z1), 0).r;
  if (f.x + f.y <= 1.0) { return a + (b - a) * f.x + (c - a) * f.y; }
  return dd + (c - dd) * (1.0 - f.x) + (b - dd) * (1.0 - f.y);
}
float carveAt(float wx, float wz) {
  float uu = (wx - uPU[1].x) * uPU[1].z + 0.5;
  float vv = (wz - uPU[1].y) * uPU[1].z + 0.5;
  float edge = min(min(uu, 1.0 - uu), min(vv, 1.0 - vv));
  if (edge <= 0.0) { return 0.0; }
  vec2 g = vec2(uu, vv) * uPU[1].w - 0.5;
  vec2 g0 = floor(g); vec2 f = g - g0;
  int hi = int(uPU[1].w) - 1;
  int x0 = clamp(int(g0.x), 0, hi); int x1 = clamp(int(g0.x) + 1, 0, hi);
  int z0 = clamp(int(g0.y), 0, hi); int z1 = clamp(int(g0.y) + 1, 0, hi);
  float a = texelFetch(uDeform, ivec2(x0, z0), 0).r;
  float b = texelFetch(uDeform, ivec2(x1, z0), 0).r;
  float c = texelFetch(uDeform, ivec2(x0, z1), 0).r;
  float e = texelFetch(uDeform, ivec2(x1, z1), 0).r;
  return mix(mix(a, b, f.x), mix(c, e, f.x), f.y) * smoothstep(0.0, 0.06, edge);
}
// Base \u2212 carve + BERM lips, blending to the base pipeline's sink cap toward
// the cut circle so the boundary crossing lines up exactly.
float surfAt(float wx, float wz) {
  float c = carveAt(wx, wz);
  float s = c / max(uPU[2].w, 1e-4);
  float berm = uPU[4].y * smoothstep(0.02, 0.2, s) * (1.0 - smoothstep(0.2, 0.6, s));
  float r = distance(vec2(wx, wz), uPU[0].xy) / max(uPU[2].z, 1e-3);
  float k = smoothstep(0.75, 0.98, r);
  return baseHeightAt(wx, wz) - mix(c, min(c, uPU[4].w), k) + berm * (1.0 - k);
}
`,tu=()=>Z+Qh+`
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNorm;
layout(location=2) in vec2 aUv;
out vec3 vWorld;
out vec3 vNormal;
out float vCarve;
void main() {
  float wx = aPos.x * uPU[0].z + uPU[0].x;
  float wz = aPos.z * uPU[0].z + uPU[0].y;
  // Analytic normal from 4 displaced neighbours ~1.5 cells out (verbatim).
  float e = uPU[0].z / uPU[0].w * 1.5;
  float hL = surfAt(wx - e, wz); float hR = surfAt(wx + e, wz);
  float hD = surfAt(wx, wz - e); float hU = surfAt(wx, wz + e);
  vec3 world = vec3(wx, surfAt(wx, wz), wz);
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vWorld = world;
  vNormal = normalize(vec3(hL - hR, 2.0 * e, hD - hU));
  vCarve = carveAt(wx, wz);
}
`,eu=()=>j+Qh+`
uniform sampler2D uColormap;          // the terrain's shared band colormap
uniform sampler2D uEnv;
uniform float uEnvMips;
uniform mediump sampler2DShadow uShadowMap;
uniform mat4 uShadowVP;
uniform vec4 uShadow;
in vec3 vWorld;
in vec3 vNormal;
in float vCarve;
out vec4 outColor;

// LIGHTING PARITY with the base terrain (DEFORM_SURFACE_WGSL's doctrine):
// pbrDirect + shadowFactor duplicated from the mesh port so the patch can
// never read as a disc sliding over the mountain.
vec3 pbrDirect(vec3 nrm, vec3 v, vec3 l, vec3 albedo, float metallic, float rough, vec3 radiance) {
  vec3 h = normalize(v + l);
  float NL = max(dot(nrm, l), 0.0);
  float NV = max(dot(nrm, v), 1e-4);
  float NH = max(dot(nrm, h), 0.0);
  float VH = max(dot(v, h), 0.0);
  float a2 = rough * rough * rough * rough;
  float dd2 = NH * NH * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159 * dd2 * dd2);
  float kk = (rough + 1.0) * (rough + 1.0) / 8.0;
  float G = (NV / (NV * (1.0 - kk) + kk)) * (NL / (NL * (1.0 - kk) + kk));
  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - VH, 5.0);
  vec3 spec = D * G * F / (4.0 * NV * NL + 1e-4);
  vec3 kd = (vec3(1.0) - F) * (1.0 - metallic);
  return (kd * albedo / 3.14159 + spec) * NL * radiance;
}
const vec2 POISSON8[8] = vec2[8](
  vec2(-0.326, -0.406), vec2(-0.840, -0.074), vec2(-0.696, 0.457), vec2(-0.203, 0.621),
  vec2(0.962, -0.195), vec2(0.473, -0.480), vec2(0.519, 0.767), vec2(0.185, -0.893));
float shadowFactor(vec3 world, vec3 nrm) {
  float NL = max(dot(nrm, -uLightDir.xyz), 0.0);
  float slope = sqrt(max(1.0 - NL * NL, 0.0)) / max(NL, 0.15);
  float off = uShadow.w * min(1.0 + slope, 6.0);
  vec4 sc = uShadowVP * vec4(world + nrm * off, 1.0);
  vec3 ndc = sc.xyz / sc.w;
  if (abs(ndc.x) >= 1.0 || abs(ndc.y) >= 1.0 || ndc.z <= 0.0 || ndc.z >= 1.0) { return 1.0; }
  vec2 uv = ndc.xy * 0.5 + 0.5;
  float refZ = ndc.z - uShadow.y;
  float h = fract(sin(dot(world, vec3(12.9898, 78.233, 37.719))) * 43758.547);
  float ca = cos(h * 6.28318); float sa = sin(h * 6.28318);
  float sum = texture(uShadowMap, vec3(uv, refZ));
  for (int i = 0; i < 8; i++) {
    vec2 p = POISSON8[i] * (uShadow.z * 2.5);
    vec2 r = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
    sum += texture(uShadowMap, vec3(uv + r, refZ));
  }
  return sum / 9.0;
}

void main() {
  // Only inside the cut disc (+2% seam overlap) and never past the edge.
  float half_ = uPU[2].x * 0.5;
  if (abs(vWorld.x) > half_ || abs(vWorld.z) > half_) { discard; }
  if (distance(vWorld.xz, uPU[0].xy) > uPU[2].z * 1.02) { discard; }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uCamPos.xyz - vWorld);
  vec3 amb = mix(uAmbGround.rgb, uAmbSky.rgb, n.y * 0.5 + 0.5) * uFogColor.a;
  // The SAME band colormap as the base terrain (world XZ \u2192 uv).
  vec2 cuv = vec2(vWorld.x / uPU[2].x + 0.5, vWorld.z / uPU[2].x + 0.5);
  vec3 albedo = textureLod(uColormap, cuv, 0.0).rgb;
  float trench = clamp(vCarve / max(uPU[2].w, 1e-4), 0.0, 1.0);
  float tmix = smoothstep(0.25, 0.8, trench);
  albedo = mix(albedo, uPU[3].rgb * (1.0 - 0.3 * trench), tmix * 0.92);
  float rough = clamp(uPU[4].x, 0.045, 1.0);
  float sunVis = 1.0;
  if (uShadow.x > 0.5) { sunVis = shadowFactor(vWorld, n); }
  vec3 rgb = albedo * amb
    + pbrDirect(n, v, -uLightDir.xyz, albedo, 0.0, rough, uSunCol.rgb * (3.14159 * uSunCol.w)) * sunVis;
  if (uAmbSky.w > 0.001) {
    vec3 R = reflect(-v, n);
    float eu = atan(R.x, R.z) / 6.28318530718 + 0.5;
    float ev = 0.5 - asin(clamp(R.y, -1.0, 1.0)) / 3.14159265;
    vec3 env = textureLod(uEnv, vec2(eu, ev), rough * (uEnvMips - 1.0)).rgb;
    float NV = max(dot(n, v), 0.0);
    vec3 F0amb = vec3(0.04);
    vec3 Fe = F0amb + (max(vec3(1.0 - rough), F0amb) - F0amb) * pow(1.0 - NV, 5.0);
    rgb += env * Fe * uAmbSky.w * (1.0 - rough * 0.6);
  }
  // Snow sparkle: sub-texel point glints (not lit cells).
  if (uPU[3].w > 0.0) {
    vec2 sp = vWorld.xz * 7.0;
    vec2 cell = floor(sp);
    float hs = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.547);
    vec2 pnt = cell + vec2(hs, fract(hs * 91.17));
    vec3 hv = normalize(v - uLightDir.xyz);
    float fac = pow(max(dot(n, hv), 0.0), 6.0);
    float glint = smoothstep(0.16, 0.02, length(sp - pnt)) * step(0.6, fract(hs * 13.7)) * fac;
    rgb += uSunCol.rgb * uSunCol.w * glint * uPU[3].w * 2.2 * (1.0 - trench);
  }
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  outColor = vec4(rgb, 1.0);
}
`,op=40,np=120,lp=12,su=()=>Z+`
const int SEGS = 40;
const float TAU = 6.2831853;
layout(location=0) in vec4 iApex;     // x, y, z, length
layout(location=1) in vec4 iAxis;     // dir xyz (normalised on CPU), base radius
layout(location=2) in vec4 iColor;    // rgb, intensity
uniform mat4 uViewProj;
out vec3 vWorld;
out vec3 vNrm;
out float vAxial;                     // 0 at the lamp \u2192 1 at the base
out float vViewDist;                  // linear eye distance (clip w)
out vec4 vColor;
void main() {
  int seg = gl_VertexID / 3;
  int corner = gl_VertexID % 3;
  vec3 apex = iApex.xyz;
  float L = iApex.w;
  vec3 axis = normalize(iAxis.xyz);
  float R = iAxis.w;
  vec3 up = abs(axis.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 uu = normalize(cross(up, axis));
  vec3 vv = cross(axis, uu);
  vec3 baseC = apex + axis * L;
  float a0 = float(seg) / float(SEGS) * TAU;
  float a1 = float(seg + 1) / float(SEGS) * TAU;
  vec3 world;
  float axial;
  vec3 nrm;
  if (corner == 0) {
    world = apex;
    axial = 0.0;
    float am = (a0 + a1) * 0.5;
    nrm = cos(am) * uu + sin(am) * vv;
  } else {
    float ang = corner == 2 ? a1 : a0;
    vec3 radial = cos(ang) * uu + sin(ang) * vv;
    world = baseC + radial * R;
    axial = 1.0;
    nrm = normalize(radial * L - axis * R);   // side normal tilted by the slope
  }
  vec4 clip = uViewProj * vec4(world, 1.0);
  vViewDist = clip.w;                          // BEFORE the z remap
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vWorld = world;
  vNrm = nrm;
  vAxial = axial;
  vColor = iColor;
}
`,iu=()=>j+`
uniform vec4 uCamPos;
uniform vec4 uLin;                    // projA, projB, softDist
uniform highp sampler2D uDepth;       // scene depth copy (1\xD71 white when absent)
in vec3 vWorld;
in vec3 vNrm;
in float vAxial;
in float vViewDist;
in vec4 vColor;
out vec4 outColor;
void main() {
  vec3 V = normalize(uCamPos.xyz - vWorld);
  vec3 N = normalize(vNrm);
  // Bright down the CORE, soft at the silhouette (both walls add).
  float face = abs(dot(N, V));
  float a = vColor.a * face * face;
  a *= mix(1.0, 0.16, vAxial);                 // fade along the shaft
  a *= smoothstep(0.0, 0.06, vAxial);          // soften the exact apex
  // SOFT DEPTH FADE \u2014 dissolve as the shaft nears a solid.
  ivec2 dims = textureSize(uDepth, 0);
  ivec2 px = clamp(ivec2(gl_FragCoord.xy), ivec2(0), dims - 1);
  float d = texelFetch(uDepth, px, 0).r;
  if (d < 1.0) {
    float sceneDist = uLin.y / (uLin.x + d);
    a *= clamp((sceneDist - vViewDist) / max(uLin.z, 0.001), 0.0, 1.0);
  }
  outColor = vec4(vColor.rgb * a, 0.0);        // premultiplied additive
}
`,au=()=>Z+`
layout(location=0) in vec4 iPosH;     // base xyz + height
layout(location=1) in vec4 iSw;       // width, phase, fade, frame
layout(location=2) in vec4 iCol;      // rgb tint
uniform mat4 uViewProj;
uniform vec4 uParams;                 // w = time
uniform vec4 uRight;                  // camera right (flattened in-shader)
uniform vec4 uWind;                   // dirX, dirZ, strength, dryness
out vec2 vUv;
out vec3 vWorld;
out vec3 vColor;
out float vUp;
flat out int vFrame;
void main() {
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float up = float(gl_VertexID >> 1);
  vec3 right = normalize(vec3(uRight.x, 0.0, uRight.z) + vec3(1e-4, 0.0, 0.0));
  float travel = sin(dot(iPosH.xz, uWind.xy) * 0.35 - uParams.w * 1.3);
  vec2 windDir = normalize(uWind.xy + vec2(1e-4, 0.0));
  float sway = travel * uWind.z * iPosH.w * 0.18 * up;
  vec3 world = iPosH.xyz + right * iSw.x * side
    + vec3(0.0, iPosH.w * up, 0.0)
    + vec3(windDir.x, 0.0, windDir.y) * sway;
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vUv = vec2(side * 0.5 + 0.5, 1.0 - up);
  vWorld = world;
  vColor = iCol.rgb;
  vUp = up;
  vFrame = int(iSw.w + 0.5);
}
`,ru=()=>j+`
uniform mediump sampler2DArray uCardTex;
uniform vec4 uCamPos;
uniform vec4 uFogColor;               // rgb + ambient
uniform vec4 uParams;
uniform vec4 uLightDir;
uniform vec4 uAmbSky;
uniform vec4 uAmbGround;
uniform vec4 uSunCol;
uniform vec4 uWind;                   // w = dryness
in vec2 vUv;
in vec3 vWorld;
in vec3 vColor;
in float vUp;
flat in int vFrame;
out vec4 outColor;
void main() {
  vec4 tex = texture(uCardTex, vec3(vUv, float(vFrame)));
  // HARD alpha test \u2014 not a2c (the dusk-halo lesson, verbatim).
  if (tex.a < 0.5) { discard; }
  vec3 albedo;
  if (vFrame == 0) {
    // Grass clump: shape only; colour = the terrain-coherent tint + gradient.
    vec3 col = vColor * mix(0.55, 1.2, vUp);
    float luma = dot(col, vec3(0.3333));
    albedo = mix(col, luma * vec3(1.35, 1.12, 0.5), uWind.w);
  } else {
    albedo = tex.rgb;                 // flower frames ARE the albedo
  }
  // IDENTICAL wrap-lit formula to the blades (brightness twins).
  vec3 n = vec3(0.0, 1.0, 0.0);
  vec3 ambient = mix(uAmbGround.rgb, uAmbSky.rgb, n.y * 0.35 + 0.65) * uFogColor.a;
  float nl = clamp((dot(n, -uLightDir.xyz) + 0.5) / 1.5, 0.0, 1.0);
  vec3 rgb = albedo * ambient + albedo * uSunCol.rgb * uSunCol.w * nl;
  if (uParams.z > 0.5) {
    float f = smoothstep(uParams.x, uParams.y, distance(uCamPos.xyz, vWorld));
    rgb = mix(rgb, uFogColor.rgb, f);
  }
  outColor = vec4(rgb, 1.0);
}
`,ou=()=>Z+`
layout(location=0) in vec3 aPos;
layout(location=5) in float iOn;      // 1 = pickable (per instance)
layout(location=8) in vec4 iPos;      // xyz + yaw
layout(location=9) in vec4 iSize;     // whd + pitch
layout(location=11) in vec4 iRot;     // roll
uniform mat4 uViewProj;
uniform float uBase;                  // this span's id base
flat out vec2 vIdOn;                  // packed id (float-exact < 2^24), flag
${Oo}
void main() {
  vec3 world = rotate3d(aPos * iSize.xyz, iPos.w, iSize.w, iRot.x) + iPos.xyz;
  vec4 clip = uViewProj * vec4(world, 1.0);
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
  vIdOn = vec2(uBase + float(gl_InstanceID), iOn);
}
`,nu=()=>j+`
flat in vec2 vIdOn;
uniform float uOcclude;
out vec4 outColor;
void main() {
  if (vIdOn.y < 0.5) {
    // Non-pickable: occlude mode writes depth + the no-hit sentinel; the
    // see-through mode discards (no depth, no id).
    if (uOcclude < 0.5) { discard; }
    outColor = vec4(0.0);
    return;
  }
  float id = vIdOn.x + 1.0;            // 0 stays the empty sentinel
  outColor = vec4(
    floor(mod(id, 256.0)),
    floor(mod(id / 256.0, 256.0)),
    floor(mod(id / 65536.0, 256.0)),
    255.0) / 255.0;
}
`;cu=class{width;life;colors;add;taper;alpha;turbulence;erode;core;fiber;hard;crackle;facing;spacing;follow;offset;frame;seed;points=[];dead=!1;hx=0;hy=0;hz=0;hasHead=!1;dist=0;fx=null;sparks;shedAcc=0;constructor(t,e,s,i){let a=t.trail??{};this.width=s.width??(a.width??8)*.1,this.life=s.life??a.life??.5,this.colors=[...a.colors??["#ffffff"]],this.add=a.add??!1,this.taper=a.taper??!0,this.alpha=a.alpha??.8,this.turbulence=a.turbulence??.35,this.erode=a.erode??.55,this.core=a.core??.5,this.fiber=a.fiber??1,this.hard=a.hard??0,this.crackle=a.crackle??0,this.sparks=a.sparks??null,this.facing=s.facing??a.facing??"view",this.spacing=s.spacing??Math.max(.02,this.width*.25),this.follow=s.follow??null,this.offset={x:s.offset?.x??0,y:s.offset?.y??0,z:s.offset?.z??0},this.frame=e,this.seed=i}point(t,e,s){if(this.hasHead){let a=Math.hypot(t-this.hx,e-this.hy,s-this.hz);if(this.dist+=a,this.sparks&&this.fx&&a>0){let r=this.sparks,o=.1/(r.per??.25),n=(t-this.hx)/a,l=(e-this.hy)/a,c=(s-this.hz)/a,h=this.shedAcc+a;for(;h>=o;){h-=o;let f=a-h;this.fx.emit({x:this.hx+n*f,y:this.hy+l*f,z:this.hz+c*f,count:1,speed:(r.speed??30)*.1,speedVar:(r.speed??30)*.05,life:r.life??.45,lifeVar:(r.life??.45)*.3,size:(r.size??2)*.1,sizeVar:(r.size??2)*.04,colors:r.ramp?void 0:r.colors??this.colors,ramp:r.ramp,add:r.add??this.add,gravity:(r.gravity??0)*.1,drag:r.drag??1.5,twinkle:r.twinkle??.6})}this.shedAcc=h}}this.hx=t,this.hy=e,this.hz=s,this.hasHead=!0;let i=this.points[this.points.length-1];i&&Math.hypot(t-i.x,e-i.y,s-i.z)<this.spacing||this.points.push({x:t,y:e,z:s,age:0})}release(){this.dead=!0,this.follow=null}update(t){this.follow?.dead&&this.release();for(let e of this.points)e.age+=t;for(;this.points.length&&this.points[0].age>=this.life;)this.points.shift();return this.points.length>0||!this.dead}feedFollow(){this.follow&&!this.dead&&this.point(this.follow.x+this.offset.x,this.follow.y+this.offset.y,this.follow.z+this.offset.z)}get ready(){return this.points.length>=2||this.points.length===1&&this.hasHead}pack(t,e){let s=this.points,i=s[s.length-1];this.hasHead&&i&&(i.x!==this.hx||i.y!==this.hy||i.z!==this.hz)&&(s=[...s,{x:this.hx,y:this.hy,z:this.hz,age:0}]),lu(s,16,this.life,t,e);let a=0;for(let r=1;r<s.length;r++){let o=s[r-1],n=s[r];a+=Math.hypot(n.x-o.x,n.y-o.y,n.z-o.z)}return a}},hu=class{camera;world;blockSize;gl;bufs;prog=null;u={};vao=null;atlasTex=null;tileRes;seed;mip;cullDist;constructor(t,e,s={}){this.camera=e,this.world=new mi(s),this.blockSize=s.blockSize??1,this.tileRes=s.tileRes??16,this.seed=s.seed??1,this.mip=s.mipmaps??!0,this.cullDist=s.cullDist??512,this.bufs=Array.from({length:this.world.chunkCount},()=>({vbuf:null,count:0})),this.rebuild(t)}rebuild(t){if(this.gl=t,this.bufs=Array.from({length:this.world.chunkCount},()=>({vbuf:null,count:0})),this.vao=null,this.prog=et(t,Ah(),kh(),"GlVoxels3d"),this.u={},this.prog){for(let s of["uViewProj","uCamPos","uFogColor","uParams","uAmbSky","uAmbGround","uSunCol"])this.u[s]=t.getUniformLocation(this.prog,s);t.useProgram(this.prog);let e=t.getUniformLocation(this.prog,"uAtlas");e&&t.uniform1i(e,0)}this.uploadAtlas(),this.world.markAllDirty()}uploadAtlas(){let t=this.gl,e=this.tileRes,{data:s,layers:i}=di(e,this.seed),a=this.mip?1+Math.floor(Math.log2(e)):1;this.atlasTex&&t.deleteTexture(this.atlasTex),this.atlasTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D_ARRAY,this.atlasTex),t.texStorage3D(t.TEXTURE_2D_ARRAY,a,t.SRGB8_ALPHA8,e,e,i);for(let r=0;r<i;r++){let o=s.subarray(r*e*e*4,(r+1)*e*e*4),n=e,l=e;for(let c=0;c<a;c++)if(t.texSubImage3D(t.TEXTURE_2D_ARRAY,c,0,0,r,n,l,1,t.RGBA,t.UNSIGNED_BYTE,o),c+1<a){let h=pi(o,n,l);o=h.px,n=h.w,l=h.h}}t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_MIN_FILTER,this.mip?t.LINEAR_MIPMAP_LINEAR:t.NEAREST),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_WRAP_S,t.REPEAT),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_WRAP_T,t.REPEAT)}get(t,e,s){return this.world.get(t,e,s)}set(t,e,s,i){this.world.set(t,e,s,i)}generate(t){let e=this.world;for(let s=0;s<e.sy;s++)for(let i=0;i<e.sz;i++)for(let a=0;a<e.sx;a++){let r=t(a,s,i);r&&e.set(a,s,i,r)}}landscape(t={}){this.world.clear(),yi(this.world,t)}spawnY(t,e){return(this.world.columnTop(t/this.blockSize|0,e/this.blockSize|0)+1)*this.blockSize}raycast(t,e,s,i,a,r,o=64){let n=this.blockSize;return gi((l,c,h)=>this.world.get(l,c,h),t/n,e/n,s/n,i,a,r,o/n)}remeshDirty(t=8){if(!this.world.dirty.size)return;let e=this.gl,s=this.blockSize,i=this.world.ch,a=0;for(let r of this.world.dirty){let[o,n,l]=this.world.chunkCoords(r),c=vi((f,u,p)=>this.world.get(f,u,p),o*i,n*i,l*i,i),h=this.bufs[r];if(c.length===0)h.vbuf&&e.deleteBuffer(h.vbuf),h.vbuf=null,h.count=0;else{if(s!==1)for(let f=0;f<c.length;f+=8)c[f]*=s,c[f+1]*=s,c[f+2]*=s;h.vbuf??=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,h.vbuf),e.bufferData(e.ARRAY_BUFFER,c,e.STATIC_DRAW),h.count=c.length/8}if(this.world.dirty.delete(r),++a>=t)break}}render(t){let e=this.gl;if(!this.prog)return 0;this.remeshDirty();let s=0,i=!1,a=this.blockSize,r=this.world.ch,o=r*a*.5,n=this.cullDist*this.cullDist;for(let l=0;l<this.bufs.length;l++){let c=this.bufs[l];if(!c.vbuf||!c.count)continue;let[h,f,u]=this.world.chunkCoords(l),p=h*r*a+o-this.camera.x,d=f*r*a+o-this.camera.y,m=u*r*a+o-this.camera.z;if(p*p+d*d+m*m>n)continue;if(!i){e.useProgram(this.prog);let g=this.u;g.uViewProj&&e.uniformMatrix4fv(g.uViewProj,!1,t.vp),g.uCamPos&&e.uniform4fv(g.uCamPos,t.camPos),g.uFogColor&&e.uniform4fv(g.uFogColor,t.fogColor),g.uParams&&e.uniform4fv(g.uParams,t.params),g.uAmbSky&&e.uniform4fv(g.uAmbSky,t.ambSky),g.uAmbGround&&e.uniform4fv(g.uAmbGround,t.ambGround),g.uSunCol&&e.uniform4fv(g.uSunCol,t.sunCol),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,this.atlasTex),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),i=!0}e.bindBuffer(e.ARRAY_BUFFER,c.vbuf);let v=32;e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,v,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,v,12),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,1,e.FLOAT,!1,v,20),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,1,e.FLOAT,!1,v,24),e.enableVertexAttribArray(4),e.vertexAttribPointer(4,1,e.FLOAT,!1,v,28),e.drawArrays(e.TRIANGLES,0,c.count),s++}return i&&e.bindVertexArray(null),s}get stats(){let t=0,e=0;for(let s of this.bufs)s.count&&(t++,e+=s.count);return{chunks:t,verts:e}}destroy(){for(let t of this.bufs)t.vbuf&&this.gl.deleteBuffer(t.vbuf);this.bufs=[],this.atlasTex&&this.gl.deleteTexture(this.atlasTex),this.atlasTex=null}},cp=128,ka=288,_a=96,hh=900,ts=512,Le=360,uu=class{gl;gridProg={p:null,u:{}};ribbonProg={p:null,u:{}};decayProg={p:null,u:{}};stampProg={p:null,u:{}};vao=null;fsVao=null;gridVbufFine=null;gridVbufCoarse=null;gridVertsFine=0;gridVertsCoarse=0;rippleTex=null;dummyGround=null;foamA=null;foamB=null;foamOrigin=[1e9,1e9];wellPrev=new WeakMap;stampData=new Float32Array(32);gpu=new Map;constructor(t){this.rebuild(t)}rebuild(t){this.gl=t,this.gpu.clear(),this.vao=null,this.fsVao=null,this.foamOrigin=[1e9,1e9];let e=["uWP","uViewProj","uCamPos","uFogColor","uParams","uLightDir","uAmbSky","uAmbGround","uSunCol","uLights","uLightCount"],s={uEnv:0,uDepth:1,uGround:2,uRipple:3,uFoam:4},i=(n,l,c,h,f)=>{let u=et(t,n,l,c),p={};if(u){for(let d of h)p[d]=t.getUniformLocation(u,d);t.useProgram(u);for(let[d,m]of Object.entries(f)){let v=t.getUniformLocation(u,d);v&&t.uniform1i(v,m)}}return{p:u,u:p}},a=Nh();this.gridProg=i(Vo(!0),a,"GlWaterLayer grid",e,s),this.ribbonProg=i(Vo(!1),a,"GlWaterLayer ribbon",e,s),this.decayProg=i(Da(),Wh(),"GlWaterLayer foam decay",["uShift"],{uSrc:0}),this.stampProg=i(Xh(),Hh(),"GlWaterLayer foam stamp",["uStamps"],{});let r=n=>{let l=new Float32Array(n*n*6*2),c=0,h=[];for(let p=0;p<n;p++)for(let d=0;d<n;d++)h.push([d,p]);let f=p=>Math.max(Math.abs(p[0]+.5-n/2),Math.abs(p[1]+.5-n/2));h.sort((p,d)=>f(d)-f(p));for(let[p,d]of h){let m=p/n-.5,v=(p+1)/n-.5,g=d/n-.5,y=(d+1)/n-.5;l[c++]=m,l[c++]=g,l[c++]=m,l[c++]=y,l[c++]=v,l[c++]=g,l[c++]=v,l[c++]=g,l[c++]=m,l[c++]=y,l[c++]=v,l[c++]=y}let u=t.createBuffer();return t.bindBuffer(t.ARRAY_BUFFER,u),t.bufferData(t.ARRAY_BUFFER,l,t.STATIC_DRAW),u};this.gridVbufFine=r(ka),this.gridVertsFine=ka*ka*6,this.gridVbufCoarse=r(_a),this.gridVertsCoarse=_a*_a*6;{let l=1+Math.log2(512);this.rippleTex&&t.deleteTexture(this.rippleTex),this.rippleTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.rippleTex),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);let c=hi(512),h=512;for(let f=0;f<l;f++)if(t.texImage2D(t.TEXTURE_2D,f,t.RGBA8,h,h,0,t.RGBA,t.UNSIGNED_BYTE,c),f+1<l){let u=h>>1,p=new Uint8Array(u*u*4);for(let d=0;d<u;d++)for(let m=0;m<u;m++)for(let v=0;v<4;v++){let g=(d*2*h+m*2)*4+v,y=g+h*4;p[(d*u+m)*4+v]=c[g]+c[g+4]+c[y]+c[y+4]+2>>2}c=p,h=u}t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.REPEAT)}this.dummyGround=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.dummyGround),t.texImage2D(t.TEXTURE_2D,0,t.R32F,1,1,0,t.RED,t.FLOAT,new Float32Array([-1e3])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST);let o=()=>{let n=t.createTexture();t.bindTexture(t.TEXTURE_2D,n),t.texStorage2D(t.TEXTURE_2D,1,t.R8,ts,ts),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);let l=t.createFramebuffer();return t.bindFramebuffer(t.FRAMEBUFFER,l),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,n,0),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT),{fbo:l,tex:n}};this.foamA=o(),this.foamB=o(),t.bindFramebuffer(t.FRAMEBUFFER,null)}foamPass(t,e,s,i,a,r,o){let n=this.gl;if(!this.decayProg.p||!this.foamA||!this.foamB)return;let l=Le/ts,c=Math.round(e/l)*l,h=Math.round(s/l)*l,f=this.foamOrigin[0]>1e8,u=f?0:(c-this.foamOrigin[0])/Le,p=f?0:(h-this.foamOrigin[1])/Le,d=f?0:Math.exp(-i/2.4);this.foamOrigin=[c,h];let m=0,v=this.stampData;for(let y of t)if(!(y.dead||y.kind!=="grid"))for(let T of y.wells){if(T.dead||m>=4)continue;let w=this.wellPrev.get(T),E=w?Math.hypot(T.x-w[0],T.z-w[1])/Math.max(i,.001):0;this.wellPrev.set(T,[T.x,T.z]);let z=Math.min(.55,T.wake*(.15+.28*E)*i),P=m*8,k=T.d*.3;v[P]=(T.x-Math.sin(T.yaw)*k-c)/Le+.5,v[P+1]=(T.z-Math.cos(T.yaw)*k-h)/Le+.5,v[P+2]=T.yaw,v[P+3]=z,v[P+4]=T.w*.38/Le,v[P+5]=T.d*.3/Le,m++}n.bindFramebuffer(n.FRAMEBUFFER,this.foamB.fbo),n.viewport(0,0,ts,ts),n.disable(n.DEPTH_TEST),n.disable(n.BLEND),n.clearColor(0,0,0,1),n.clear(n.COLOR_BUFFER_BIT),this.fsVao||(this.fsVao=n.createVertexArray()),n.bindVertexArray(this.fsVao),n.useProgram(this.decayProg.p),this.decayProg.u.uShift&&n.uniform4f(this.decayProg.u.uShift,u,p,d,1/ts),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,this.foamA.tex),n.drawArrays(n.TRIANGLES,0,3),m>0&&this.stampProg.p&&(n.useProgram(this.stampProg.p),this.stampProg.u.uStamps&&n.uniform4fv(this.stampProg.u.uStamps,v),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE),n.drawArraysInstanced(n.TRIANGLES,0,6,m),n.disable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA)),n.bindVertexArray(null);let g=this.foamA;this.foamA=this.foamB,this.foamB=g,n.bindFramebuffer(n.FRAMEBUFFER,a),n.viewport(0,0,r,o)}draw(t,e,s,i,a,r,o,n,l,c,h,f){let u=this.gl;if(!this.gridProg.p&&!this.ribbonProg.p)return 0;for(let[d,m]of this.gpu)(d.dead||!t.includes(d))&&(m.vbuf&&u.deleteBuffer(m.vbuf),m.groundTex&&u.deleteTexture(m.groundTex),this.gpu.delete(d));let p=0;this.vao||(this.vao=u.createVertexArray());for(let d of t){if(d.dead)continue;let m=this.gpu.get(d);if(!m){if(m={wp:new Float32Array(cp),vbuf:null,vertCount:this.gridVertsFine,groundTex:null,groundSize:0},d.ribbon&&(m.vbuf=u.createBuffer(),u.bindBuffer(u.ARRAY_BUFFER,m.vbuf),u.bufferData(u.ARRAY_BUFFER,d.ribbon,u.STATIC_DRAW),m.vertCount=d.ribbon.length/6),d.ground&&d.kind==="grid"){let S=Math.min(1024,Math.max(128,1<<Math.ceil(Math.log2(Math.max(d.w,d.d)/4)))),A=new Float32Array(S*S);for(let _=0;_<S;_++){let R=d.z+(_/(S-1)-.5)*d.d;for(let C=0;C<S;C++)A[_*S+C]=d.ground(d.x+(C/(S-1)-.5)*d.w,R)}m.groundTex=u.createTexture(),u.bindTexture(u.TEXTURE_2D,m.groundTex),u.texImage2D(u.TEXTURE_2D,0,u.R32F,S,S,0,u.RED,u.FLOAT,A),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.NEAREST),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.NEAREST),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,u.CLAMP_TO_EDGE),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,u.CLAMP_TO_EDGE),m.groundSize=S}this.gpu.set(d,m)}d.timeNow=n;let v=m.wp,g=B(d.shallow),y=B(d.deep),T=B(d.foam),w=d.waveScale(),E=0;for(let S of d.waves)E+=S.amp*w.amp;v.set([d.x,d.z,d.w,d.d],0),v.set([d.levelNow(),d.alpha,d.ripple,d.absorb],4),v.set([g[0],g[1],g[2],d.foamWidth],8),v.set([y[0],y[1],y[2],.42],12),v.set([T[0],T[1],T[2],d.kind==="ribbon"?1:0],16),v.set([l,c,h,f],20);let z=Math.min(1,Math.max(0,(E-.25)/.35));v.set([d.flow,Math.max(E,1e-4),z,m.groundSize],24),v.set([d.debug,Math.max(d.w,d.d)>hh?ka:_a,this.foamOrigin[0],this.foamOrigin[1]],28),d.wells=d.wells.filter(S=>!S.dead);for(let S=0;S<4;S++){let A=d.wells[S];A?(v.set([A.x,A.z,A.yaw,A.floor],32+S*8),v.set([Math.max(A.w,0)/2,Math.max(A.d,0)/2,A.feather,1+A.wake],36+S*8)):(v.set([0,0,0,0],32+S*8),v.set([0,0,0,0],36+S*8))}let P=0;for(let S of d.waves)S.amp>=1e-5&&(P+=Math.min(1.4,S.steep*w.steep));let k=P>4.8?4.8/P:1;for(let S=0;S<8;S++){let A=d.waves[S];A?(v.set([A.dir.x,A.dir.z,A.amp*w.amp,A.len],64+S*8),v.set([A.speed*w.speed,Math.min(1.4,A.steep*w.steep)*k,0,0],68+S*8)):(v.set([0,0,0,1],64+S*8),v.set([0,0,0,0],68+S*8))}let M=d.kind==="grid"?this.gridProg:this.ribbonProg;if(!M.p)continue;u.useProgram(M.p);let x=M.u;if(x.uWP&&u.uniform4fv(x.uWP,v),x.uViewProj&&u.uniformMatrix4fv(x.uViewProj,!1,e.vp),x.uCamPos&&u.uniform4fv(x.uCamPos,e.camPos),x.uFogColor&&u.uniform4fv(x.uFogColor,e.fogColor),x.uParams&&u.uniform4fv(x.uParams,e.params),x.uLightDir&&u.uniform4fv(x.uLightDir,e.lightDir),x.uAmbSky&&u.uniform4fv(x.uAmbSky,e.ambSky),x.uAmbGround&&u.uniform4fv(x.uAmbGround,e.ambGround),x.uSunCol&&u.uniform4fv(x.uSunCol,e.sunCol),x.uLights&&u.uniform4fv(x.uLights,s),x.uLightCount&&u.uniform1f(x.uLightCount,i),u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,a??o),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,r??o),u.activeTexture(u.TEXTURE2),u.bindTexture(u.TEXTURE_2D,m.groundTex??this.dummyGround),u.activeTexture(u.TEXTURE3),u.bindTexture(u.TEXTURE_2D,this.rippleTex),u.activeTexture(u.TEXTURE4),u.bindTexture(u.TEXTURE_2D,this.foamA.tex),u.bindVertexArray(this.vao),d.kind==="grid"){let S=Math.max(d.w,d.d)>hh;u.bindBuffer(u.ARRAY_BUFFER,S?this.gridVbufFine:this.gridVbufCoarse),u.enableVertexAttribArray(0),u.vertexAttribPointer(0,2,u.FLOAT,!1,8,0),u.disableVertexAttribArray(1),u.disableVertexAttribArray(2),u.drawArrays(u.TRIANGLES,0,S?this.gridVertsFine:this.gridVertsCoarse)}else m.vbuf&&(u.bindBuffer(u.ARRAY_BUFFER,m.vbuf),u.enableVertexAttribArray(0),u.vertexAttribPointer(0,3,u.FLOAT,!1,24,0),u.enableVertexAttribArray(1),u.vertexAttribPointer(1,2,u.FLOAT,!1,24,12),u.enableVertexAttribArray(2),u.vertexAttribPointer(2,1,u.FLOAT,!1,24,20),u.drawArrays(u.TRIANGLES,0,m.vertCount));u.bindVertexArray(null),p++}return p}get count(){return this.gpu.size}},uh=640;fu=class{active=!1;causticTex=null;gl;mulProg={p:null,u:{}};addProg={p:null,u:{}};shaftProg={p:null,u:{}};fsVao=null;shaftVao=null;shaftInst;blackTex=null;shaftTarget=null;shaftW=0;shaftH=0;shaftDrawn=!1;shaftCount=0;instData=new Float32Array(uh*8);invVP=new Float32Array(16);vp=new Float32Array(16);cam=[0,0,0,0];sigma=[0,0,0,0];sunSigma=[0,0,0,0];water=[0,0,0,0];screen=[0,0,0,0];sun=[0,-1,0,0];sunColT=[1,1,1,0];parm=[0,0,0,0];fade=[0,0,0,0];constructor(t){this.rebuild(t)}rebuild(t){this.gl=t,this.fsVao=null,this.shaftVao=null,this.shaftTarget=null,this.shaftW=0,this.shaftH=0,this.shaftInst=new st(t);let e=(c,h,f,u,p)=>{let d=et(t,c,h,f),m={};if(d){for(let v of u)m[v]=t.getUniformLocation(d,v);t.useProgram(d);for(let[v,g]of Object.entries(p)){let y=t.getUniformLocation(d,v);y&&t.uniform1i(y,g)}}return{p:d,u:m}},s=Da(),i=["uInvVP","uCam","uSigma","uSunSigma","uWater","uScreen"];this.mulProg=e(s,Yh(),"GlUnderwater mul",i,{uDepth:0}),this.addProg=e(s,jh(),"GlUnderwater add",i,{uDepth:0,uShaft:1}),this.shaftProg=e($h(),Kh(),"GlUnderwater shafts",["uViewProj","uInvVP","uCam","uSun","uSunCol","uParm","uFade"],{uDepth:0}),this.blackTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.blackTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST);let a=512,r=1+Math.floor(Math.log2(a));this.causticTex&&t.deleteTexture(this.causticTex),this.causticTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.causticTex),t.pixelStorei(t.UNPACK_ALIGNMENT,1);let o=ke(a,1),n=ke(a,3.7),l=a;for(let c=0;c<r;c++){let h=new Uint8Array(l*l*2);for(let f=0;f<l*l;f++){let u=Math.round(o[f]*.5*255),p=Math.round(n[f]*.5*255);h[f*2]=u<0?0:u>255?255:u,h[f*2+1]=p<0?0:p>255?255:p}if(t.texImage2D(t.TEXTURE_2D,c,t.RG8,l,l,0,t.RG,t.UNSIGNED_BYTE,h),c+1<r){let f=l>>1,u=new Float32Array(f*f),p=new Float32Array(f*f);for(let d=0;d<f;d++)for(let m=0;m<f;m++){let v=d*2*l+m*2,g=v+l;u[d*f+m]=(o[v]+o[v+1]+o[g]+o[g+1])*.25,p[d*f+m]=(n[v]+n[v+1]+n[g]+n[g+1])*.25}o=u,n=p,l=f}}t.pixelStorei(t.UNPACK_ALIGNMENT,4),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.REPEAT)}pack(t,e,s,i,a,r,o){if(this.active=t.active,!t.active)return;this.vp.set(e),this.invVP.set(qt(e));let n=t.viewSigma(),l=B(t.fogNow.color);this.cam=[s.x,s.y,s.z,1],this.sigma=[n[0],n[1],n[2],t.surfaceY];let c=t.sunSigmaNow();this.sunSigma=[c[0],c[1],c[2],t.fullUnder],this.water=[l[0],l[1],l[2],t.grade];let h=.12+t.fullUnder*.4,f=.5*(1-t.fullUnder);this.screen=[h,f,t.vignette,t.wobble];let u=Math.hypot(i.x,i.y,i.z)||1,p=-i.y/u,d=Math.min(1,Math.max(0,(p-.08)/.2)),m=Math.min(1,Math.max(0,(t.depth-.2)/1.2)),v=m*m*(3-2*m),g=Math.min(1,Math.max(0,t.clarity)),y=12+12*g,T=30+18*g,w=Math.min(1,Math.max(0,(t.depth-y)/(T-y))),E=1-w*w*(3-2*w),z=t.rays?t.rayStrength*Math.max(0,a)*d*v*E*(1-.7*Math.min(1,o)):0,P=t.water&&!t.water.dead?t.water.levelNow():t.surfaceY,k=30+14*g,M=Math.max(t.rayNear,6),x=Math.max(t.rayGap*.12,1.2),S=Math.min(uh,Math.max(24,Math.round(2*Math.PI*M/x))),A=2*Math.PI,_=1/1.333,R=i.x/u*_,C=i.y/u,D=i.z/u*_,F=Math.hypot(R,C,D)||1;this.sun=[R/F,C/F,D/F,z],this.sunColT=[1,1,1,r],this.parm=[P,t.rayBand,t.sunSigma[1]*.6,k],this.fade=[M*.15,6,M*1.9,t.rayFlicker];let G=0;if(z>.001){let W=this.instData,X=t.water&&!t.water.dead&&t.water.ground?t.water.ground:null,I=Math.max(Math.abs(C/F),.25),L=P-t.rayBand;for(let V=0;V<S;V++){let Q=V/S*A+(Fe(V,0,5)-.5)*(A/S)*.8,ot=M*(.85+.3*Fe(V,0,3)),U=s.x+Math.cos(Q)*ot,O=s.z+Math.sin(Q)*ot,pt=k;X&&(pt=(L-X(U,O)-5)/I);let xt=Math.max(0,Math.min(k*(.85+.3*Fe(V,0,17)),pt)),nt=G*8;W[nt]=U,W[nt+1]=O,W[nt+2]=xt,W[nt+3]=.5+.9*Fe(V,0,19),W[nt+4]=Fe(V,0,23)*A,W[nt+5]=.12+.18*Fe(V,0,29),W[nt+6]=1.2+1.6*Fe(V,0,31),W[nt+7]=0,G++}}this.shaftCount=G}renderShafts(t,e,s,i){let a=this.gl;if(this.shaftDrawn=!1,!this.active||!t)return;let r=Math.max(1,e>>1),o=Math.max(1,s>>1);if(!this.shaftTarget||this.shaftW!==r||this.shaftH!==o){this.shaftTarget&&(a.deleteTexture(this.shaftTarget.tex),a.deleteFramebuffer(this.shaftTarget.fbo));let n=a.createTexture();a.bindTexture(a.TEXTURE_2D,n),a.texStorage2D(a.TEXTURE_2D,1,a.R8,r,o),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE);let l=a.createFramebuffer();a.bindFramebuffer(a.FRAMEBUFFER,l),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,n,0),this.shaftTarget={fbo:l,tex:n},this.shaftW=r,this.shaftH=o}if(a.bindFramebuffer(a.FRAMEBUFFER,this.shaftTarget.fbo),a.viewport(0,0,r,o),a.disable(a.DEPTH_TEST),a.clearColor(0,0,0,1),a.clear(a.COLOR_BUFFER_BIT),this.shaftCount>0&&this.shaftProg.p){a.useProgram(this.shaftProg.p);let n=this.shaftProg.u;n.uViewProj&&a.uniformMatrix4fv(n.uViewProj,!1,this.vp),n.uInvVP&&a.uniformMatrix4fv(n.uInvVP,!1,this.invVP),n.uCam&&a.uniform4fv(n.uCam,this.cam),n.uSun&&a.uniform4fv(n.uSun,this.sun),n.uSunCol&&a.uniform4fv(n.uSunCol,this.sunColT),n.uParm&&a.uniform4fv(n.uParm,this.parm),n.uFade&&a.uniform4fv(n.uFade,this.fade),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,t),this.shaftVao||(this.shaftVao=a.createVertexArray()),a.bindVertexArray(this.shaftVao),this.shaftInst.upload(this.instData,this.shaftCount*8),at(a,0,2),a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE),a.drawArraysInstanced(a.TRIANGLES,0,6,this.shaftCount),a.disable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.bindVertexArray(null)}this.shaftDrawn=!0,a.bindFramebuffer(a.FRAMEBUFFER,i),a.viewport(0,0,e,s)}composite(t){let e=this.gl;if(!this.active||!this.mulProg.p||!this.addProg.p||!t)return 0;e.disable(e.DEPTH_TEST),e.enable(e.BLEND),this.fsVao||(this.fsVao=e.createVertexArray()),e.bindVertexArray(this.fsVao);let s=i=>{let a=i.u;a.uInvVP&&e.uniformMatrix4fv(a.uInvVP,!1,this.invVP),a.uCam&&e.uniform4fv(a.uCam,this.cam),a.uSigma&&e.uniform4fv(a.uSigma,this.sigma),a.uSunSigma&&e.uniform4fv(a.uSunSigma,this.sunSigma),a.uWater&&e.uniform4fv(a.uWater,this.water),a.uScreen&&e.uniform4fv(a.uScreen,this.screen)};return e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.useProgram(this.mulProg.p),s(this.mulProg),e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.ONE),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(this.addProg.p),s(this.addProg),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,this.shaftDrawn&&this.shaftTarget?this.shaftTarget.tex:this.blackTex),e.blendFuncSeparate(e.ONE,e.ONE,e.ZERO,e.ONE),e.drawArrays(e.TRIANGLES,0,3),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.disable(e.BLEND),e.bindVertexArray(null),2}},fh=4e4,dh=16e3,hp=128;No=t=>t-Math.floor(t),Ai=(t,e,s)=>{let i=Math.min(1,Math.max(0,(s-t)/(e-t)));return i*i*(3-2*i)},du=class{field;colormap;showBlades=!0;dryness=0;dead=!1;span;cells;height;width;windDir;windStr;dynamic;groundTint;green;showCards=!0;flowerAmount=0;farSpan;cardW;cardH;flowerCount;cardFrames=1;gl;prog={p:null,u:{}};vao=null;inst;data=new Float32Array(fh*12);count=0;cardProg={p:null,u:{}};cardVao=null;cardInst;cardData=new Float32Array(dh*12);cardCount=0;cardTex=null;constructor(t,e,s,i={}){this.field=e,this.colormap=s,this.span=i.span??44,this.cells=Math.min(i.cells??224,288),this.dynamic=i.dynamic??.5,this.height=i.height??1.1,this.width=i.width??.03,this.windDir=i.windDir??.6,this.windStr=i.wind??.25,this.groundTint=i.groundTint??.3;let a=B(i.color??"#6db544");this.green=[a[0],a[1],a[2]],this.farSpan=i.farSpan??360,this.cardW=i.cardWidth??.7,this.cardH=i.cardHeight??this.height,this.flowerCount=Math.max(0,Math.round(i.flowers??0)),this.rebuild(t)}rebuild(t){this.gl=t,this.vao=null,this.inst=new st(t);let e=et(t,Zh(),Jh(),"GlGrass3d blades"),s={};if(e)for(let r of["uViewProj","uParams","uWind","uCamPos","uFogColor","uLightDir","uAmbSky","uAmbGround","uSunCol"])s[r]=t.getUniformLocation(e,r);this.prog={p:e,u:s};let i=et(t,au(),ru(),"GlGrass3d cards"),a={};if(i){for(let o of["uViewProj","uParams","uWind","uRight","uCamPos","uFogColor","uLightDir","uAmbSky","uAmbGround","uSunCol"])a[o]=t.getUniformLocation(i,o);t.useProgram(i);let r=t.getUniformLocation(i,"uCardTex");r&&t.uniform1i(r,0)}this.cardProg={p:i,u:a},this.cardVao=null,this.cardInst=new st(t),this.cardTex=this.makeCardTexture()}makeCardTexture(){if(typeof document>"u")return null;let t=this.gl,e=256,s=(o,n,l=1234.5)=>{let c=document.createElement("canvas");c.width=c.height=e;let h=c.getContext("2d");h.clearRect(0,0,e,e);let f=l;o(h,()=>(f=(f*16807+7)%2147483647,f%1e4/1e4));let p=h.getImageData(0,0,e,e).data;for(let d=0;d<p.length;d+=4){let m=p[d+3]/255;p[d]=p[d]*m+n[0]*(1-m),p[d+1]=p[d+1]*m+n[1]*(1-m),p[d+2]=p[d+2]*m+n[2]*(1-m)}return new Uint8Array(p.buffer.slice(0))},i=[s((o,n)=>this.drawGrassClump(o,e,n),[46,92,38])];for(let o=0;o<this.flowerCount;o++)i.push(s((n,l)=>this.drawFlowerClump(n,e,l,o),[46,92,38],811.3+o*131.7));this.cardFrames=i.length;let a=t.createTexture();t.bindTexture(t.TEXTURE_2D_ARRAY,a);let r=1+Math.floor(Math.log2(e));return t.texStorage3D(t.TEXTURE_2D_ARRAY,r,t.SRGB8_ALPHA8,e,e,i.length),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.forEach((o,n)=>{t.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,n,e,e,1,t.RGBA,t.UNSIGNED_BYTE,o)}),t.generateMipmap(t.TEXTURE_2D_ARRAY),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D_ARRAY,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),a}drawGrassClump(t,e,s){for(let a=0;a<17;a++){let r=(.1+s()*.8)*e,o=(.02+s()*.35)*e,n=(.018+s()*.028)*e,l=(s()-.5)*.3*e,c=t.createLinearGradient(0,e,0,o),h=.55+s()*.3;c.addColorStop(0,`rgba(${34*h|0}, ${70*h|0}, ${28*h|0}, 1)`),c.addColorStop(1,`rgba(${120*h|0}, ${180*h|0}, ${70*h|0}, 1)`),t.fillStyle=c,t.beginPath(),t.moveTo(r-n,e),t.lineTo(r+n,e),t.quadraticCurveTo(r+l*.5,(e+o)*.5,r+l,o),t.closePath(),t.fill()}}drawFlowerClump(t,e,s,i){for(let n=0;n<8;n++){let l=(.12+s()*.76)*e,c=(.28+s()*.32)*e,h=(.014+s()*.02)*e,f=(s()-.5)*.24*e,u=.5+s()*.25;t.fillStyle=`rgba(${40*u|0}, ${86*u|0}, ${34*u|0}, 1)`,t.beginPath(),t.moveTo(l-h,e),t.lineTo(l+h,e),t.quadraticCurveTo(l+f*.5,(e+c)*.5,l+f,c),t.closePath(),t.fill()}let a=[{petal:[214,42,34],centre:[30,18,12],petals:5,r:.11},{petal:[244,244,232],centre:[240,198,44],petals:12,r:.085},{petal:[78,96,214],centre:[40,40,70],petals:8,r:.075},{petal:[248,208,44],centre:[200,150,24],petals:8,r:.09},{petal:[226,118,176],centre:[230,220,90],petals:6,r:.09},{petal:[178,96,214],centre:[236,214,80],petals:7,r:.08}],r=a[i%a.length],o=3+(s()*4|0);for(let n=0;n<o;n++){let l=(.2+s()*.6)*e,c=(.08+s()*.34)*e,h=r.r*e*(.8+s()*.5);t.strokeStyle="rgba(46, 96, 40, 1)",t.lineWidth=.012*e,t.beginPath(),t.moveTo(l+(s()-.5)*.06*e,e),t.quadraticCurveTo(l,(c+e)*.5,l,c),t.stroke(),t.fillStyle=`rgb(${r.petal[0]}, ${r.petal[1]}, ${r.petal[2]})`;for(let f=0;f<r.petals;f++){let u=f/r.petals*Math.PI*2+s()*.2;t.save(),t.translate(l,c),t.rotate(u),t.beginPath(),t.ellipse(0,-h*.72,h*.34,h*.72,0,0,Math.PI*2),t.fill(),t.restore()}t.fillStyle=`rgb(${r.centre[0]}, ${r.centre[1]}, ${r.centre[2]})`,t.beginPath(),t.arc(l,c,h*.42,0,Math.PI*2),t.fill()}}groundAt(t,e){let s=this.field.res,i=this.field.heights,a=(t/this.field.size+.5)*s,r=(e/this.field.size+.5)*s,o=Math.min(Math.max(Math.floor(a),0),s),n=Math.min(Math.max(Math.floor(r),0),s),l=Math.min(o+1,s),c=Math.min(n+1,s),h=a-Math.floor(a),f=r-Math.floor(r),u=s+1,p=i[n*u+o],d=i[n*u+l],m=i[c*u+o],v=i[c*u+l];return p+(d-p)*h+(m+(v-m)*h-(p+(d-p)*h))*f}spawn(t,e,s,i){if(this.count=0,!this.showBlades)return;let a=this.cells;this.span/a*(320/a)*a/(320/1);let r=this.span/a,o=this.span*.5,n=Math.floor(t/r)-a*.5,l=Math.floor(s/r)-a*.5,c=this.field.size*.5,h=this.colormap,f=this.data;for(let u=0;u<a;u++){let p=l+u;for(let d=0;d<a;d++){let m=n+d,v=ph(m,p),g=mh(m,p),y=(m+.5+(v-.5)*.9)*r,T=(p+.5+(g-.5)*.9)*r,w=y-t,E=T-s,z=Math.sqrt(w*w+E*E);if(z>o||Math.abs(y)>c||Math.abs(T)>c)continue;let P=this.dynamic*(1+-.88*Ai(o*.3,o,z));if(ft(m*7.1,p*3.3)>P)continue;let k=Math.min(Math.max((y/this.field.size+.5)*h.res,0),h.res-1)|0,M=((Math.min(Math.max((T/this.field.size+.5)*h.res,0),h.res-1)|0)*h.res+k)*4,x=h.pixels[M]/255,S=h.pixels[M+1]/255,A=h.pixels[M+2]/255,_=Ai(0,.05,S-Math.max(x,A));if(_<.25)continue;let R=this.groundAt(y,T),C=Ai(o,o*.35,z),D=this.height*(.6+ft(p,m)*.7)*_*C;if(D<.03||i&&!se(i,y,R+D*.5,T,D))continue;let F=v*6.28318+ft(m*1.3,p)*.6,G=.1+g*.22,W=this.width*(.6+ft(m*5.3,p)*.9),X=(ft(m*2.7,p*1.9)-.5)*.12,I=.82+ft(m,p*2.1)*.36,L=this.groundTint,V=Math.max(0,(this.green[0]*(1-L)+x*L)*I+X*.5),Q=Math.max(0,(this.green[1]*(1-L)+S*L)*I+X),ot=Math.max(0,(this.green[2]*(1-L)+A*L)*I-X*.5),U=ft(p*3.7,m)*6.28318,O=this.count*12;if(f[O]=y,f[O+1]=R,f[O+2]=T,f[O+3]=D,f[O+4]=Math.sin(F),f[O+5]=Math.cos(F),f[O+6]=G,f[O+7]=W,f[O+8]=V,f[O+9]=Q,f[O+10]=ot,f[O+11]=U,this.count++,this.count>=fh){u=a;break}}}this.spawnCards(t,s,i)}vnoise(t,e){let s=Math.floor(t),i=Math.floor(e),a=t-s,r=e-i,o=a*a*(3-2*a),n=r*r*(3-2*r),l=ft(s,i),c=ft(s+1,i),h=ft(s,i+1),f=ft(s+1,i+1);return l+(c-l)*o+(h-l)*n+(l-c-h+f)*o*n}spawnCards(t,e,s){if(this.cardCount=0,!this.showCards||!this.cardTex)return;let i=hp,a=this.farSpan/i,r=this.farSpan*.5,o=Math.floor(t/a)-i*.5,n=Math.floor(e/a)-i*.5,l=this.field.size*.5,c=this.colormap,h=this.cardData,f=this.cardFrames-1;for(let u=0;u<i;u++){let p=n+u;for(let d=0;d<i;d++){let m=o+d,v=ph(m*1.7,p*2.3),g=mh(m*1.7,p*2.3),y=(m+.5+(v-.5)*.9)*a,T=(p+.5+(g-.5)*.9)*a,w=y-t,E=T-e,z=Math.sqrt(w*w+E*E);if(z>r||Math.abs(y)>l||Math.abs(T)>l)continue;let P=Math.min(Math.max((y/this.field.size+.5)*c.res,0),c.res-1)|0,k=((Math.min(Math.max((T/this.field.size+.5)*c.res,0),c.res-1)|0)*c.res+P)*4,M=c.pixels[k]/255,x=c.pixels[k+1]/255,S=c.pixels[k+2]/255,A=Ai(0,.05,x-Math.max(M,S));if(A<.25)continue;let _=A*(1-Ai(r*.85,r,z));if(ft(m*9.3,p*5.7)>_)continue;let R=this.groundAt(y,T),C=this.cardH*(.7+ft(p*2.2,m)*.6);if(s&&z>30&&!se(s,y,R+C*.5,T,C*2))continue;let D=this.cardW*(.7+ft(m*3.1,p)*.6),F=(ft(m*2.7,p*1.9)-.5)*.1,G=Math.max(this.groundTint,.35),W=.82+ft(m,p)*.32,X=Math.max(0,(this.green[0]*(1-G)+M*G)*W+F*.5),I=Math.max(0,(this.green[1]*(1-G)+x*G)*W+F),L=Math.max(0,(this.green[2]*(1-G)+S*G)*W-F*.5),V=0;f>0&&this.flowerAmount>.001&&this.vnoise(y*.05,T*.05)>1-this.flowerAmount&&ft(m*5.9,p*8.1)<.5&&(V=1+(ft(p*1.3,m*4.4)*f|0)%f);let Q=this.cardCount*12;if(h[Q]=y,h[Q+1]=R,h[Q+2]=T,h[Q+3]=C,h[Q+4]=D,h[Q+5]=ft(p*3.7,m)*6.28318,h[Q+6]=1,h[Q+7]=V,h[Q+8]=X,h[Q+9]=I,h[Q+10]=L,h[Q+11]=0,this.cardCount++,this.cardCount>=dh)return}}}draw(t){let e=this.gl;if(!this.prog.p||this.count===0)return 0;e.useProgram(this.prog.p);let s=this.prog.u;return s.uViewProj&&e.uniformMatrix4fv(s.uViewProj,!1,t.vp),s.uCamPos&&e.uniform4fv(s.uCamPos,t.camPos),s.uFogColor&&e.uniform4fv(s.uFogColor,t.fogColor),s.uParams&&e.uniform4fv(s.uParams,t.params),s.uLightDir&&e.uniform4fv(s.uLightDir,t.lightDir),s.uAmbSky&&e.uniform4fv(s.uAmbSky,t.ambSky),s.uAmbGround&&e.uniform4fv(s.uAmbGround,t.ambGround),s.uSunCol&&e.uniform4fv(s.uSunCol,t.sunCol),s.uWind&&e.uniform4f(s.uWind,Math.cos(this.windDir),Math.sin(this.windDir),this.windStr,this.dryness),this.vao||(this.vao=e.createVertexArray()),e.bindVertexArray(this.vao),this.inst.upload(this.data,this.count*12),at(e,0,3),e.disable(e.CULL_FACE),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,10,this.count),e.enable(e.CULL_FACE),e.bindVertexArray(null),1+this.drawCards(t)}drawCards(t){let e=this.gl;if(!this.cardProg.p||!this.cardTex||this.cardCount===0)return 0;e.useProgram(this.cardProg.p);let s=this.cardProg.u;return s.uViewProj&&e.uniformMatrix4fv(s.uViewProj,!1,t.vp),s.uCamPos&&e.uniform4fv(s.uCamPos,t.camPos),s.uFogColor&&e.uniform4fv(s.uFogColor,t.fogColor),s.uParams&&e.uniform4fv(s.uParams,t.params),s.uLightDir&&e.uniform4fv(s.uLightDir,t.lightDir),s.uAmbSky&&e.uniform4fv(s.uAmbSky,t.ambSky),s.uAmbGround&&e.uniform4fv(s.uAmbGround,t.ambGround),s.uSunCol&&e.uniform4fv(s.uSunCol,t.sunCol),s.uRight&&e.uniform4fv(s.uRight,t.right),s.uWind&&e.uniform4f(s.uWind,Math.cos(this.windDir),Math.sin(this.windDir),this.windStr,this.dryness),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,this.cardTex),this.cardVao||(this.cardVao=e.createVertexArray()),e.bindVertexArray(this.cardVao),this.cardInst.upload(this.cardData,this.cardCount*12),at(e,0,3),e.disable(e.CULL_FACE),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,this.cardCount),e.enable(e.CULL_FACE),e.bindVertexArray(null),1}destroy(){this.dead=!0}},up=28,fp=16,dp=8,pp=16,ki=class{x;y;z;w;h;d;yaw;pitch;roll;color;alpha;gloss;metallic;rough;texture;normalMap;tile;bump;emissive;grain;blob;static;paletteBase=0;parent;inputEnabled=!1;dead=!1;constructor(t={}){this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1,this.h=t.h??1,this.d=t.d??1,this.yaw=t.yaw??0,this.pitch=t.pitch??0,this.roll=t.roll??0,this.color=t.color??(t.texture!=null&&t.texture>=0?"#ffffff":"#8a93b5"),this.alpha=t.alpha??1,this.gloss=t.gloss??0,this.metallic=t.metallic??0,this.rough=t.rough??null,this.texture=t.texture??-1,this.normalMap=t.normalMap??-1,this.tile=t.tile??1,this.bump=t.bump??1,this.emissive=t.emissive??0,this.grain=0,this.blob=t.blob,this.static=t.static??!1,this.parent=t.parent??null}kill(){this.dead=!0}},mp=ki,Uo=class{x;y;z;yaw;pitch;roll;scale;parent;constructor(t={}){this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.yaw=t.yaw??0,this.pitch=t.pitch??0,this.roll=t.roll??0,this.scale=t.scale??1,this.parent=t.parent??null}lookAt(t,e,s){let i=we(this.x,this.y,this.z,t,e,s);this.yaw=i.yaw,this.pitch=i.pitch}},pu=class{frame;x;y;z;w;h;tint;flipX;dead=!1;constructor(t){this.frame=t.frame,this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1,this.h=t.h??1,this.tint=t.tint,this.flipX=t.flipX??!1}kill(){this.dead=!0}},mu=class{x;y;z;w;d;yaw;alpha;parent;dead=!1;constructor(t={}){this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1,this.d=t.d??1,this.yaw=t.yaw??0,this.alpha=t.alpha??null,this.parent=t.parent??null}kill(){this.dead=!0}},vu=class{frame;x;y;z;w;h;color;alpha;twist;wind;speed;remap;yaw;dead=!1;constructor(t){this.frame=t.frame,this.x=t.x??0,this.y=t.y??0,this.z=t.z??0,this.w=t.w??1.5,this.h=t.h??6,this.color=t.color??"#e8eef8",this.alpha=t.alpha??1,this.twist=t.twist??10,this.wind=t.wind??1.2,this.speed=t.speed??1,this.remap=t.remap??[.4,1],this.yaw=t.yaw??0}kill(){this.dead=!0}};vp=1,vh=new WeakMap,gp=class{renderer;atlas;opts;camera={x:0,y:8,z:18,tx:0,ty:0,tz:0,fov:60,lookAt(t,e,s){this.tx=t,this.ty=e,this.tz=s},lookDir(t,e,s){this.tx=this.x+t,this.ty=this.y+e,this.tz=this.z+s},face(t,e=0){let s=ps(t,e);this.tx=this.x+s.x,this.ty=this.y+s.y,this.tz=this.z+s.z}};cull=!0;blobs={enabled:!0,alpha:.42,max:10,fade:4,ground:0,lift:0};physics=null;fog;sampleCount=1;fx=new Js;cpuEmitters=[];canvasEl=null;_fx=null;ssao(t=!0){this._fx?.ssao(t)}rays(t=!0){this._fx?.rays(t)}underwater3d=null;agents3d=null;rig=null;gl;geos=new Map;bills=[];blobShadowsList=[];lightsList=[];animated=[];terrains=[];terrainRecs=[];terrainSeq=0;skyHandle=null;skyStateNow=null;skyData=new Float32Array(48);followCfg=null;sun;sunColData=[1,1,1,1];time=0;curVp=null;curInvVp=null;meshProg={p:null,u:{},stamp:-1};skinProg={p:null,u:{},stamp:-1};bbProg={p:null,u:{},stamp:-1};blobProg={p:null,u:{},stamp:-1};fxProg={p:null,u:{},stamp:-1};skyProg={p:null,u:{},stamp:-1};frameStamp=0;atlasTex=null;whiteTex=null;flatNormalTex=null;envTex=null;envMips=1;envSource=null;envDirty=!0;envCustom=!1;envStrength=1;envSunX=0;envSunY=0;envSunZ=0;bbData=new Float32Array(256*16);bbCount=0;bbVao=null;bbInst;blobData=new Float32Array(256*8);blobCount=0;blobVao=null;blobInst;fxData=new Float32Array(4096*16);vecShapes=[];lineData=new Float32Array(1024*16);lineVao=null;lineInst;lineProg;linesLast=0;ghostParts=[];fxVao=null;fxInst;skyVao=null;trails=[];trailNoise=-1;trailSeed=0;trailData=new Float32Array(1856);trailTex=null;trailTexRows=0;trailVao=null;trailProgView={p:null,u:{},stamp:-1};trailProgUp={p:null,u:{},stamp:-1};agentGizmos=null;voxelLayer=null;wisps=[];wispData=new Float32Array(1280);wispVao=null;wispInst;wispProg={p:null,u:{},stamp:-1};shadowOpts=null;shadowTex=null;shadowFbo=null;shadowDummy=null;shadowProg={p:null,u:{},stamp:-1};shadowSkinProg={p:null,u:{},stamp:-1};idMat=(()=>{let t=new Float32Array(16);return t[0]=t[5]=t[10]=t[15]=1,t})();flareOn=null;sunScreenCache=null;flareProg={p:null,u:{},stamp:-1};probeProg={p:null,u:{},stamp:-1};flareQuery=null;flareQueryPending=!1;flareOcc=1;flareOccTarget=1;fsVao=null;depthCopyTex=null;depthCopyFbo=null;depthCopyW=0;depthCopyH=0;ssaoEnabled=!1;ssaoOpts={radius:.8,strength:1,power:1.5};ssaoProg={p:null,u:{},stamp:-1};ssaoBlurProg={p:null,u:{},stamp:-1};ssaoCompProg={p:null,u:{},stamp:-1};ssaoTargets=null;ssaoW=0;ssaoH=0;raysEnabled=!1;raysOpts={strength:.9,decay:.94};raysProg={p:null,u:{},stamp:-1};raysCompProg={p:null,u:{},stamp:-1};raysTarget=null;raysW=0;raysH=0;curProj=null;curNear=.1;curFar=500;waters=[];waterLayer=null;lastDt=1/60;uwLayer=null;uwSavedFog=void 0;grassFields=[];deformRecs=[];deformProg={p:null,u:{},stamp:-1};patchProg={p:null,u:{},stamp:-1};beams=[];beamProg={p:null,u:{},stamp:-1};beamVao=null;beamInst;beamData=new Float32Array(768);weatherPools=[];pickProg={p:null,u:{},stamp:-1};pickFbo=null;pickTex=null;pickDepth=null;pickW=0;pickH=0;pickVao=null;pendingPicks=[];palettesData=new Float32Array(1024);palettesTop=0;paletteTex=null;paletteTexRows=0;lightData=new Float32Array(128);lightCount=0;drawsLast=0;warned=new Set;unRebuild=null;constructor(t,e,s={}){this.renderer=t,this.atlas=e,this.opts=s,this.camera.fov=s.fov??60,this.fog=s.fog===null?null:s.fog??{color:"#0b0e1a",near:25,far:90};let i=s.light??{};this.sun={x:i.x??.4,y:i.y??-.8,z:i.z??-.45,ambient:i.ambient??.35,sky:i.sky??"#ffffff",ground:i.ground??i.sky??"#ffffff"},this.cull=s.cull??!0,s.blobShadows===!1?this.blobs.enabled=!1:typeof s.blobShadows=="object"&&Object.assign(this.blobs,s.blobShadows),this.rebuild(t.gl),this.unRebuild=t.onRebuild(()=>this.rebuild(t.gl))}warnOnce(t,e){this.warned.has(e)||(this.warned.add(e),console.warn(`Phaser AE: ${t} is WebGPU-only \u2014 world.${e}() is inert on the WebGL fallback.`))}box(t={}){let{segs:e=1}=t;return this.mesh(`box:${e}`,()=>Ss(e),t)}sphere(t={}){let{segs:e=28,rings:s=18}=t;return this.mesh(`sphere:${e},${s}`,()=>Ms(e,s),t)}cylinder(t={}){let{segs:e=32,rTop:s=1,rBottom:i=1,open:a=!1,arc:r=1}=t;return this.mesh(`cylinder:${e},${s},${i},${a?1:0},${r}`,()=>Es(e,s,i,a,r),t)}torus(t={}){let{tube:e=.32,segs:s=36,sides:i=18,arc:a=1}=t,r=Math.min(.48,Math.max(.02,e))*.5;return this.mesh(`torus:${e},${s},${i},${a}`,()=>Ps(.5-r,r,s,i,a),t)}torusKnot(t={}){let{p:e=2,q:s=3,segs:i=96,sides:a=10,tube:r=.24}=t;return this.mesh(`torusKnot:${e},${s},${i},${a},${r}`,()=>Is(e,s,i,a,r),t)}roundedBox(t={}){let{r:e=.2,segs:s=7}=t;return this.mesh(`roundedBox:${e},${s}`,()=>zs(e,s),t)}cone(t={}){let{segs:e=32,open:s=!1,arc:i=1}=t;return this.mesh(`cone:${e},${s?1:0},${i}`,()=>As(e,s,i),t)}capsule(t={}){let{segs:e=24,rings:s=8,r:i=.25}=t;return this.mesh(`capsule:${e},${s},${i}`,()=>ks(e,s,i),t)}wedge(t={}){return this.mesh("wedge",_s,t)}plane(t={}){let{segs:e=1}=t;return this.mesh(`plane:${e}`,()=>Rs(e),t)}circle(t={}){let{segs:e=32,arc:s=1}=t;return this.mesh(`circle:${e},${s}`,()=>Fs(e,s),t)}ring(t={}){let{inner:e=.5,segs:s=32,arc:i=1}=t;return this.mesh(`ring:${e},${s},${i}`,()=>Ds(e,s,i),t)}panel(t={}){let{r:e=.35,segs:s=6}=t;return this.mesh(`panel:${e},${s}`,()=>Cs(e,s),t)}disc(t={}){let{fillet:e=.35,segs:s=40,filletSegs:i=6}=t;return this.mesh(`disc:${e},${s},${i}`,()=>Ls(e,s,i),t)}tetrahedron(t={}){let{detail:e=0}=t;return this.mesh(`tetrahedron:${e}`,()=>Lt("tetrahedron",e),t)}octahedron(t={}){let{detail:e=0}=t;return this.mesh(`octahedron:${e}`,()=>Lt("octahedron",e),t)}dodecahedron(t={}){let{detail:e=0}=t;return this.mesh(`dodecahedron:${e}`,()=>Lt("dodecahedron",e),t)}icosahedron(t={}){let{detail:e=0}=t;return this.mesh(`icosahedron:${e}`,()=>Lt("icosahedron",e),t)}lathe(t){let{points:e,segs:s=32,arc:i=1}=t;return this.mesh(`lathe:${s},${i},${JSON.stringify(e)}`,()=>Gs(e,s,i),t)}tube(t){let{path:e,r:s=.16,sides:i=12,closed:a=!1}=t;return this.mesh(`tube:${s},${i},${a?1:0},${JSON.stringify(e)}`,()=>Bs(e,s,i,a),t)}shape(t){let{outline:e}=t;return this.mesh(`shape:${JSON.stringify(e)}`,()=>Vs(e),t)}extrude(t){let{outline:e,bevel:s=0,bevelSegs:i=3}=t;return this.mesh(`extrude:${s},${i},${JSON.stringify(e)}`,()=>Us(e,s,i),t)}custom(t,e,s={}){return this.mesh(t,e,s)}mesh(t,e,s){let i=s.static?t+"|static":t,a=this.geos.get(i);a||(a=this.makeGeo(e()),s.static&&(a.isStatic=!0),this.geos.set(i,a));let r=new ki(s);return a.list.push(r),r}makeGeo(t,e,s,i){let a=this.gl,r=a.createBuffer();return a.bindBuffer(a.ARRAY_BUFFER,r),a.bufferData(a.ARRAY_BUFFER,t,a.STATIC_DRAW),{verts:t,vertCount:t.length/8,list:[],drawCount:0,transCount:0,data:new Float32Array(256*28),vbuf:r,vao:null,inst:new st(a),colorSrc:e,normalSrc:s,mrSrc:i,colorTex:e?this.uploadTex(e,!0):null,normalTex:s?this.uploadTex(s,!1):null,mrTex:i?this.uploadTex(i,!1):null}}modelMesh(t,e,s,i,a,r){let o=this.geos.get(t);o||(o=this.makeGeo(e,s,i,r),this.geos.set(t,o));let n=new ki(a);return o.colorSrc&&(n.texture=-2),o.normalSrc&&(n.normalMap=-2),o.list.push(n),n}paletteAlloc(t){let e=this.palettesTop;if(this.palettesTop+=t,this.palettesTop*16>this.palettesData.length){let s=this.palettesData.length;for(;s<this.palettesTop*16;)s*=2;let i=new Float32Array(s);i.set(this.palettesData),this.palettesData=i,this.paletteTex=null}return e}skinnedMesh(t,e,s,i,a,r){let o=this.geos.get(t);if(!o){let l=this.gl,c=e(),h=l.createBuffer();l.bindBuffer(l.ARRAY_BUFFER,h),l.bufferData(l.ARRAY_BUFFER,c,l.STATIC_DRAW),o={verts:new Float32Array(c),vertCount:c.byteLength/44,list:[],drawCount:0,transCount:0,data:new Float32Array(256*28),vbuf:h,vao:null,inst:new st(l),skinned:!0,rawVerts:c,basesData:new Float32Array(256),basesBuf:null,colorSrc:s,normalSrc:i,mrSrc:a,colorTex:s?this.uploadTex(s,!0):null,normalTex:i?this.uploadTex(i,!1):null,mrTex:a?this.uploadTex(a,!1):null},this.geos.set(t,o)}let n=new ki({blob:!1});return o.colorSrc&&(n.texture=-2),o.normalSrc&&(n.normalMap=-2),n.paletteBase=this.paletteAlloc(r),o.list.push(n),n}async loadObj(t,e={}){let s=await ie(t);if(s.kind!=="obj")throw new Error(`loadObj: ${t} is not an OBJ`);let{data:i,mats:a,imgs:r}=s,o=[];for(let n=0;n<i.groups.length;n++){let l=i.groups[n],c=l.material?a[l.material]:void 0,h=r[n];o.push(this.modelMesh("obj:"+t+"#"+n,l.verts,h,void 0,{x:e.x,y:e.y,z:e.z,w:e.w,h:e.h,d:e.d,yaw:e.yaw,pitch:e.pitch,roll:e.roll,alpha:e.alpha,color:e.color??(h?"#ffffff":c?wt(c.color[0],c.color[1],c.color[2]):void 0),metallic:e.metallic??0,rough:e.rough??.75}))}return new me(o)}async loadGlb(t,e={}){let s=await ie(t);if(s.kind!=="glb")throw new Error(`loadGlb: ${t} is not a GLB`);let{data:i,fit:a,bitmaps:r}=s,o=!!i.rig,n=o?new Uo({x:e.x,y:e.y,z:e.z,yaw:e.yaw,pitch:e.pitch,roll:e.roll}):null,l=o?"glbanim:"+t+"#":"glb:"+t+"#",c=[],h=[],f=[];for(let u=0;u<i.primitives.length;u++){let p=i.primitives[u],d=p.material!=null?i.materials[p.material]:void 0,m=d?.colorImage!=null?r[d.colorImage]:void 0,v=d?.normalImage!=null?r[d.normalImage]:void 0,g=d?.mrImage!=null?r[d.mrImage]:void 0,y=p.skin!=null&&!!p.joints&&!!p.weights&&!!i.rig,T=p.verts,w;if(y&&i.rig){w=this.skinnedMesh(l+u,()=>{let E=T.length/8,z=new ArrayBuffer(E*44),P=new DataView(z),k=a.scale,M=a.center,x=p.joints,S=p.weights;for(let A=0;A<E;A++){let _=A*8,R=A*44;P.setFloat32(R,(T[_]-M[0])*k,!0),P.setFloat32(R+4,(T[_+1]-M[1])*k,!0),P.setFloat32(R+8,(T[_+2]-M[2])*k,!0),P.setFloat32(R+12,T[_+3],!0),P.setFloat32(R+16,T[_+4],!0),P.setFloat32(R+20,T[_+5],!0),P.setFloat32(R+24,T[_+6],!0),P.setFloat32(R+28,T[_+7],!0);for(let C=0;C<4;C++)P.setUint16(R+32+C*2,x[A*4+C],!0);for(let C=0;C<4;C++)P.setUint8(R+40+C,Math.max(0,Math.min(255,Math.round(S[A*4+C]*255))))}return z},m,v,g,i.rig.skins[p.skin].joints.length),Object.assign(w,{alpha:e.alpha??d?.color[3]??1,color:e.color??(d?wt(d.color[0],d.color[1],d.color[2]):"#ffffff"),metallic:e.metallic??d?.metallic??0,rough:e.rough??d?.rough??.8,bump:d?.normalScale??1,parent:n}),c.push(w),h.push({mesh:w,skin:p.skin,palette:new Float32Array(i.rig.skins[p.skin].joints.length*16)});continue}w=this.modelMesh(l+u,T,m,v,{x:o?0:e.x,y:o?0:e.y,z:o?0:e.z,w:o?1:e.w,h:o?1:e.h,d:o?1:e.d,yaw:o?0:e.yaw,pitch:o?0:e.pitch,roll:o?0:e.roll,alpha:e.alpha??d?.color[3],color:e.color??(d?wt(d.color[0],d.color[1],d.color[2]):"#ffffff"),metallic:e.metallic??d?.metallic??0,rough:e.rough??d?.rough??.8,bump:d?.normalScale??1,parent:n},g),c.push(w),!p.baked&&i.rig&&f.push({mesh:w,node:p.node})}if(o&&i.rig&&n){let u=new Qs(c,i.rig,n,h,f,a);return(e.w!=null||e.h!=null||e.d!=null)&&(u.size=e.w??e.h??e.d??1),this.animated.push(u),u}return new me(c)}terrain(t={}){let e=new ei(t),s=Ce[t.surface??"grass"]??Ce.grass,i=t.colormapRes??1024,a=ii(e,t.bands??s.bands,i,e.seed,t.groundDetail??0),r=document.createElement("canvas");r.width=r.height=i,r.getContext("2d").putImageData(new ImageData(a,i,i),0,0);let o=this.uploadTex(r,!0),n=ai(e.res,t.chunks),l=t.static??!0,c=this.terrainSeq++,h=[],f=[];for(let d=0;d<n;d++)for(let m=0;m<n;m++){let v=si(e,m,d,n,i),g=`terrain:${c}:${m},${d}`,y=this.mesh(g,()=>v.verts,{x:v.x,y:v.y,z:v.z,w:v.w,h:v.h,d:v.d,color:"#ffffff",rough:s.rough,static:l,blob:!1});y.texture=-2;let T=l?g+"|static":g,w=this.geos.get(T);w.colorTex=o,w.noPick=!0,h.push(y),f.push(T)}let u={canvas:r,keys:f,tex:o};this.terrainRecs.push(u);let p=new oi(e,h,()=>{for(let g of f)this.geos.delete(g);let d=this.terrainRecs.indexOf(u);d>=0&&this.terrainRecs.splice(d,1);let m=this.terrains.indexOf(p);m>=0&&this.terrains.splice(m,1);let v=this.deformRecs.findIndex(g=>g.keys===f);v>=0&&this.deformRecs.splice(v,1);for(let g=this.grassFields.length-1;g>=0;g--)this.grassFields[g].terrain===p&&(this.grassFields[g].grass.destroy(),this.grassFields.splice(g,1))},(d,m)=>{let v=t.surface??"grass",g={snow:"#aecbe8",sand:"#8a6f4f",grass:"#5d4a33",rock:"#48423a"}[v]??"#5d4a33",y=B(m.under??g),T={snow:"#eef4fb",sand:"#d8bd88",grass:"#6f8a52",rock:"#8a8276"}[v]??"#eef4fb",w=B(m.albedo??T);this.gl;let E={map:d,keys:f,field:e,under:[y[0],y[1],y[2]],rim:m.rim??1.6,sparkle:m.sparkle??(v==="snow"?.6:0),albedo:[w[0],w[1],w[2]],rough:s.rough,berm:d.maxDepth*.3,patchWin:m.patch??240,cells:Math.max(2,Math.round(m.cells??288)),tex:null,du:new Float32Array(16),pu:new Float32Array(20)};this.ensureDeformGpu(E),d.thickness>0&&(E.patchVerts=ri(E.cells),E.patchVertCount=E.patchVerts.length/8),this.deformRecs.push(E);for(let z of f){let P=this.geos.get(z);P&&(P.deform=E)}},d=>{let m=new du(this.gl,{heights:e.heights,res:e.res,size:e.size},{pixels:a,res:i},d);return this.grassFields.push({terrain:p,grass:m}),m});return this.terrains.push(p),p}ensureDeformGpu(t){let e=this.gl;if(t.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.tex),e.texImage2D(e.TEXTURE_2D,0,e.R32F,t.map.res,t.map.res,0,e.RED,e.FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t.map.fullDirty=!0,t.map.thickness>0){let s=t.field.res+1;t.baseTex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.baseTex),e.texImage2D(e.TEXTURE_2D,0,e.R32F,s,s,0,e.RED,e.FLOAT,t.field.heights),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),t.baseDim=s,t.patchVerts&&(t.patchVbuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,t.patchVbuf),e.bufferData(e.ARRAY_BUFFER,t.patchVerts,e.STATIC_DRAW))}}syncDeforms(){let t=this.gl;for(let e of this.deformRecs){let s=e.map;if(t.bindTexture(t.TEXTURE_2D,e.tex),t.pixelStorei(t.UNPACK_ALIGNMENT,4),s.fullDirty)t.texSubImage2D(t.TEXTURE_2D,0,0,0,s.res,s.res,t.RED,t.FLOAT,s.data);else if(s.dirtyX1>s.dirtyX0&&s.dirtyZ1>s.dirtyZ0){let a=s.dirtyX1-s.dirtyX0,r=s.dirtyZ1-s.dirtyZ0,o=new Float32Array(a*r);for(let n=0;n<r;n++){let l=(s.dirtyZ0+n)*s.res+s.dirtyX0;o.set(s.data.subarray(l,l+a),n*a)}t.texSubImage2D(t.TEXTURE_2D,0,s.dirtyX0,s.dirtyZ0,a,r,t.RED,t.FLOAT,o)}s.clearDirty();let i=e.patchVbuf?e.patchWin*.5*.92:0;e.du.set([s.cx,s.cz,1/s.window,s.res,e.under[0],e.under[1],e.under[2],e.rim,e.sparkle,s.maxDepth,s.texel,s.sink,s.patchCx,s.patchCz,i,i>0?1:0]),e.patchVbuf&&e.pu&&e.pu.set([s.patchCx,s.patchCz,e.patchWin,e.cells,s.cx,s.cz,1/s.window,s.res,e.field.size,e.field.res,i,s.maxDepth,e.under[0],e.under[1],e.under[2],e.sparkle,e.rough,e.berm,0,s.sink])}}drawDeformPatches(t){let e=this.gl;if(this.patchProg.p)for(let s of this.deformRecs){if(!s.patchVbuf||!s.pu)continue;this.useProg(this.patchProg,t);let i=this.patchProg.u;i.uPU&&e.uniform4fv(i.uPU,s.pu);let a=this.geos.get(s.keys[0])?.colorTex??this.whiteTex;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,s.baseTex??null),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,s.tex),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,a),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,this.envTex??this.whiteTex),e.activeTexture(e.TEXTURE4),e.bindTexture(e.TEXTURE_2D,this.shadowTex??this.shadowDummy),s.patchVao||(s.patchVao=e.createVertexArray()),e.bindVertexArray(s.patchVao),e.bindBuffer(e.ARRAY_BUFFER,s.patchVbuf),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,32,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,32,12),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,2,e.FLOAT,!1,32,24),e.drawArrays(e.TRIANGLES,0,s.patchVertCount),e.bindVertexArray(null),this.drawsLast++}}billboard(t){let e=new pu(t);return this.bills.push(e),e}blobShadow(t={}){let e=new mu(t);return this.blobShadowsList.push(e),e}group(t={}){return new Uo(t)}lookAt(t,e,s,i){let a=we(t.x,t.y,t.z,e,s,i);t.yaw=a.yaw,t.pitch=a.pitch}light(t={}){let e=new ni(t);return this.lightsList.push(e),t.beam&&(t.type??"point")==="spot"&&this.beams.push({light:e,opts:t.beam===!0?{}:t.beam}),e}lights3d=(t=>({get count(){return t.lightsList.filter(e=>!e.dead).length},get activeCount(){return t.lightCount},light:(e={})=>t.light(e)}))(this);setSun(t,e,s,i){this.envCustom||(this.envDirty=!0),this.sun.x=t,this.sun.y=e,this.sun.z=s,i!=null&&(this.sun.ambient=i)}setAmbient(t,e,s){this.envCustom||(this.envDirty=!0),this.sun.ambient=t,e!=null&&(this.sun.sky=e),s!=null?this.sun.ground=s:e!=null&&(this.sun.ground=e)}sky(t={}){return this.skyHandle=new li(t),this.skyHandle}orbit(t={}){if(!this.canvasEl)throw new Error("orbit(): no canvas \u2014 create the world via game.world3d()");return this.rig?.detach(),this.rig=new Zs(this,this.canvasEl,t),this.rig}follow(t,e={}){if(!t){this.followCfg=null;return}this.followCfg={target:t,offset:{x:e.offset?.x??0,y:e.offset?.y??10,z:e.offset?.z??14},look:{x:e.look?.x??0,y:e.look?.y??1.5,z:e.look?.z??0},ease:e.ease??3};let s=this.followCfg;this.camera.x=t.x+s.offset.x,this.camera.y=t.y+s.offset.y,this.camera.z=t.z+s.offset.z,this.camera.tx=t.x+s.look.x,this.camera.ty=t.y+s.look.y,this.camera.tz=t.z+s.look.z}burst(t,e,s,i,a={}){this.fx.burst(ce(t),e,s,i,a)}surface(t){for(let[,e]of this.geos){if(!e.list.includes(t))continue;if(!e.skinned)return new _e(e.verts);let s=Math.floor(e.verts.length/11),i=new Float32Array(s*8);for(let a=0;a<s;a++)for(let r=0;r<8;r++)i[a*8+r]=e.verts[a*11+r];return new _e(i)}throw new Error("world.surface(): mesh not found in any bucket")}screenRay(t){if(!this.curVp||!this.canvasEl)return null;let e=this.canvasEl.getBoundingClientRect();if(!e.width||!e.height)return null;let s=(t.clientX-e.left)/e.width*2-1,i=1-(t.clientY-e.top)/e.height*2;this.curInvVp||(this.curInvVp=qt(this.curVp));let a=xs(this.curInvVp,s,i);return{...a,ground:(r=0)=>bs(a.origin,a.dir,r)}}async pick(t,e={}){if(this.pickProg.p)return this.pickGpu(t,e.occlude!==!1);let s=this.screenRay(t);if(!s)return null;let i=e.occlude!==!1,a=1/0,r=null;for(let[,n]of this.geos){if(n.skinned||n.noPick)continue;let l=!1;for(let h of n.list)if(!h.dead&&h.inputEnabled){l=!0;break}if(!l&&!i)continue;let c=n.bounds??=yp(n.verts);for(let h of n.list){if(h.dead||!h.inputEnabled&&!i)continue;let f=h.x,u=h.y,p=h.z,d=h.yaw,m=h.pitch,v=h.roll,g=h.w,y=h.h,T=h.d;if(h.parent){let E=ee(h.x,h.y,h.z,h.yaw,h.pitch,h.roll,h.parent);f=E.x,u=E.y,p=E.z,d=E.yaw,m=E.pitch,v=E.roll,g=h.w*E.scale,y=h.h*E.scale,T=h.d*E.scale}let w=mr(s.origin,s.dir,{x:f,y:u,z:p},{x:g,y,z:T},d,m,v,c??void 0);w!=null&&w<a&&(a=w,r=h)}}if(!r||!r.inputEnabled)return null;let o=vh.get(r);return o==null&&(o=vp++,vh.set(r,o)),{mesh:r,id:o}}project(t,e,s){if(!this.curVp||!this.canvasEl)return null;let i=this.canvasEl.getBoundingClientRect(),a=gs(this.curVp,{x:t,y:e,z:s});return{x:(a.x*.5+.5)*i.width,y:(.5-a.y*.5)*i.height,depth:a.z,visible:Math.abs(a.x)<=1&&Math.abs(a.y)<=1&&a.z>0&&a.z<1}}pickGpu(t,e){let s=this.gl,i=this.canvasEl;if(!this.curVp||!i||!i.width||!i.height)return Promise.resolve(null);let a=i.getBoundingClientRect();if(!a.width||!a.height)return Promise.resolve(null);let r=i.width,o=i.height,n=Math.max(0,Math.min(r-1,Math.round((t.clientX-a.left)/a.width*r))),l=Math.max(0,Math.min(o-1,Math.round((t.clientY-a.top)/a.height*o))),c=o-1-l;if(this.ensurePickTarget(r,o),!this.pickFbo)return Promise.resolve(null);s.bindFramebuffer(s.FRAMEBUFFER,this.pickFbo),s.viewport(0,0,r,o),s.enable(s.SCISSOR_TEST),s.scissor(n,c,1,1),s.disable(s.BLEND),s.enable(s.DEPTH_TEST),s.depthFunc(s.LEQUAL),s.depthMask(!0),s.enable(s.CULL_FACE),s.frontFace(s.CCW),s.cullFace(s.BACK),s.clearColor(0,0,0,0),s.clearDepth(1),s.clear(s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT),s.useProgram(this.pickProg.p);let h=this.pickProg.u;h.uViewProj&&s.uniformMatrix4fv(h.uViewProj,!1,this.curVp),h.uOcclude&&s.uniform1f(h.uOcclude,e?1:0),this.pickVao||(this.pickVao=s.createVertexArray()),s.bindVertexArray(this.pickVao);let f=[],u=0,p=new Float32Array(256),d=(g,y,T,w)=>{let E=!1;for(let P=0;P<T;P++)if(w[P]?.inputEnabled){E=!0;break}if(!E&&!e)return;let z=p.length>=T?p:new Float32Array(T);for(let P=0;P<T;P++)z[P]=w[P]?.inputEnabled?1:0;h.uBase&&s.uniform1f(h.uBase,u),s.bindBuffer(s.ARRAY_BUFFER,g.vbuf),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,32,0),g.pickFlagsBuf??=s.createBuffer(),s.bindBuffer(s.ARRAY_BUFFER,g.pickFlagsBuf),s.bufferData(s.ARRAY_BUFFER,z.subarray(0,T),s.DYNAMIC_DRAW),s.enableVertexAttribArray(5),s.vertexAttribPointer(5,1,s.FLOAT,!1,4,0),s.vertexAttribDivisor(5,1),g.inst.upload(y,T*28),at(s,8,7),s.drawArraysInstanced(s.TRIANGLES,0,g.vertCount,T),f.push({base:u,count:T,map:w.slice(0,T)}),u+=T};for(let[,g]of this.geos)g.skinned||g.deform||(g.drawCount&&g.packMap&&d(g,g.data,g.drawCount,g.packMap),g.transCount&&g.transData&&g.transMap&&d(g,g.transData,g.transCount,g.transMap));if(s.bindVertexArray(null),!f.length)return s.disable(s.SCISSOR_TEST),s.bindFramebuffer(s.FRAMEBUFFER,null),Promise.resolve(null);let m=s.createBuffer();s.bindBuffer(s.PIXEL_PACK_BUFFER,m),s.bufferData(s.PIXEL_PACK_BUFFER,4,s.STREAM_READ),s.readPixels(n,c,1,1,s.RGBA,s.UNSIGNED_BYTE,0),s.bindBuffer(s.PIXEL_PACK_BUFFER,null),s.disable(s.SCISSOR_TEST),s.bindFramebuffer(s.FRAMEBUFFER,null);let v=s.fenceSync(s.SYNC_GPU_COMMANDS_COMPLETE,0);return v?(s.flush(),new Promise(g=>{this.pendingPicks.push({sync:v,buf:m,spans:f,resolve:g})})):(s.deleteBuffer(m),Promise.resolve(null))}pollPicks(){let t=this.gl;for(let e=this.pendingPicks.length-1;e>=0;e--){let s=this.pendingPicks[e],i=t.clientWaitSync(s.sync,0,0);if(i===t.TIMEOUT_EXPIRED)continue;this.pendingPicks.splice(e,1);let a=null;if(i===t.ALREADY_SIGNALED||i===t.CONDITION_SATISFIED){let r=new Uint8Array(4);t.bindBuffer(t.PIXEL_PACK_BUFFER,s.buf),t.getBufferSubData(t.PIXEL_PACK_BUFFER,0,r),t.bindBuffer(t.PIXEL_PACK_BUFFER,null);let o=r[0]+r[1]*256+r[2]*65536;if(o>0){let n=o-1;for(let l of s.spans)if(n>=l.base&&n<l.base+l.count){let c=l.map[n-l.base];c&&(a={mesh:c,id:n});break}}}t.deleteSync(s.sync),t.deleteBuffer(s.buf),s.resolve(a)}}ensurePickTarget(t,e){let s=this.gl;this.pickFbo&&this.pickW===t&&this.pickH===e||(this.pickTex&&s.deleteTexture(this.pickTex),this.pickDepth&&s.deleteRenderbuffer(this.pickDepth),this.pickFbo&&s.deleteFramebuffer(this.pickFbo),this.pickTex=s.createTexture(),s.bindTexture(s.TEXTURE_2D,this.pickTex),s.texStorage2D(s.TEXTURE_2D,1,s.RGBA8,t,e),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.NEAREST),this.pickDepth=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,this.pickDepth),s.renderbufferStorage(s.RENDERBUFFER,s.DEPTH_COMPONENT24,t,e),this.pickFbo=s.createFramebuffer(),s.bindFramebuffer(s.FRAMEBUFFER,this.pickFbo),s.framebufferTexture2D(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,this.pickTex,0),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.RENDERBUFFER,this.pickDepth),s.bindFramebuffer(s.FRAMEBUFFER,null),this.pickW=t,this.pickH=e)}tick(t){if(this.lastDt=t,this.rig?.update(t),this.followCfg){let e=this.followCfg,s=this.camera,i=Math.min(1,e.ease*t);s.x+=(e.target.x+e.offset.x-s.x)*i,s.y+=(e.target.y+e.offset.y-s.y)*i,s.z+=(e.target.z+e.offset.z-s.z)*i,s.tx+=(e.target.x+e.look.x-s.tx)*i,s.ty+=(e.target.y+e.look.y-s.ty)*i,s.tz+=(e.target.z+e.look.z-s.tz)*i}if(this.time+=t,this.skyHandle){let e=this.skyHandle,s=e.tick(t);if(this.skyStateNow=s,e.drive){let i=Math.min(1,Math.max(0,e.storm)),a=Math.abs(s.sunDir[0]-this.envSunX)+Math.abs(s.sunDir[1]-this.envSunY)+Math.abs(s.sunDir[2]-this.envSunZ);!this.envCustom&&a>.02&&(this.envDirty=!0),this.sun.x=s.sunDir[0],this.sun.y=s.sunDir[1],this.sun.z=s.sunDir[2],this.sun.ambient=s.ambient*(1-.25*i),this.sun.sky=wt(s.ambSky[0],s.ambSky[1],s.ambSky[2]),this.sun.ground=wt(s.ambGround[0],s.ambGround[1],s.ambGround[2]);let r=s.sunI*(1-.65*i);if(this.sunColData=[s.sunColor[0],s.sunColor[1],s.sunColor[2],r],this.fog){let o=1-.3*i;this.fog.color=wt(s.fog[0]*o,s.fog[1]*o,s.fog[2]*o)}}}this.animated=this.animated.filter(e=>!e.parts[0]?.dead);for(let e of this.animated)e.update(t);for(let e of this.terrains)e.stepCarvers(t);for(let e=this.trails.length-1;e>=0;e--)this.trails[e].update(t)||this.trails.splice(e,1);if(this.cpuEmitters.length){this.cpuEmitters=this.cpuEmitters.filter(e=>!e.handle.dead);for(let e of this.cpuEmitters)Object.assign(e.stream,e.mapOpts()),e.stream.rate=Math.min(e.handle.rate,400),e.handle.alive=this.fx.count}this.fx.update(t),this.weatherPools=this.weatherPools.filter(e=>!e.handle.dead);for(let e of this.weatherPools){let s=e.handle;if(s.rate>0&&e.count<e.cap){let o=Math.min(e.cap-e.count,Math.ceil(s.rate*t));for(;o-- >0;)this.weatherSpawn(e,e.count++)}let i=e.accel[0]*t,a=e.accel[1]*t,r=e.accel[2]*t;for(let o=0;o<e.count;o++){let n=o*3;e.vel[n]+=i,e.vel[n+1]+=a,e.vel[n+2]+=r,e.pos[n]+=e.vel[n]*t,e.pos[n+1]+=e.vel[n+1]*t,e.pos[n+2]+=e.vel[n+2]*t;let l=e.pos[n]-s.x;l>e.hw?e.pos[n]-=2*e.hw:l<-e.hw&&(e.pos[n]+=2*e.hw);let c=e.pos[n+1]-s.y;c>e.hh?e.pos[n+1]-=2*e.hh:c<-e.hh&&(e.pos[n+1]+=2*e.hh);let h=e.pos[n+2]-s.z;h>e.hd?e.pos[n+2]-=2*e.hd:h<-e.hd&&(e.pos[n+2]+=2*e.hd)}s.alive=e.count}this.agents3d?.tick(t),this.updateAgentGizmos(),this.pendingPicks.length&&this.pollPicks()}updateAgentGizmos(){let t=this.agents3d;if(!t||!t.debug){if(this.agentGizmos)for(let n of Object.values(this.agentGizmos))n.segs.length=0;return}let e=this.agentGizmos??={vel:this.lines([],{color:"#66ff88",width:2}),force:this.lines([],{color:"#ffaa33",width:2}),feeler:this.lines([],{color:"#5cf0ff",width:1.5}),field:this.lines([],{color:"#ff55cc",width:1.5}),path:this.lines([],{color:"#b088ff",width:2})},s=e.vel.segs,i=e.force.segs,a=e.feeler.segs,r=e.field.segs,o=e.path.segs;s.length=0,i.length=0,a.length=0,r.length=0,o.length=0;for(let n of t.agents){let l=n.pos,c=n.speed;s.push([l.x,l.y,l.z,l.x+n.vel.x*.3,l.y+n.vel.y*.3,l.z+n.vel.z*.3]),i.push([l.x,l.y,l.z,l.x+n.force.x*.04,l.y+n.force.y*.04,l.z+n.force.z*.04]);let h=n.behaviors.find(u=>u.kind==="avoid");if(h&&c>.1){let u=(h.lookAhead??2)*(.5+.5*c/Math.max(n.maxSpeed,.001));a.push([l.x,l.y,l.z,l.x+n.vel.x/c*u,l.y+n.vel.y/c*u,l.z+n.vel.z/c*u])}let f=n.navPath;if(f)for(let u=0;u<f.length-1;u++)o.push([f[u].x,f[u].y+.4,f[u].z,f[u+1].x,f[u+1].y+.4,f[u+1].z])}for(let n of t.fields){let l=n.at(),c=n.radius,h=24;for(let f=0;f<h;f++){let u=f/h*Math.PI*2,p=(f+1)/h*Math.PI*2;r.push([l.x+Math.cos(u)*c,l.y,l.z+Math.sin(u)*c,l.x+Math.cos(p)*c,l.y,l.z+Math.sin(p)*c])}}}get counts(){let t=0,e=0,s=0;for(let i of this.geos.values())i.isStatic?s+=i.list.length:t+=i.list.length,e+=i.drawCount+i.transCount;return{meshes:t,drawn:e,culled:t+s-e,staticMeshes:s,billboards:this.bills.length,blobs:this.blobCount,lines:this.linesLast,wisps:this.wisps.length,trails:this.trails.length,particles:this.fx.count,gpuParticles:0,waters:this.waters.length,draws:this.drawsLast}}render(t,e,s){let i=this.gl;if(!this.meshProg.p)return;this.frameStamp++,this.drawsLast=0;let a=this.camera,r={x:a.x,y:a.y,z:a.z},o=Te(r,{x:a.tx,y:a.ty,z:a.tz}),n=.1,l=this.uwSavedFog!==void 0?this.uwSavedFog:this.fog,c=l?l.far*2:500,h=t/Math.max(1,e),f=ms(a.fov,h,n,c),u=Se(f,o);this.curVp=u,this.curInvVp=null,this.curProj=f,this.curNear=n,this.curFar=c;let p=ys(o),d=Math.hypot(this.sun.x,this.sun.y,this.sun.z)||1,m=null;if(this.shadowOpts&&this.shadowTex){let M=this.shadowOpts,x={x:this.sun.x/d,y:this.sun.y/d,z:this.sun.z/d},S={x:a.tx,y:a.ty,z:a.tz},A=Te({x:S.x-x.x*M.size*2,y:S.y-x.y*M.size*2,z:S.z-x.z*M.size*2},S,Math.abs(x.y)>.99?{x:0,y:0,z:1}:{x:0,y:1,z:0});m=Se(vs(-M.size,M.size,-M.size,M.size,.1,M.size*4),A)}let v=this.cull?ue(u):null,g=this.cull&&m?ue(m):null;{let M=r.x-this.sun.x/d*1e3,x=r.y-this.sun.y/d*1e3,S=r.z-this.sun.z/d*1e3,A=u[3]*M+u[7]*x+u[11]*S+u[15];if(A>.001){let _=(u[0]*M+u[4]*x+u[8]*S+u[12])/A,R=(u[1]*M+u[5]*x+u[9]*S+u[13])/A,C=F=>Math.min(1,Math.max(0,(1.25-Math.abs(F))/.4)),D=this.sunColData[3]*C(_)*C(R);this.sunScreenCache=D>.002?{x:_*.5+.5,y:.5-R*.5,ndcX:_,ndcY:R,intensity:D,color:[this.sunColData[0],this.sunColData[1],this.sunColData[2]]}:null}else this.sunScreenCache=null}this.lightsList=this.lightsList.filter(M=>!M.dead),this.lightsList.length>8&&!this.warned.has("lights8")&&(this.warned.add("lights8"),console.warn("Phaser AE: the WebGL fallback shades at most 8 3D lights \u2014 extra lights are ignored.")),this.lightCount=Math.min(this.lightsList.length,8);for(let M=0;M<this.lightCount;M++){let x=this.lightsList[M],S=M*16,A=B(x.color),_=this.lightData;_[S]=x.x,_[S+1]=x.y,_[S+2]=x.z,_[S+3]=Math.max(x.radius,.001),_[S+4]=A[0]*x.intensity,_[S+5]=A[1]*x.intensity,_[S+6]=A[2]*x.intensity,_[S+7]=x.type==="spot"?1:0;let R=Math.hypot(x.dir.x,x.dir.y,x.dir.z)||1;_[S+8]=x.dir.x/R,_[S+9]=x.dir.y/R,_[S+10]=x.dir.z/R,_[S+11]=Math.cos(x.cone.outer),_[S+12]=Math.cos(x.cone.inner),_[S+13]=0,_[S+14]=0,_[S+15]=0}if(this.palettesTop>0){for(let M of this.animated)M.writePalettes(this.palettesData);this.uploadPalettes()}this.blobCount=0;let y=this.blobs.enabled;for(let[,M]of this.geos){if(M.list=M.list.filter(S=>!S.dead),M.drawCount=0,M.transCount=0,!M.list.length)continue;if(M.list.length*28>M.data.length){let S=M.data.length;for(;S<M.list.length*28;)S*=2;M.data=new Float32Array(S)}let x=0;for(let S of M.list){let A,_,R,C,D,F,G,W,X;if(S.parent){let U=ee(S.x,S.y,S.z,S.yaw,S.pitch,S.roll,S.parent);A=U.x,_=U.y,R=U.z,C=U.yaw,D=U.pitch,F=U.roll,G=S.w*U.scale,W=S.h*U.scale,X=S.d*U.scale}else A=S.x,_=S.y,R=S.z,C=S.yaw,D=S.pitch,F=S.roll,G=S.w,W=S.h,X=S.d;if(v){let U=.55*Math.hypot(G,W,X);if(!se(v,A,_,R,U)&&!(g&&se(g,A,_,R,U)))continue}if(y&&S.blob!==!1){let U=Fa(G,X,_-W*.5-this.blobs.ground,this.blobs,S.blob===!0);U&&this.pushBlob(A,R,U.rx,U.rz,C,U.alpha)}if(M.skinned&&M.basesData&&M.drawCount>=M.basesData.length){let U=new Float32Array(M.basesData.length*2);U.set(M.basesData),M.basesData=U}let I=M.data,L;if(S.alpha<1&&!M.skinned){let U=M.list.length*28;(!M.transData||M.transData.length<U)&&(M.transData=new Float32Array(U)),I=M.transData,L=x++*28,(M.transMap??=[])[x-1]=S}else M.skinned&&M.basesData&&(M.basesData[M.drawCount]=S.paletteBase),L=M.drawCount++*28,(M.packMap??=[])[M.drawCount-1]=S;let V=B(S.color);I[L]=A,I[L+1]=_,I[L+2]=R,I[L+3]=C,I[L+4]=G,I[L+5]=W,I[L+6]=X,I[L+7]=D,I[L+8]=V[0],I[L+9]=V[1],I[L+10]=V[2],I[L+11]=S.alpha*V[3],I[L+12]=F;let Q=typeof S.tile=="number"?{x:S.tile,y:S.tile}:S.tile;if(I[L+13]=S.grain,I[L+14]=Q.x??1,I[L+15]=Q.y??1,S.texture===-2)I[L+16]=0,I[L+17]=0,I[L+18]=1,I[L+19]=1;else{let U=this.atlas.frames[S.texture>=0?S.texture:0];U?(I[L+16]=U.u0,I[L+17]=U.v0,I[L+18]=U.u1,I[L+19]=U.v1):(I[L+16]=0,I[L+17]=0,I[L+18]=0,I[L+19]=0)}let ot=!1;if(S.normalMap===-2)I[L+20]=0,I[L+21]=0,I[L+22]=1,I[L+23]=1,ot=!0;else{let U=S.normalMap>=0?this.atlas.frames[S.normalMap]:void 0;U?(I[L+20]=U.u0,I[L+21]=U.v0,I[L+22]=U.u1,I[L+23]=U.v1,ot=!0):(I[L+20]=0,I[L+21]=0,I[L+22]=0,I[L+23]=0)}I[L+24]=ot?S.bump:0,I[L+25]=S.metallic,I[L+26]=S.rough??1-Math.min(1,Math.max(0,S.gloss))*.85,I[L+27]=S.emissive}M.transCount=x}if(this.bills=this.bills.filter(M=>!M.dead),this.bbCount=this.bills.length,this.bbCount*16>this.bbData.length){let M=this.bbData.length;for(;M<this.bbCount*16;)M*=2;this.bbData=new Float32Array(M)}if(this.bills.forEach((M,x)=>{if(y){let C=Fa(M.w*.7,M.w*.7,M.y-this.blobs.ground,this.blobs);C&&this.pushBlob(M.x,M.z,C.rx,C.rz,0,C.alpha)}let S=x*16,A=this.atlas.frames[M.frame],_=M.tint?B(M.tint):[1,1,1,1],R=this.bbData;R[S]=M.x,R[S+1]=M.y,R[S+2]=M.z,R[S+3]=M.flipX?1:0,R[S+4]=M.w,R[S+5]=M.h,R[S+6]=0,R[S+7]=0,R[S+8]=_[0],R[S+9]=_[1],R[S+10]=_[2],R[S+11]=_[3],A?(R[S+12]=A.u0,R[S+13]=A.v0,R[S+14]=A.u1,R[S+15]=A.v1):(R[S+12]=0,R[S+13]=0,R[S+14]=0,R[S+15]=0)}),this.blobShadowsList=this.blobShadowsList.filter(M=>!M.dead),y)for(let M of this.blobShadowsList){let x=M.x,S=M.z,A=M.y,_=M.yaw,R=M.w,C=M.d;if(M.parent){let G=ee(M.x,M.y,M.z,M.yaw,0,0,M.parent);x=G.x,A=G.y,S=G.z,_=G.yaw,R=M.w*G.scale,C=M.d*G.scale}let D=M.alpha==null?this.blobs:{...this.blobs,alpha:M.alpha},F=Fa(R,C,A-this.blobs.ground,D,!0);F&&this.pushBlob(x,S,F.rx,F.rz,_,F.alpha)}let T=this.fog?B(this.fog.color):[0,0,0,0];this.envDirty&&typeof document<"u"&&this.uploadEnv();let w=B(this.sun.sky),E=B(this.sun.ground),z=this.shadowOpts,P={shadowVP:m??this.idMat,shadow:[m?1:0,z?.bias??3e-4,z?1/z.res:0,z?2*z.size/z.res*1.5:0],vp:u,camPos:[r.x,r.y,r.z,0],fogColor:[T[0],T[1],T[2],this.sun.ambient],params:[this.fog?.near??0,this.fog?.far??1,this.fog?1:0,this.time],lightDir:[this.sun.x/d,this.sun.y/d,this.sun.z/d,0],right:[p.right.x,p.right.y,p.right.z,0],up:[p.up.x,p.up.y,p.up.z,0],ambSky:[w[0],w[1],w[2],this.envStrength],ambGround:[E[0],E[1],E[2],0],sunCol:this.sunColData,uwC:this.underwater3d?.causticActive&&this.underwater3d.water?[1,this.underwater3d.water.levelNow(),this.underwater3d.caustics.scale,this.underwater3d.causticSpeedNow]:[0,0,1,1],uwC2:this.underwater3d?.causticActive&&this.underwater3d.water?[this.underwater3d.causticStrengthNow,this.underwater3d.caustics.maxDepth,this.underwater3d.caustics.rgbSplit,this.underwater3d.sunSigma[1]]:[1,20,0,.05]};if(this.underwater3d&&this.uwLayer&&!this.underwater3d.dead){let M=this.underwater3d,x=M.water&&!M.water.dead?M.water:this.waters.find(_=>_.kind==="grid"&&!_.dead)??null;M.water=x;let S=this.skyHandle?Math.min(1,Math.max(0,this.skyHandle.storm)):0,A=this.sunColData[3]??1;x?(x.timeNow=this.time,M.tick(r.x,r.y,r.z,x.heightAt(r.x,r.z),S,A)):M.tick(r.x,r.y,r.z,-1e9,S,A),M.submerged?(this.uwSavedFog===void 0&&(this.uwSavedFog=this.fog),this.fog=M.fogNow):this.uwSavedFog!==void 0&&(this.fog=this.uwSavedFog,this.uwSavedFog=void 0),this.uwLayer.pack(M,u,r,this.sun,A,this.time,S)}this.waters=this.waters.filter(M=>!M.dead),this.waterLayer&&this.waters.length&&this.waterLayer.foamPass(this.waters,r.x,r.z,this.lastDt,s?.fbo??null,t,e),this.deformRecs.length&&this.syncDeforms(),m&&this.drawShadowPass(m,s??null,t,e),i.enable(i.DEPTH_TEST),i.depthFunc(i.LEQUAL),i.depthMask(!0),i.disable(i.BLEND),i.enable(i.CULL_FACE),i.frontFace(i.CCW),i.cullFace(i.BACK);for(let[,M]of this.geos)M.drawCount&&this.drawMeshBucket(M,!1,P);this.ghostParts.length&&this.drawGhosts(P),this.deformRecs.length&&this.drawDeformPatches(P),this.voxelLayer&&(this.drawsLast+=this.voxelLayer.render(P));for(let M of this.grassFields)M.grass.dead||(M.grass.spawn(r.x,r.y,r.z,v),this.drawsLast+=M.grass.draw(P));i.disable(i.CULL_FACE),this.bbCount&&this.drawBillboards(P),this.skyHandle&&this.drawSky(t,e,h,p),s&&(this.ssaoEnabled||this.raysEnabled||this.waters.length||this.beams.length)&&this.blitDepthCopy(s);let k=(this.flareOn??this.skyHandle?.flare??!1)&&!!this.sunScreenCache;if(k&&this.probeSunOcclusion(t,e),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.depthMask(!1),this.blobCount&&this.drawBlobs(P),this.waterLayer&&this.waters.length){let M=this.curFar/(this.curNear-this.curFar),x=this.curNear*this.curFar/(this.curNear-this.curFar);this.drawsLast+=this.waterLayer.draw(this.waters,P,this.lightData,this.lightCount,this.envTex,this.depthCopyTex,this.whiteTex,this.time,M,x,t,e)}i.enable(i.CULL_FACE);for(let[,M]of this.geos)M.transCount&&this.drawMeshBucket(M,!0,P);i.disable(i.CULL_FACE),this.beams=this.beams.filter(M=>!M.light.dead),this.beams.length&&this.drawBeams(P,n,c),this.vecShapes.length&&this.drawLines(P,t,e),this.trails.length&&this.drawTrails(P),this.drawFx(P),this.wisps=this.wisps.filter(M=>!M.dead),this.wisps.length&&this.drawWisps(P),k&&this.drawFlare(t,e),s&&this.ssaoEnabled&&this.runSsao(s,f,t,e),s&&this.uwLayer?.active&&(this.uwLayer.renderShafts(this.depthCopyTex,t,e,s.fbo),this.drawsLast+=this.uwLayer.composite(this.depthCopyTex)),s&&this.raysEnabled&&this.runRays(s,t,e),i.depthMask(!0),i.disable(i.BLEND),i.frontFace(i.CCW),i.bindVertexArray(null)}useProg(t,e){let s=this.gl;if(s.useProgram(t.p),t.stamp===this.frameStamp)return;t.stamp=this.frameStamp;let i=t.u;i.uViewProj&&s.uniformMatrix4fv(i.uViewProj,!1,e.vp),i.uCamPos&&s.uniform4fv(i.uCamPos,e.camPos),i.uFogColor&&s.uniform4fv(i.uFogColor,e.fogColor),i.uParams&&s.uniform4fv(i.uParams,e.params),i.uLightDir&&s.uniform4fv(i.uLightDir,e.lightDir),i.uRight&&s.uniform4fv(i.uRight,e.right),i.uUp&&s.uniform4fv(i.uUp,e.up),i.uAmbSky&&s.uniform4fv(i.uAmbSky,e.ambSky),i.uEnvMips&&s.uniform1f(i.uEnvMips,this.envMips),i.uAmbGround&&s.uniform4fv(i.uAmbGround,e.ambGround),i.uSunCol&&s.uniform4fv(i.uSunCol,e.sunCol),i.uLights&&s.uniform4fv(i.uLights,this.lightData),i.uLightCount&&s.uniform1f(i.uLightCount,this.lightCount),i.uShadowVP&&s.uniformMatrix4fv(i.uShadowVP,!1,e.shadowVP),i.uShadow&&s.uniform4fv(i.uShadow,e.shadow),i.uUwC&&s.uniform4fv(i.uUwC,e.uwC),i.uUwC2&&s.uniform4fv(i.uUwC2,e.uwC2)}bindTex(t,e){let s=this.gl;s.activeTexture(s.TEXTURE0+t),s.bindTexture(s.TEXTURE_2D,e),e&&e===this.atlasTex&&(s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR))}drawMeshBucket(t,e,s){let i=this.gl,a=t.skinned?this.skinProg:t.deform?this.deformProg:this.meshProg;if(!a.p)return;let r=e?t.transCount:t.drawCount,o=e?t.transData:t.data;this.useProg(a,s),t.vao||(t.vao=i.createVertexArray()),i.bindVertexArray(t.vao),i.bindBuffer(i.ARRAY_BUFFER,t.vbuf);let n=t.skinned?44:32;i.enableVertexAttribArray(0),i.vertexAttribPointer(0,3,i.FLOAT,!1,n,0),i.enableVertexAttribArray(1),i.vertexAttribPointer(1,3,i.FLOAT,!1,n,12),i.enableVertexAttribArray(2),i.vertexAttribPointer(2,2,i.FLOAT,!1,n,24),t.skinned&&(i.enableVertexAttribArray(3),i.vertexAttribIPointer(3,4,i.UNSIGNED_SHORT,44,32),i.enableVertexAttribArray(4),i.vertexAttribPointer(4,4,i.UNSIGNED_BYTE,!0,44,40),t.basesBuf||(t.basesBuf=i.createBuffer()),i.bindBuffer(i.ARRAY_BUFFER,t.basesBuf),i.bufferData(i.ARRAY_BUFFER,t.basesData,i.DYNAMIC_DRAW),i.enableVertexAttribArray(5),i.vertexAttribPointer(5,1,i.FLOAT,!1,4,0),i.vertexAttribDivisor(5,1)),(e?t.transInst??=new st(i):t.inst).upload(o,r*28),at(i,8,7),this.bindTex(0,t.colorTex??this.atlasTex??this.whiteTex),this.bindTex(1,t.normalTex??this.atlasTex??this.flatNormalTex),this.bindTex(2,t.mrTex??this.whiteTex),t.skinned&&this.bindTex(3,this.paletteTex),this.bindTex(4,this.envTex??this.whiteTex),this.bindTex(5,this.shadowTex??this.shadowDummy),this.bindTex(6,this.uwLayer?.causticTex??this.whiteTex),t.deform&&a.u.uDU&&(i.uniform4fv(a.u.uDU,t.deform.du),this.bindTex(7,t.deform.tex)),i.drawArraysInstanced(i.TRIANGLES,0,t.vertCount,r),this.drawsLast++}drawBillboards(t){let e=this.gl;!this.bbProg.p||!this.atlasTex||(this.useProg(this.bbProg,t),this.bbVao||(this.bbVao=e.createVertexArray()),e.bindVertexArray(this.bbVao),this.bbInst.upload(this.bbData,this.bbCount*16),at(e,0,4),this.bindTex(0,this.atlasTex),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,this.bbCount),this.drawsLast++)}drawBlobs(t){let e=this.gl;this.blobProg.p&&(this.useProg(this.blobProg,t),this.blobVao||(this.blobVao=e.createVertexArray()),e.bindVertexArray(this.blobVao),this.blobInst.upload(this.blobData,this.blobCount*8),at(e,0,2),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,this.blobCount),this.drawsLast++)}drawFx(t){let e=this.gl;if(!this.fxProg.p)return;let s=this.atlas,i=0,a=this.fxData,r=()=>a.length/16|0,o=(n,l,c,h,f,u,p,d,m,v,g,y,T,w)=>{if(i>=r()){let P=new Float32Array(a.length*2);P.set(a),a=this.fxData=P}let E=i*16;a[E]=n,a[E+1]=l,a[E+2]=c,a[E+3]=h,a[E+4]=p,a[E+5]=d,a[E+6]=m,a[E+7]=v,a[E+8]=f,a[E+9]=u,a[E+10]=(g?1:0)+(w?2:0),a[E+11]=T;let z=s.frames[u===1&&y>=0?y:0];z&&(a[E+12]=z.u0,a[E+13]=z.v0,a[E+14]=z.u1,a[E+15]=z.v1),i++};this.fx.pack(o);for(let n of this.weatherPools)if(!n.handle.dead)for(let l=0;l<n.count;l++){let c=l*3,h=n.colors[n.seeds[l]*n.colors.length|0]??n.colors[0],f=Math.max(.01,n.size+(n.seeds[l]-.5)*2*n.sizeVar);o(n.pos[c],n.pos[c+1],n.pos[c+2],f,0,0,h[0],h[1],h[2],n.alpha*h[3],n.add,-1,n.soft,!1)}i!==0&&(this.useProg(this.fxProg,t),this.fxVao||(this.fxVao=e.createVertexArray()),e.bindVertexArray(this.fxVao),this.fxInst.upload(this.fxData,i*16),at(e,0,4),this.bindTex(0,this.atlasTex??this.whiteTex),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,i),this.drawsLast++)}drawLines(t,e,s){let i=this.gl;if(!this.lineProg.p)return;let a=0;for(let l=this.vecShapes.length-1;l>=0;l--)this.vecShapes[l].dead?this.vecShapes.splice(l,1):a+=this.vecShapes[l].segs.length;if(!a)return;if(a*16>this.lineData.length){let l=this.lineData.length;for(;l<a*16;)l*=2;this.lineData=new Float32Array(l)}let r=this.lineData,o=0;for(let l of this.vecShapes){let c=le(l.yaw,l.pitch,l.roll),h=B(l.color),f=l.alpha,u=l.width>=1?1:0;for(let p of l.segs){let d=o++*16,m=Ht(c,p[0]*l.scale,p[1]*l.scale,p[2]*l.scale),v=Ht(c,p[3]*l.scale,p[4]*l.scale,p[5]*l.scale);r[d]=l.x+m[0],r[d+1]=l.y+m[1],r[d+2]=l.z+m[2],r[d+3]=l.width/2,r[d+4]=l.x+v[0],r[d+5]=l.y+v[1],r[d+6]=l.z+v[2],r[d+7]=u,r[d+8]=h[0],r[d+9]=h[1],r[d+10]=h[2],r[d+11]=h[3]*f,r[d+12]=h[0],r[d+13]=h[1],r[d+14]=h[2],r[d+15]=h[3]*f}}this.linesLast=o,this.useProg(this.lineProg,t);let n=this.lineProg.u;n.uScreen&&i.uniform4f(n.uScreen,e,s,.1,0),this.lineVao||(this.lineVao=i.createVertexArray()),i.bindVertexArray(this.lineVao),this.lineInst.upload(this.lineData,o*16),at(i,0,4),i.disable(i.CULL_FACE),i.drawArraysInstanced(i.TRIANGLE_STRIP,0,4,o),i.bindVertexArray(null),this.drawsLast++}drawBeams(t,e,s){let i=this.gl;if(!this.beamProg.p)return;if(this.beams.length*12>this.beamData.length){let o=this.beamData.length;for(;o<this.beams.length*12;)o*=2;this.beamData=new Float32Array(o)}let a=0;for(let o of this.beams){let n=o.light,l=o.opts.length??n.radius,c=Math.hypot(n.dir.x,n.dir.y,n.dir.z)||1,h=l*Math.tan(Math.min(1.45,Math.max(.01,n.cone.outer))),f=B(o.opts.color??n.color),u=a*12,p=this.beamData;p[u]=n.x,p[u+1]=n.y,p[u+2]=n.z,p[u+3]=l,p[u+4]=n.dir.x/c,p[u+5]=n.dir.y/c,p[u+6]=n.dir.z/c,p[u+7]=h,p[u+8]=f[0],p[u+9]=f[1],p[u+10]=f[2],p[u+11]=o.opts.intensity??.6,a++}if(!a)return;this.useProg(this.beamProg,t);let r=this.beamProg.u;r.uLin&&i.uniform4f(r.uLin,s/(e-s),e*s/(e-s),s*.04,0),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.depthCopyTex??this.whiteTex),this.beamVao||(this.beamVao=i.createVertexArray()),i.bindVertexArray(this.beamVao),this.beamInst.upload(this.beamData,a*12),at(i,0,3),i.blendFuncSeparate(i.ONE,i.ONE,i.ZERO,i.ONE),i.drawArraysInstanced(i.TRIANGLES,0,120,a),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.bindVertexArray(null),this.drawsLast++}drawTrails(t){let e=this.gl;if(!this.trailProgView.p&&!this.trailProgUp.p)return;for(let n of this.trails)n.feedFollow();let s=this.trails.filter(n=>n.ready);if(!s.length)return;let i=s.filter(n=>n.facing!=="up"),a=s.filter(n=>n.facing==="up"),r=[...i,...a];if(r.length*116>this.trailData.length){let n=this.trailData.length;for(;n<r.length*116;)n*=2;this.trailData=new Float32Array(n)}r.forEach((n,l)=>{let c=l*116,h=this.atlas.frames[n.frame],f=this.trailData;f[c]=n.width,f[c+1]=n.alpha,f[c+2]=n.add?1:0,f[c+3]=n.taper?1:0,f[c+4]=n.turbulence,f[c+5]=n.erode,f[c+6]=n.core,f[c+7]=n.seed,f[c+12]=n.crackle,f[c+13]=0,f[c+14]=0,f[c+15]=0,h?(f[c+16]=h.u0,f[c+17]=h.v0,f[c+18]=h.u1,f[c+19]=h.v1):(f[c+16]=0,f[c+17]=0,f[c+18]=0,f[c+19]=0);for(let p=0;p<8;p++){let d=B(n.colors[Math.min(p,n.colors.length-1)]??"#ffffff");f.set(d,c+20+p*4)}let u=n.pack(f,c+52);f[c+8]=n.dist,f[c+9]=u,f[c+10]=n.fiber,f[c+11]=n.hard});let o=r.length;!this.trailTex||this.trailTexRows<o?(this.trailTex&&e.deleteTexture(this.trailTex),this.trailTex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.trailTex),this.trailTexRows=Math.max(o,16),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,29,this.trailTexRows,0,e.RGBA,e.FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)):e.bindTexture(e.TEXTURE_2D,this.trailTex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,29,o,e.RGBA,e.FLOAT,this.trailData.subarray(0,o*116)),this.trailVao||(this.trailVao=e.createVertexArray()),e.bindVertexArray(this.trailVao),this.bindTex(0,this.atlasTex??this.whiteTex),this.bindTex(1,this.trailTex),i.length&&this.trailProgView.p&&(this.useProg(this.trailProgView,t),this.trailProgView.u.uRowBase&&e.uniform1i(this.trailProgView.u.uRowBase,0),e.enable(e.CULL_FACE),e.drawArraysInstanced(e.TRIANGLES,0,288,i.length),e.disable(e.CULL_FACE),this.drawsLast++),a.length&&this.trailProgUp.p&&(this.useProg(this.trailProgUp,t),this.trailProgUp.u.uRowBase&&e.uniform1i(this.trailProgUp.u.uRowBase,i.length),e.drawArraysInstanced(e.TRIANGLES,0,288,a.length),this.drawsLast++),e.bindVertexArray(null)}drawWisps(t){let e=this.gl;if(!(!this.wispProg.p||!this.atlasTex)){if(this.wisps.length*20>this.wispData.length){let s=this.wispData.length;for(;s<this.wisps.length*20;)s*=2;this.wispData=new Float32Array(s)}this.wisps.forEach((s,i)=>{let a=i*20,r=this.atlas.frames[s.frame],o=B(s.color),n=this.wispData;n[a]=s.x,n[a+1]=s.y,n[a+2]=s.z,n[a+3]=s.twist,n[a+4]=s.w,n[a+5]=s.h,n[a+6]=s.speed,n[a+7]=s.wind,n[a+8]=o[0],n[a+9]=o[1],n[a+10]=o[2],n[a+11]=s.alpha*o[3],r?(n[a+12]=r.u0,n[a+13]=r.v0,n[a+14]=r.u1,n[a+15]=r.v1):(n[a+12]=0,n[a+13]=0,n[a+14]=0,n[a+15]=0),n[a+16]=s.remap[0],n[a+17]=s.remap[1],n[a+18]=s.yaw,n[a+19]=0}),this.useProg(this.wispProg,t),this.wispVao||(this.wispVao=e.createVertexArray()),e.bindVertexArray(this.wispVao),this.wispInst.upload(this.wispData,this.wisps.length*20),at(e,0,5),this.bindTex(0,this.atlasTex),e.drawArraysInstanced(e.TRIANGLES,0,480*6,this.wisps.length),e.bindVertexArray(null),this.drawsLast++}}drawShadowPass(t,e,s,i){let a=this.gl;if(!this.shadowFbo||!this.shadowOpts)return;let r=this.shadowOpts.res;a.bindFramebuffer(a.FRAMEBUFFER,this.shadowFbo),a.viewport(0,0,r,r),a.disable(a.BLEND),a.disable(a.CULL_FACE),a.enable(a.DEPTH_TEST),a.depthFunc(a.LEQUAL),a.depthMask(!0),a.clearDepth(1),a.clear(a.DEPTH_BUFFER_BIT);for(let[,o]of this.geos){if(!o.drawCount)continue;let n=o.skinned?this.shadowSkinProg:this.shadowProg;if(!n.p)continue;a.useProgram(n.p),n.u.uViewProj&&a.uniformMatrix4fv(n.u.uViewProj,!1,t),o.vao||(o.vao=a.createVertexArray()),a.bindVertexArray(o.vao),a.bindBuffer(a.ARRAY_BUFFER,o.vbuf);let l=o.skinned?44:32;a.enableVertexAttribArray(0),a.vertexAttribPointer(0,3,a.FLOAT,!1,l,0),o.skinned&&(a.enableVertexAttribArray(3),a.vertexAttribIPointer(3,4,a.UNSIGNED_SHORT,44,32),a.enableVertexAttribArray(4),a.vertexAttribPointer(4,4,a.UNSIGNED_BYTE,!0,44,40),o.basesBuf||(o.basesBuf=a.createBuffer()),a.bindBuffer(a.ARRAY_BUFFER,o.basesBuf),a.bufferData(a.ARRAY_BUFFER,o.basesData,a.DYNAMIC_DRAW),a.enableVertexAttribArray(5),a.vertexAttribPointer(5,1,a.FLOAT,!1,4,0),a.vertexAttribDivisor(5,1),this.bindTex(0,this.paletteTex)),o.inst.upload(o.data,o.drawCount*28),at(a,8,7),a.drawArraysInstanced(a.TRIANGLES,0,o.vertCount,o.drawCount),this.drawsLast++}a.bindVertexArray(null),a.bindFramebuffer(a.FRAMEBUFFER,e?e.fbo:null),a.viewport(0,0,s,i)}ensureShadowTarget(){let t=this.gl;if(!this.shadowOpts)return;let e=this.shadowOpts.res;this.shadowTex&&t.deleteTexture(this.shadowTex),this.shadowFbo&&t.deleteFramebuffer(this.shadowFbo),this.shadowTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.shadowTex),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,e,e,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_COMPARE_FUNC,t.LEQUAL),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.shadowFbo=t.createFramebuffer(),t.bindFramebuffer(t.FRAMEBUFFER,this.shadowFbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,this.shadowTex,0),t.drawBuffers([t.NONE]),t.readBuffer(t.NONE),t.bindFramebuffer(t.FRAMEBUFFER,null)}probeSunOcclusion(t,e){let s=this.gl,i=this.sunScreenCache;if(!this.probeProg.p||!i)return;let a=this.flareQuery??=s.createQuery();a&&(this.flareQueryPending&&s.getQueryParameter(a,s.QUERY_RESULT_AVAILABLE)&&(this.flareOccTarget=s.getQueryParameter(a,s.QUERY_RESULT)?1:0,this.flareQueryPending=!1),this.flareOcc+=(this.flareOccTarget-this.flareOcc)*.3,this.flareQueryPending||(s.useProgram(this.probeProg.p),this.probeProg.u.uSunPos&&s.uniform4f(this.probeProg.u.uSunPos,i.ndcX,i.ndcY,14/t,14/e),s.colorMask(!1,!1,!1,!1),s.depthMask(!1),s.enable(s.DEPTH_TEST),s.depthFunc(s.LEQUAL),this.fsVao||(this.fsVao=s.createVertexArray()),s.bindVertexArray(this.fsVao),s.beginQuery(s.ANY_SAMPLES_PASSED,a),s.drawArrays(s.TRIANGLE_STRIP,0,4),s.endQuery(s.ANY_SAMPLES_PASSED),s.bindVertexArray(null),s.colorMask(!0,!0,!0,!0),s.depthMask(!0),this.flareQueryPending=!0))}drawFlare(t,e){let s=this.gl,i=this.sunScreenCache;if(!this.flareProg.p||!i)return;let a=Math.min(1,i.intensity)*this.flareOcc;if(a<=.002)return;s.useProgram(this.flareProg.p);let r=this.flareProg.u;r.uSun&&s.uniform4f(r.uSun,i.ndcX,i.ndcY,a,0),r.uScr&&s.uniform4f(r.uScr,t,e,0,0),r.uColor&&s.uniform4f(r.uColor,i.color[0],i.color[1],i.color[2],0),s.disable(s.DEPTH_TEST),s.blendFuncSeparate(s.ONE,s.ONE,s.ZERO,s.ONE),this.fsVao||(this.fsVao=s.createVertexArray()),s.bindVertexArray(this.fsVao),s.drawArraysInstanced(s.TRIANGLES,0,6,8),s.bindVertexArray(null),s.enable(s.DEPTH_TEST),s.blendFunc(s.ONE,s.ONE_MINUS_SRC_ALPHA),this.drawsLast++}blitDepthCopy(t){let e=this.gl;(!this.depthCopyTex||this.depthCopyW!==t.width||this.depthCopyH!==t.height)&&(this.depthCopyTex&&e.deleteTexture(this.depthCopyTex),this.depthCopyFbo&&e.deleteFramebuffer(this.depthCopyFbo),this.depthCopyTex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.depthCopyTex),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,t.width,t.height,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.depthCopyFbo=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,this.depthCopyFbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,this.depthCopyTex,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),this.depthCopyW=t.width,this.depthCopyH=t.height),e.bindFramebuffer(e.READ_FRAMEBUFFER,t.fbo),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,this.depthCopyFbo),e.blitFramebuffer(0,0,t.width,t.height,0,0,t.width,t.height,e.DEPTH_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,t.fbo)}makeHalfTarget(t,e,s){let i=this.gl,a=i.createTexture();i.bindTexture(i.TEXTURE_2D,a),i.texStorage2D(i.TEXTURE_2D,1,s,t,e),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);let r=i.createFramebuffer();return i.bindFramebuffer(i.FRAMEBUFFER,r),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,a,0),{fbo:r,tex:a}}runSsao(t,e,s,i){let a=this.gl;if(!this.ssaoProg.p||!this.ssaoBlurProg.p||!this.ssaoCompProg.p||!this.depthCopyTex)return;let r=Math.max(1,s>>1),o=Math.max(1,i>>1);if(!this.ssaoTargets||this.ssaoW!==r||this.ssaoH!==o){if(this.ssaoTargets)for(let d of this.ssaoTargets)a.deleteTexture(d.tex),a.deleteFramebuffer(d.fbo);this.ssaoTargets=[this.makeHalfTarget(r,o,a.RG8),this.makeHalfTarget(r,o,a.RG8)],this.ssaoW=r,this.ssaoH=o}let[n,l]=this.ssaoTargets,c=qt(e),h=this.curFar/(this.curNear-this.curFar),f=this.curNear*this.curFar/(this.curNear-this.curFar);a.disable(a.DEPTH_TEST),a.disable(a.BLEND),this.fsVao||(this.fsVao=a.createVertexArray()),a.bindVertexArray(this.fsVao),a.bindFramebuffer(a.FRAMEBUFFER,n.fbo),a.viewport(0,0,r,o),a.useProgram(this.ssaoProg.p);let u=this.ssaoProg.u;u.uInvProj&&a.uniformMatrix4fv(u.uInvProj,!1,c),u.uProj&&a.uniformMatrix4fv(u.uProj,!1,e),u.uParams&&a.uniform4f(u.uParams,this.ssaoOpts.radius,this.ssaoOpts.strength,this.ssaoOpts.power,0),u.uDepthP&&a.uniform4f(u.uDepthP,h,f,this.curFar,0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,this.depthCopyTex),a.drawArrays(a.TRIANGLES,0,3),a.useProgram(this.ssaoBlurProg.p);let p=this.ssaoBlurProg.u;a.bindFramebuffer(a.FRAMEBUFFER,l.fbo),p.uTexel&&a.uniform4f(p.uTexel,1/r,0,0,0),a.bindTexture(a.TEXTURE_2D,n.tex),a.drawArrays(a.TRIANGLES,0,3),a.bindFramebuffer(a.FRAMEBUFFER,n.fbo),p.uTexel&&a.uniform4f(p.uTexel,0,1/o,0,0),a.bindTexture(a.TEXTURE_2D,l.tex),a.drawArrays(a.TRIANGLES,0,3),a.bindFramebuffer(a.FRAMEBUFFER,t.fbo),a.viewport(0,0,s,i),a.useProgram(this.ssaoCompProg.p),a.bindTexture(a.TEXTURE_2D,n.tex),a.enable(a.BLEND),a.blendFuncSeparate(a.ZERO,a.SRC_COLOR,a.ZERO,a.ONE),a.drawArrays(a.TRIANGLES,0,3),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.disable(a.BLEND),a.bindVertexArray(null),this.drawsLast+=4}runRays(t,e,s){let i=this.gl,a=this.sunScreenCache;if(!this.raysProg.p||!this.raysCompProg.p||!this.depthCopyTex||!a||a.intensity<=.001)return;let r=Math.max(1,e>>1),o=Math.max(1,s>>1);(!this.raysTarget||this.raysW!==r||this.raysH!==o)&&(this.raysTarget&&(i.deleteTexture(this.raysTarget.tex),i.deleteFramebuffer(this.raysTarget.fbo)),this.raysTarget=this.makeHalfTarget(r,o,i.R8),this.raysW=r,this.raysH=o),i.disable(i.DEPTH_TEST),i.disable(i.BLEND),this.fsVao||(this.fsVao=i.createVertexArray()),i.bindVertexArray(this.fsVao),i.bindFramebuffer(i.FRAMEBUFFER,this.raysTarget.fbo),i.viewport(0,0,r,o),i.useProgram(this.raysProg.p);let n=this.raysProg.u;n.uSun&&i.uniform4f(n.uSun,a.ndcX*.5+.5,a.ndcY*.5+.5,a.intensity*this.raysOpts.strength,this.raysOpts.decay),n.uInfo&&i.uniform4f(n.uInfo,r,o,e,s),n.uColor&&i.uniform4f(n.uColor,a.color[0],a.color[1],a.color[2],e/Math.max(1,s)),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.depthCopyTex),i.drawArrays(i.TRIANGLES,0,3),i.bindFramebuffer(i.FRAMEBUFFER,t.fbo),i.viewport(0,0,e,s),i.useProgram(this.raysCompProg.p);let l=this.raysCompProg.u;l.uColor&&i.uniform4f(l.uColor,a.color[0],a.color[1],a.color[2],0),i.bindTexture(i.TEXTURE_2D,this.raysTarget.tex),i.enable(i.BLEND),i.blendFuncSeparate(i.ONE,i.ONE,i.ZERO,i.ONE),i.drawArrays(i.TRIANGLES,0,3),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.disable(i.BLEND),i.bindVertexArray(null),this.drawsLast+=2}drawGhosts(t){let e=this.gl;if(!this.meshProg.p||(this.ghostParts=this.ghostParts.filter(i=>!i.shape.dead),!this.ghostParts.length))return;this.useProg(this.meshProg,t),e.colorMask(!1,!1,!1,!1);let s=new Float32Array(28);for(let i of this.ghostParts){i.vbuf||(i.vbuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,i.vbuf),e.bufferData(e.ARRAY_BUFFER,i.verts,e.STATIC_DRAW));let a=i.shape;s[0]=a.x,s[1]=a.y,s[2]=a.z,s[3]=a.yaw,s[4]=a.scale,s[5]=a.scale,s[6]=a.scale,s[7]=a.pitch,s[8]=0,s[9]=0,s[10]=0,s[11]=1,s[12]=a.roll,s[13]=0,s[14]=1,s[15]=1,s.fill(0,16,24),s[24]=0,s[25]=0,s[26]=1,s[27]=0;let r=e.createVertexArray();e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,i.vbuf),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,32,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,32,12),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,2,e.FLOAT,!1,32,24);let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,s,e.STATIC_DRAW),at(e,8,7),this.bindTex(0,this.whiteTex),this.bindTex(1,this.flatNormalTex),this.bindTex(2,this.whiteTex),this.bindTex(4,this.envTex??this.whiteTex),e.drawArrays(e.TRIANGLES,0,i.vertCount),e.bindVertexArray(null),e.deleteVertexArray(r),e.deleteBuffer(o),this.drawsLast++}e.colorMask(!0,!0,!0,!0)}drawSky(t,e,s,i){let a=this.gl,r=this.skyHandle;if(!r||!this.skyProg.p)return;let o=this.skyStateNow??=r.tick(0),n=this.camera,l={x:n.tx-n.x,y:n.ty-n.y,z:n.tz-n.z},c=Math.hypot(l.x,l.y,l.z)||1,h=Math.tan(n.fov*Math.PI/360),f=h*s,u=Math.min(1,Math.max(0,r.storm)),p=r.coverage+(.92-r.coverage)*u,d=Math.min(1,r.density+.45*u),m=.72-p*.5,v=o.sunI*(1-.65*u),g=.18+v*.85,y=1-.55*u,T=[(.62+o.sunColor[0]*.38)*g*y,(.62+o.sunColor[1]*.38)*g*y,(.62+o.sunColor[2]*.38)*g*y],w=[(o.zenith[0]*.5+.1)*g*y,(o.zenith[1]*.5+.11)*g*y,(o.zenith[2]*.5+.13)*g*y],E=this.skyData;E.set([l.x/c,l.y/c,l.z/c,f],0),E.set([i.right.x,i.right.y,i.right.z,h],4),E.set([i.up.x,i.up.y,i.up.z,this.time],8),E.set([o.sunPos[0],o.sunPos[1],o.sunPos[2],v],12),E.set([o.sunColor[0],o.sunColor[1],o.sunColor[2],r.stars?o.moon:0],16),E.set([o.zenith[0],o.zenith[1],o.zenith[2],r.stars?o.stars:0],20),E.set([o.horizon[0],o.horizon[1],o.horizon[2],m],24),E.set([o.glow[0],o.glow[1],o.glow[2],d],28),E.set([T[0],T[1],T[2],.85],32),E.set([w[0],w[1],w[2],.012*r.cloudSpeed],36),E.set([r.wind.x,r.wind.z,r.clouds?1:0,0],40),E.set([o.fog[0],o.fog[1],o.fog[2],r.starAngle],44),a.useProgram(this.skyProg.p),this.skyProg.u.uSky&&a.uniform4fv(this.skyProg.u.uSky,E),this.skyVao||(this.skyVao=a.createVertexArray()),a.bindVertexArray(this.skyVao),a.depthMask(!1),a.drawArrays(a.TRIANGLES,0,3),a.depthMask(!0),this.drawsLast++}pushBlob(t,e,s,i,a,r){if((this.blobCount+1)*8>this.blobData.length){let c=new Float32Array(this.blobData.length*2);c.set(this.blobData),this.blobData=c}let o=this.blobCount++*8,n=this.blobData,l=.02+Math.max(s,i)*this.blobs.lift;n[o]=t,n[o+1]=this.blobs.ground+l,n[o+2]=e,n[o+3]=s,n[o+4]=r,n[o+5]=i,n[o+6]=a,n[o+7]=0}setTexture(t){this.atlasTex=t}uploadTex(t,e){let s=this.gl,i=s.createTexture();return s.bindTexture(s.TEXTURE_2D,i),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.NONE),s.texImage2D(s.TEXTURE_2D,0,e?s.SRGB8_ALPHA8:s.RGBA8,s.RGBA,s.UNSIGNED_BYTE,t),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),i}soloTex(t,e,s,i){let a=this.gl,r=a.createTexture();return a.bindTexture(a.TEXTURE_2D,r),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,1,1,0,a.RGBA,a.UNSIGNED_BYTE,new Uint8Array([t,e,s,i])),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.NEAREST),r}uploadPalettes(){let t=this.gl,e=Math.max(1,this.palettesData.length/16);!this.paletteTex||this.paletteTexRows!==e?(this.paletteTex&&t.deleteTexture(this.paletteTex),this.paletteTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.paletteTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA32F,4,e,0,t.RGBA,t.FLOAT,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.paletteTexRows=e):t.bindTexture(t.TEXTURE_2D,this.paletteTex),t.texSubImage2D(t.TEXTURE_2D,0,0,0,4,this.palettesTop,t.RGBA,t.FLOAT,this.palettesData.subarray(0,this.palettesTop*16))}makeProg(t,e,s,i,a){let r=this.gl,o=et(r,t,e,s),n={};if(o){for(let l of i)n[l]=r.getUniformLocation(o,l);r.useProgram(o);for(let[l,c]of Object.entries(a)){let h=r.getUniformLocation(o,l);h&&r.uniform1i(h,c)}}return{p:o,u:n,stamp:-1}}rebuild(t){this.gl=t;let e=["uViewProj","uCamPos","uFogColor","uParams","uLightDir","uAmbSky","uAmbGround","uSunCol","uLights","uLightCount","uEnvMips","uShadowVP","uShadow","uUwC","uUwC2"];this.meshProg=this.makeProg(Ra(!1),Ca(),"GlWorld3d mesh",e,{uTex:0,uNormTex:1,uMrTex:2,uEnv:4,uShadowMap:5,uCaustic:6}),this.skinProg=this.makeProg(Ra(!0),Ca(),"GlWorld3d skinned mesh",e,{uTex:0,uNormTex:1,uMrTex:2,uPalette:3,uEnv:4,uShadowMap:5,uCaustic:6}),this.deformProg=this.makeProg(Ra(!1,!0),Ca(!0),"GlWorld3d deform terrain",[...e,"uDU"],{uTex:0,uNormTex:1,uMrTex:2,uEnv:4,uShadowMap:5,uCaustic:6,uDeformTex:7}),this.beamProg=this.makeProg(su(),iu(),"GlWorld3d beams",["uViewProj","uCamPos","uLin"],{uDepth:0}),this.pickProg=this.makeProg(ou(),nu(),"GlWorld3d pick",["uViewProj","uBase","uOcclude"],{});for(let a of this.pendingPicks)a.resolve(null);this.pendingPicks.length=0,this.pickFbo=null,this.pickTex=null,this.pickDepth=null,this.pickVao=null,this.pickW=0,this.pickH=0;for(let[,a]of this.geos)a.pickFlagsBuf=null;this.patchProg=this.makeProg(tu(),eu(),"GlWorld3d snow layer",["uViewProj","uCamPos","uFogColor","uParams","uLightDir","uAmbSky","uAmbGround","uSunCol","uShadowVP","uShadow","uPU","uEnvMips"],{uBase:0,uDeform:1,uColormap:2,uEnv:3,uShadowMap:4}),this.bbProg=this.makeProg(yh(),xh(),"GlWorld3d billboards",["uViewProj","uRight","uUp","uCamPos","uFogColor","uParams"],{uTex:0}),this.blobProg=this.makeProg(bh(),wh(),"GlWorld3d blobs",["uViewProj"],{}),this.fxProg=this.makeProg(Th(),Sh(),"GlWorld3d particles",["uViewProj","uRight","uUp","uCamPos","uFogColor","uParams","uLights","uLightCount"],{uTex:0}),this.skyProg=this.makeProg(Mh(),Eh(),"GlWorld3d sky",["uSky"],{}),this.lineProg=this.makeProg(Ph(),zh(),"GlWorld3d vector lines",["uViewProj","uScreen"],{});let s=["uViewProj","uCamPos","uFogColor","uParams","uRight","uUp","uRowBase"];this.trailProgView=this.makeProg(Do(!1),Bo(),"GlWorld3d trails",s,{uTex:0,uTrail:1}),this.trailProgUp=this.makeProg(Do(!0),Bo(),"GlWorld3d trail walls",s,{uTex:0,uTrail:1}),this.wispProg=this.makeProg(_h(),Rh(),"GlWorld3d wisps",["uViewProj","uCamPos","uFogColor","uParams"],{uTex:0}),this.shadowProg=this.makeProg(Io(!1),Go(),"GlWorld3d shadow",["uViewProj"],{}),this.shadowSkinProg=this.makeProg(Io(!0),Go(),"GlWorld3d skinned shadow",["uViewProj"],{uPalette:0}),this.flareProg=this.makeProg(Ch(),Lh(),"GlWorld3d flare",["uSun","uScr","uColor"],{}),this.probeProg=this.makeProg(Fh(),Dh(),"GlWorld3d sun probe",["uSunPos"],{});let i=Da();this.ssaoProg=this.makeProg(i,Bh(Ti()),"GlWorld3d ssao",["uInvProj","uProj","uParams","uDepthP"],{uDepth:0}),this.ssaoBlurProg=this.makeProg(i,Ih(),"GlWorld3d ssao blur",["uTexel"],{uSrc:0}),this.ssaoCompProg=this.makeProg(i,Gh(),"GlWorld3d ssao composite",[],{uSrc:0}),this.raysProg=this.makeProg(i,Vh(),"GlWorld3d rays",["uSun","uInfo","uColor"],{uDepth:0}),this.raysCompProg=this.makeProg(i,Uh(),"GlWorld3d rays composite",["uColor"],{uSrc:0}),this.whiteTex=this.soloTex(255,255,255,255),this.flatNormalTex=this.soloTex(128,128,255,255),this.envTex=null,this.envDirty=!0,this.atlasTex=null,this.paletteTex=null,this.paletteTexRows=0,this.bbVao=null,this.blobVao=null,this.fxVao=null,this.skyVao=null,this.bbInst=new st(t),this.blobInst=new st(t),this.fxInst=new st(t),this.lineInst=new st(t),this.lineVao=null,this.trailTex=null,this.trailTexRows=0,this.trailVao=null,this.wispInst=new st(t),this.wispVao=null,this.beamInst=new st(t),this.beamVao=null,this.shadowTex=null,this.shadowFbo=null,this.shadowOpts&&this.ensureShadowTarget(),this.shadowDummy=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.shadowDummy),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,1,1,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,new Uint32Array([4294967295])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_COMPARE_FUNC,t.LEQUAL),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),this.fsVao=null,this.depthCopyTex=null,this.depthCopyFbo=null,this.depthCopyW=0,this.depthCopyH=0,this.ssaoTargets=null,this.raysTarget=null,this.flareQuery=null,this.flareQueryPending=!1;for(let a of this.ghostParts)a.vbuf=null;this.voxelLayer?.rebuild(t),this.waterLayer?.rebuild(t),this.uwLayer?.rebuild(t);for(let a of this.grassFields)a.grass.rebuild(t);for(let a of this.deformRecs)a.patchVao=null,this.ensureDeformGpu(a);for(let[,a]of this.geos)a.vao=null,a.inst=new st(t),a.transInst=void 0,a.basesBuf=null,a.vbuf=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,a.vbuf),a.skinned&&a.rawVerts?t.bufferData(t.ARRAY_BUFFER,a.rawVerts,t.STATIC_DRAW):t.bufferData(t.ARRAY_BUFFER,a.verts,t.STATIC_DRAW),a.colorTex=a.colorSrc?this.uploadTex(a.colorSrc,!0):null,a.normalTex=a.normalSrc?this.uploadTex(a.normalSrc,!1):null,a.mrTex=a.mrSrc?this.uploadTex(a.mrSrc,!1):null;for(let a of this.terrainRecs){a.tex=this.uploadTex(a.canvas,!0);for(let r of a.keys){let o=this.geos.get(r);o&&(o.colorTex=a.tex)}}}destroy(){this.unRebuild?.(),this.unRebuild=null,this.rig?.detach()}inertHandle(t){let e=()=>{};return new Proxy(t,{get(s,i,a){if(i in s)return Reflect.get(s,i,a);if(typeof i!="symbol")return e}})}water(t={}){this.waterLayer??=new uu(this.gl);let e=new ui(t);return this.waters.push(e),e}underwater(t={}){this.uwLayer??=new fu(this.gl);let e=t.water??this.waters.find(s=>s.kind==="grid")??null;return this.underwater3d=new bi(t,e),this.underwater3d}voxels(t={}){return this.voxelLayer||(this.voxelLayer=new hu(this.gl,this.camera,t)),this.voxelLayer}voxelEditor(t,e={}){return new xi(this,t,e)}agents(t={}){return this.agents3d||(this.agents3d=new wi(t)),this.agents3d}emitter(t={}){this.warnOnce("GPU particle emitters (capped CPU approximation running)","emitter");let e=typeof t.collide=="object"&&!!t.collide.respawn;if(t.wrap&&(e||(t.life??0)>60))return this.makeWeatherEmitter(t);let s=400,i=800,a=()=>{let l=(t.forces??[]).find(h=>h.kind==="accel"),c=(t.forces??[]).find(h=>h.kind==="drag");return{gravity:l?.y!==void 0?-l.y:void 0,drag:c?.amount}},r={x:t.x??0,y:t.y??0,z:t.z??0,rate:t.rate??0,opts:t,capacity:t.capacity??65536,alive:0,dead:!1,burst:l=>{r.dead||this.fx.emit({...o(),count:Math.min(l,i)})},kill:()=>{r.dead=!0,n.kill()}},o=()=>({x:r.x,y:r.y,z:r.z,dir:t.radial?void 0:t.dir,spread:t.radial?void 0:t.spread,speed:t.speed,speedVar:t.speedVar,spawnRadius:t.spawnRadius,box:t.box,ring:t.ring,life:t.life,lifeVar:t.lifeVar,size:t.size,sizeVar:t.sizeVar,shrink:t.shrink,fade:t.fade!==!1,ramp:t.ramp,color:t.color,colors:t.colors,alpha:t.alpha,twinkle:t.twinkle,add:t.add??!0,soft:t.soft,frame:t.frame,spin:t.spin,...a()}),n=this.fx.stream({...o(),rate:Math.min(r.rate,s)});return this.cpuEmitters.push({handle:r,stream:n,mapOpts:o}),r}makeWeatherEmitter(t){let s=typeof t.wrap=="object"?t.wrap:t.box??{},i=(t.forces??[]).find(c=>c.kind==="accel"),a=Math.hypot(t.dir?.x??0,t.dir?.y??-1,t.dir?.z??0)||1,r=(t.colors??[t.color??"#ffffff"]).map(c=>B(c)),o=t.speed??3,n={x:t.x??0,y:t.y??0,z:t.z??0,rate:t.rate??0,opts:t,capacity:t.capacity??65536,alive:0,dead:!1,burst:c=>{if(n.dead)return;let h=Math.min(c,l.cap-l.count);for(;h-- >0;)this.weatherSpawn(l,l.count++);n.alive=l.count},kill:()=>{n.dead=!0}},l={handle:n,pos:new Float32Array(4e3*3),vel:new Float32Array(4e3*3),seeds:new Float32Array(4e3),count:0,cap:4e3,hw:(s.w??60)/2,hh:(s.h??30)/2,hd:(s.d??60)/2,dir:[(t.dir?.x??0)/a,(t.dir?.y??-1)/a,(t.dir?.z??0)/a],speed:o,speedVar:t.speedVar??o*.4,accel:[i?.x??0,i?.y??0,i?.z??0],size:t.size??.12,sizeVar:t.sizeVar??0,colors:r,alpha:t.alpha??1,add:t.add??!0,soft:t.soft??0};return this.weatherPools.push(l),n}weatherSpawn(t,e){let s=t.handle,i=e*3;t.pos[i]=s.x+(Math.random()-.5)*2*t.hw,t.pos[i+1]=s.y+(Math.random()-.5)*2*t.hh,t.pos[i+2]=s.z+(Math.random()-.5)*2*t.hd;let a=t.speed+(Math.random()-.5)*2*t.speedVar;t.vel[i]=t.dir[0]*a,t.vel[i+1]=t.dir[1]*a,t.vel[i+2]=t.dir[2]*a,t.seeds[e]=Math.random()}wisp(t){let e=new vu(t);return this.wisps.push(e),e}trail(t,e={}){let s=e.noiseFrame;s==null&&(this.trailNoise<0&&(this.trailNoise=this.atlas.add(ws({size:256,cell:24,octaves:4,seed:11}))),s=this.trailNoise);let i=e.width;if(i==null&&e.follow){let r=e.follow,o=[r.w,r.h,r.d].filter(n=>typeof n=="number");o.length&&(i=o.reduce((n,l)=>n+l,0)/o.length)}let a=new cu(ce(t),s,{...e,width:i},this.trailSeed++%16/16);return a.fx=this.fx,this.trails.push(a),a}lines(t,e={}){let s=new Re(ti(t,e.closed),e);return this.vecShapes.push(s),s}wireframeEdges(t,e=20){return ae(t,e)}async loadWireframe(t,e={}){let s=await ie(t),i=s.kind==="glb"?s.data.primitives.map(n=>n.verts):s.data.groups.map(n=>n.verts),a=[],r=0;for(let n of i)r+=n.length/24,a.push(...ae(n,e.angle??20));if(e.angle==null&&a.length<r*.3){a.length=0;for(let n of i)a.push(...ae(n,0))}let o=new Re(a,e);if(this.vecShapes.push(o),e.hiddenLine)for(let n of i)this.ghostParts.push({vbuf:null,vertCount:n.length/8|0,verts:n,shape:o});return o}shadows(t=!0){let e=this.gl;if(t===!1){this.shadowOpts=null,this.shadowTex&&(e.deleteTexture(this.shadowTex),this.shadowTex=null),this.shadowFbo&&(e.deleteFramebuffer(this.shadowFbo),this.shadowFbo=null),this.blobs.enabled=!0;return}let s=t===!0?{}:t;this.blobs.enabled=!1,this.shadowOpts={size:s.size??30,res:s.res??2048,bias:s.bias??3e-4},this.ensureShadowTarget()}flare(t=!0){this.flareOn=t}setSsao(t){if(t===!1){this.ssaoEnabled=!1;return}this.ssaoEnabled=!0,typeof t=="object"&&Object.assign(this.ssaoOpts,t)}setRays(t){if(t===!1){this.raysEnabled=!1;return}this.raysEnabled=!0,typeof t=="object"&&Object.assign(this.raysOpts,t)}get needsDepthTexture(){return this.ssaoEnabled||this.raysEnabled||this.waters.some(t=>!t.dead)||this.underwater3d!=null&&!this.underwater3d.dead||this.beams.some(t=>!t.light.dead)}get projInfo(){return this.curProj?{proj:this.curProj,projA:this.curFar/(this.curNear-this.curFar),projB:this.curNear*this.curFar/(this.curNear-this.curFar)}:null}async env(t=!0){if(t===!1){this.envStrength=0;return}if(typeof t=="object"&&typeof HTMLCanvasElement<"u"&&!(t instanceof HTMLCanvasElement)){t.strength!=null&&(this.envStrength=t.strength);return}if(typeof t=="string"){let e=await Xt(t);e&&(this.envSource=e,this.envCustom=!0,this.envDirty=!0);return}typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement&&(this.envSource=t,this.envCustom=!0,this.envDirty=!0)}bakeProceduralEnv(){let s=document.createElement("canvas");s.width=256,s.height=128;let i=s.getContext("2d"),a=this.sun.sky==="#ffffff"?"#a8bce0":this.sun.sky,r=this.sun.ground==="#ffffff"?"#5a5248":this.sun.ground,o=B(a),n=B(r),l=(g,y,T=0)=>`rgb(${Math.min(255,g[0]*255*y+T)},${Math.min(255,g[1]*255*y+T)},${Math.min(255,g[2]*255*y+T)})`,c=i.createLinearGradient(0,0,0,128);c.addColorStop(0,l(o,.45)),c.addColorStop(.34,l(o,.9)),c.addColorStop(.485,l(o,1.05,90)),c.addColorStop(.5,l(o,1,120)),c.addColorStop(.505,l(n,.9)),c.addColorStop(.7,l(n,.55)),c.addColorStop(1,l(n,.3)),i.fillStyle=c,i.fillRect(0,0,256,128);let h=Math.hypot(this.sun.x,this.sun.y,this.sun.z)||1,f=-this.sun.x/h,u=-this.sun.y/h,p=-this.sun.z/h,d=(Math.atan2(f,p)/(Math.PI*2)+.5)*256,m=(.5-Math.asin(Math.max(-1,Math.min(1,u)))/Math.PI)*128,v=i.createRadialGradient(d,m,1,d,m,22);return v.addColorStop(0,"rgba(255,252,240,1)"),v.addColorStop(.12,"rgba(255,248,225,1)"),v.addColorStop(.4,"rgba(255,238,190,0.55)"),v.addColorStop(1,"rgba(255,238,190,0)"),i.fillStyle=v,i.fillRect(0,0,256,128),s}uploadEnv(){let t=this.gl,e=this.envCustom&&this.envSource?this.envSource:this.bakeProceduralEnv();if(!this.envCustom){this.envSource=e;let o=Math.hypot(this.sun.x,this.sun.y,this.sun.z)||1;this.envSunX=this.sun.x/o,this.envSunY=this.sun.y/o,this.envSunZ=this.sun.z/o}let s=Math.max(2,e.width),i=Math.max(1,e.height),a=1+Math.floor(Math.log2(Math.max(s,i)));this.envTex&&t.deleteTexture(this.envTex),this.envTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.envTex),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1);let r=document.createElement("canvas");r.width=s,r.height=i,r.getContext("2d").drawImage(e,0,0,s,i);for(let o=0;o<a;o++)if(t.texImage2D(t.TEXTURE_2D,o,t.SRGB8_ALPHA8,t.RGBA,t.UNSIGNED_BYTE,r),o+1<a){let n=document.createElement("canvas");n.width=Math.max(1,r.width>>1),n.height=Math.max(1,r.height>>1),n.getContext("2d").drawImage(r,0,0,n.width,n.height),r=n}t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAX_LEVEL,a-1),this.envMips=a,this.envDirty=!1}get sunScreen(){return this.sunScreenCache}afterSubmit(){}}});ne();ir();Ts();$i();var gu=Object.defineProperty,xp=(t,e)=>{let s={};for(var i in t)gu(s,i,{get:t[i],enumerable:!0});return e||gu(s,Symbol.toStringTag,{value:"Module"}),s},es=48;function bp(t){return!!(t.outline||t.blur||t.flash||t.tint||t.pixelate||t.wobble||t.glitch||t.dissolve||t.reveal)}var wp=2,Tp=4,Sp=8,Mp=16,Ep=32,Pp=64,zp=128,Ap=`
struct U { view: vec4f }
struct Inst {
  posSize: vec4f,
  misc: vec4f,        // rot, flags, z, time
  base: vec4f,        // sprite tint * alpha
  uv: vec4f,          // expanded rect (flip pre-applied)
  clampR: vec4f,      // the frame's true rect (normalized)
  halo: vec4f,        // glow/outline colour
  p1: vec4f,          // spreadU, spreadV, dissolveT, revealT (sign = invert)
  p2: vec4f,          // pixelCells, wobble(uv), glitch, seed
  // flash/tint corner colours (a = amount) \u2014 equal for a flat colour,
  // distinct for a bilinear GRADIENT tint across the sprite.
  cmodTL: vec4f,
  cmodTR: vec4f,
  cmodBL: vec4f,
  cmodBR: vec4f,
}
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) base: vec4f,
  @location(2) halo: vec4f,
  @location(3) cmod: vec4f,
  @location(4) clampR: vec4f,
  @location(5) p1: vec4f,
  @location(6) p2: vec4f,
  @location(7) ft: vec2f,     // flags, time
}

@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  let centre = d.posSize.xy + d.posSize.zw * 0.5;
  let off = (c01 - 0.5) * d.posSize.zw;
  let sn = sin(d.misc.x);
  let cn = cos(d.misc.x);
  let world = centre + vec2f(off.x * cn - off.y * sn, off.x * sn + off.y * cn);
  let ndc = (world - u.view.xy) / u.view.zw * 2.0 - 1.0;
  var out: VSOut;
  out.pos = vec4f(ndc.x, -ndc.y, 1.0 - d.misc.z, 1.0);
  out.uv = vec2f(mix(d.uv.x, d.uv.z, c01.x), mix(d.uv.y, d.uv.w, c01.y));
  out.base = d.base;
  out.halo = d.halo;
  // Corner colour at this vertex \u2192 bilinear gradient across the quad.
  out.cmod = mix(mix(d.cmodTL, d.cmodTR, c01.x), mix(d.cmodBL, d.cmodBR, c01.x), c01.y);
  out.clampR = d.clampR;
  out.p1 = d.p1;
  out.p2 = d.p2;
  out.ft = vec2f(d.misc.y, d.misc.w);
  return out;
}

fn inRect(p: vec2f, r: vec4f) -> f32 {
  return step(r.x, p.x) * step(p.x, r.z) * step(r.y, p.y) * step(p.y, r.w);
}
fn smpl(p: vec2f, r: vec4f) -> vec4f {
  return textureSample(tex, samp, clamp(p, r.xy, r.zw)) * inRect(p, r);
}
fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}
// Smooth 2-octave value noise \u2014 organic dissolve boundaries, no square cells.
fn vnoise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let w = f * f * (3.0 - 2.0 * f);
  let n = mix(
    mix(hash(i), hash(i + vec2f(1.0, 0.0)), w.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), w.x), w.y);
  return n;
}

// 32 halo taps: 4 gaussian-weighted rings \u2014 and the whole pattern rotates by
// a per-PIXEL random angle, which turns sparse-ring ghosting into fine noise.
// That is what makes glow read as a true blurred silhouette (Photoshop-style
// outer glow) instead of overlapping circle copies.
const RING_R = array<f32, 4>(0.25, 0.5, 0.75, 1.0);
const RING_W = array<f32, 4>(1.0, 0.78, 0.5, 0.26);

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let flags = u32(in.ft.x + 0.5);
  let time = in.ft.y;
  let r = in.clampR;
  let rs = max(r.zw - r.xy, vec2f(0.0001));
  var uv = in.uv;
  var local = (uv - r.xy) / rs;

  // \u2500\u2500 ONE uv distortion (pixelate > glitch > wobble) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  if ((flags & 8u) != 0u) {              // pixelate: snap to a cell grid
    let cells = max(2.0, in.p2.x);
    local = (floor(local * cells) + 0.5) / cells;
    uv = r.xy + local * rs;
  } else if ((flags & 32u) != 0u) {      // glitch: band jumps
    let band = floor(local.y * 12.0);
    let tick = floor(time * 14.0);
    let go = step(0.55, hash(vec2f(band * 3.1, tick + in.p2.w)));
    let jump = (hash(vec2f(band, tick)) - 0.5) * in.p2.z * go;
    uv = vec2f(uv.x + jump * rs.x, uv.y);
  } else if ((flags & 16u) != 0u) {      // wobble: sine band ripple
    uv = vec2f(uv.x + sin(local.y * 14.0 + time * 6.2831 * 1.4) * in.p2.y, uv.y);
  }

  // \u2500\u2500 Sample (glitch splits RGB; split = 0 otherwise) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  let split = select(0.0, in.p2.z * rs.x * 0.35, (flags & 32u) != 0u);
  let cR = smpl(uv + vec2f(split, 0.0), r);
  let cC = smpl(uv, r);
  let cB = smpl(uv - vec2f(split, 0.0), r);
  var body = vec4f(cR.r, cC.g, cB.b, max(cC.a, max(cR.a, cB.a) * step(0.001, split)));

  // \u2500\u2500 Halo taps (outline / blur share one jittered ring set) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  var near = 0.0;
  var blurAcc = body * 1.6;
  var wSum = 1.6;
  let jit = hash(floor(in.pos.xy)) * 0.7854;    // per-pixel ring rotation
  for (var ring = 0u; ring < 4u; ring++) {
    let rr = RING_R[ring];
    let rw = RING_W[ring];
    for (var k = 0u; k < 8u; k++) {
      let ang = (f32(k) + f32(ring) * 0.4) * 0.7854 + jit;
      let o = vec2f(cos(ang), sin(ang)) * rr * in.p1.xy;
      let s = smpl(uv + o, r);
      near = max(near, s.a * step(0.7, rr));    // outline reads the outer ring
      blurAcc += s * rw;
      wSum += rw;
    }
  }

  if ((flags & 4u) != 0u) { body = blurAcc / wSum; }  // blur

  var a = body.a * in.base.a;
  var rgb = body.rgb * in.base.rgb;

  // \u2500\u2500 ONE alpha gate (reveal > dissolve) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  var edge = 0.0;
  if ((flags & 128u) != 0u) {            // reveal: circular clip
    let t = abs(in.p1.w);
    let dist = length((local - 0.5) * vec2f(rs.x / rs.y, 1.0) * vec2f(1.0, 1.0)) * 1.15;
    var vis = 1.0 - smoothstep(t - 0.03, t, dist / 0.85);
    if (in.p1.w < 0.0) { vis = 1.0 - vis; }
    a = a * vis;
  } else if ((flags & 64u) != 0u) {      // dissolve: smooth organic noise
    let t = in.p1.z * 1.12;              // overshoot so t=1 is fully gone
    let seed = vec2f(in.p2.w * 13.7, in.p2.w * 7.3);
    let n = 0.65 * vnoise(local * 5.0 + seed) + 0.35 * vnoise(local * 11.0 + seed * 1.7);
    let keep = smoothstep(t - 0.04, t + 0.04, n);
    edge = keep * (1.0 - smoothstep(t, t + 0.16, n));
    a = a * keep;
  }

  // \u2500\u2500 Colour-over (flash / tint) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  rgb = mix(rgb, in.cmod.rgb, in.cmod.a);

  // \u2500\u2500 Compose: body over halo (glow lives in the GlowPass, not here) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  var outC = vec4f(rgb * a, a);
  if ((flags & 2u) != 0u) {              // outline: rim fills smoothly under the AA edge
    let rim = step(0.3, near) * (1.0 - body.a) * in.halo.a;
    outC = vec4f(outC.rgb + in.halo.rgb * rim, outC.a + rim);
  }
  // dissolve's burning edge rides the halo slot's colour
  outC = vec4f(outC.rgb + in.halo.rgb * edge * body.a, outC.a);
  return outC;
}
`,kp="#ffffff",_p="#ff9a3d",Rp=class{format;data;count=0;capacity;uniformData=new Float32Array(4);filter;device;pipeline;layout;sampler;uniforms;instances;textureView=null;bind=null;constructor(t,e,s={}){this.format=e,this.capacity=s.capacity??2048,this.filter=s.filter??"linear",this.data=new Float32Array(this.capacity*es),this.rebuild(t)}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}}]});let e=t.createShaderModule({code:Ap});e.getCompilationInfo().then(s=>{for(let i of s.messages)i.type==="error"&&console.error(`FxBatch WGSL ${i.lineNum}:${i.linePos} ${i.message}`)}),this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-strip"}}),this.sampler=t.createSampler({magFilter:this.filter,minFilter:this.filter}),this.uniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.instances=t.createBuffer({size:this.capacity*es*4,usage:b.STORAGE|b.COPY_DST}),this.bind=null,this.textureView=null}setTexture(t){this.textureView=t,this.makeBind()}makeBind(){this.textureView&&(this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.instances}},{binding:2,resource:this.sampler},{binding:3,resource:this.textureView}]}))}begin(t,e,s,i){this.count=0,this.uniformData.set([t,e,s,i])}push(t,e,s,i,a,r,o,n,l,c,h,f,u,p){this.count===this.capacity&&this.grow();let d=0,m=0,v=[0,0,0,0];l.outline&&(d|=wp,m=Math.max(m,l.outline.size??2),v=B(l.outline.color??kp)),l.blur&&(d|=Tp,m=Math.max(m,l.blur.size??4)),l.pixelate?d|=Sp:l.glitch?d|=Ep:l.wobble&&(d|=Mp);let g=0,y=0,T=0;l.reveal?(d|=zp,y=Math.max(1e-4,Math.min(1,l.reveal.t))*(l.reveal.invert?-1:1)):l.dissolve&&(d|=Pp,g=Math.max(0,Math.min(1,l.dissolve.t)),T=l.dissolve.seed??0,l.outline||(v=B(l.dissolve.color??_p)));let w=new Float32Array(16);if(l.flash||l.tint){let S=l.flash?l.flash.amount??1:l.tint.amount??.4,A=l.flash;A?.duration&&A._left!==void 0&&(S*=Math.max(0,A._left/A.duration)),S=Math.min(1,Math.max(0,S));let _=l.flash?void 0:l.tint.colors,R=B(l.flash?.color??l.tint?.color??"#ffffff");for(let C=0;C<4;C++){let D=_?B(_[C]):R;w[C*4]=D[0],w[C*4+1]=D[1],w[C*4+2]=D[2],w[C*4+3]=S*D[3]}}let E=(a.u1-a.u0)*(m/Math.max(1,s)),z=(a.v1-a.v0)*(m/Math.max(1,i)),P=a.u0-E,k=a.u1+E;if(o){let S=P;P=k,k=S}let M=this.count*es,x=this.data;x[M]=t-m,x[M+1]=e-m,x[M+2]=s+m*2,x[M+3]=i+m*2,x[M+4]=r,x[M+5]=d,x[M+6]=n/Ct,x[M+7]=c,x[M+8]=h,x[M+9]=f,x[M+10]=u,x[M+11]=p,x[M+12]=P,x[M+13]=a.v0-z,x[M+14]=k,x[M+15]=a.v1+z,x[M+16]=a.u0,x[M+17]=a.v0,x[M+18]=a.u1,x[M+19]=a.v1,x[M+20]=v[0],x[M+21]=v[1],x[M+22]=v[2],x[M+23]=v[3],x[M+24]=E||(a.u1-a.u0)*.05,x[M+25]=z||(a.v1-a.v0)*.05,x[M+26]=g,x[M+27]=y,x[M+28]=l.pixelate?Math.max(2,s/Math.max(1,l.pixelate.size??4)):0,x[M+29]=l.wobble?(a.u1-a.u0)*((l.wobble.size??3)/Math.max(1,s)):0,x[M+30]=l.glitch?(l.glitch.amount??6)/Math.max(1,s):0,x[M+31]=T,x.set(w,M+32),this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*es);t.set(this.data),this.data=t,this.instances.destroy(),this.instances=this.device.createBuffer({size:this.capacity*es*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind()}flush(t){return this.count===0||!this.bind?0:(this.device.queue.writeBuffer(this.uniforms,0,this.uniformData),this.device.queue.writeBuffer(this.instances,0,this.data.buffer,0,this.count*es*4),t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(4,this.count),this.count)}},ss=12;function Cp(t){let e=t.length;if(e<3)return[];let s=t.map((l,c)=>c),i=(l,c,h)=>(t[c].x-t[l].x)*(t[h].y-t[l].y)-(t[c].y-t[l].y)*(t[h].x-t[l].x),a=0;for(let l=0;l<e;l++){let c=(l+1)%e;a+=t[l].x*t[c].y-t[c].x*t[l].y}a<0&&s.reverse();let r=(l,c,h,f)=>{let u=Ho(t[f],t[l],t[c]),p=Ho(t[f],t[c],t[h]),d=Ho(t[f],t[h],t[l]);return!((u<0||p<0||d<0)&&(u>0||p>0||d>0))},o=[],n=e*e;for(;s.length>3&&n-- >0;){let l=!1;for(let c=0;c<s.length;c++){let h=s[(c-1+s.length)%s.length],f=s[c],u=s[(c+1)%s.length];if(i(h,f,u)<=0)continue;let p=!0;for(let d of s)if(d!==h&&d!==f&&d!==u&&r(h,f,u,d)){p=!1;break}if(p){o.push(h,f,u),s.splice(c,1),l=!0;break}}if(!l)break}return s.length===3&&o.push(s[0],s[1],s[2]),o}function Ho(t,e,s){return(s.x-e.x)*(t.y-e.y)-(s.y-e.y)*(t.x-e.x)}var Lp=`
struct U { view: vec4f }
struct Inst { tri: vec4f, c: vec4f, color: vec4f }
struct VSOut { @builtin(position) pos: vec4f, @location(0) color: vec4f }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  var p = d.c.xy;
  if (vi == 0u) { p = d.tri.xy; } else if (vi == 1u) { p = d.tri.zw; }
  let ndc = (p - u.view.xy) / u.view.zw * 2.0 - 1.0;
  var o: VSOut;
  o.pos = vec4f(ndc.x, -ndc.y, 0.0, 1.0);
  o.color = d.color;
  return o;
}
@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  return vec4f(in.color.rgb * in.color.a, in.color.a);   // premultiplied
}
`,Fp=class{format;data;count=0;capacity=2048;uniformData=new Float32Array(4);device;pipeline;layout;uniforms;instances;bind;constructor(t,e){this.format=e,this.data=new Float32Array(this.capacity*ss),this.rebuild(t)}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let e=t.createShaderModule({code:Lp});e.getCompilationInfo().then(s=>{for(let i of s.messages)i.type==="error"&&console.error(`TriBatch WGSL ${i.lineNum}:${i.linePos} ${i.message}`)}),this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"}}),this.uniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.instances=t.createBuffer({size:this.capacity*ss*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind()}makeBind(){this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.instances}}]})}begin(t,e,s,i){this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i,this.count=0}push(t,e,s,i,a,r,o,n,l,c){this.count>=this.capacity&&this.grow();let h=this.count*ss,f=this.data;f[h]=t,f[h+1]=e,f[h+2]=s,f[h+3]=i,f[h+4]=a,f[h+5]=r,f[h+6]=0,f[h+7]=0,f[h+8]=o,f[h+9]=n,f[h+10]=l,f[h+11]=c,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*ss);t.set(this.data),this.data=t,this.instances.destroy(),this.instances=this.device.createBuffer({size:this.capacity*ss*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind()}flush(t){this.count!==0&&(this.device.queue.writeBuffer(this.uniforms,0,this.uniformData),this.device.queue.writeBuffer(this.instances,0,this.data.buffer,0,this.count*ss*4),t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(3,this.count))}},yu=class{cutout;blend;atlas;add;fxb;glow;grid;tri;zCursor=0;time=0;constructor(t,e,s,i=e,a=null,r=null,o=null,n=null){this.cutout=t,this.blend=e,this.atlas=s,this.add=i,this.fxb=a,this.glow=r,this.grid=o,this.tri=n}viewW=0;viewH=0;get w(){return this.viewW}get h(){return this.viewH}begin(t,e,s,i,a=0){this.zCursor=0,this.time=a,this.viewW=s,this.viewH=i,this.cutout.begin(t,e,s,i),this.blend.begin(t,e,s,i),this.add!==this.blend&&this.add.begin(t,e,s,i),this.fxb?.begin(t,e,s,i),this.glow?.begin(t,e,s,i),this.grid?.begin(t,e,s,i,a)}part(t,e,s,i,a,r,o,n,l,c){let h=c?this.add:this.blend,f=this.nextZ();if(a>=0){let u=this.atlas.frames[a];if(!u)return;h.push(t-s,e-s,s*2,s*2,u,0,i,0,f,r,o,n,l)}else h.push(t-s,e-s,s*2,s*2,this.atlas.frames[0],1,0,0,f,r,o,n,l)}nextZ(){return++this.zCursor}sprite(t,e,s,i){let a=this.atlas.frames[t];if(!a)return;let r=i?.tint?B(i.tint):Ii,o=(i?.alpha??1)*r[3],n=i?.w??a.w,l=i?.h??a.h;if(i?.deform&&this.grid){this.grid.push(e,s,n,l,a,i.rot??0,i.flipX??!1,i.z??this.nextZ(),i.deform,r[0],r[1],r[2],o);return}let c=i?.fx;if(c){if(c.shake){let h=c.shake.duration&&c.shake._left!==void 0?Math.max(0,c.shake._left/c.shake.duration):1;e+=(Math.random()*2-1)*c.shake.amount*h,s+=(Math.random()*2-1)*c.shake.amount*h}if(c.squash){let h=Math.sin((c.squash._t??this.time)*(c.squash.speed??2)*Math.PI*2),f=c.squash.amount??.15,u=e+n/2,p=s+l;n*=1+h*f,l*=1-h*f,e=u-n/2,s=p-l}if(c.glow&&this.glow){let h=B(c.glow.color??"#ffe08a");this.glow.stamp(e,s,n,l,a,i?.rot??0,i?.flipX??!1,h[0],h[1],h[2],h[3],c.glow.size??16)}if(bp(c)&&this.fxb){this.fxb.push(e,s,n,l,a,i?.rot??0,i?.flipX??!1,i?.z??this.nextZ(),c,this.time,r[0],r[1],r[2],o);return}}(i?.blend||o<1?this.blend:this.cutout).push(e,s,n,l,a,0,i?.rot??0,i?.flipX?1:0,i?.z??this.nextZ(),r[0],r[1],r[2],o,i?.uvScroll?.x??0,i?.uvScroll?.y??0,i?.uvRepeat?.x??1,i?.uvRepeat?.y??1)}rect(t,e,s,i,a="#ffffff",r=1,o=0){let n=B(a);this.blend.push(t,e,s,i,this.atlas.frames[0],3,o,0,this.nextZ(),n[0],n[1],n[2],r*n[3])}line(t,e,s,i,a,r="#ffffff",o=1){let n=s-t,l=i-e,c=Math.hypot(n,l);if(c<1e-4)return;let h=B(r);this.blend.push((t+s-c)/2,(e+i-a)/2,c,a,this.atlas.frames[0],3,Math.atan2(l,n),0,this.nextZ(),h[0],h[1],h[2],o*h[3])}trailSegment(t,e,s,i,a,r,o,n){let l=s-t,c=i-e,h=Math.hypot(l,c);if(h<1e-4)return;let f=B(r);(n?this.add:this.blend).push((t+s-h)/2,(e+i-a)/2,h,a,this.atlas.frames[0],3,Math.atan2(c,l),0,this.nextZ(),f[0],f[1],f[2],o*f[3])}poly(t,e,s="#ffffff",i=1){for(let a=1;a<t.length;a++)this.line(t[a-1].x,t[a-1].y,t[a].x,t[a].y,e,s,i);if(e>2.5)for(let a=1;a<t.length-1;a++)this.circle(t[a].x,t[a].y,e/2,s,i)}fill(t,e="#ffffff",s=1){if(!this.tri||t.length<3)return;let i=B(e),a=s*i[3],r=Cp(t);for(let o=0;o<r.length;o+=3){let n=t[r[o]],l=t[r[o+1]],c=t[r[o+2]];this.tri.push(n.x,n.y,l.x,l.y,c.x,c.y,i[0],i[1],i[2],a)}}circle(t,e,s,i="#ffffff",a=1){let r=B(i);this.blend.push(t-s,e-s,s*2,s*2,this.atlas.frames[0],1,0,0,this.nextZ(),r[0],r[1],r[2],a*r[3])}ring(t,e,s,i,a="#ffffff",r=1){let o=Math.min(1,Math.max(.02,i/Math.max(1,s))),n=B(a);this.blend.push(t-s,e-s,s*2,s*2,this.atlas.frames[0],2,0,o,this.nextZ(),n[0],n[1],n[2],r*n[3])}text(t,e,s,i,a){let r=a?.scale??1,o=a?.color?B(a.color):Ii,n=(a?.alpha??1)*o[3],l=a?.align??"left",c=s;if(l!=="left"){let f=t.measure(e,r);c=l==="center"?s-f/2:s-f}let h=a?.z??this.nextZ();for(let f of e){let u=t.glyphs.get(f);if(!u){c+=t.spaceAdvance*r;continue}let p=this.atlas.frames[u.frame];p&&this.blend.push(c,i,u.w*r,u.h*r,p,0,0,0,h,o[0],o[1],o[2],n),c+=u.advance*r}}msdfText(t,e,s,i){t.submit(e,s,i)}},Dp=class{step;maxSteps;alpha=0;acc=0;constructor(t=1/60,e=5){this.step=t,this.maxSteps=e}advance(t){this.acc+=Math.max(0,t);let e=Math.floor(this.acc/this.step);return e>this.maxSteps&&(this.acc-=(e-this.maxSteps)*this.step,e=this.maxSteps),this.acc-=e*this.step,this.alpha=this.acc/this.step,e}},Et=class{frames;frame;x;y;w;h;body;vel;acceleration;friction;maxVelocity;gravity;bounce;minBounceVelocity;collideWorldBounds;bounceEdges;last;_reflected=!1;tint;alpha;rot;flipX;blend;uvRepeat;uvScroll;z;fx;deform;vfx;anims;touching={up:!1,down:!1,left:!1,right:!1};dead=!1;pct;animName=null;animT=0;constructor(t={}){let e=(i,a)=>typeof i!="string"?i??0:((this.pct??={})[a]=parseFloat(i)/100,0);this.frames=t.frames??0,this.frame=t.frame??0,this.x=e(t.x,"x"),this.y=e(t.y,"y"),this.w=e(t.w,"w"),this.h=e(t.h,"h"),this.body=t.body??"dynamic",this.vel={x:t.vx??0,y:t.vy??0},this.acceleration={x:t.acceleration?.x??0,y:t.acceleration?.y??0},this.friction={x:t.friction?.x??0,y:t.friction?.y??0},this.maxVelocity={x:t.maxVelocity?.x??2e3,y:t.maxVelocity?.y??2e3},this.gravity=t.gravity??1,this.bounce=t.bounce??0,this.minBounceVelocity=t.minBounceVelocity??40,this.collideWorldBounds=t.collideWorldBounds??!1,this.bounceEdges=t.bounceEdges?{...t.bounceEdges}:null,this.last={x:this.x,y:this.y},this.tint=t.tint,this.alpha=t.alpha??1,this.rot=t.rot??0,this.flipX=t.flipX??!1,this.blend=t.blend??!1,this.uvRepeat=t.uvRepeat,this.uvScroll=t.uvScroll,this.z=t.z,this.fx=t.fx,this.deform=t.deform,this.vfx=t.vfx,this.anims=t.anims??{};let s=t.play??(this.anims.idle?"idle":null);s&&this.play(s)}update(t){}play(t,e=!1){this.animName===t&&!e||(this.animName=t,this.animT=0)}get playing(){return this.animName}get animDone(){let t=this.animName?this.anims[this.animName]:void 0;return!t||!t.once?!1:this.animT/t.time>=t.seq.length}stepAnim(t){this.animT+=t}get drawFrame(){let t=this.animName?this.anims[this.animName]:void 0;if(!t||t.seq.length===0)return this.frames+this.frame;let e=Math.floor(this.animT/t.time),s=t.once?t.seq[Math.min(e,t.seq.length-1)]:t.seq[e%t.seq.length];return this.frames+s}get centerX(){return this.x+this.w/2}get centerY(){return this.y+this.h/2}kill(){this.dead=!0}};var Bp=class{x=0;y=0;bounds=null;zoom=1;target=null;lerp=8;snapPending=!1;shakeT=0;shakeDur=0;shakePower=0;shakeX=0;shakeY=0;flashColor=null;flashT=0;flashDur=0;shake(t=6,e=.3){this.shakePower=t,this.shakeDur=this.shakeT=Math.max(.01,e)}flash(t="#ffffff",e=.25){this.flashColor=B(t),this.flashDur=this.flashT=Math.max(.01,e)}get flashRGBA(){if(this.flashT<=0||!this.flashColor)return null;let[t,e,s,i]=this.flashColor;return[t,e,s,i*(this.flashT/this.flashDur)]}follow(t,e){this.target=t,this.lerp=e?.lerp??8,this.snapPending=!!t&&(e?.snap??!0)}update(t,e,s){if(this.target){let i=this.target.centerX-e/2,a=this.target.centerY-s/2;if(this.snapPending)this.x=i,this.y=a,this.snapPending=!1;else{let r=this.lerp<=0?1:Math.min(1,this.lerp*t);this.x+=(i-this.x)*r,this.y+=(a-this.y)*r}}if(this.bounds&&(this.x=xu(this.x,this.bounds.x,this.bounds.w,e),this.y=xu(this.y,this.bounds.y,this.bounds.h,s)),this.shakeT>0){this.shakeT=Math.max(0,this.shakeT-t);let i=this.shakePower*(this.shakeT/this.shakeDur);this.shakeX=(Math.random()*2-1)*i||0,this.shakeY=(Math.random()*2-1)*i||0}else this.shakeX=this.shakeY=0;this.flashT>0&&(this.flashT=Math.max(0,this.flashT-t))}};function xu(t,e,s,i){let a=e+s-i;return a<e?e+(s-i)/2:Math.min(a,Math.max(e,t))}var Ip=class{tilesize;width;height;pxWidth;pxHeight;data;name=null;constructor(t,e){this.tilesize=t,this.data=e,this.height=e.length,this.width=e[0].length,this.pxWidth=this.width*this.tilesize,this.pxHeight=this.height*this.tilesize}getTile(t,e){let s=Math.floor(t/this.tilesize),i=Math.floor(e/this.tilesize);return s>=0&&s<this.width&&i>=0&&i<this.height?this.data[i][s]:0}setTile(t,e,s){let i=Math.floor(t/this.tilesize),a=Math.floor(e/this.tilesize);i>=0&&i<this.width&&a>=0&&a<this.height&&(this.data[a][i]=s)}},Iu=class Gu extends Ip{lastSlope=1;tiledef;constructor(e,s,i){super(e,s),this.tiledef=i||Gu.defaultTileDef;for(let a in this.tiledef){let r=parseInt(a,10);r>this.lastSlope&&(this.lastSlope=r)}}trace(e,s,i,a,r,o){let n={collision:{x:!1,y:!1,slope:!1},position:{x:e,y:s},tile:{x:0,y:0}},l=Math.ceil((Math.max(Math.abs(i),Math.abs(a))+.1)/this.tilesize);if(l>1){let c=i/l,h=a/l;for(let f=0;f<l&&(c||h)&&(this._traceStep(n,e,s,c,h,r,o,i,a,f),e=n.position.x,s=n.position.y,n.collision.x&&(c=0,i=0),n.collision.y&&(h=0,a=0),!n.collision.slope);f++);}else this._traceStep(n,e,s,i,a,r,o,i,a,0);return n}_traceStep(e,s,i,a,r,o,n,l,c,h){e.position.x+=a,e.position.y+=r;let f=0;if(a){let u=a>0?o:0,p=a<0?this.tilesize:0,d=Math.max(Math.floor(i/this.tilesize),0),m=Math.min(Math.ceil((i+n)/this.tilesize),this.height),v=Math.floor((e.position.x+u)/this.tilesize),g=Math.floor((s+u)/this.tilesize);if((h>0||v===g||g<0||g>=this.width)&&(g=-1),v>=0&&v<this.width){for(let y=d;y<m&&!(g!==-1&&(f=this.data[y][g],f>1&&f<=this.lastSlope&&this._checkTileDef(e,f,s,i,l,c,o,n,g,y)));y++)if(f=this.data[y][v],f===1||f>this.lastSlope||f>1&&this._checkTileDef(e,f,s,i,l,c,o,n,v,y)){if(f>1&&f<=this.lastSlope&&e.collision.slope)break;e.collision.x=!0,e.tile.x=f,s=e.position.x=v*this.tilesize-u+p,l=0;break}}}if(r){let u=r>0?n:0,p=r<0?this.tilesize:0,d=Math.max(Math.floor(e.position.x/this.tilesize),0),m=Math.min(Math.ceil((e.position.x+o)/this.tilesize),this.width),v=Math.floor((e.position.y+u)/this.tilesize),g=Math.floor((i+u)/this.tilesize);if((h>0||v===g||g<0||g>=this.height)&&(g=-1),v>=0&&v<this.height){for(let y=d;y<m&&!(g!==-1&&(f=this.data[g][y],f>1&&f<=this.lastSlope&&this._checkTileDef(e,f,s,i,l,c,o,n,y,g)));y++)if(f=this.data[v][y],f===1||f>this.lastSlope||f>1&&this._checkTileDef(e,f,s,i,l,c,o,n,y,v)){if(f>1&&f<=this.lastSlope&&e.collision.slope)break;e.collision.y=!0,e.tile.y=f,e.position.y=v*this.tilesize-u+p;break}}}}_checkTileDef(e,s,i,a,r,o,n,l,c,h){let f=this.tiledef[s];if(!f)return!1;let u=(c+f[0])*this.tilesize,p=(h+f[1])*this.tilesize,d=(f[2]-f[0])*this.tilesize,m=(f[3]-f[1])*this.tilesize,v=f[4],g=i+r+(m<0?n:0)-u,y=a+o+(d>0?l:0)-p;if(d*y-m*g>0){if(r*-m+o*d<0)return v;let T=Math.sqrt(d*d+m*m),w=m/T,E=-d/T,z=g*w+y*E,P=w*z,k=E*z;return P*P+k*k>=r*r+o*o?v||d*(y-o)-m*(g-r)<.5:(e.position.x=i+r-P,e.position.y=a+o-k,e.collision.slope={x:d,y:m,nx:w,ny:E},!0)}return!1}static defaultTileDef=(()=>{let s=.3333333333333333,i=2/3,a=!0,r=!1;return{5:[0,1,1,i,a],6:[0,i,1,s,a],7:[0,s,1,0,a],3:[0,1,1,.5,a],4:[0,.5,1,0,a],2:[0,1,1,0,a],10:[.5,1,1,0,a],21:[0,1,.5,0,a],32:[i,1,1,0,a],43:[s,1,i,0,a],54:[0,1,s,0,a],27:[0,0,1,s,a],28:[0,s,1,i,a],29:[0,i,1,1,a],25:[0,0,1,.5,a],26:[0,.5,1,1,a],24:[0,0,1,1,a],11:[0,0,.5,1,a],22:[.5,0,1,1,a],33:[0,0,s,1,a],44:[s,0,i,1,a],55:[i,0,1,1,a],16:[1,s,0,0,a],17:[1,i,0,s,a],18:[1,1,0,i,a],14:[1,.5,0,0,a],15:[1,1,0,.5,a],13:[1,1,0,0,a],8:[.5,1,0,0,a],19:[1,1,.5,0,a],30:[s,1,0,0,a],41:[i,1,s,0,a],52:[1,1,i,0,a],38:[1,i,0,1,a],39:[1,s,0,i,a],40:[1,0,0,s,a],36:[1,.5,0,1,a],37:[1,0,0,.5,a],35:[1,0,0,1,a],9:[1,0,.5,1,a],20:[.5,0,0,1,a],31:[1,0,i,1,a],42:[i,0,s,1,a],53:[s,0,0,1,a],12:[0,0,1,0,r],23:[1,1,0,1,r],34:[1,0,1,1,r],45:[0,1,0,0,r]}})();static staticNoCollision={trace(e,s,i,a){return{collision:{x:!1,y:!1,slope:!1},position:{x:e+i,y:s+a},tile:{x:0,y:0}}}}},Gp={tapMaxDuration:250,tapTolerance:8,doubleTapDelay:300,doubleTapDistance:16,longPressDelay:600,longPressTolerance:8,swipeMinDistance:20,swipeMinVelocity:300,panThreshold:4},Vp=class{canvas;mapToWorld;constructor(t=null,e){this.canvas=t,this.mapToWorld=e??((s,i)=>{let a=this.canvas?.getBoundingClientRect();return{x:s-(a?.left??0),y:i-(a?.top??0)}})}options={...Gp};byId=new Map;primary=null;reset(){for(let t of this.byId.values())t.longPressTimer!==null&&typeof window<"u"&&window.clearTimeout(t.longPressTimer);this.byId.clear(),this.primary=null}_lastTap=null;tapHandlers=[];doubleTapHandlers=[];longPressHandlers=[];panHandlers=[];swipeHandlers=[];downHandlers=[];upHandlers=[];moveHandlers=[];attached=!1;touchActionSet=!1;onTap(t){return this.tapHandlers.push(t),()=>ve(this.tapHandlers,t)}onDoubleTap(t){return this.doubleTapHandlers.push(t),()=>ve(this.doubleTapHandlers,t)}onLongPress(t){return this.longPressHandlers.push(t),()=>ve(this.longPressHandlers,t)}onPan(t){return this.panHandlers.push(t),()=>ve(this.panHandlers,t)}onSwipe(t){return this.swipeHandlers.push(t),()=>ve(this.swipeHandlers,t)}onPointerDown(t){return this.downHandlers.push(t),()=>ve(this.downHandlers,t)}onPointerUp(t){return this.upHandlers.push(t),()=>ve(this.upHandlers,t)}onPointerMove(t){return this.moveHandlers.push(t),()=>ve(this.moveHandlers,t)}get pointers(){let t=[];for(let e of this.byId.values())t.push(e);return t}get isAnyDown(){for(let t of this.byId.values())if(t.isDown)return!0;return!1}attach(){if(this.attached||(this.attached=!0,typeof document>"u"||!this.canvas))return;let t=this.canvas;t.addEventListener("mousedown",this.onMouseDown,{passive:!1}),typeof window<"u"&&(window.addEventListener("mousemove",this.onMouseMove,{passive:!1}),window.addEventListener("mouseup",this.onMouseUp,{passive:!1})),t.addEventListener("touchstart",this.onTouchStart,{passive:!1}),t.addEventListener("touchmove",this.onTouchMove,{passive:!1}),t.addEventListener("touchend",this.onTouchEnd,{passive:!1}),t.addEventListener("touchcancel",this.onTouchEnd,{passive:!1}),this.touchActionSet||(t.style.touchAction="none",this.touchActionSet=!0)}detach(){if(!this.attached||(this.attached=!1,this.byId.clear(),typeof document>"u"||!this.canvas))return;let t=this.canvas;t.removeEventListener("mousedown",this.onMouseDown),typeof window<"u"&&(window.removeEventListener("mousemove",this.onMouseMove),window.removeEventListener("mouseup",this.onMouseUp)),t.removeEventListener("touchstart",this.onTouchStart),t.removeEventListener("touchmove",this.onTouchMove),t.removeEventListener("touchend",this.onTouchEnd),t.removeEventListener("touchcancel",this.onTouchEnd),this.touchActionSet&&(t.style.touchAction="",this.touchActionSet=!1)}flushFrame(){for(let t of this.byId.values())t.dx=0,t.dy=0}onMouseDown=t=>{if(t.button!==0)return;let{x:e,y:s}=this.toWorld(t.clientX,t.clientY);this.pointerDown("mouse",e,s,!1)};onMouseUp=t=>{if(t.button!==0)return;let{x:e,y:s}=this.toWorld(t.clientX,t.clientY);this.pointerUp("mouse",e,s)};onMouseMove=t=>{let{x:e,y:s}=this.toWorld(t.clientX,t.clientY),i=this.byId.get("mouse");if(i?.isDown)this.pointerMove("mouse",e,s,!1);else if(this.isInsideCanvas(t.clientX,t.clientY))this.pointerMove("mouse",e,s,!1);else if(i){let a=i.x,r=i.y;i.x=e,i.y=s,i.dx=e-a,i.dy=s-r,this.fire(this.moveHandlers,i)}};isInsideCanvas(t,e){let s=this.canvas.getBoundingClientRect();return t>=s.left&&t<=s.right&&e>=s.top&&e<=s.bottom}onTouchStart=t=>{t.preventDefault();for(let e of Array.from(t.changedTouches)){let{x:s,y:i}=this.toWorld(e.clientX,e.clientY);this.pointerDown(String(e.identifier),s,i,!0)}};onTouchMove=t=>{t.preventDefault();for(let e of Array.from(t.changedTouches)){let{x:s,y:i}=this.toWorld(e.clientX,e.clientY);this.pointerMove(String(e.identifier),s,i,!0)}};onTouchEnd=t=>{t.preventDefault();for(let e of Array.from(t.changedTouches)){let{x:s,y:i}=this.toWorld(e.clientX,e.clientY);this.pointerUp(String(e.identifier),s,i)}};toWorld(t,e){return this.mapToWorld(t,e)}pointerDown(t,e,s,i=!1){let a=performance.now(),r=this.byId.get(t);r?(r.x=e,r.y=s,r.startX=e,r.startY=s,r.dx=0,r.dy=0,r.vx=0,r.vy=0,r.isDown=!0,r.downTime=a,r.isTouch=i,r.recentSamples.length=0,r.panStarted=!1):(r={id:t,x:e,y:s,startX:e,startY:s,dx:0,dy:0,vx:0,vy:0,isDown:!0,downTime:a,isTouch:i,longPressTimer:null,recentSamples:[],panStarted:!1},this.byId.set(t,r)),r.recentSamples.push({x:e,y:s,t:a}),typeof window<"u"&&(r.longPressTimer=window.setTimeout(()=>{r&&(r.longPressTimer=null,r.isDown&&((r.x-r.startX)**2+(r.y-r.startY)**2>this.options.longPressTolerance**2||this.fire(this.longPressHandlers,{pointer:r,x:r.x,y:r.y,duration:performance.now()-r.downTime})))},this.options.longPressDelay)),this.recomputePrimary(),this.fire(this.downHandlers,r)}pointerMove(t,e,s,i=!1){let a=this.byId.get(t);if(!a){if(i)return;a={id:t,x:e,y:s,startX:e,startY:s,dx:0,dy:0,vx:0,vy:0,isDown:!1,downTime:0,isTouch:!1,longPressTimer:null,recentSamples:[],panStarted:!1},this.byId.set(t,a)}let r=a.x,o=a.y;if(a.x=e,a.y=s,a.dx=e-r,a.dy=s-o,a.isDown){let n=performance.now();for(a.recentSamples.push({x:e,y:s,t:n});a.recentSamples.length>1&&n-a.recentSamples[0].t>80;)a.recentSamples.shift();if(a.recentSamples.length>=2){let h=a.recentSamples[0],f=a.recentSamples[a.recentSamples.length-1],u=(f.t-h.t)/1e3;u>0&&(a.vx=(f.x-h.x)/u,a.vy=(f.y-h.y)/u)}let l=e-a.startX,c=s-a.startY;!a.panStarted&&l*l+c*c>=this.options.panThreshold**2&&(a.panStarted=!0),a.panStarted&&(a.longPressTimer!==null&&(typeof window<"u"&&window.clearTimeout(a.longPressTimer),a.longPressTimer=null),this.fire(this.panHandlers,{pointer:a,x:e,y:s,totalDx:l,totalDy:c,dx:a.dx,dy:a.dy}))}this.recomputePrimary(),this.fire(this.moveHandlers,a)}pointerUp(t,e,s){let i=this.byId.get(t);if(!i||!i.isDown)return;let a=performance.now();i.x=e,i.y=s,i.isDown=!1,i.longPressTimer!==null&&(typeof window<"u"&&window.clearTimeout(i.longPressTimer),i.longPressTimer=null);let r=a-i.downTime,o=e-i.startX,n=s-i.startY,l=Math.sqrt(o*o+n*n),c=i.recentSamples;for(;c.length>0&&a-c[0].t>80;)c.shift();if(c.length>=2){let h=c[0],f=c[c.length-1],u=(f.t-h.t)/1e3;u>0?(i.vx=(f.x-h.x)/u,i.vy=(f.y-h.y)/u):(i.vx=0,i.vy=0)}else i.vx=0,i.vy=0;if(r<=this.options.tapMaxDuration&&l<=this.options.tapTolerance){if(this._lastTap&&a-this._lastTap.t<=this.options.doubleTapDelay){let h=e-this._lastTap.x,f=s-this._lastTap.y;h*h+f*f<=this.options.doubleTapDistance*this.options.doubleTapDistance&&(this.fire(this.doubleTapHandlers,{pointer:i,x:e,y:s,interval:a-this._lastTap.t}),this._lastTap=null)}this.fire(this.tapHandlers,{pointer:i,x:e,y:s,duration:r}),this._lastTap={x:e,y:s,t:a,id:t}}else{let h=Math.sqrt(i.vx*i.vx+i.vy*i.vy);if(l>=this.options.swipeMinDistance&&h>=this.options.swipeMinVelocity){let f=Math.abs(o)>Math.abs(n)?o>0?"right":"left":n>0?"down":"up";this.fire(this.swipeHandlers,{pointer:i,x:e,y:s,direction:f,velocity:h,distance:l,angle:Math.atan2(n,o)})}}this.fire(this.upHandlers,i),i.isTouch&&this.byId.delete(t),this.recomputePrimary()}recomputePrimary(){let t=this.byId.get("mouse");if(t){this.primary=t;return}for(let e of this.byId.values())if(e.isDown){this.primary=e;return}this.primary=null}fire(t,e){let s=t.slice();for(let i of s)if(i(e)===!1)return}};function ve(t,e){let s=t.indexOf(e);s>=0&&t.splice(s,1)}function bu(t,e,s){return e>=t.x&&e<t.x+t.w&&s>=t.y&&s<t.y+t.h}var Up=class{scene;constructor(t){this.scene=t}_unsubs=[];track(t){return this._unsubs.push(t),()=>{t();let e=this._unsubs.indexOf(t);e>=0&&this._unsubs.splice(e,1)}}key(...t){return this.scene.game.input.key(...t)}keyPressed(...t){return this.scene.game.input.keyPressed(...t)}toWorld(t){return this.scene.game.input.toWorld(t)}keys={};bind(t){let e=this;for(let s in t)e.scene.game.input.bind([...t[s]],s),this.keys[s]={get held(){return e.scene.game.input.state(s)},get pressed(){return e.scene.game.input.pressed(s)},get released(){return e.scene.game.input.released(s)}};return this.keys}get pointer(){return this.scene.game.input.pointer}get pointers(){return this.scene.game.input.pointers}onTap(t){return this.track(this.scene.game.input.onTap(t))}onDoubleTap(t){return this.track(this.scene.game.input.onDoubleTap(t))}onLongPress(t){return this.track(this.scene.game.input.onLongPress(t))}onPan(t){return this.track(this.scene.game.input.onPan(t))}onSwipe(t){return this.track(this.scene.game.input.onSwipe(t))}onText(t){return this.track(this.scene.game.input.onText(t))}onPointerDown(t){return this.track(this.scene.game.input.onPointerDown(t))}onPointerUp(t){return this.track(this.scene.game.input.onPointerUp(t))}onPointerMove(t){return this.track(this.scene.game.input.onPointerMove(t))}pointerCapture=new Map;attach(){let t=this.scene.game.input;t&&(this._unsubs.push(t.onPointerDown(e=>{let s=this.findTopSpriteAt(e.x,e.y);s&&(this.pointerCapture.set(e.id,s),s.onPointerDown&&s.onPointerDown(e))})),this._unsubs.push(t.onPointerUp(e=>{let s=this.pointerCapture.get(e.id);s&&!s.dead&&s.onPointerUp&&s.onPointerUp(e),this.pointerCapture.delete(e.id),this.dispatchHover(e)})),this._unsubs.push(t.onTap(e=>this.dispatchCaptured(e,"onTap"))),this._unsubs.push(t.onDoubleTap(e=>this.dispatchCaptured(e,"onDoubleTap"))),this._unsubs.push(t.onLongPress(e=>this.dispatchCaptured(e,"onLongPress"))),this._unsubs.push(t.onSwipe(e=>this.dispatchCapturedSwipe(e))),this._unsubs.push(t.onPan(e=>this.dispatchCaptured(e,"onPan"))),this._unsubs.push(t.onPointerMove(e=>this.dispatchHover(e))))}detach(){for(let t=0;t<this._unsubs.length;t++)this._unsubs[t]();this._unsubs.length=0,this.pointerCapture.clear()}dispatchCapturedSwipe(t){let e=this.pointerCapture.get(t.pointer.id);if(e&&e.onPan)return!1;e&&!e.dead&&e.onSwipe&&e.onSwipe(t)}findTopSpriteAt(t,e){let s=this.scene.sprites;for(let i=s.length-1;i>=0;i--){let a=s[i];if(!a.dead&&!(!a.onTap&&!a.onDoubleTap&&!a.onLongPress&&!a.onPan&&!a.onSwipe)&&bu(a,t,e))return a}return null}dispatchCaptured(t,e){let s=this.pointerCapture.get(t.pointer.id);if(!s||s.dead)return;let i=s[e];i&&i(t)}dispatchHover(t){let e=this.scene.sprites;for(let s=0;s<e.length;s++){let i=e[s];if(i.dead||!i.onPointerOver&&!i.onPointerOut)continue;let a=(!t.isTouch||t.isDown)&&bu(i,t.x,t.y);a&&!i.isPointerOver?(i.isPointerOver=!0,i.onPointerOver&&i.onPointerOver(t)):!a&&i.isPointerOver&&(i.isPointerOver=!1,i.onPointerOut&&i.onPointerOut(t))}}},Op=class{scene;pools=new Map;enabled=new Set;constructor(t){this.scene=t}spawn(t,e,s){this.enabled.add(t);let i=this.pools.get(t),a=i&&i.length?i.pop():new t;return e!==void 0&&(a.x=e),s!==void 0&&(a.y=s),a.dead=!1,a.reset?.(e,s),this.scene.sprites.includes(a)||this.scene.add(a),a}isEnabled(t){return this.enabled.has(t)}tryReturn(t){let e=t.constructor;if(!this.enabled.has(e))return!1;let s=this.pools.get(e);return s?s.push(t):this.pools.set(e,[t]),!0}drain(t){this.pools.delete(t)}drainAll(){this.pools.clear()}};function wu(t,e,s){return Math.min(s,Math.max(e,t))}function Tu(t){return t/180*Math.PI}var Su={min:Tu(44),max:Tu(136)},kt={l:0,t:0,r:0,b:0},Np=1024,Vu=class Kt{scene;gravity=0;worldBounds=null;continuous=!0;solverIterations=4;_solverMoved=!1;hashCellSize=null;effectors=[];joints=[];_debugHash=null;constructor(e){this.scene=e}screenBounds(){let e=this.scene.viewRect?.();return{x:0,y:0,w:e?.w??0,h:e?.h??0}}addEffector(e){return this.effectors.push(e),e}removeEffector(e){let s=this.effectors.indexOf(e);return s<0?!1:(this.effectors.splice(s,1),!0)}addJoint(e){return this.joints.push(e),e}removeJoint(e){let s=this.joints.indexOf(e);return s<0?!1:(this.joints.splice(s,1),!0)}updateJoints(e){for(let s=this.joints.length-1;s>=0;s--){let i=this.joints[s],a=i.anchor;if(i.sprite.dead||a.dead===!0){this.joints.splice(s,1);continue}i.enabled&&i.update(e)}}getNewVelocity(e,s,i,a,r){if(s)return wu(e+s*r,-a,a);if(i){let o=i*r;return e-o>0?e-o:e+o<0?e+o:0}return wu(e,-a,a)}updateBody(e,s){if(e._reflected=!1,e.last.x=e.x,e.last.y=e.y,e._body2d||(e.touching.up=e.touching.down=e.touching.left=e.touching.right=!1,e.body==="none")||e.body==="static")return;let i=e.body==="dynamic";if(i&&(e.vel.y+=this.gravity*s*e.gravity),e.vel.x=this.getNewVelocity(e.vel.x,e.acceleration.x,e.friction.x,e.maxVelocity.x,s),e.vel.y=this.getNewVelocity(e.vel.y,e.acceleration.y,e.friction.y,e.maxVelocity.y,s),i){for(let n=0;n<this.effectors.length;n++)this.effectors[n].apply(e,s,this);let a=e.vel.x*s,r=e.vel.y*s,o=this.scene.collisionMap.trace(e.x,e.y,a,r,e.w,e.h);this.handleMovementTrace(e,o)}else e.x+=e.vel.x*s,e.y+=e.vel.y*s;e.collideWorldBounds&&this.collideBounds(e),e.bounceEdges&&this.bounceWorldEdges(e)}handleMovementTrace(e,s){if(s.collision.y&&(e.bounce>0&&Math.abs(e.vel.y)>e.minBounceVelocity?e.vel.y*=-e.bounce:(e.vel.y>0?e.touching.down=!0:e.vel.y<0&&(e.touching.up=!0),e.vel.y=0)),s.collision.x&&(e.bounce>0&&Math.abs(e.vel.x)>e.minBounceVelocity?e.vel.x*=-e.bounce:(e.vel.x>0?e.touching.right=!0:e.vel.x<0&&(e.touching.left=!0),e.vel.x=0)),s.collision.slope){let i=s.collision.slope;if(e.bounce>0){let a=e.vel.x*i.nx+e.vel.y*i.ny;e.vel.x=(e.vel.x-i.nx*a*2)*e.bounce,e.vel.y=(e.vel.y-i.ny*a*2)*e.bounce}else{let a=i.x*i.x+i.y*i.y,r=(e.vel.x*i.x+e.vel.y*i.y)/a;e.vel.x=i.x*r,e.vel.y=i.y*r;let o=Math.atan2(i.x,i.y);o>Su.min&&o<Su.max&&(e.touching.down=!0)}}e.x=s.position.x,e.y=s.position.y}collideBounds(e){let s=this.worldBounds??this.screenBounds(),i=s.x,a=s.y,r=s.x+s.w-e.w,o=s.y+s.h-e.h;e.x<i?(e.x=i,e.touching.left=!0,e.vel.x<0&&(e.vel.x=this.bounceOffBound(e,e.vel.x))):e.x>r&&(e.x=r,e.touching.right=!0,e.vel.x>0&&(e.vel.x=this.bounceOffBound(e,e.vel.x))),e.y<a?(e.y=a,e.touching.up=!0,e.vel.y<0&&(e.vel.y=this.bounceOffBound(e,e.vel.y))):e.y>o&&(e.y=o,e.touching.down=!0,e.vel.y>0&&(e.vel.y=this.bounceOffBound(e,e.vel.y)))}bounceOffBound(e,s){return e.bounce>0&&Math.abs(s)>e.minBounceVelocity?-s*e.bounce:0}bounceWorldEdges(e){let s=e.bounceEdges,i=this.worldBounds??this.screenBounds(),a=i.x,r=i.y,o=i.x+i.w-e.w,n=i.y+i.h-e.h;s.left&&e.x<a?(e.x=a,e.vel.x<0&&(e.vel.x=-e.vel.x)):s.right&&e.x>o&&(e.x=o,e.vel.x>0&&(e.vel.x=-e.vel.x)),s.top&&e.y<r?(e.y=r,e.vel.y<0&&(e.vel.y=-e.vel.y)):s.bottom&&e.y>n&&(e.y=n,e.vel.y>0&&(e.vel.y=-e.vel.y))}reflect(e,s){if(e._reflected)return;e._reflected=!0;let i=s.overlap??0;s.side==="top"||s.side==="bottom"?(e.vel.y=-e.vel.y,e.y+=s.side==="top"?-i:i):(e.vel.x=-e.vel.x,e.x+=s.side==="left"?-i:i)}resetBody(e,s,i){e.x=s,e.y=i,e.last.x=s,e.last.y=i,e.vel.x=0,e.vel.y=0,e.acceleration.x=0,e.acceleration.y=0}static touches(e,s){return!(e.x>=s.x+s.w||e.x+e.w<=s.x||e.y>=s.y+s.h||e.y+e.h<=s.y)}static distanceTo(e,s){let i=e.centerX-s.centerX,a=e.centerY-s.centerY;return Math.sqrt(i*i+a*a)}static angleTo(e,s){return Math.atan2(s.centerY-e.centerY,s.centerX-e.centerX)}static contactBetween(e,s){let i=e.centerX-s.centerX,a=e.centerY-s.centerY,r=(e.w+s.w)/2-Math.abs(i),o=(e.h+s.h)/2-Math.abs(a);return r<o?{side:i<0?"left":"right",overlap:r}:{side:a<0?"top":"bottom",overlap:o}}static movedFast(e){return Math.abs(e.x-e.last.x)>e.w/2||Math.abs(e.y-e.last.y)>e.h/2}static sweptContact(e,s){let i=e.w/2,a=e.h/2,r=s.w/2,o=s.h/2,n=e.last.x+i-(s.last.x+r),l=e.last.y+a-(s.last.y+o),c=e.x-e.last.x-(s.x-s.last.x),h=e.y-e.last.y-(s.y-s.last.y),f=(e.w+s.w)/2,u=(e.h+s.h)/2,p=-1/0,d=1/0,m="x";if(c===0){if(n<-f||n>f)return null}else{let v=(-f-n)/c,g=(f-n)/c;if(v>g){let y=v;v=g,g=y}v>p&&(p=v,m="x"),g<d&&(d=g)}if(h===0){if(l<-u||l>u)return null}else{let v=(-u-l)/h,g=(u-l)/h;if(v>g){let y=v;v=g,g=y}v>p&&(p=v,m="y"),g<d&&(d=g)}return p>d||p<0||p>1?null:{contact:{side:m==="x"?c>0?"left":"right":h>0?"top":"bottom",overlap:0},toi:p}}checkOverlaps(){this._debugHash=null;let e=this.scene._solids;if(e.length){let s=Math.max(1,this.solverIterations|0);for(let i=0;i<s;i++){this._solverMoved=!1;let a=i===0;for(let r of e){let o=a?r.cb:void 0;this.checkPairs(r.a,r.b,(n,l,c)=>{this.solveContact(n,l,c,a),o&&o(n,l,this.scene)},a)}if(!this._solverMoved)break}for(let i of e)this.checkPairs(i.a,i.b,(a,r,o)=>{a.body==="dynamic"&&r.body==="dynamic"||this.solveContact(a,r,o,!1,!0)},!1)}for(let s of this.scene._hits){let i=s.cb;this.checkPairs(s.a,s.b,(a,r,o)=>i(a,r,o))}}solveContact(e,s,i,a=!0,r=!1){if(e.body==="sensor"||s.body==="sensor")return;let o=e.body==="dynamic",n=s.body==="dynamic";if(!o&&!n)return;let l=i.overlap??0,c=i.side==="top"||i.side==="bottom",h=i.side==="left"||i.side==="top"?-1:1;if(o&&n){let m=this.nudge(e,c,h*l/2),v=this.nudge(s,c,m-h*l),g=m-h*l-v;g!==0&&this.nudge(e,c,-g)}else if(o){let m=this.nudge(e,c,h*l,0,r),v=h*l-m;v!==0&&s.body==="kinematic"&&this.nudge(s,c,-v)}else{let m=this.nudge(s,c,-h*l,0,r),v=-h*l-m;v!==0&&e.body==="kinematic"&&this.nudge(e,c,-v)}i.side==="top"?(e.touching.down=!0,s.touching.up=!0):i.side==="bottom"?(e.touching.up=!0,s.touching.down=!0):i.side==="left"?(e.touching.right=!0,s.touching.left=!0):(e.touching.left=!0,s.touching.right=!0);let f=c?e.vel.y:e.vel.x,u=c?s.vel.y:s.vel.x,p=f-u,d=p*h<0;if(d)if(o&&n){let m=Math.abs(p)<Math.max(e.minBounceVelocity,s.minBounceVelocity),v=(f+u)/2,g=m?v:v+(v-f)*e.bounce,y=m?v:v+(v-u)*s.bounce;c?(e.vel.y=g,s.vel.y=y):(e.vel.x=g,s.vel.x=y)}else{let m=o?e:s,v=o?f:u,g=o?u:f,y=m.bounce>0&&Math.abs(p)>m.minBounceVelocity?g-(v-g)*m.bounce:g;c?m.vel.y=y:m.vel.x=y}c&&d&&(i.side==="top"&&o&&e.vel.y>=s.vel.y?a&&s.body==="kinematic"&&this.nudge(e,!1,s.x-s.last.x):i.side==="bottom"&&n&&s.vel.y<=e.vel.y&&a&&e.body==="kinematic"&&this.nudge(s,!1,e.x-e.last.x))}nudge(e,s,i,a=0,r=!1){if(i===0||a>8)return 0;let o=this.scene.collisionMap.trace(e.x,e.y,s?0:i,s?i:0,e.w,e.h),n=s?o.position.y-e.y:o.position.x-e.x,l=i>0?1:-1,c=Math.abs(n);if(c>0){let f=this.blockersInPath(e,s,l,c);for(let u=0;u<f.length&&c>0;u++){let{o:p,d}=f[u];if(d>=c)break;if(p.body==="static"||p.body==="kinematic"&&!r)c=d;else{let m=Math.abs(this.nudge(p,s,l*(c-d),a+1));r||(c=Math.min(c,d+m))}}}let h=l*c;return h!==0&&(s?e.y+=h:e.x+=h,this._solverMoved=!0),h}blockersInPath(e,s,i,a){let r=[],o=e.x,n=e.y,l=o+e.w,c=n+e.h,h=this.scene.sprites;for(let f=0;f<h.length;f++){let u=h[f];if(u===e||u.dead||u.body==="sensor"||u.body==="none"||!this.sharesSolidPair(e,u))continue;let p=u.x,d=u.y,m=p+u.w,v=d+u.h,g;if(s){if(m<=o||p>=l)continue;if(i>0)if(d>=c)g=d-c;else if(v>n&&d+v>n+c)g=0;else continue;else if(v<=n)g=n-v;else if(d<c&&d+v<n+c)g=0;else continue}else{if(v<=n||d>=c)continue;if(i>0)if(p>=l)g=p-l;else if(m>o&&p+m>o+l)g=0;else continue;else if(m<=o)g=o-m;else if(p<l&&p+m<o+l)g=0;else continue}g<a&&r.push({o:u,d:g})}return r.sort((f,u)=>f.d-u.d),r}sharesSolidPair(e,s){let i=this.scene._solids;for(let a=0;a<i.length;a++){let r=i[a];if(e instanceof r.a&&s instanceof r.b||e instanceof r.b&&s instanceof r.a)return!0}return!1}checkPairs(e,s,i,a=!0){let r=this.scene.sprites,o=e===s,n=[],l=[];for(let f=0;f<r.length;f++){let u=r[f];u.dead||(u instanceof e&&n.push(u),!o&&u instanceof s&&l.push(u))}let c=a&&this.continuous&&(Mu(n)||!o&&Mu(l)),h=o?n.length*(n.length-1)/2:n.length*l.length;if(h>Np)this.checkOverlapsHashed(n,o?n:l,o,c,i,h);else if(o)for(let f=0;f<n.length;f++)for(let u=f+1;u<n.length;u++)n[f].dead||n[u].dead||(Kt.touches(n[f],n[u])?i(n[f],n[u],Kt.contactBetween(n[f],n[u])):c&&this.sweepPair(n[f],n[u],i));else for(let f=0;f<n.length;f++)for(let u=0;u<l.length;u++)n[f].dead||l[u].dead||(Kt.touches(n[f],l[u])?i(n[f],l[u],Kt.contactBetween(n[f],l[u])):c&&this.sweepPair(n[f],l[u],i))}checkOverlapsHashed(e,s,i,a,r,o){let n=this.hashCellSize??Wp(e,i?null:s),l=new Hp(n);for(let u=0;u<s.length;u++)Eu(s[u]),l.insert(s[u],kt.l,kt.t,kt.r,kt.b);let c=i?Xp(e):null,h=new Set,f=0;for(let u=0;u<e.length;u++){let p=e[u];if(p.dead)continue;h.clear(),i&&h.add(p);let d=i?u:0;Eu(p),l.query(kt.l,kt.t,kt.r,kt.b,h,m=>{p.dead||m.dead||i&&c.get(m)<d||(f++,Kt.touches(p,m)?r(p,m,Kt.contactBetween(p,m)):a&&this.sweepPair(p,m,r))})}this._debugHash={cellSize:n,cells:l.cells,narrow:f,brute:o}}sweepPair(e,s,i){if(!Kt.movedFast(e)&&!Kt.movedFast(s))return;let a=Kt.sweptContact(e,s);a&&(e.x=e.last.x+a.toi*(e.x-e.last.x),e.y=e.last.y+a.toi*(e.y-e.last.y),i(e,s,a.contact))}};function Mu(t){for(let e=0;e<t.length;e++)if(Vu.movedFast(t[e]))return!0;return!1}function Eu(t){let e=t.x,s=t.y,i=t.w,a=t.h,r=t.last.x-t.x,o=t.last.y-t.y;kt.l=r<0?e+r:e,kt.r=r>0?e+i+r:e+i,kt.t=o<0?s+o:s,kt.b=o>0?s+a+o:s+a}function Wp(t,e){let s=0,i=0;for(let r=0;r<t.length;r++)s+=(t[r].w+t[r].h)*.5,i++;if(e)for(let r=0;r<e.length;r++)s+=(e[r].w+e[r].h)*.5,i++;let a=i?s/i:32;return Math.min(2048,Math.max(16,Math.round(a)))}function Xp(t){let e=new Map;for(let s=0;s<t.length;s++)e.set(t[s],s);return e}var Hp=class Jo{cellSize;inv;buckets=new Map;cells=new Map;constructor(e){this.cellSize=e>0?e:1,this.inv=1/this.cellSize}static key(e,s){return(e&65535)<<16|s&65535}insert(e,s,i,a,r){let o=Math.floor(s*this.inv),n=Math.floor(a*this.inv),l=Math.floor(i*this.inv),c=Math.floor(r*this.inv);for(let h=l;h<=c;h++)for(let f=o;f<=n;f++){let u=Jo.key(f,h),p=this.buckets.get(u);p?p.push(e):this.buckets.set(u,[e]);let d=this.cells.get(u);d?d.count++:this.cells.set(u,{cx:f,cy:h,count:1})}}query(e,s,i,a,r,o){let n=Math.floor(e*this.inv),l=Math.floor(i*this.inv),c=Math.floor(s*this.inv),h=Math.floor(a*this.inv);for(let f=c;f<=h;f++)for(let u=n;u<=l;u++){let p=this.buckets.get(Jo.key(u,f));if(p)for(let d=0;d<p.length;d++){let m=p[d];r.has(m)||(r.add(m),o(m))}}}},Pt=class{game;camera=new Bp;input=new Up(this);physics=new Vu(this);physics2d=null;get gravity(){return this.physics.gravity}set gravity(t){this.physics.gravity=t}sprites=[];collisionMap=Iu.staticNoCollision;backgroundMaps=[];pool=new Op(this);vfx=new qn;events=[];solids=[];ons=[];get _solids(){return this.solids}get _hits(){return this.ons}_listeners=new Map;frameSizer=null;viewRect=null;add(t){if(t.pct&&this.viewRect){let e=this.viewRect();t.pct.x!==void 0&&(t.x=e.x+t.pct.x*e.w),t.pct.y!==void 0&&(t.y=e.y+t.pct.y*e.h),t.pct.w!==void 0&&(t.w=t.pct.w*e.w),t.pct.h!==void 0&&(t.h=t.pct.h*e.h),t.pct=void 0}if(t.last.x=t.x,t.last.y=t.y,(t.w===0||t.h===0)&&this.frameSizer){let e=this.frameSizer(t.frames+t.frame);t.w===0&&(t.w=e.w),t.h===0&&(t.h=e.h)}return this.sprites.push(t),t}solid(t,e,s){this.solids.push({a:t,b:e,cb:s})}on(t,e,s){if(typeof t=="string"){let i=e,a=this._listeners.get(t);a?a.push(i):this._listeners.set(t,[i]);return}this.ons.push({a:t,b:e,cb:s})}emit(t,e){let s=this._listeners.get(t);if(s)for(let i=0;i<s.length;i++)s[i](this,e)}preload(t){}setup(t){}_activate(){this.input.attach();for(let t of this.events)t.kind==="hit"?this.on(t.a,t.b,(e,s)=>t.fn(e,s,this)):t.kind==="solid"?this.solid(t.a,t.b,t.fn):this.on(t.name,t.fn)}_deactivate(){this.input.detach()}drawHud(t){}get sound(){return this.game.sound}get tween(){return this.game.tween}getSpritesByType(t){let e=[];for(let s of this.sprites)s instanceof t&&!s.dead&&e.push(s);return e}vw(t){let e=this.viewRect?.();return e?e.x+t*e.w:0}vh(t){let e=this.viewRect?.();return e?e.y+t*e.h:0}get width(){return this.viewRect?.().w??0}get height(){return this.viewRect?.().h??0}get centerX(){return this.vw(.5)}get centerY(){return this.vh(.5)}gotoIntro(t){this.game.go("intro",t)}gotoTitle(t){this.game.go("title",t)}gotoPlay(t){this.game.go("play",t)}gotoGameOver(t){this.game.go("gameOver",t)}update(t){for(let e of this.backgroundMaps)e.update(t);for(let e of this.sprites){e.body==="none"&&(e.touching.up=e.touching.down=e.touching.left=e.touching.right=!1),e.update(t),e.stepAnim(t);let s=e.fx;s&&(s.flash?.duration!==void 0&&(s.flash._left=(s.flash._left??s.flash.duration)-t,s.flash._left<=0&&delete s.flash),s.shake?.duration!==void 0&&(s.shake._left=(s.shake._left??s.shake.duration)-t,s.shake._left<=0&&delete s.shake),s.squash&&(s.squash._t=(s.squash._t??0)+t,s.squash.cycles&&s.squash._t*(s.squash.speed??2)>=s.squash.cycles&&delete s.squash),Object.keys(s).length===0&&(e.fx=void 0))}for(let e of this.sprites){if(e.body==="none"){e.last.x=e.x,e.last.y=e.y;continue}this.physics.updateBody(e,t)}this.physics2d?.update(t),this.physics.updateJoints(t),this.physics.checkOverlaps(),this.vfx.particles=this.game?.fx??null;for(let e of this.sprites)e.vfx&&!e.dead&&this.vfx.feed(e,e.vfx);this.vfx.update(t);for(let e=this.sprites.length-1;e>=0;e--)if(this.sprites[e].dead){let[s]=this.sprites.splice(e,1);this.pool.tryReturn(s)}}draw(t){let e=this.viewRect?.()??{x:0,y:0,w:0,h:0},s=0;for(;s<this.backgroundMaps.length;s++){let i=this.backgroundMaps[s];if(i.foreground)break;i.draw(t,e)}this.vfx.drawUnder(t);for(let i of this.sprites)t.sprite(i.drawFrame,i.x,i.y,{w:i.w,h:i.h,rot:i.rot,flipX:i.flipX,tint:i.tint,alpha:i.alpha,z:i.z,blend:i.blend,fx:i.fx,uvRepeat:i.uvRepeat,uvScroll:i.uvScroll,deform:i.deform});for(;s<this.backgroundMaps.length;s++)this.backgroundMaps[s].draw(t,e);this.vfx.drawOver(t)}};var qp=class extends Pt{font;setup(){this.font=this.game.assets.font({font:"bold 26px monospace"})}update(t){super.update(t),this.game.input.keyPressed("Space","Enter")&&this.gotoPlay()}drawHud(t){t.text(this.font,"PRESS SPACE TO START",this.game.view.w/2,this.game.view.h/2-13,{align:"center",color:"#e6e9f5"})}},Yp=class extends Pt{font;won=!1;setup(t){this.won=!!t?.win,this.font=this.game.assets.font({font:"bold 26px monospace"})}update(t){super.update(t),this.game.input.keyPressed("Space","Enter")&&this.gotoTitle()}drawHud(t){let e=this.game.view.w/2,s=this.game.view.h/2;t.text(this.font,this.won?"YOU WIN!":"GAME OVER",e,s-30,{align:"center",color:"#e6e9f5"}),t.text(this.font,"PRESS SPACE",e,s+8,{align:"center",scale:.6,color:"#8a93b5"})}},jp=(()=>{let t="";for(let e=33;e<=126;e++)t+=String.fromCharCode(e);return t})(),$p=class{glyphs;lineHeight;spaceAdvance;constructor(t,e,s){this.glyphs=t,this.lineHeight=e,this.spaceAdvance=s}measure(t,e=1){let s=0;for(let i of t)s+=(this.glyphs.get(i)?.advance??this.spaceAdvance)*e;return s}};function Kp(t,e={}){let s=e.font??"bold 16px monospace",i=e.charset??jp,a=document.createElement("canvas").getContext("2d");a.font=s;let r=a.measureText(i),o=Math.ceil(Math.max(r.actualBoundingBoxAscent||0,r.fontBoundingBoxAscent||0,8))+1,n=o+(Math.ceil(Math.max(r.actualBoundingBoxDescent||0,r.fontBoundingBoxDescent||0,2))+1)+2,l=new Map;for(let c of i){let h=a.measureText(c),f=Math.ceil(h.width);if(f<=0)continue;let u=Math.ceil(Math.max(0,h.actualBoundingBoxLeft||0)),p=Math.ceil(Math.max(f,h.actualBoundingBoxRight||0)),d=document.createElement("canvas");d.width=u+p+2,d.height=n;let m=d.getContext("2d");m.font=s,m.fillStyle="#ffffff",m.textBaseline="alphabetic",m.fillText(c,1+u,o);let v=t.add(d);l.set(c,{frame:v,w:d.width,h:d.height,advance:f+1})}return new $p(l,n,Math.max(2,Math.ceil(a.measureText(" ").width)))}var is=16,Zp=(()=>{let e=[],s=Math.PI*(3-Math.sqrt(5));for(let i=0;i<12;i++){let a=Math.sqrt((i+.5)/12),r=i*s;e.push([Math.cos(r)*a,Math.sin(r)*a])}return e})(),Jp=[[0,0]],Qp=`
struct U { view: vec4f }                 // world rect mapped to the canvas: x, y, w, h
struct Inst { tri: vec4f, triC: vec4f, params: vec4f, color: vec4f }
// tri   = ax, ay, bx, by            triC = cx, cy, lightX, lightY
// params = radius, intensity, coneCos, coneDir       color = r, g, b, falloffPow
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec2f,
  @location(1) light: vec2f,
  @location(2) params: vec4f,
  @location(3) color: vec4f,
}
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  var p = d.triC.xy;                      // vertex 2 = the light centre
  if (vi == 0u) { p = d.tri.xy; }         // vertex 0 = A
  else if (vi == 1u) { p = d.tri.zw; }    // vertex 1 = B
  let ndc = (p - u.view.xy) / u.view.zw * 2.0 - 1.0;
  var o: VSOut;
  o.pos = vec4f(ndc.x, -ndc.y, 0.0, 1.0);
  o.world = p;
  o.light = d.triC.zw;
  o.params = d.params;
  o.color = d.color;
  return o;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let dist = distance(in.world, in.light);
  let radius = in.params.x;
  var atten = clamp(1.0 - dist / radius, 0.0, 1.0);
  atten = pow(atten, max(in.color.w, 0.25));
  let coneCos = in.params.z;
  if (coneCos > -1.5) {                   // spot: fade outside the cone
    let da = atan2(in.world.y - in.light.y, in.world.x - in.light.x) - in.params.w;
    let cd = cos(da);
    atten = atten * smoothstep(coneCos, mix(coneCos, 1.0, 0.15), cd);
  }
  let b = atten * in.params.y;
  return vec4f(in.color.rgb * b, b);      // premultiplied \u2014 additive one/one
}
`,tm=`
struct A { color: vec4f }
@group(0) @binding(0) var<uniform> a: A;
@vertex
fn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(p[vi], 0.0, 1.0);
}
@fragment
fn fs() -> @location(0) vec4f { return a.color; }
`,em=class{format;occluders=new Wi;lights=[];ambient=[1,1,1];data;count=0;capacity=4096;time=0;uniformData=new Float32Array(4);vx=0;vy=0;vw=0;vh=0;underTris=0;visible=0;visibleShadow=0;device;pipeline;layout;uniforms;instances;bind;ambientPipeline;ambientUniform;ambientBind;ambientData=new Float32Array(4);constructor(t,e){this.format=e,this.data=new Float32Array(this.capacity*is),this.rebuild(t)}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}}]});let e=t.createShaderModule({code:Qp});e.getCompilationInfo().then(a=>{for(let r of a.messages)r.type==="error"&&console.error(`Lights2d WGSL ${r.lineNum}:${r.linePos} ${r.message}`)}),this.pipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:e,entryPoint:"vs"},fragment:{module:e,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"}}),this.uniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.instances=t.createBuffer({size:this.capacity*is*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind();let s=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT,buffer:{type:"uniform"}}]}),i=t.createShaderModule({code:tm});i.getCompilationInfo().then(a=>{for(let r of a.messages)r.type==="error"&&console.error(`Lights2d ambient WGSL ${r.lineNum}:${r.linePos} ${r.message}`)}),this.ambientPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[s]}),vertex:{module:i,entryPoint:"vs"},fragment:{module:i,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"dst",dstFactor:"zero"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"}}),this.ambientUniform=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.ambientBind=t.createBindGroup({layout:s,entries:[{binding:0,resource:{buffer:this.ambientUniform}}]})}makeBind(){this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.instances}}]})}point(t,e,s={}){let i={type:"point",x:t,y:e,radius:s.radius??240,intensity:s.intensity??1,color:s.color??[1,1,1],falloff:s.falloff??2,dir:0,cone:0,flicker:s.flicker??0,flickerSpeed:s.flickerSpeed??1,phase:s.phase??0,shadows:s.shadows??!1,softness:s.softness??6,layer:s.layer??"over",on:!0};return this.lights.push(i),i}spot(t,e,s={}){let i={type:"spot",x:t,y:e,radius:s.radius??360,intensity:s.intensity??1,color:s.color??[1,1,1],falloff:s.falloff??2,dir:s.dir??0,cone:s.cone??.9,flicker:s.flicker??0,flickerSpeed:s.flickerSpeed??1,phase:s.phase??0,shadows:s.shadows??!1,softness:s.softness??6,layer:s.layer??"over",on:!0};return this.lights.push(i),i}remove(t){let e=this.lights.indexOf(t);e>=0&&this.lights.splice(e,1)}clear(){this.lights.length=0}begin(t,e,s,i,a){this.uniformData[0]=t,this.uniformData[1]=e,this.uniformData[2]=s,this.uniformData[3]=i,this.vx=t,this.vy=e,this.vw=s,this.vh=i,this.time=a,this.occluders.setBounds(t,e,s,i),this.count=0}flicker(t){if(t.flicker<=0)return 1;let e=this.time*t.flickerSpeed,s=.5+.5*(Math.sin(e*11.3+t.phase)*.6+Math.sin(e*23.7+t.phase*1.7)*.4);return 1-t.flicker*(1-s)}pushTri(t,e,s,i,a,r,o,n,l,c,h,f,u,p){this.count>=this.capacity&&this.grow();let d=this.count*is,m=this.data;m[d]=t,m[d+1]=e,m[d+2]=s,m[d+3]=i,m[d+4]=a,m[d+5]=r,m[d+6]=o,m[d+7]=n,m[d+8]=l,m[d+9]=c,m[d+10]=h,m[d+11]=f,m[d+12]=u[0],m[d+13]=u[1],m[d+14]=u[2],m[d+15]=p,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*is);t.set(this.data),this.data=t,this.instances.destroy(),this.instances=this.device.createBuffer({size:this.capacity*is*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind()}emitLight(t){if(!t.on||t.radius<=0||t.x+t.radius<this.vx||t.x-t.radius>this.vx+this.vw||t.y+t.radius<this.vy||t.y-t.radius>this.vy+this.vh)return;let e=t.intensity*this.flicker(t);if(e<=.001)return;let s=t.type==="spot"?Math.cos(t.cone*.5):-2;if(this.visible++,t.shadows){this.visibleShadow++;let i=t.softness>0?Zp:Jp,a=e/i.length;for(let[r,o]of i){let n=t.x+r*t.softness,l=t.y+o*t.softness,c=this.occluders.visibility(n,l,t.radius);if(!(c.length<2))for(let h=0;h<c.length;h++){let f=c[h],u=c[(h+1)%c.length];this.pushTri(f.x,f.y,u.x,u.y,n,l,n,l,t.radius,a,s,t.dir,t.color,t.falloff)}}}else{let i=t.radius,a=t.x-i,r=t.y-i,o=t.x+i,n=t.y+i;this.pushTri(a,r,o,r,a,n,t.x,t.y,i,e,s,t.dir,t.color,t.falloff),this.pushTri(o,r,o,n,a,n,t.x,t.y,i,e,s,t.dir,t.color,t.falloff)}}buildAll(){this.count=0,this.visible=0,this.visibleShadow=0;for(let t of this.lights)t.layer==="under"&&this.emitLight(t);this.underTris=this.count;for(let t of this.lights)t.layer!=="under"&&this.emitLight(t)}draw(t,e){e==="under"?(this.buildAll(),this.count>0&&(this.device.queue.writeBuffer(this.uniforms,0,this.uniformData),this.device.queue.writeBuffer(this.instances,0,this.data.buffer,0,this.count*is*4))):this.drawAmbient(t);let s=e==="under"?0:this.underTris,i=e==="under"?this.underTris:this.count-this.underTris;i<=0||(t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(3,i,0,s))}drawAmbient(t){let[e,s,i]=this.ambient;e>=.999&&s>=.999&&i>=.999||(this.ambientData[0]=e,this.ambientData[1]=s,this.ambientData[2]=i,this.ambientData[3]=1,this.device.queue.writeBuffer(this.ambientUniform,0,this.ambientData),t.setPipeline(this.ambientPipeline),t.setBindGroup(0,this.ambientBind),t.draw(3))}},sm={wave:1,sway:2,flip:3,jelly:4},im=16;var Ri=24,am=Ri*Ri*6,as=20;function rm(t,e=[]){return`
const BLOCKY = ${t};
const SEGS = ${Ri}.0;
const TAU = 6.28318530718;
struct U { view: vec4f, time: vec4f }
struct Inst { posSize: vec4f, misc: vec4f, color: vec4f, uv: vec4f, deform: vec4f }
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) t01: vec2f,
  @location(1) color: vec4f,
  @location(2) uvRect: vec4f,
  @location(3) shade: f32,
  @location(4) dmeta: vec3f,  // t (anim clock), amount, kind \u2014 for fragment snippets
}

@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  // cell + corner from the flat index; offsets packed as bit tables.
  let corner = vi % 6u;
  let cell = vi / 6u;
  let cx = f32(cell % ${Ri}u);
  let cy = f32(cell / ${Ri}u);
  let o = vec2f(f32((0x1Au >> corner) & 1u), f32((0x34u >> corner) & 1u));
  let uvn = vec2f((cx + o.x) / SEGS, (cy + o.y) / SEGS);   // 0..1 across the sprite

  let size = d.posSize.zw;
  let kind = u32(d.misc.y);
  let amount = d.deform.x;
  let t = d.deform.z + d.deform.y * u.time.x * TAU;        // phase + speed\xB7time
  var p = (uvn - 0.5) * size;                              // centred, world units
  var shade = 1.0;

  if (kind == 1u) {                                        // wave \u2014 cloth ripple
    let k = uvn.x;                                         // anchored left edge
    let ph = uvn.x * 2.5 * TAU * 0.5 - t;
    p.y += sin(ph) * amount * k;
    shade = 1.0 - cos(ph) * 0.22 * k;                      // slope-lit folds
  } else if (kind == 2u) {                                 // sway \u2014 pendulum bend
    let k = 1.0 - uvn.y;                                   // anchored bottom
    p.x += sin(t) * amount * k * k;
  } else if (kind == 3u) {                                 // flip \u2014 fake-3D card
    let c = cos(t);
    let s = sin(t);
    p.x = p.x * c;
    p.y = p.y * (1.0 + (uvn.x - 0.5) * s * 0.55);          // perspective taper
    shade = 0.72 + 0.28 * abs(c);                          // edge-on darkening
  } else if (kind == 4u) {                                 // jelly \u2014 squash wobble
    let sq = sin(t) * amount;
    p.x *= 1.0 + sq * (1.0 - uvn.y);                       // top wobbles most
    let bottom = 0.5 * size.y;
    p.y = (p.y - bottom) * (1.0 - sq * 0.8) + bottom;      // volume-ish preserve
    p.x += sin(t * 2.0 + uvn.y * TAU * 0.5) * amount * size.x * 0.06 * (1.0 - uvn.y);
  }${e.map(({id:s,def:i})=>` else if (kind == ${s}u) {
${i.code}
  }`).join("")}

  let sn = sin(d.misc.x);
  let cn = cos(d.misc.x);
  let centre = d.posSize.xy + size * 0.5;
  let world = centre + vec2f(p.x * cn - p.y * sn, p.x * sn + p.y * cn);
  let ndc = (world - u.view.xy) / u.view.zw * 2.0 - 1.0;

  var ux = uvn.x;
  if (d.misc.z > 0.5) { ux = 1.0 - ux; }                   // flipX
  var out: VSOut;
  out.pos = vec4f(ndc.x, -ndc.y, 1.0 - d.misc.w, 1.0);
  out.t01 = vec2f(ux, uvn.y);
  out.uvRect = d.uv;
  out.color = d.color;
  out.shade = shade;
  out.dmeta = vec3f(t, amount, f32(kind));
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  // Same atlas mapping as QuadBatch: un-inset extent, clamped back in.
  let texRes = vec2f(textureDimensions(tex));
  let ht = 0.5 / texRes;
  let lo = in.uvRect.xy - ht;
  let hi = in.uvRect.zw + ht;
  var uv = clamp(vec2f(mix(lo.x, hi.x, in.t01.x), mix(lo.y, hi.y, in.t01.y)), in.uvRect.xy, in.uvRect.zw);
  if (BLOCKY) {
    let cont = in.t01 * (hi - lo) * texRes;
    let dd = max(vec2f(
      length(vec2f(dpdx(cont.x), dpdy(cont.x))),
      length(vec2f(dpdx(cont.y), dpdy(cont.y)))), vec2f(1e-6));
    let tc = uv * texRes;
    let seam = floor(tc + 0.5);
    let snapped = clamp((tc - seam) / dd + seam, seam - 0.5, seam + 0.5);
    uv = clamp(snapped / texRes, in.uvRect.xy, in.uvRect.zw);
  }
  let base = textureSample(tex, samp, uv);
  // Straight-alpha working color \u2014 fragment snippets mutate this.
  var color = vec4f(base.rgb * in.color.rgb * in.shade, base.a * in.color.a);
  let tint = in.color;
  let uvn = in.t01;
  let uvRect = in.uvRect;
  let t = in.dmeta.x;
  let amount = in.dmeta.y;
  let shade = in.shade;
  let kind = u32(in.dmeta.z + 0.5);
${e.filter(({def:s})=>s.fragment).map(({id:s,def:i})=>`  if (kind == ${s}u) {
${i.fragment}
  }`).join(`
`)}
  return vec4f(color.rgb * color.a, color.a);              // premultiplied
}
`}var om=class{format;data;count=0;capacity;blocky;filter;uniformData=new Float32Array(8);customs=[];kinds={...sm};device;pipeline;layout;sampler;uniforms;instances;textureView=null;bind=null;constructor(t,e,s={}){this.format=e,this.capacity=s.capacity??256,this.blocky=s.blocky??!1,this.filter=this.blocky?"linear":s.filter??"linear",this.data=new Float32Array(this.capacity*as),this.rebuild(t)}register(t){let e=this.customs.find(s=>s.def.name===t.name);if(e)e.def=t;else{let s=im+this.customs.length;this.customs.push({id:s,def:t}),this.kinds[t.name]=s}this.makePipeline()}rebuild(t){this.device=t,this.layout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_VERTEX|b.STAGE_FRAGMENT,texture:{}}]}),this.makePipeline(),this.sampler=t.createSampler({magFilter:this.filter,minFilter:this.filter}),this.uniforms=t.createBuffer({size:32,usage:b.UNIFORM|b.COPY_DST}),this.instances=t.createBuffer({size:this.capacity*as*4,usage:b.STORAGE|b.COPY_DST}),this.bind=null,this.textureView=null}makePipeline(){let t=this.device.createShaderModule({code:rm(this.blocky,this.customs)});t.getCompilationInfo().then(e=>{for(let s of e.messages)s.type==="error"&&console.error(`GridBatch WGSL ${s.lineNum}:${s.linePos} ${s.message}`)}),this.pipeline=this.device.createRenderPipeline({layout:this.device.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:t,entryPoint:"vs"},fragment:{module:t,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"less-equal"},primitive:{topology:"triangle-list"}})}setTexture(t){this.textureView=t,this.makeBind()}makeBind(){this.textureView&&(this.bind=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniforms}},{binding:1,resource:{buffer:this.instances}},{binding:2,resource:this.sampler},{binding:3,resource:this.textureView}]}))}begin(t,e,s,i,a){this.count=0,this.uniformData.set([t,e,s,i,a,0,0,0])}push(t,e,s,i,a,r,o,n,l,c,h,f,u){this.count===this.capacity&&this.grow();let p=this.count*as,d=this.data;d[p]=t,d[p+1]=e,d[p+2]=s,d[p+3]=i,d[p+4]=r,d[p+5]=this.kinds[l.kind]??0,d[p+6]=o?1:0,d[p+7]=n/Ct,d[p+8]=c,d[p+9]=h,d[p+10]=f,d[p+11]=u,d[p+12]=a.u0,d[p+13]=a.v0,d[p+14]=a.u1,d[p+15]=a.v1,d[p+16]=l.amount??8,d[p+17]=l.speed??1,d[p+18]=l.phase??0,d[p+19]=0,this.count++}grow(){this.capacity*=2;let t=new Float32Array(this.capacity*as);t.set(this.data),this.data=t,this.instances.destroy(),this.instances=this.device.createBuffer({size:this.capacity*as*4,usage:b.STORAGE|b.COPY_DST}),this.makeBind()}flush(t){return this.count===0||!this.bind?0:(this.device.queue.writeBuffer(this.uniforms,0,this.uniformData),this.device.queue.writeBuffer(this.instances,0,this.data.buffer,0,this.count*as*4),t.setPipeline(this.pipeline),t.setBindGroup(0,this.bind),t.draw(am,this.count),this.count)}},rs=16,nm=`
struct U { view: vec4f }
struct Inst { posSize: vec4f, misc: vec4f, color: vec4f, uv: vec4f }
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) color: vec4f }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var tex: texture_2d<f32>;

@vertex
fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VSOut {
  let d = inst[ii];
  let c01 = vec2f(f32(vi & 1u), f32(vi >> 1u));
  let centre = d.posSize.xy + d.posSize.zw * 0.5;
  let off = (c01 - 0.5) * d.posSize.zw;
  let sn = sin(d.misc.x);
  let cn = cos(d.misc.x);
  let world = centre + vec2f(off.x * cn - off.y * sn, off.x * sn + off.y * cn);
  let ndc = (world - u.view.xy) / u.view.zw * 2.0 - 1.0;
  var out: VSOut;
  out.pos = vec4f(ndc.x, -ndc.y, 0.0, 1.0);
  var ux = c01.x;
  if (d.misc.y > 0.5) { ux = 1.0 - ux; }
  out.uv = vec2f(mix(d.uv.x, d.uv.z, ux), mix(d.uv.y, d.uv.w, c01.y));
  out.color = d.color;
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let a = textureSample(tex, samp, in.uv).a * in.color.a;
  return vec4f(in.color.rgb * a, a);   // tinted silhouette, additive-summed
}
`,lm=`
struct U { dir: vec4f }   // xy = step (texel * spread * axis), zw unused
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var src: texture_2d<f32>;
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var out: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  out.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2f(x, y);
  return out;
}

const W = array<f32, 7>(0.199, 0.176, 0.121, 0.065, 0.0275, 0.009, 0.0022);

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  var acc = textureSample(src, samp, in.uv) * W[0];
  for (var i = 1u; i < 7u; i++) {
    let o = u.dir.xy * f32(i);
    acc += textureSample(src, samp, clamp(in.uv + o, vec2f(0.0), vec2f(1.0))) * W[i];
    acc += textureSample(src, samp, clamp(in.uv - o, vec2f(0.0), vec2f(1.0))) * W[i];
  }
  return acc;
}
`,cm=`
struct U { strength: vec4f }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var src: texture_2d<f32>;
struct VSOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VSOut {
  var out: VSOut;
  let x = f32((vi << 1u) & 2u);
  let y = f32(vi & 2u);
  out.pos = vec4f(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2f(x, y);
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
  let g = textureSample(src, samp, in.uv);
  return vec4f(g.rgb * u.strength.x, 0.0);   // additive: pure light
}
`,hm=class{format;data=new Float32Array(256*rs);count=0;maxSize=0;extraActive=!1;view=new Float32Array(4);device;stampPipeline;blurPipeline;compositePipeline;stampLayout;fsLayout;sampler;stampUniforms;blurUniformsH;blurUniformsV;compUniforms;instances;capacity=256;targets=null;atlasView=null;compBind=null;constructor(t,e){this.format=e,this.rebuild(t)}get active(){return this.count>0||this.extraActive}wake(t){this.extraActive=!0,this.maxSize=Math.max(this.maxSize,t)}begin(t,e,s,i){this.count=0,this.maxSize=0,this.extraActive=!1,this.view.set([t,e,s,i])}stamp(t,e,s,i,a,r,o,n,l,c,h,f){if(this.count===this.capacity){this.capacity*=2;let d=new Float32Array(this.capacity*rs);d.set(this.data),this.data=d,this.instances.destroy(),this.instances=this.device.createBuffer({size:this.capacity*rs*4,usage:b.STORAGE|b.COPY_DST})}let u=this.count*rs,p=this.data;p[u]=t,p[u+1]=e,p[u+2]=s,p[u+3]=i,p[u+4]=r,p[u+5]=o?1:0,p[u+6]=0,p[u+7]=0,p[u+8]=n,p[u+9]=l,p[u+10]=c,p[u+11]=h,p[u+12]=a.u0,p[u+13]=a.v0,p[u+14]=a.u1,p[u+15]=a.v1,this.count++,this.maxSize=Math.max(this.maxSize,f)}render(t,e,s,i){let a=this.count>0&&!!this.atlasView;if(!a&&!this.extraActive)return;let r=Math.max(1,e>>1),o=Math.max(1,s>>1);if(!this.targets||this.targets[0].width!==r||this.targets[0].height!==o){this.targets?.forEach(u=>u.destroy());let f=()=>this.device.createTexture({size:{width:r,height:o},format:this.format,usage:b.RENDER_ATTACHMENT|b.TEXTURE_BINDING});this.targets=[f(),f()],this.compBind=null}let[n,l]=this.targets;this.device.queue.writeBuffer(this.stampUniforms,0,this.view),a&&this.device.queue.writeBuffer(this.instances,0,this.data.buffer,0,this.count*rs*4);let c=t.beginRenderPass({colorAttachments:[{view:n.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:0},storeOp:"store"}]});if(a){let f=this.device.createBindGroup({layout:this.stampLayout,entries:[{binding:0,resource:{buffer:this.stampUniforms}},{binding:1,resource:{buffer:this.instances}},{binding:2,resource:this.sampler},{binding:3,resource:this.atlasView}]});c.setPipeline(this.stampPipeline),c.setBindGroup(0,f),c.draw(4,this.count)}i?.(c),c.end();let h=Math.min(3,Math.max(.6,this.maxSize/10));this.device.queue.writeBuffer(this.blurUniformsH,0,new Float32Array([h/r,0,0,0])),this.device.queue.writeBuffer(this.blurUniformsV,0,new Float32Array([0,h/o,0,0]));for(let f=0;f<2;f++)this.blurTo(t,n,l,this.blurUniformsH),this.blurTo(t,l,n,this.blurUniformsV)}blurTo(t,e,s,i){let a=this.device.createBindGroup({layout:this.fsLayout,entries:[{binding:0,resource:{buffer:i}},{binding:1,resource:this.sampler},{binding:2,resource:e.createView()}]}),r=t.beginRenderPass({colorAttachments:[{view:s.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:0},storeOp:"store"}]});r.setPipeline(this.blurPipeline),r.setBindGroup(0,a),r.draw(3),r.end()}composite(t){!this.count&&!this.extraActive||!this.targets||(this.compBind||(this.device.queue.writeBuffer(this.compUniforms,0,new Float32Array([1.15,0,0,0])),this.compBind=this.device.createBindGroup({layout:this.fsLayout,entries:[{binding:0,resource:{buffer:this.compUniforms}},{binding:1,resource:this.sampler},{binding:2,resource:this.targets[0].createView()}]})),t.setPipeline(this.compositePipeline),t.setBindGroup(0,this.compBind),t.draw(3))}setTexture(t){this.atlasView=t}rebuild(t){this.device=t,this.targets=null,this.compBind=null,this.atlasView=null,this.sampler=t.createSampler({magFilter:"linear",minFilter:"linear"}),this.stampLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_VERTEX,buffer:{type:"read-only-storage"}},{binding:2,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:3,visibility:b.STAGE_FRAGMENT,texture:{}}]}),this.fsLayout=t.createBindGroupLayout({entries:[{binding:0,visibility:b.STAGE_FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:b.STAGE_FRAGMENT,sampler:{}},{binding:2,visibility:b.STAGE_FRAGMENT,texture:{}}]});let e=r=>{let o=t.createShaderModule({code:r});return o.getCompilationInfo().then(n=>{for(let l of n.messages)l.type==="error"&&console.error(`GlowPass WGSL ${l.lineNum}:${l.linePos} ${l.message}`)}),o},s=e(nm);this.stampPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.stampLayout]}),vertex:{module:s,entryPoint:"vs"},fragment:{module:s,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-strip"}});let i=e(lm);this.blurPipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.fsLayout]}),vertex:{module:i,entryPoint:"vs"},fragment:{module:i,entryPoint:"fs",targets:[{format:this.format}]},primitive:{topology:"triangle-list"}});let a=e(cm);this.compositePipeline=t.createRenderPipeline({layout:t.createPipelineLayout({bindGroupLayouts:[this.fsLayout]}),vertex:{module:a,entryPoint:"vs"},fragment:{module:a,entryPoint:"fs",targets:[{format:this.format,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},depthStencil:{format:Y,depthWriteEnabled:!1,depthCompare:"always"},primitive:{topology:"triangle-list"}}),this.stampUniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.blurUniformsH=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.blurUniformsV=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.compUniforms=t.createBuffer({size:16,usage:b.UNIFORM|b.COPY_DST}),this.instances=t.createBuffer({size:this.capacity*rs*4,usage:b.STORAGE|b.COPY_DST})}};var qo=new Set(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","PageUp","PageDown","Home","End"]);function um(t){return t==="ShiftLeft"||t==="ShiftRight"||t==="ControlLeft"||t==="ControlRight"||t==="AltLeft"||t==="AltRight"||t==="MetaLeft"||t==="MetaRight"}function Pu(t){let e=t.target;if(!e)return!1;let s=e.tagName;return s==="INPUT"||s==="TEXTAREA"?!0:!!e.isContentEditable}var fm=class{canvas;touchDevice;mobile;constructor(t=null,e=!1,s=!1){this.canvas=t,this.touchDevice=e,this.mobile=s,this.pointerTracker=new Vp(t)}bindings=new Map;pressCount={};presses={};releases={};keyDown=new Set;codePresses=new Set;wheelTaps=[];graceLeft=0;textHandlers=[];isUsingMouse=!1;isUsingKeyboard=!1;pointerTracker;onKeyDownBound=this.onKeyDown.bind(this);onKeyUpBound=this.onKeyUp.bind(this);onBlurBound=this.onBlur.bind(this);onMouseDownBound=this.onMouseDown.bind(this);onMouseUpBound=this.onMouseUp.bind(this);onWheelBound=this.onWheel.bind(this);onContextMenuBound=this.onContextMenu.bind(this);onTouchStartBound=this.onTouchStart.bind(this);onTouchEndBound=this.onTouchEnd.bind(this);initKeyboard(){this.isUsingKeyboard||(this.isUsingKeyboard=!0,!(typeof window>"u")&&(window.addEventListener("keydown",this.onKeyDownBound,!1),window.addEventListener("keyup",this.onKeyUpBound,!1),window.addEventListener("blur",this.onBlurBound,!1)))}initMouse(){if(this.isUsingMouse||(this.isUsingMouse=!0,typeof document>"u"||!this.canvas))return;let t=this.canvas;t&&(t.addEventListener("wheel",this.onWheelBound,!1),t.addEventListener("contextmenu",this.onContextMenuBound,!1),t.addEventListener("mousedown",this.onMouseDownBound,!1),t.addEventListener("mouseup",this.onMouseUpBound,!1),this.touchDevice&&(t.addEventListener("touchstart",this.onTouchStartBound,!1),t.addEventListener("touchend",this.onTouchEndBound,!1),t.addEventListener("touchcancel",this.onTouchEndBound,!1)),this.pointerTracker.attach())}destroy(){typeof window<"u"&&(window.removeEventListener("keydown",this.onKeyDownBound,!1),window.removeEventListener("keyup",this.onKeyUpBound,!1),window.removeEventListener("blur",this.onBlurBound,!1)),this.canvas&&(this.canvas.removeEventListener("wheel",this.onWheelBound,!1),this.canvas.removeEventListener("contextmenu",this.onContextMenuBound,!1),this.canvas.removeEventListener("mousedown",this.onMouseDownBound,!1),this.canvas.removeEventListener("mouseup",this.onMouseUpBound,!1),this.canvas.removeEventListener("touchstart",this.onTouchStartBound,!1),this.canvas.removeEventListener("touchend",this.onTouchEndBound,!1),this.canvas.removeEventListener("touchcancel",this.onTouchEndBound,!1)),this.pointerTracker.detach(),this.unbindAll(),this.textHandlers.length=0,this.isUsingKeyboard=!1,this.isUsingMouse=!1}bind(t,e){let s=typeof t=="string"?[t]:t;for(let i of s){i==="Mouse1"||i==="Mouse2"||i==="Mouse3"||i==="MWheelUp"||i==="MWheelDown"?this.initMouse():this.initKeyboard();let a=this.bindings.get(i);a||(a=new Set,this.bindings.set(i,a)),a.add(e),qo.add(i),this.pressCount[e]===void 0&&(this.pressCount[e]=0)}}unbind(t){this.bindings.get(t)&&(this.keyDown.has(t)&&this.releaseCode(t),this.bindings.delete(t))}unbindAll(){this.bindings.clear(),this.pressCount={},this.presses={},this.releases={},this.keyDown.clear()}key(...t){if(this.ensureCodeListeners(t),this.ignoring)return!1;for(let e of t)if(this.keyDown.has(e))return!0;return!1}keyPressed(...t){if(this.ensureCodeListeners(t),this.ignoring)return!1;for(let e of t)if(this.codePresses.has(e))return!0;return!1}ensureCodeListeners(t){if(this.isUsingKeyboard||this.initKeyboard(),!this.isUsingMouse){for(let e of t)if(e.startsWith("Mouse")||e.startsWith("MWheel")){this.initMouse();break}}}toWorld(t){return this.pointerTracker.mapToWorld(t.clientX,t.clientY)}state(t){return this.graceLeft>0?!1:(this.pressCount[t]??0)>0}pressed(t){return this.graceLeft>0?!1:!!this.presses[t]}released(t){return this.graceLeft>0?!1:!!this.releases[t]}ignoreFor(t){this.graceLeft=Math.max(this.graceLeft,t)}get ignoring(){return this.graceLeft>0}tickGrace(t){this.graceLeft>0&&(this.graceLeft=Math.max(0,this.graceLeft-t))}reset(){this.pressCount={},this.presses={},this.releases={},this.keyDown.clear(),this.wheelTaps.length=0,this.pointerTracker.reset()}guard(t){return(...e)=>{this.graceLeft<=0&&t(...e)}}onText(t){return this.initKeyboard(),this.textHandlers.push(t),()=>{let e=this.textHandlers.indexOf(t);e>=0&&this.textHandlers.splice(e,1)}}get pointer(){return this.pointerTracker.primary}get pointers(){return this.pointerTracker.pointers}onTap(t){return this.initMouse(),this.pointerTracker.onTap(this.guard(t))}onDoubleTap(t){return this.initMouse(),this.pointerTracker.onDoubleTap(this.guard(t))}onLongPress(t){return this.initMouse(),this.pointerTracker.onLongPress(this.guard(t))}onPan(t){return this.initMouse(),this.pointerTracker.onPan(this.guard(t))}onSwipe(t){return this.initMouse(),this.pointerTracker.onSwipe(this.guard(t))}onPointerDown(t){return this.initMouse(),this.pointerTracker.onPointerDown(this.guard(t))}onPointerUp(t){return this.initMouse(),this.pointerTracker.onPointerUp(this.guard(t))}onPointerMove(t){return this.initMouse(),this.pointerTracker.onPointerMove(this.guard(t))}clearPressed(){for(let t of this.wheelTaps){let e=this.pressCount[t]??0;e>0&&(this.pressCount[t]=e-1)}this.wheelTaps.length=0,this.presses={},this.releases={},this.codePresses.clear(),this.pointerTracker.flushFrame()}bindTouch(t,e){let s=document.querySelector(t);s&&(s.addEventListener("touchstart",i=>{this.pressAction(e),i.stopPropagation(),i.preventDefault()},!1),s.addEventListener("touchend",i=>{this.releaseAction(e),i.stopPropagation(),i.preventDefault()},!1))}pressCode(t){if(this.keyDown.has(t))return;this.keyDown.add(t),this.codePresses.add(t);let e=this.bindings.get(t);if(e)for(let s of e){let i=this.pressCount[s]??0;this.pressCount[s]=i+1,i===0&&(this.presses[s]=!0)}}releaseCode(t){if(!this.keyDown.has(t))return;this.keyDown.delete(t);let e=this.bindings.get(t);if(e)for(let s of e){let i=this.pressCount[s]??0;i<=0||(this.pressCount[s]=i-1,i===1&&(this.releases[s]=!0))}}pressAction(t){let e=this.pressCount[t]??0;this.pressCount[t]=e+1,e===0&&(this.presses[t]=!0)}releaseAction(t){let e=this.pressCount[t]??0;e<=0||(this.pressCount[t]=e-1,e===1&&(this.releases[t]=!0))}onKeyDown(t){if(Pu(t))return;let e=t.code;if(!((t.ctrlKey||t.metaKey||t.altKey)&&!um(e))){if(qo.has(e)&&t.preventDefault(),this.textHandlers.length&&t.key&&t.key.length===1)for(let s=0;s<this.textHandlers.length;s++)this.textHandlers[s](t.key);this.pressCode(e)}}onKeyUp(t){if(Pu(t))return;let e=t.code;qo.has(e)&&t.preventDefault(),this.releaseCode(e)}onBlur(){let t=Array.from(this.keyDown);for(let e of t)this.releaseCode(e)}onMouseDown(t){let e=t.button===2?"Mouse2":t.button===1?"Mouse3":"Mouse1";this.mobile||window.focus(),this.bindings.has(e)&&t.preventDefault(),this.pressCode(e)}onMouseUp(t){let e=t.button===2?"Mouse2":t.button===1?"Mouse3":"Mouse1";this.bindings.has(e)&&t.preventDefault(),this.releaseCode(e)}onWheel(t){let e=t.deltaY<0?"MWheelUp":"MWheelDown",s=this.bindings.get(e);if(s){for(let i of s){let a=this.pressCount[i]??0;this.pressCount[i]=a+1,a===0&&(this.presses[i]=!0),this.wheelTaps.push(i)}t.stopPropagation(),t.preventDefault()}}onContextMenu(t){this.bindings.has("Mouse2")&&(t.stopPropagation(),t.preventDefault())}onTouchStart(t){t.preventDefault(),this.pressCode("Mouse1")}onTouchEnd(t){t.preventDefault(),this.releaseCode("Mouse1")}},dm=class{_audio;_loadModel;items=[];_done=0;_pending=0;constructor(t,e){this._audio=t,this._loadModel=e}track(t){this.items.push(t.then(()=>{this._done++},()=>{this._done++}))}image(t){$n(t)||this._pending++,this.track(Xt(t))}glb(t){this.model(t)}obj(t){this.model(t)}model(t){Kn(t)||this._pending++,this.track(this._loadModel?this._loadModel(t):Promise.resolve())}text(t){fr(t)||this._pending++,this.track(he(t))}json(t){fr(t)||this._pending++,this.track(dr(t))}msdfFont(t,e){this.image(t),this.json(e)}font(t,e){el(t)||this._pending++,this.track(il(t,e))}binary(t){Qn(t)||this._pending++,this.track(He(t))}audio(t){this._audio&&(this._audio.isLoaded(t)||this._pending++,this.track(this._audio.load(t)))}get count(){return this.items.length}get pending(){return this._pending}get progress(){return this.items.length?this._done/this.items.length:1}all(){return Promise.all(this.items).then(()=>{})}};function pm(t,e,s=300){let i=Math.max(0,Math.min(1,t));return s<=0?i:Math.min(i,e/s)}function mm(t,e,s){if(e<=t)return t;let i=1-Math.exp(-6*s);return Math.min(e,t+Math.max((e-t)*i,s*.02))}var vm=class extends Pt{progressFn=()=>0;custom;elapsedMs=0;shown=0;font=null;update(t){super.update(t),this.elapsedMs+=t*1e3,this.shown=mm(this.shown,pm(this.progressFn(),this.elapsedMs),t)}drawHud(t){let e=this.shown;if(this.custom){this.custom(t,e);return}let s=this.elapsedMs,i=t.w,a=t.h/2,r=10,o=r/2,n=Math.min(i*.6,360),l=(i-n)/2,c=a-r/2,h=n*e,f=s%2600/2600*os.length,u=p=>os[(Math.floor(p*os.length*1.3+f)%os.length+os.length)%os.length];h>0&&zu(t,l-3,c-3,h+6,16,u(.5),.22),zu(t,l,c,n,r,"#171d2b");{let p=s%1500/1500*(n+120)-60;for(let d=Math.max(l+o,l+p-30);d<Math.min(l+n-o,l+p+30);d+=3){let m=1-Math.abs(d-(l+p))/30;d>=l+h&&t.rect(d,c,3,r,"#2b3550",m*.85)}}if(h>r){t.circle(l+o,a,o,u(o/n)),t.circle(l+h-o,a,o,u((h-o)/n));for(let p=l+o;p<l+h-o;p+=3){let d=Math.min(3,l+h-o-p);t.rect(p,c,d,r,u((p+d/2-l)/n))}}else h>0&&t.circle(l+h/2,a,h/2,u(0));if(h>2){let p=l+Math.max(o,h-o);t.circle(p,a,r*.9,"#ffffff",.12);for(let d=0;d<14;d++){let m=(s/650+Yo(d,1))%1;m<0&&(m+=1);let v=-Math.PI/2+(Yo(d,2)-.5)*2.2,g=(18+Yo(d,3)*46)*m,y=p+Math.cos(v)*g*.6,T=a+Math.sin(v)*g+26*m*m;t.circle(y,T,(1-m)*2.3+.3,"#d6fbff",(1-m)*.85)}}this.font??=this.game.assets.font({font:"bold 15px monospace"}),t.text(this.font,Math.round(e*100)+"%",i/2,c+r+12,{align:"center",color:"#8b93b5"})}};function zu(t,e,s,i,a,r,o=1){if(i<=0)return;let n=a/2,l=s+n;if(i<=a){t.circle(e+i/2,l,i/2,r,o);return}t.rect(e+n,s,i-a,a,r,o),t.circle(e+n,l,n,r,o),t.circle(e+i-n,l,n,r,o)}var _i=[[95,209,255],[43,217,198],[61,139,255],[151,66,245]],os=Array.from({length:120},(t,e)=>{let s=e/120*_i.length,i=Math.floor(s),a=s-i,r=_i[i%_i.length],o=_i[(i+1)%_i.length],n=l=>Math.round(r[l]+(o[l]-r[l])*a);return"#"+(1<<24|n(0)<<16|n(1)<<8|n(2)).toString(16).slice(1)});function Yo(t,e){let s=Math.sin(t*127.1+e*311.7)*43758.5453;return s-Math.floor(s)}var gm={dynamic:"#46e08a",static:"#59a1ff",kinematic:"#ffb347",sensor:"#c58bff",none:"#8a93b5"};function ym(t){if(t===!1)return null;let e=t===!0?{}:t;return{hitboxes:e.hitboxes??!0,velocity:e.velocity??!0,touching:e.touching??!0,tiles:e.tiles??!0,stats:e.stats??!0}}var xm=class{font=null;fps=60;draw(t,e,s,i,a){a.dt>0&&(this.fps+=(1/a.dt-this.fps)*.05),i.tiles&&this.drawTiles(t,s,a.view);for(let r of s.sprites)r.dead||(i.hitboxes&&this.outline(t,r),i.velocity&&(r.vel.x!==0||r.vel.y!==0)&&(t.line(r.centerX,r.centerY,r.centerX+r.vel.x*.15,r.centerY+r.vel.y*.15,1,"#ffd147",.9),t.circle(r.centerX+r.vel.x*.15,r.centerY+r.vel.y*.15,1.6,"#ffd147",.9)),i.touching&&this.contacts(t,r));if(i.stats){this.font??=a.font();let r=[`FPS ${Math.round(this.fps)}`,`SPRITES ${s.sprites.length}`,`PARTICLES ${a.particles}`];a.counts3d&&r.push(`3D ${a.counts3d.meshes}m/${a.counts3d.billboards}b/${a.counts3d.draws}dc`),e.rect(0,e.h-20,e.w,20,"#000000",.55),e.text(this.font,r.join("  "),6,e.h-16,{color:"#5cd9b3"})}}outline(t,e){let s=gm[e.body]??"#ffffff";t.line(e.x,e.y,e.x+e.w,e.y,1,s,.9),t.line(e.x+e.w,e.y,e.x+e.w,e.y+e.h,1,s,.9),t.line(e.x+e.w,e.y+e.h,e.x,e.y+e.h,1,s,.9),t.line(e.x,e.y+e.h,e.x,e.y,1,s,.9)}contacts(t,e){let s=e.touching,i=2.5;s.down&&t.rect(e.x+1,e.y+e.h-i,e.w-2,i,"#ff5c5c",.85),s.up&&t.rect(e.x+1,e.y,e.w-2,i,"#ff5c5c",.85),s.left&&t.rect(e.x,e.y+1,i,e.h-2,"#ff5c5c",.85),s.right&&t.rect(e.x+e.w-i,e.y+1,i,e.h-2,"#ff5c5c",.85)}drawTiles(t,e,s){let i=e.collisionMap;if(!(i instanceof Iu))return;let a=i.tilesize,r=Math.max(0,Math.floor(s.x/a)),o=Math.max(0,Math.floor(s.y/a)),n=Math.min((i.data[0]?.length??0)-1,Math.ceil((s.x+s.w)/a)),l=Math.min(i.data.length-1,Math.ceil((s.y+s.h)/a));for(let c=o;c<=l;c++)for(let h=r;h<=n;h++){let f=i.data[c]?.[h]??0;if(f===0)continue;let u=h*a,p=c*a,d=i.tiledef[f];d?t.line(u+d[0]*a,p+d[1]*a,u+d[2]*a,p+d[3]*a,1.2,"#ff9de2",.9):(t.rect(u,p,a,a,"#59a1ff",.1),t.line(u,p,u+a,p,.8,"#59a1ff",.45),t.line(u,p+a,u+a,p+a,.8,"#59a1ff",.45),t.line(u,p,u,p+a,.8,"#59a1ff",.45),t.line(u+a,p,u+a,p+a,.8,"#59a1ff",.45))}}};function Au(t,e,s){let i=t.yOrigin==="bottom",a=t.width,r=t.height,o=new Map;for(let l of e.glyphs){let c=l.planeBounds,h=l.atlasBounds;if(!c||!h){o.set(l.unicode,{code:l.unicode,advance:l.advance,xOffset:0,yOffset:0,w:0,h:0,uMin:0,uMax:0,vTop:0,vBottom:0,kerning:new Map});continue}let f=c.right-c.left,u=i?c.top-c.bottom:c.bottom-c.top,p=i?-c.top:c.top,d=Math.min(h.left,h.right)/a,m=Math.max(h.left,h.right)/a,v,g;i?(v=(r-Math.max(h.top,h.bottom))/r,g=(r-Math.min(h.top,h.bottom))/r):(v=Math.min(h.top,h.bottom)/r,g=Math.max(h.top,h.bottom)/r),o.set(l.unicode,{code:l.unicode,advance:l.advance,xOffset:c.left,yOffset:p,w:f,h:u,uMin:d,uMax:m,vTop:v,vBottom:g,kerning:new Map})}for(let l of e.kerning??[])o.get(l.unicode1)?.kerning.set(l.unicode2,l.advance);let n=e.metrics;return{name:s,fieldType:t.type,distanceRange:t.distanceRange,atlasWidth:a,atlasHeight:r,ascent:Math.abs(n.ascender),descent:Math.abs(n.descender),lineHeight:n.lineHeight,underlineOffset:i?-n.underlineY:n.underlineY,underlineThickness:n.underlineThickness,glyphs:o}}function bm(t,e="MSDF"){return t.variants?t.variants.map((s,i)=>Au(t.atlas,s,s.name||`${e}#${i}`)):[Au(t.atlas,{metrics:t.metrics,glyphs:t.glyphs,kerning:t.kerning},e)]}var wm=class{data;view;faces;constructor(t,e,s=new Map){this.data=t,this.view=e,this.faces=s}get name(){return this.data.name}get isMtsdf(){return this.data.fieldType==="mtsdf"}get unitRange(){return[this.data.distanceRange/this.data.atlasWidth,this.data.distanceRange/this.data.atlasHeight]}get invRange(){return 1/this.data.distanceRange}glyph(t){return this.data.glyphs.get(t)}face(t){return this.faces.get(t)}measure(t,e=48,s=0){let i=0,a=0,r=0;for(let o=0;o<t.length;o++){let n=t.charCodeAt(o),l=this.data.glyphs.get(n);if(!l){a=0;continue}a!==0&&(i+=(this.data.glyphs.get(a)?.kerning.get(n)??0)*e),i+=l.advance*e,a=n,r++}return s!==0&&r>0&&(i+=s*r),i}};function Tm(t,e,s,i){let a=t.createTexture({size:{width:s,height:i},format:"rgba8unorm",usage:22});return t.queue.copyExternalImageToTexture({source:e},{texture:a,premultipliedAlpha:!1},{width:s,height:i}),a}function Sm(t){let e=/^([a-g])([#b]?)(\d)$/i.exec(t.trim());if(!e)return 0;let s={c:-9,d:-7,e:-5,f:-4,g:-2,a:0,b:2}[e[1].toLowerCase()];return e[2]==="#"?s+=1:e[2]==="b"&&(s-=1),s+=(parseInt(e[3],10)-4)*12,440*Math.pow(2,s/12)}function Mm(t){let e=[],s=0;for(let i of t.trim().split(/\s+/)){if(!i)continue;let a=i.indexOf(":"),r=a>=0?i.slice(0,a):i,o=a>=0?i.slice(a+1):"",n=parseFloat(o),l=o&&isFinite(n)&&n>0?n:1;if(r!=="-"&&r!=="."){let c=r.split("+").map(Sm).filter(h=>h>0);c.length>0&&e.push({freqs:c,start:s,len:l})}s+=l}return{events:e,total:s}}var Em=class{ctx=null;volumeNode=null;muteNode=null;recordDest=null;destroyed=!1;defs=new Map;buffers=new Map;musicEl=null;musicGain=null;musicViaWebAudio=!1;masterVolume;wake=null;_muted=!1;constructor(t=.25){this.masterVolume=t,typeof window<"u"&&(this.wake=()=>{this.ensure()},window.addEventListener("pointerdown",this.wake,{once:!0}),window.addEventListener("keydown",this.wake,{once:!0}))}ensure(){if(this.destroyed)return null;try{return this.ctx||(this.ctx=new AudioContext,this.volumeNode=this.ctx.createGain(),this.volumeNode.gain.value=this.masterVolume,this.muteNode=this.ctx.createGain(),this.muteNode.gain.value=this._muted?0:1,this.volumeNode.connect(this.muteNode),this.muteNode.connect(this.ctx.destination)),this.ctx.state==="suspended"&&this.ctx.resume(),this.ctx}catch{return null}}pulseWaves=new Map;shaperCurves=new Map;pulseWave(t,e){let s=Math.min(.48,Math.max(.02,e)),i=Math.round(s*100),a=this.pulseWaves.get(i);if(!a){let o=new Float32Array(33),n=new Float32Array(33);for(let l=1;l<=32;l++)o[l]=2/(l*Math.PI)*Math.sin(l*Math.PI*s);a=t.createPeriodicWave(o,n),this.pulseWaves.set(i,a)}return a}distortionCurve(t){let e=Math.round(Math.min(1,Math.max(0,t))*50),s=this.shaperCurves.get(e);if(!s){let i=e/50*60,a=256;s=new Float32Array(a);for(let r=0;r<a;r++){let o=r*2/(a-1)-1;s[r]=(1+i)*o/(1+i*Math.abs(o))}this.shaperCurves.set(e,s)}return s}playSpec(t){let e=this.ensure();if(!e||!this.volumeNode)return;if(typeof t.notes=="string"){this.playJingle(e,t,t.notes);return}let{type:s="square",freq:i=440,freqEnd:a,sweep:r="linear",notes:o,duration:n=.15,volume:l=1,attack:c=.005,release:h=.06,curve:f="linear",jitter:u=0,vibrato:p,duty:d,filter:m,distortion:v=0,pan:g=0,delay:y=0}=t;if(l<=0||n<=0)return;let T=e.currentTime+Math.max(0,y),w=T+n,E=Math.min(1,Math.max(0,u)),z=E>0?1+(Math.random()*2-1)*E:1,P=e.createGain();P.connect(this.volumeNode),P.gain.setValueAtTime(0,T),P.gain.linearRampToValueAtTime(l,T+c),P.gain.setValueAtTime(l,T+Math.max(c,n-h)),f==="exponential"?(P.gain.exponentialRampToValueAtTime(Math.max(1e-4,l*.001),w),P.gain.setValueAtTime(0,w)):P.gain.linearRampToValueAtTime(0,w);let k;if(s==="noise"){let x=Math.max(1,Math.floor(e.sampleRate*n*Math.max(1,z))),S=e.createBuffer(1,x,e.sampleRate),A=S.getChannelData(0);for(let R=0;R<x;R++)A[R]=Math.random()*2-1;let _=e.createBufferSource();_.buffer=S,z!==1&&_.playbackRate.setValueAtTime(z,T),k=_}else{let x=e.createOscillator();if(s==="square"&&d!==void 0&&d>0&&d<.5?x.setPeriodicWave(this.pulseWave(e,d)):x.type=s,Array.isArray(o)&&o.length>0){let S=n/o.length;for(let A=0;A<o.length;A++)x.frequency.setValueAtTime(Math.max(1,o[A]*z),T+A*S)}else x.frequency.setValueAtTime(Math.max(1,i*z),T),a!==void 0&&(r==="exponential"?x.frequency.exponentialRampToValueAtTime(Math.max(1,a*z),w):x.frequency.linearRampToValueAtTime(Math.max(1,a*z),w));if(p){let S=e.createOscillator();S.frequency.setValueAtTime(p.freq??8,T);let A=e.createGain(),_=(Array.isArray(o)&&o.length>0?o[0]:i)*z;A.gain.setValueAtTime((p.depth??.06)*_,T),S.connect(A),A.connect(x.frequency),S.start(T),S.stop(w)}k=x}let M=k;if(m){let x=e.createBiquadFilter();x.type=m.type??"lowpass",x.Q.setValueAtTime(m.q??1,T),x.frequency.setValueAtTime(Math.max(10,m.freq??1e3),T),m.freqEnd!==void 0&&x.frequency.exponentialRampToValueAtTime(Math.max(10,m.freqEnd),w),M.connect(x),M=x}if(v>0){let x=e.createWaveShaper();x.curve=this.distortionCurve(v),M.connect(x),M=x}if(g!==0&&typeof e.createStereoPanner=="function"){let x=e.createStereoPanner();x.pan.setValueAtTime(Math.max(-1,Math.min(1,g)),T),M.connect(x),M=x}M.connect(P),k.start(T),k.stop(w)}playJingle(t,e,s){if(!this.volumeNode)return;let{type:i="square",volume:a=1,attack:r=.005,release:o,curve:n="linear",jitter:l=0,vibrato:c,duty:h,filter:f,distortion:u=0,pan:p=0,delay:d=0,step:m=.12}=e;if(a<=0||m<=0)return;let{events:v,total:g}=Mm(s);if(v.length===0)return;let y=t.currentTime+Math.max(0,d),T=y+g*m,w=Math.min(1,Math.max(0,l)),E=t.createGain();E.gain.setValueAtTime(a,y),E.connect(this.volumeNode);let z=E;if(p!==0&&typeof t.createStereoPanner=="function"){let P=t.createStereoPanner();P.pan.setValueAtTime(Math.max(-1,Math.min(1,p)),y),P.connect(z),z=P}if(u>0){let P=t.createWaveShaper();P.curve=this.distortionCurve(u),P.connect(z),z=P}if(f){let P=t.createBiquadFilter();P.type=f.type??"lowpass",P.Q.setValueAtTime(f.q??1,y),P.frequency.setValueAtTime(Math.max(10,f.freq??1e3),y),f.freqEnd!==void 0&&P.frequency.exponentialRampToValueAtTime(Math.max(10,f.freqEnd),T),P.connect(z),z=P}for(let P of v){let k=y+P.start*m,M=P.len*m*.92,x=k+M,S=Math.min(r,M*.3),A=Math.min(o??Math.max(.02,M*.35),M*.8),_=1/Math.sqrt(P.freqs.length),R=t.createGain();R.connect(z),R.gain.setValueAtTime(0,k),R.gain.linearRampToValueAtTime(_,k+S),R.gain.setValueAtTime(_,k+Math.max(S,M-A)),n==="exponential"?(R.gain.exponentialRampToValueAtTime(1e-4,x),R.gain.setValueAtTime(0,x)):R.gain.linearRampToValueAtTime(0,x);let C=w>0?1+(Math.random()*2-1)*w:1;for(let D of P.freqs){let F=t.createOscillator();if(i==="square"&&h!==void 0&&h>0&&h<.5?F.setPeriodicWave(this.pulseWave(t,h)):i!=="noise"&&(F.type=i),F.frequency.setValueAtTime(Math.max(1,D*C),k),c){let G=t.createOscillator();G.frequency.setValueAtTime(c.freq??8,k);let W=t.createGain();W.gain.setValueAtTime((c.depth??.06)*D*C,k),G.connect(W),W.connect(F.frequency),G.start(k),G.stop(x)}F.connect(R),F.start(k),F.stop(x)}}}loadSample(t){if(this.buffers.has(t))return Promise.resolve();let e=this.ensure();return!e||typeof fetch>"u"?Promise.resolve():(async()=>{try{let s=await(await fetch(t)).arrayBuffer();this.buffers.set(t,await e.decodeAudioData(s))}catch{}})()}playSample(t){let e=this.ensure();if(!e||!this.volumeNode)return;let s=this.buffers.get(t);if(!s){this.loadSample(t);return}let i=e.createGain();i.connect(this.volumeNode);let a=e.createBufferSource();a.buffer=s,a.connect(i),a.start()}playSound(t){if(typeof t=="string")this.playSample(t);else if(Array.isArray(t))for(let e of t)this.playSpec(e);else this.playSpec(t)}play(t){if(typeof t=="string"){let e=this.defs.get(t);e!==void 0&&this.playSound(e)}else this.playSound(t)}define(t,e){this.defs.set(t,e),typeof e=="string"&&this.loadSample(e)}load(t){return this.loadSample(t)}isLoaded(t){return this.buffers.has(t)}get muted(){return this._muted}mute(t=!0){this._muted=t,this.muteNode&&(this.muteNode.gain.value=t?0:1),this.musicEl&&!this.musicViaWebAudio&&(this.musicEl.muted=t)}toggleMute(){return this.mute(!this._muted),this._muted}captureStreamTrack(){return!this.ctx||!this.volumeNode?null:(this.ctx.state==="suspended"&&this.ctx.resume(),this.recordDest||(this.recordDest=this.ctx.createMediaStreamDestination(),this.volumeNode.connect(this.recordDest)),this.recordDest.stream.getAudioTracks()[0]??null)}stopCapture(){if(this.recordDest&&this.volumeNode)try{this.volumeNode.disconnect(this.recordDest)}catch{}this.recordDest=null}music(t,e={}){let s=this.ensure();if(!s||!this.volumeNode||typeof globalThis.Audio>"u")return;let{loop:i=!0,volume:a=1,fadeIn:r=0}=e;this.musicEl&&(this.musicEl.pause(),this.musicEl=null);let o=new globalThis.Audio(t);o.crossOrigin="anonymous",o.loop=i;let n=s.createGain();n.connect(this.volumeNode);try{s.createMediaElementSource(o).connect(n),this.musicViaWebAudio=!0}catch{this.musicViaWebAudio=!1,o.volume=a*this.masterVolume,o.muted=this._muted}let l=s.currentTime;n.gain.setValueAtTime(r>0?0:a,l),r>0&&n.gain.linearRampToValueAtTime(a,l+r),this.musicEl=o,this.musicGain=n,o.play().catch(()=>{})}stopMusic(t={}){let e=this.musicEl,s=this.musicGain;if(!e)return;let i=t.fadeOut??0;if(i>0&&s&&this.ctx){let a=this.ctx.currentTime;s.gain.linearRampToValueAtTime(0,a+i),setTimeout(()=>e.pause(),i*1e3)}else e.pause();this.musicEl=null,this.musicGain=null}get volume(){return this.masterVolume}set volume(t){this.masterVolume=Math.max(0,Math.min(1,t)),this.volumeNode&&(this.volumeNode.gain.value=this.masterVolume)}pause(){this.musicEl&&this.musicEl.pause(),this.ctx&&this.ctx.state!=="suspended"&&this.ctx.suspend()}resume(){this.ensure(),this.musicEl&&this.musicEl.play().catch(()=>{})}destroy(){this.destroyed=!0,this.wake&&typeof window<"u"&&(window.removeEventListener("pointerdown",this.wake),window.removeEventListener("keydown",this.wake)),this.wake=null,this.musicEl&&this.musicEl.pause(),this.musicEl=null,this.musicGain=null,this.ctx&&this.ctx.close().catch(()=>{}),this.ctx=null,this.volumeNode=null,this.muteNode=null,this.recordDest=null,this.defs.clear(),this.buffers.clear(),this.pulseWaves.clear(),this.shaperCurves.clear()}};var en=Object.freeze({linear:t=>t,easeInQuad:t=>Math.pow(t,2),easeOutQuad:t=>-(Math.pow(t-1,2)-1),easeInOutQuad:t=>(t/=.5)<1?.5*Math.pow(t,2):-.5*((t-=2)*t-2),easeInCubic:t=>Math.pow(t,3),easeOutCubic:t=>Math.pow(t-1,3)+1,easeInOutCubic:t=>(t/=.5)<1?.5*Math.pow(t,3):.5*(Math.pow(t-2,3)+2),easeInQuart:t=>Math.pow(t,4),easeOutQuart:t=>-(Math.pow(t-1,4)-1),easeInOutQuart:t=>(t/=.5)<1?.5*Math.pow(t,4):-.5*((t-=2)*Math.pow(t,3)-2),easeInQuint:t=>Math.pow(t,5),easeOutQuint:t=>Math.pow(t-1,5)+1,easeInOutQuint:t=>(t/=.5)<1?.5*Math.pow(t,5):.5*(Math.pow(t-2,5)+2),easeInSine:t=>-Math.cos(t*(Math.PI/2))+1,easeOutSine:t=>Math.sin(t*(Math.PI/2)),easeInOutSine:t=>-.5*(Math.cos(Math.PI*t)-1),easeInExpo:t=>t===0?0:Math.pow(2,10*(t-1)),easeOutExpo:t=>t===1?1:-Math.pow(2,-10*t)+1,easeInOutExpo:t=>t===0?0:t===1?1:(t/=.5)<1?.5*Math.pow(2,10*(t-1)):.5*(-Math.pow(2,-10*--t)+2),easeInCirc:t=>-(Math.sqrt(1-t*t)-1),easeOutCirc:t=>Math.sqrt(1-Math.pow(t-1,2)),easeInOutCirc:t=>(t/=.5)<1?-.5*(Math.sqrt(1-t*t)-1):.5*(Math.sqrt(1-(t-=2)*t)+1),easeOutBounce:t=>t<1/2.75?7.5625*t*t:t<2/2.75?7.5625*(t-=1.5/2.75)*t+.75:t<2.5/2.75?7.5625*(t-=2.25/2.75)*t+.9375:7.5625*(t-=2.625/2.75)*t+.984375,easeInBack:t=>t*t*(2.70158*t-1.70158),easeOutBack:t=>(t=t-1)*t*(2.70158*t+1.70158)+1,easeInOutBack:t=>{let e=1.70158;return(t/=.5)<1?.5*(t*t*(((e*=1.525)+1)*t-e)):.5*((t-=2)*t*(((e*=1.525)+1)*t+e)+2)},elastic:t=>-1*Math.pow(4,-8*t)*Math.sin((t*6-1)*(2*Math.PI)/2)+1,swingFromTo:t=>{let e=1.70158;return(t/=.5)<1?.5*(t*t*(((e*=1.525)+1)*t-e)):.5*((t-=2)*t*(((e*=1.525)+1)*t+e)+2)},swingFrom:t=>t*t*(2.70158*t-1.70158),swingTo:t=>(t-=1)*t*(2.70158*t+1.70158)+1,bounce:t=>t<1/2.75?7.5625*t*t:t<2/2.75?7.5625*(t-=1.5/2.75)*t+.75:t<2.5/2.75?7.5625*(t-=2.25/2.75)*t+.9375:7.5625*(t-=2.625/2.75)*t+.984375,bouncePast:t=>t<1/2.75?7.5625*t*t:t<2/2.75?2-(7.5625*(t-=1.5/2.75)*t+.75):t<2.5/2.75?2-(7.5625*(t-=2.25/2.75)*t+.9375):2-(7.5625*(t-=2.625/2.75)*t+.984375),easeFromTo:t=>(t/=.5)<1?.5*Math.pow(t,4):-.5*((t-=2)*Math.pow(t,3)-2),easeFrom:t=>Math.pow(t,4),easeTo:t=>Math.pow(t,.25)});function Pm(t,e,s,i,a,r){let o=0,n=0,l=0,c=0,h=0,f=0,u=T=>((o*T+n)*T+l)*T,p=T=>((c*T+h)*T+f)*T,d=T=>(3*o*T+2*n)*T+l,m=T=>1/(200*T),v=T=>T>=0?T:0-T,g=(T,w)=>{let E,z,P,k,M,x;for(P=T,x=0;x<8;x++){if(k=u(P)-T,v(k)<w)return P;if(M=d(P),v(M)<1e-6)break;P=P-k/M}if(E=0,z=1,P=T,P<E)return E;if(P>z)return z;for(;E<z;){if(k=u(P),v(k-T)<w)return P;T>k?E=P:z=P,P=(z-E)*.5+E}return P},y=(T,w)=>p(g(T,w));return l=3*e,n=3*(i-e)-l,o=1-l-n,f=3*s,h=3*(a-s)-f,c=1-f-h,y(t,m(r))}var zm=(t=.25,e=.25,s=.75,i=.75)=>a=>Pm(a,t,e,s,i,1),Uu=t=>t in Jt.easing,Am=xp({afterTween:()=>Jm,beforeTween:()=>Zm,doesApply:()=>$m,tweenCreated:()=>Km}),km=/(\d|-|\.)/,_m=/([^\-0-9.]+)/g,sn=/[0-9.-]+/g,Rm=(()=>{let t=sn.source,e=/,\s*/.source;return new RegExp(`rgba?\\(${t}${e}${t}${e}${t}(${e}${t})?\\)`,"g")})(),Cm=/^.*\(/,Ou=/#([0-9]|[a-f]){3,6}/gi,Ga="VAL",Lm=(t,e)=>t.map((s,i)=>`_${e}_${i}`),Fm=t=>{let e=t.match(_m);return e?(e.length===1||t.charAt(0).match(km))&&e.unshift(""):e=["",""],e.join(Ga)};function jo(t){return parseInt(t,16)}var Dm=t=>{if(t=t.replace(/#/,""),t.length===3){let[e,s,i]=t.split("");t=e+e+s+s+i+i}return[jo(t.substring(0,2)),jo(t.substring(2,4)),jo(t.substring(4,6))]},Bm=t=>`rgb(${Dm(t).join(",")})`,Nu=(t,e,s)=>{let i=e.match(t),a=e.replace(t,Ga);return i&&i.forEach(r=>a=a.replace(Ga,s(r))),a},Im=t=>Nu(Ou,t,Bm),Gm=t=>{for(let e in t){let s=t[e];typeof s=="string"&&s.match(Ou)&&(t[e]=Im(s))}},Vm=t=>{let e=t.match(sn)??[],s=e.slice(0,3).map(a=>Math.floor(Number(a))),i=t.match(Cm)?.[0];if(e.length===3)return`${i}${s.join(",")})`;if(e.length===4)return`${i}${s.join(",")},${e[3]})`;throw new Error(`Invalid rgbChunk: ${t}`)},Um=t=>Nu(Rm,t,Vm),Wu=t=>t.match(sn)??[],Om=t=>{let e={};for(let s in t){let i=t[s];typeof i=="string"&&(e[s]={formatString:Fm(i),chunkNames:Lm(Wu(i)?.map(Number),s)})}return e},Nm=(t,e)=>{for(let s in e)Wu(String(t[s])).forEach((i,a)=>t[e[s].chunkNames[a]]=+i),delete t[s]},Wm=(t,e)=>{let s={};return e.forEach(i=>{s[i]=t[i],delete t[i]}),s},Xm=(t,e)=>e.map(s=>Number(t[s])),Hm=(t,e)=>(e.forEach(s=>t=t.replace(Ga,String(+s.toFixed(4)))),t),qm=(t,e)=>{for(let s in e){let{chunkNames:i,formatString:a}=e[s];t[s]=Um(Hm(a,Xm(Wm(t,i),i)))}},Ym=(t,e)=>{for(let s in e){let{chunkNames:i}=e[s],a=t[s];if(typeof a=="string"){let r=a.split(" "),o=r[r.length-1];for(let n=0;n<i.length;n++){let l=i[n],c=r[n]??o;Uu(c)&&(t[l]=c)}}else i.forEach(r=>t[r]=a);delete t[s]}},jm=(t,e)=>{for(let s in e){let{chunkNames:i}=e[s],a=t[i[0]];typeof a=="string"?t[s]=i.map(r=>{let o=t[r];return delete t[r],o}).join(" "):t[s]=a}},$m=t=>{for(let e in t._currentState)if(typeof t._currentState[e]=="string")return!0;return!1};function Km(t){let{_currentState:e,_originalState:s,_targetState:i}=t;[e,s,i].forEach(Gm),t._tokenData=Om(e)}function Zm(t){let{_currentState:e,_originalState:s,_targetState:i,_easing:a,_tokenData:r}=t;typeof a!="function"&&r&&Ym(a,r),[e,s,i].forEach(o=>Nm(o,r??{}))}function Jm(t){let{_currentState:e,_originalState:s,_targetState:i,_easing:a,_tokenData:r}=t;[e,s,i].forEach(o=>qm(o,r??{})),typeof a!="function"&&r&&jm(a,r)}var ku="linear",_u=500,Qm=1e3/60,Xu=typeof window<"u"?window:globalThis,Hu="afterTween",tv="afterTweenEnd",qu="beforeTween",ev="tweenCreated",Qo="string",Va="function",sv="object",Ci=Xu.requestAnimationFrame;if(!Ci)if(typeof window>"u")Ci=setTimeout;else{let t=window;Ci=t.webkitRequestAnimationFrame||t.oRequestAnimationFrame||t.msRequestAnimationFrame||t.mozCancelRequestAnimationFrame&&t.mozRequestAnimationFrame||setTimeout}var Ba=()=>{},re=null,Zt=null,an=(t,e,s,i,a,r,o)=>{let n=0,l,c=t<r?0:(t-r)/a,h;for(let f in e){if(typeof o===Va)o=o,h=o;else{o=o;let u=o[f];typeof u===Va?h=u:h=Jt.easing[u]??en.linear}n=h(c),l=s[f],e[f]=l+(i[f]-l)*n}return e},Yu=(t,e)=>{let s=t._timestamp??0,i=t._currentState,a=t._delay;if(e<s+a)return;let r=t._duration,o=t._targetState,n=s+a+r,l=e>n?n:e;t._hasEnded=l>=n;let c=r-(n-l);if(t._hasEnded)return t._render(o,c,t._data),t.stop(!0);t._applyFilter(qu),l<s+a?s=r=l=1:s+=a,an(l,i,t._originalState,o,r,s,t._easing),t._applyFilter(Hu),t._render(i,c,t._data)},ju=()=>{let t,e=Jt.now(),s=re;for(;s;)t=s._next,Yu(s,e),s=t},{now:$u}=Date,tn,Ua=!1,Ku=()=>{tn=$u(),Ua&&Ci.call(Xu,Ku,Qm),ju()},Zu=(t,e=ku,s={})=>{if(typeof e===Qo&&Uu(e))return Jt.easing[e];if(Array.isArray(e))return zm(...e);if(typeof s===sv)if(s=s,typeof e===Qo||typeof e===Va)for(let i in t)s[i]=e;else for(let i in t)e=e,s[i]=e[i]||ku;return s},Ru=(()=>{let t,e;return s=>{t=null,e=null,s===re?(re=s._next,re?re._previous=null:Zt=null):s===Zt?(Zt=s._previous,Zt?Zt._next=null:re=null):(t=s._previous,e=s._next,t&&(t._next=e),e&&(e._previous=t)),s._previous=s._next=null}})(),iv=typeof Promise===Va?Promise:null,Jt=class ge{[Symbol.toStringTag]="Promise";static now=()=>(Ua||(tn=$u()),tn);static setScheduleFunction=e=>Ci=e;static filters={token:Am};static easing=Object.create(en);_next=null;_previous=null;_config={};_data={};_delay=0;_duration=_u;_filters=[];_timestamp=null;_hasEnded=!1;_resolve=null;_reject=null;_currentState;_originalState={};_targetState={};_start=Ba;_render=Ba;_promiseCtor=iv;_promise=null;_isPlaying=!1;_pausedAtTime=null;_easing={};constructor(e={},s){this._currentState=e||{},s&&this.setConfig(s)}_applyFilter(e){for(let s=this._filters.length;s>0;s--)this._filters[s-s][e]?.(this)}tween(e){return this._isPlaying&&this.stop(),(e||!this._config)&&this.setConfig(e),this._pausedAtTime=null,this._timestamp=ge.now(),this._start(this.state,this._data),this._delay&&this._render(this._currentState,0,this._data),this._resume(this._timestamp)}setConfig(e={}){let{_config:s}=this,i;for(i in e)s[i]=e[i];let{promise:a=this._promiseCtor,start:r=Ba,finish:o,render:n=Ba}=s;this._data=s.data||this._data,this._isPlaying=!1,this._pausedAtTime=null,this._delay=e.delay||0,this._start=r,this._render=n,this._duration=s.duration||_u,this._promiseCtor=a,o&&(this._resolve=o);let{from:l,to:c={}}=e,{_currentState:h,_originalState:f,_targetState:u}=this;for(let d in l)h[d]=l[d];let p=!1;for(let d in h){let m=h[d];!p&&typeof m===Qo&&(p=!0),f[d]=m,u[d]=c[d]??m}if(this._easing=Zu(this._currentState,s.easing,this._easing),this._filters.length=0,p){for(let d in ge.filters)ge.filters[d].doesApply(this)&&this._filters.push(ge.filters[d]);this._applyFilter(ev)}return this}then(e,s){if(!this._promiseCtor)throw new Error("Promise implementation is unavailable");return this._promise=new this._promiseCtor((i,a)=>{this._resolve=i,this._reject=a}),this._promise.then(e,s)}catch(e){return this.then().catch(e)}finally(e){return this.then().finally(e)}get state(){return{...this._currentState}}setState(e){this._currentState=e}pause(){return this._isPlaying?(this._pausedAtTime=ge.now(),this._isPlaying=!1,Ru(this),this):this}resume(){return this._resume()}_resume(e=ge.now()){if(this._timestamp===null)return this.tween();if(this._isPlaying&&this._promise)return this;this._pausedAtTime&&(this._timestamp+=e-this._pausedAtTime,this._pausedAtTime=null),this._isPlaying=!0;let s=!!re;return re===null?(re=this,Zt=this):(this._previous=Zt,Zt&&(Zt._next=this),Zt=this),s||av(!0),this}seek(e){e=Math.max(e,0);let s=ge.now();return(this._timestamp??0)+e===0?this:(this._timestamp=s-e,Yu(this,s),this)}stop(e=!1){if(!this._isPlaying)return this;this._isPlaying=!1,Ru(this),e&&(this._applyFilter(qu),an(1,this._currentState,this._originalState,this._targetState,1,0,this._easing),this._applyFilter(Hu),this._applyFilter(tv));let s=this._resolve;return this._resolve=null,this._reject=null,s?.({data:this._data,state:this._currentState,tweenable:this}),this}cancel(e=!1){let{_currentState:s,_data:i,_isPlaying:a}=this;return a?(this._reject?.({data:i,state:s,tweenable:this}),this._resolve=null,this._reject=null,this.stop(e)):this}get isPlaying(){return this._isPlaying}get hasEnded(){return this._hasEnded}data(e=null){return e&&(this._data={...e}),this._data}dispose(){for(let e in this)delete this[e]}},av=t=>{t&&Ua||(Ua=t,t&&Ku())},Dt=new Jt,{filters:$o}=Jt,rv=(t,e,s,i=Jt.easing.linear,a=0)=>{let r={...t},o=Zu(t,i);Dt._filters.length=0,Dt.setState({}),Dt._currentState=r,Dt._originalState=t,Dt._targetState=e,Dt._easing=o;for(let l in $o)$o[l].doesApply(Dt)&&Dt._filters.push($o[l]);Dt._applyFilter("tweenCreated"),Dt._applyFilter("beforeTween");let n=an(s,r,t,e,1,a,o);return Dt._applyFilter("afterTween"),n},Ju={linear:"linear",quad:"easeInOutQuad",cubic:"easeInOutCubic",quart:"easeInOutQuart",quint:"easeInOutQuint",sine:"easeInOutSine",expo:"easeInOutExpo",circ:"easeInOutCirc",back:"easeOutBack",bounce:"easeOutBounce"},ov=t=>t==null?"easeInOutQuad":typeof t=="string"?Ju[t]??t:t,nv=[...Object.keys(en),...Object.keys(Ju)],Ko=class{_owner;_tw;_target;_from;_to;_opts;_loopsLeft;_yoyo;_done=!1;_started=!1;_progress=0;_resolve=null;_promise=null;constructor(t,e,s,i,a){this._owner=t,this._target=e,this._from=s,this._to=i,this._opts=a,this._yoyo=!!a.yoyo,this._loopsLeft=a.loop===!0?1/0:typeof a.loop=="number"?a.loop:0,this._tw=new Jt,t._active.add(this),this._run()}_run(){let t=(this._opts.duration??.5)*1e3,e=(s,i)=>{Object.assign(this._target,s),this._progress=t>0?Math.min(1,Math.max(0,i/t)):1,this._opts.onUpdate?.(this._target,this._progress)};this._tw.tween({from:{...this._from},to:{...this._to},duration:t,delay:(this._opts.delay??0)*1e3,easing:ov(this._opts.ease),start:()=>{this._started||(this._started=!0,this._opts.onStart?.(this._target))},render:e,finish:()=>this._onFinish()})}_onFinish(){if(this._loopsLeft>0){if(this._loopsLeft--,this._yoyo){let t=this._from;this._from=this._to,this._to=t}this._run();return}this._done||(this._done=!0,this._owner._active.delete(this),this._opts.onComplete?.(this._target),this._resolve?.())}pause(){return this._tw.pause(),this}resume(){return this._tw.resume(),this}stop(t=!1){return this._done?this:(this._loopsLeft=0,t&&(Object.assign(this._target,this._to),this._progress=1),this._tw.stop(),this._done||this._onFinish(),this)}seek(t){return this._tw.seek(t*1e3),this}get isPlaying(){return this._tw.isPlaying}get isDone(){return this._done}get progress(){return this._progress}then(t,e){return this._promise||(this._promise=this._done?Promise.resolve():new Promise(s=>{this._resolve=s})),this._promise.then(t??void 0,e??void 0)}},Cu=(t,e)=>{let s={};for(let i in e)s[i]=t[i];return s},Lu=new Set,Zo=(t,e)=>{if(typeof console>"u")return;let s=t;for(let i in e){let a=s[i];typeof a=="object"&&a!==null&&!Lu.has(i)&&(Lu.add(i),console.warn(`[tween] "${i}" is an object (a Vec2 like scale/position?), not a number \u2014 tween its axes instead: tween.to(obj.${i}, { x, y }). Tweening the object itself overwrites it and renders at NaN.`))}},lv=class{clockMs=0;_paused=!1;_active=new Set;constructor(){Jt.setScheduleFunction(()=>{}),Jt.now=()=>this.clockMs}to(t,e,s={}){let i=t,a=e;return Zo(t,a),new Ko(this,t,Cu(i,a),{...a},s)}from(t,e,s={}){let i=t,a=e;return Zo(t,a),new Ko(this,t,{...a},Cu(i,a),s)}fromTo(t,e,s,i={}){return Zo(t,s),new Ko(this,t,{...e},{...s},i)}sequence(t){let e=Promise.resolve();for(let s of t)e=e.then(()=>s()??void 0);return e.then(()=>{})}group(...t){return{pause:()=>t.forEach(e=>e.pause()),resume:()=>t.forEach(e=>e.resume()),stop:(e=!1)=>t.forEach(s=>s.stop(e)),then:e=>Promise.all(t.map(s=>s.then())).then(()=>e?e():void 0)}}interpolate=rv;get EASING(){return nv}update(t){this._paused||(this.clockMs+=t*1e3,ju())}pauseAll(){this._paused=!0}resumeAll(){this._paused=!1}pause(){this._paused=!0}resume(){this._paused=!1}stopAll(t=!1){for(let e of[...this._active])e.stop(t)}get count(){return this._active.size}get isPaused(){return this._paused}destroy(){this.stopAll()}},cv=class{host;cssFs=!1;cssFsSaved=null;_pendingShot=null;_pendingScale=1;_recorder=null;_recTimer=0;_recChunks=[];_recDone=null;constructor(t){this.host=t}get isFullscreen(){let t=this.host.canvas;return typeof document<"u"&&document.fullscreenElement?document.fullscreenElement===t:this.cssFs}async fullscreen(t=!this.isFullscreen){if(this.host.isDestroyed()||typeof document>"u")return;let e=this.host.canvas;if(typeof e.requestFullscreen=="function"&&(document.fullscreenEnabled??!0)){try{t&&document.fullscreenElement!==e?await e.requestFullscreen():!t&&document.fullscreenElement&&await document.exitFullscreen()}catch{}this.host.markDirty();return}this.cssFullscreen(t)}cssFullscreen(t){if(t===this.cssFs)return;let e=this.host.canvas;t?(this.cssFsSaved=e.style.cssText,e.style.cssText="position:fixed;inset:0;margin:0;display:block;z-index:2147483647;width:100vw;height:100vh;width:100dvw;height:100dvh"):(e.style.cssText=this.cssFsSaved??"",this.cssFsSaved=null),this.cssFs=t,this.host.markDirty()}screenshot(t,e=1){let s=this.host.canvas;if(!s||typeof s.toBlob!="function"){t(null);return}if(!this.host.isRunning()){this.encodeShot(t,e);return}this._pendingShot=t,this._pendingScale=e}_drainShot(){let t=this._pendingShot,e=this._pendingScale;this._pendingShot=null,this._pendingScale=1,t&&this.encodeShot(t,e)}get _shotPending(){return this._pendingShot!==null}encodeShot(t,e){let s=this.host.canvas;if(e===1||typeof document>"u"){s.toBlob(t,"image/png");return}let i=Math.max(1,Math.round(s.width*e)),a=Math.max(1,Math.round(s.height*e)),r=document.createElement("canvas");r.width=i,r.height=a;let o=r.getContext("2d");if(!o){s.toBlob(t,"image/png");return}o.imageSmoothingEnabled=!this.host.isPixelArt(),o.drawImage(s,0,0,i,a),r.toBlob(t,"image/png")}get recording(){return this._recorder!==null}record(t=60,e,s,i){if(this._recorder)return;let a=this.host.canvas;if(!a||typeof a.captureStream!="function"||typeof MediaRecorder>"u")return;let r=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(h=>MediaRecorder.isTypeSupported(h))??"",o={videoBitsPerSecond:i??Math.min(4e7,Math.max(8e6,Math.round(a.width*a.height*t*.25)))};r&&(o.mimeType=r);let n=a.captureStream(t),l=this.host.sound.captureStreamTrack();l&&(n.addTrack(l),o.audioBitsPerSecond=128e3);let c=new MediaRecorder(n,o);this._recChunks=[],this._recDone=s??null,c.ondataavailable=h=>{h.data&&h.data.size&&this._recChunks.push(h.data)},c.onstop=()=>{this.host.sound.stopCapture();let h=new Blob(this._recChunks,{type:c.mimeType||"video/webm"});this._recorder=null,this._recTimer&&(clearTimeout(this._recTimer),this._recTimer=0);let f=this._recDone;this._recChunks=[],this._recDone=null,f?.(h)},this._recorder=c,c.start(),e&&e>0&&(this._recTimer=setTimeout(()=>this.stopRecord(),e*1e3))}stopRecord(){this._recorder&&this._recorder.state!=="inactive"&&this._recorder.stop()}_destroy(){this.stopRecord(),this._pendingShot=null,this.cssFs&&this.cssFullscreen(!1)}};function zt(t){if(typeof t=="number")return t&16777215;let e=t.trim();if(e[0]==="#"){let i=e.slice(1);return i.length===3&&(i=i[0]+i[0]+i[1]+i[1]+i[2]+i[2]),parseInt(i.slice(0,6),16)&16777215}let s=e.match(/rgba?\(([^)]+)\)/i);if(s){let i=s[1].split(",").map(a=>parseFloat(a));return(Math.round(i[0])&255)<<16|(Math.round(i[1])&255)<<8|Math.round(i[2])&255}return 16777215}var Fu=t=>t===!0?1:t===!1||t==null?0:t,hv=class{renderer;font;_text="";_segments=null;_overlays=[];fontSize;align="left";lineSpacing=0;letterSpacing=0;maxWidth=0;base;laid=[];rects=[];lineTops=[];_width=0;_height=0;dirty=!0;constructor(t,e,s="",i={}){this.renderer=t,this.font=e,this.fontSize=i.fontSize??48,this.align=i.align??"left",this.lineSpacing=i.lineSpacing??0,this.letterSpacing=i.letterSpacing??0,this.maxWidth=i.maxWidth??0,this.base={color:i.color??16777215,alpha:i.alpha??1,weight:i.weight??0,outline:i.outline,shadow:i.shadow,skew:i.skew??0,underline:i.underline,strikethrough:i.strikethrough,highlight:i.highlight},this._text=Array.isArray(s)?s.join(`
`):s}get width(){return this.ensure(),this._width}get height(){return this.ensure(),this._height}get text(){return this._text}setText(t){return this._text=Array.isArray(t)?t.join(`
`):t,this._segments=null,this.mark()}setFont(t){return this.font=t,this.mark()}setFontSize(t){return this.fontSize=t,this.mark()}setAlign(t){return this.align=t,this.mark()}setLineSpacing(t){return this.lineSpacing=t,this.mark()}setLetterSpacing(t){return this.letterSpacing=t,this.mark()}setMaxWidth(t){return this.maxWidth=t,this.mark()}setColor(t,e){return this.base.color=t,e!=null&&(this.base.alpha=e),this.mark()}setAlpha(t){return this.base.alpha=t,this.mark()}setWeight(t){return this.base.weight=t,this.mark()}setOutline(t){return this.base.outline=t??void 0,this.mark()}setShadow(t){return this.base.shadow=t??void 0,this.mark()}setSkew(t){return this.base.skew=t,this.mark()}setUnderline(t){return this.base.underline=t,this.mark()}setStrikethrough(t){return this.base.strikethrough=t,this.mark()}setHighlight(t){return this.base.highlight=t,this.mark()}setRichText(t){return this._segments=t,this._text=t.map(e=>typeof e=="string"?e:e.text).join(""),this.mark()}addStyle(t,e){if(typeof t=="object"&&"start"in t)this._overlays.push({start:t.start,length:t.length,style:e});else if(typeof t=="string"){let s=0;for(;(s=this._text.indexOf(t,s))!==-1;)this._overlays.push({start:s,length:t.length,style:e}),s+=t.length||1}else{let s=new RegExp(t.source,t.flags.includes("g")?t.flags:t.flags+"g");for(let i of this._text.matchAll(s))i[0].length&&this._overlays.push({start:i.index,length:i[0].length,style:e})}return this.mark()}clearStyles(){return this._overlays.length=0,this.mark()}mark(){return this.dirty=!0,this}fitInside(t,e,s={}){let i=s.minSize??1,a=s.maxSize??this.fontSize,r=s.precision??.25;for(this.maxWidth=t;a-i>r;){let o=(i+a)/2;this.fontSize=o,this.dirty=!0,this.ensure(),this._width<=t&&this._height<=e?i=o:a=o}return this.fontSize=i,this.dirty=!0,this}resolveFace(t){return t?typeof t=="string"?this.font.face(t)??this.font:t:this.font}apply(t,e){if(e.color!=null&&(typeof e.color=="object"?(t.colTop=zt(e.color.top),t.colBottom=zt(e.color.bottom)):t.colTop=t.colBottom=zt(e.color)),e.alpha!=null&&(t.alpha=e.alpha),e.weight!=null&&(t.weight=e.weight),e.skew!=null&&(t.skew=e.skew),e.fontScale!=null&&e.fontScale>0&&(t.sizeMul=e.fontScale),e.font!=null&&(t.face=this.resolveFace(e.font)),e.outline){let s=e.outline;s.width!=null&&(t.oWidth=s.width),s.color!=null&&(t.oColor=zt(s.color)),s.alpha!=null&&(t.oAlpha=s.alpha),s.softness!=null&&(t.oSoft=s.softness),s.rounded!=null&&(t.oRound=Fu(s.rounded)),s.innerColor!=null&&(t.oInner=zt(s.innerColor)),s.layered!=null&&(t.oLayered=s.layered)}if(e.shadow){let s=e.shadow;s.x!=null&&(t.sX=s.x),s.y!=null&&(t.sY=s.y),s.color!=null&&(t.sColor=zt(s.color)),s.alpha!=null&&(t.sAlpha=s.alpha),s.softness!=null&&(t.sSoft=s.softness),s.spread!=null&&(t.sSpread=s.spread),s.rounded!=null&&(t.sRound=Fu(s.rounded)),s.innerColor!=null&&(t.sInner=zt(s.innerColor))}e.underline!=null&&(t.underline=e.underline===!1?null:e.underline===!0?{}:e.underline),e.strikethrough!=null&&(t.strike=e.strikethrough===!1?null:e.strikethrough===!0?{}:e.strikethrough),e.highlight!=null&&(t.highlight=e.highlight===!1?null:e.highlight===!0?{}:e.highlight)}resolveChars(){let t=this._text.length,e=new Array(t),s=this.base,i=s.color??16777215,a=zt(typeof i=="object"?i.top:i),r=typeof i=="object"?zt(i.bottom):a,o=new Array(t).fill(null);if(this._segments){let n=0;for(let l of this._segments){let c=typeof l=="string"?l:l.text;if(typeof l!="string")for(let h=0;h<c.length;h++)o[n+h]=l;n+=c.length}}for(let n=0;n<t;n++){let l={face:this.font,sizeMul:1,colTop:a,colBottom:r,alpha:s.alpha??1,weight:s.weight??0,oWidth:0,oColor:0,oAlpha:1,oSoft:0,oRound:0,oInner:-1,oLayered:!1,sX:0,sY:0,sColor:0,sAlpha:0,sSoft:0,sSpread:0,sRound:1,sInner:-1,skew:s.skew??0,underline:null,strike:null,highlight:null};if(s.outline&&this.apply(l,{outline:s.outline}),s.shadow&&(l.sAlpha=s.shadow.alpha??1,this.apply(l,{shadow:s.shadow})),s.underline!=null&&this.apply(l,{underline:s.underline}),s.strikethrough!=null&&this.apply(l,{strikethrough:s.strikethrough}),s.highlight!=null&&this.apply(l,{highlight:s.highlight}),o[n]){let c=o[n];c.shadow&&c.shadow.alpha==null&&!s.shadow&&(l.sAlpha=1),this.apply(l,c)}e[n]=l}for(let n of this._overlays){let l=Math.min(t,n.start+n.length);for(let c=Math.max(0,n.start);c<l;c++)n.style.shadow&&n.style.shadow.alpha==null&&e[c].sAlpha===0&&(e[c].sAlpha=1),this.apply(e[c],n.style)}return e}ensure(){this.dirty&&this.rebuild()}charAdvance(t,e){let s=t.face.glyph(e);return s?s.advance*this.fontSize*t.sizeMul:0}rebuild(){this.dirty=!1,this.laid=[],this.rects=[],this.lineTops=[];let t=this.resolveChars(),e=this._text,s=this.fontSize,i=this.letterSpacing,a=this.wrap(e,t),r=a.codes,o=a.srcIdx,n=[0];for(let p=0;p<r.length;p++)r[p]===10&&n.push(p+1);let l=[],c=[],h=[];for(let p=0;p<n.length;p++){let d=n[p],m=p+1<n.length?n[p+1]-1:r.length,v=0,g=0,y=0,T=0,w=0,E=null;for(let z=d;z<m;z++){let P=o[z],k=P>=0?t[P]:t[t.length-1]??this.baseResolved(),M=r[z],x=k.face.glyph(M),S=s*k.sizeMul,A=k.face.data.ascent*S,_=k.face.data.lineHeight*S;if(A>T&&(T=A),_>w&&(w=_),!x){g=0;continue}g!==0&&E===k&&(v+=(k.face.glyph(g)?.kerning.get(M)??0)*S),v+=x.advance*S,g=M,E=k,y++}m<=d&&(T=this.font.data.ascent*s,w=this.font.data.lineHeight*s),i!==0&&y>0&&(v+=i*y),l.push(v),c.push(T),h.push(w)}let f=Math.max(0,...l),u=0;for(let p=0;p<n.length;p++){let d=n[p],m=p+1<n.length?n[p+1]-1:r.length,v=u+c[p];this.lineTops.push(u);let g=this.align==="center"?(f-l[p])/2:this.align==="right"?f-l[p]:0,y=0,T=null,w=this.laid.length;for(let E=d;E<m;E++){let z=o[E],P=z>=0?t[z]:this.baseResolved(),k=r[E],M=P.face.glyph(k),x=s*P.sizeMul;if(!M){y=0;continue}y!==0&&T===P&&(g+=(P.face.glyph(y)?.kerning.get(k)??0)*x),this.laid.push({g:M,face:P.face,size:x,penX:g,baselineY:v,st:P}),g+=M.advance*x+(i!==0?i:0),y=k,T=P}this.buildLineRects(w,this.laid.length,u,h[p],v),u+=h[p]+this.lineSpacing}this._width=f,this._height=Math.max(0,u-this.lineSpacing)}baseResolved(){return{face:this.font,sizeMul:1,colTop:16777215,colBottom:16777215,alpha:1,weight:0,oWidth:0,oColor:0,oAlpha:1,oSoft:0,oRound:0,oInner:-1,oLayered:!1,sX:0,sY:0,sColor:0,sAlpha:0,sSoft:0,sSpread:0,sRound:1,sInner:-1,skew:0,underline:null,strike:null,highlight:null}}buildLineRects(t,e,s,i,a){for(let[r,o]of[["highlight",0],["underline",1],["strike",2]]){let n=t;for(;n<e;){let l=this.laid[n].st[r];if(!l){n++;continue}let c=n+1;for(;c<e&&this.laid[c].st[r]===l;)c++;this.emitRect(r,l,this.laid[n],this.laid[c-1],s,i,a,o),n=c}}}emitRect(t,e,s,i,a,r,o,n){let l=s.st,c=s.penX,h=i.penX+i.g.advance*i.size,f=s.size;if(t==="highlight"){let w=e,E=(w.padding??0)*f;this.rects.push({x:c-E,y:a-E,w:h-c+E*2,h:r+E*2,face:s.face,color:zt(w.color??16769357),alpha:w.alpha??1,radius:w.radius??0,border:w.borderWidth??0,soft:w.softness??0,borderColor:zt(w.borderColor??0),borderAlpha:1,dashCount:0,dashDuty:0,pass:n});return}let u=e,p=s.face.data,d=p.underlineThickness*f*(u.thickness??1),m=t==="strike"?o-.25*f+(u.offset??0)*f-d/2:o+p.underlineOffset*f+(u.offset??0)*f-d/2,v=0,g=0,y=0,T=0;if(u.dash){let w=u.dash===!0?{}:u.dash,E=(w.length??.14)*f,z=E+(w.gap??.09)*f,P=h-c;v=Math.max(1,Math.round(P/z)),g=Math.min(.98,Math.max(.02,E/z)),y=w.radius??0,T=w.softness??0}this.rects.push({x:c,y:m,w:h-c,h:d,face:s.face,color:zt(u.color??l.colTop),alpha:u.alpha??l.alpha,radius:y,border:0,soft:T,borderColor:0,borderAlpha:0,dashCount:v,dashDuty:g,pass:n})}wrap(t,e){let s=[],i=[],a=this.maxWidth,r=this.fontSize,o=this.letterSpacing;if(a<=0){for(let d=0;d<t.length;d++)s.push(t.charCodeAt(d)),i.push(d);return{codes:s,srcIdx:i}}let n=[],l=[],c=[],h=[],f=(d,m)=>{let v=0,g=0,y=0,T=null,w=(E,z)=>{let P=e[z],k=P.face.glyph(E);if(!k){g=0;return}let M=r*P.sizeMul;g!==0&&T===P&&(v+=(P.face.glyph(g)?.kerning.get(E)??0)*M),v+=k.advance*M,g=E,T=P,y++};for(let E=0;E<n.length;E++)w(n[E],l[E]);for(let E=0;E<c.length;E++)w(c[E],h[E]);return d>=0&&w(d,m),o!==0&&y>0&&(v+=o*y),v},u=d=>{let m=n.length;if(d===-1)for(;m>0&&n[m-1]===32;)m--;for(let v=0;v<m;v++)s.push(n[v]),i.push(l[v]);d!==null&&(s.push(10),i.push(d)),n=[],l=[]},p=()=>{if(c.length){if(f(-1,0)>a&&n.length>0)u(-1),n=c,l=h;else for(let d=0;d<c.length;d++)n.push(c[d]),l.push(h[d]);c=[],h=[]}};for(let d=0;d<t.length;d++){let m=t.charCodeAt(d);if(m===10){p(),u(d);continue}if(m===32){if(f(m,d)>a&&n.length>0)u(-1),n=c,l=h,n.push(m),l.push(d);else{for(let v=0;v<c.length;v++)n.push(c[v]),l.push(h[v]);n.push(m),l.push(d)}c=[],h=[]}else c.push(m),h.push(d)}return p(),u(null),{codes:s,srcIdx:i}}submit(t,e,s={}){this.ensure(),this.renderer;let i=s.scale??1,a=s.rotation??0,r=s.alpha??1,o=(s.origin?.x??0)*this._width,n=(s.origin?.y??0)*this._height,l=s.z??0,c=Math.cos(a),h=Math.sin(a),f=(p,d)=>{let m=(p-o)*i,v=(d-n)*i;return t+(m*c-v*h)},u=(p,d)=>{let m=(p-o)*i,v=(d-n)*i;return e+(m*h+v*c)};for(let p of this.rects)p.pass===0&&this.pushRect(p,f,u,r,l);for(let p of this.laid){let d=p.st;if(d.sAlpha<=0&&d.sColor===0&&d.sX===0&&d.sY===0||d.sAlpha<=0)continue;let m=p.face.isMtsdf,v=p.face.invRange,g=qi(d.weight*v,m?d.sRound:0,d.sSpread*v,m?d.sSoft:0),y=Wt(d.sInner>=0?d.sInner:d.sColor,0),T=Wt(d.sColor,d.sAlpha*r);this.pushGlyph(p,d.sX,d.sY,f,u,y,y,T,g,l)}for(let p of this.laid){let d=p.st;if(!((d.oLayered||d.oInner>=0)&&(d.oWidth>0||d.oSoft>0)))continue;let m=p.face.isMtsdf,v=p.face.invRange,g=qi(d.weight*v,m?d.oRound:0,d.oWidth*v,m?d.oSoft:0),y=Wt(d.oInner>=0?d.oInner:d.oColor,0),T=Wt(d.oColor,d.oAlpha*r);this.pushGlyph(p,0,0,f,u,y,y,T,g,l)}for(let p of this.rects)p.pass===1&&this.pushRect(p,f,u,r,l);for(let p of this.laid){let d=p.st,m=p.face.isMtsdf,v=p.face.invRange,g=!((d.oLayered||d.oInner>=0)&&(d.oWidth>0||d.oSoft>0))&&(d.oWidth>0||d.oSoft>0),y=qi(d.weight*v,m?d.oRound:0,g?d.oWidth*v:0,m&&g?d.oSoft:0),T=Wt(d.alpha*r>0?d.colTop:d.oColor,d.alpha*r),w=Wt(d.alpha*r>0?d.colBottom:d.oColor,d.alpha*r),E=g?Wt(d.oColor,d.oAlpha*r):0;this.pushGlyph(p,0,0,f,u,T,w,E,y,l)}for(let p of this.rects)p.pass===2&&this.pushRect(p,f,u,r,l)}pushGlyph(t,e,s,i,a,r,o,n,l,c){let h=t.g;if(h.w===0||h.h===0)return;let f=t.size,u=t.penX+h.xOffset*f+e,p=t.baselineY+h.yOffset*f+s,d=h.w*f,m=h.h*f,v=t.st.skew,g=A=>-v*(A-t.baselineY),y=u+g(p),T=u+d+g(p),w=u+g(p+m),E=u+d+g(p+m),z=t.face.view,[P,k]=t.face.unitRange,M=this.renderer.alloc(z),x=this.renderer.f32,S=this.renderer.u32;x[M]=i(y,p),x[M+1]=a(y,p),x[M+2]=i(T,p),x[M+3]=a(T,p),x[M+4]=i(w,p+m),x[M+5]=a(w,p+m),x[M+6]=i(E,p+m),x[M+7]=a(E,p+m),x[M+8]=h.uMin,x[M+9]=h.vTop,x[M+10]=h.uMax,x[M+11]=h.vBottom,S[M+12]=r,S[M+13]=r,S[M+14]=o,S[M+15]=o,S[M+16]=n,S[M+17]=n,S[M+18]=n,S[M+19]=n,S[M+20]=l,S[M+21]=l,S[M+22]=l,S[M+23]=l,x[M+24]=P,x[M+25]=k,x[M+26]=c,x[M+27]=0}pushRect(t,e,s,i,a){if(t.w<=0||t.h<=0)return;let r=t.x,o=t.y,n=t.x+t.w,l=t.y+t.h,c=t.face.view,[h,f]=t.face.unitRange,u=Wt(t.color,t.alpha*i),p=t.border>0?Wt(t.borderColor,t.borderAlpha*i):0,d=t.dashCount>0?In(t.radius,t.dashDuty,t.soft):t.radius>0||t.border>0||t.soft>0?Bn(t.radius,t.border,t.soft):255,m=t.dashCount>0?t.dashCount:1,v=this.renderer.alloc(c),g=this.renderer.f32,y=this.renderer.u32;g[v]=e(r,o),g[v+1]=s(r,o),g[v+2]=e(n,o),g[v+3]=s(n,o),g[v+4]=e(r,l),g[v+5]=s(r,l),g[v+6]=e(n,l),g[v+7]=s(n,l),g[v+8]=0,g[v+9]=0,g[v+10]=m,g[v+11]=1,y[v+12]=u,y[v+13]=u,y[v+14]=u,y[v+15]=u,y[v+16]=p,y[v+17]=p,y[v+18]=p,y[v+19]=p,y[v+20]=d,y[v+21]=d,y[v+22]=d,y[v+23]=d,g[v+24]=h,g[v+25]=f,g[v+26]=a,g[v+27]=0}},uv=class{host;frameCache=new Map;fontCache=new Map;constructor(t){this.host=t}frames(t,e){return this.host.atlas().add(t,e)}async loadFrames(t,e,s){let i=`${t}|${e??0}|${s??0}`,a=this.frameCache.get(i);if(a!==void 0)return a;let r=await Xt(t);return this.registerImage(i,r,e,s)}framesOf(t,e,s){let i=`${t}|${e??0}|${s??0}`,a=this.frameCache.get(i);if(a!==void 0)return a;let r=Jn(t);if(!r)throw new Error(`framesOf('${t}'): image not loaded \u2014 queue load.image(url) in preload(), or use await game.assets.loadFrames()`);return this.registerImage(i,r,e,s)}registerImage(t,e,s,i){let a=i&&i<e.height?i:e.height,r=-1;for(let o=0;o+a<=e.height;o+=a){let n=document.createElement("canvas");n.width=e.width,n.height=a,n.getContext("2d").drawImage(e,0,-o);let l=this.host.atlas().add(n,s);r<0&&(r=l)}return this.frameCache.set(t,r),r}frameSize(t){let e=this.host.atlas();e.dirty&&e.build();let s=e.frames[t];return s?{w:s.w,h:s.h}:{w:0,h:0}}text(t,e){let s=`text|${t}|${e?.font??""}|${e?.color??""}`,i=this.frameCache.get(s);if(i!==void 0)return i;Bu(e?.font);let a=this.host.atlas().add(zn(t,e));return this.frameCache.set(s,a),a}font(t){let e=`${t?.font??""}|${t?.charset??""}`,s=this.fontCache.get(e);return s||(Bu(t?.font),s=Kp(this.host.atlas(),t),this.fontCache.set(e,s)),s}async msdfFont(t,e,s){let[i,a]=await Promise.all([Xt(t),dr(e)]);if(!a?.atlas)throw new Error(`msdfFont: '${e}' is not an msdf-atlas-gen JSON`);let r=bm(a,s??e.split("/").pop().replace(/\.[^.]+$/,"")),o=typeof createImageBitmap<"u"?await createImageBitmap(i,{premultiplyAlpha:"none",colorSpaceConversion:"none"}):i,n=this.host.msdfTexture(o,a.atlas.width,a.atlas.height),l=new Map,c=null;for(let h of r){let f=new wm(h,n,l);l.set(f.name,f),c??=f}return c}msdfText(t,e,s){return new hv(this.host.msdfRenderer(),t,e,s)}deformer(t){this.host.registerDeform(t)}vfx(t){Xn(t)}},Du=new Set;function Bu(t){!t||Du.has(t)||sl(t)||(Du.add(t),console.warn(`Phaser AE: baking '${t}' before that face is available \u2014 the browser will substitute a fallback, permanently. Queue the file in the scene's preload() first: load.font('<family>', '<url>').`))}var Qu=class Ia{version="Phaser AE v2.1.1 (WebGPU)";draw;hud;current;get scene(){return this.current}get camera(){return this.current.camera}fx=new jn;view={x:0,y:0,w:0,h:0};input;sound;tween;screen;assets;post;backdrop;hudAboveFx=!0;inputGrace=.5;get debug(){return this.debugOpts??!1}set debug(e){this.debugOpts=ym(e)}time=0;canvas;renderer;gpu;glr;glWorld=null;atlas=new Pn;cutoutBatch;blendBatch;msdf;addBatch;fxBatch;gridBatch;triBatch;vector;glowPass;_lights2d=null;get lights2d(){return this._lights2d||(this.gpu?(this._lights2d=new em(this.gpu.device,this.gpu.format),this.gpu.onRebuild(e=>this._lights2d?.rebuild(e))):this._lights2d=this.glr.createLights2d()),this._lights2d}core3d=null;worldP=null;ssaoPass=null;raysPass=null;pendingSsao=null;pendingRays=null;hudBatch;world=null;postChain;backdrops;atlasView=null;msaaColor=null;worldDepth=null;worldDepthView=null;clock;stepFns=[];bg;worldHeight;debugOpts=null;debugOverlay=new xm;roster;booted=!1;drawLoading;frameCache=new Map;fontCache=new Map;raf=0;last=-1;textureReady=!1;uploadedGen=-1;depth=null;pixelArt=!1;filter;static bannerShown=!1;running=!1;destroyed=!1;winListeners=[];tickFn=null;soundMutedBeforePause=!1;_readyFired=!1;_playingFired=!1;constructor(e,s,i){this.gpu=e,this.glr=s,this.renderer=e?"webgpu":"webgl",this.banner(),this.canvas=e?e.canvas:s.ctx.canvas,this.worldHeight=i.worldHeight??768,this.bg=B(i.background??"#0b0e1a"),this.clock=new Dp(i.fixedStep??1/60);let a=i.pixelArt===!0;this.pixelArt=a,this.filter="linear";let r=this.filter;if(e)this.cutoutBatch=new us(e.device,e.format,{cutout:!0,filter:r,blocky:a}),this.blendBatch=new us(e.device,e.format,{cutout:!1,filter:r,blocky:a}),this.msdf=new Dn(e.device,e.format),this.addBatch=new us(e.device,e.format,{cutout:!1,blend:"add",filter:r,blocky:a}),this.fxBatch=new Rp(e.device,e.format,{filter:i.pixelArt?"nearest":"linear"}),this.glowPass=new hm(e.device,e.format),this.gridBatch=new om(e.device,e.format,{filter:r,blocky:a}),this.vector=new An(e.device,e.format),this.triBatch=new Fp(e.device,e.format),this.hudBatch=new us(e.device,e.format,{cutout:!1,depthTest:!1,capacity:4096,filter:r,blocky:a}),this.postChain=new _n(e.device,e.format),this.backdrops=new Ln(e.device,e.format);else{let c=s;this.cutoutBatch=c.cutoutBatch,this.blendBatch=c.blendBatch,this.msdf=c.msdf,this.addBatch=c.addBatch,this.fxBatch=c.fxBatch,this.glowPass=c.glowPass,this.gridBatch=c.gridBatch,this.vector=c.vector,this.triBatch=c.triBatch,this.hudBatch=c.hudBatch,this.postChain=c.postChain,this.backdrops=c.backdrops}this.draw=new yu(this.cutoutBatch,this.blendBatch,this.atlas,this.addBatch,this.fxBatch,this.glowPass,this.gridBatch,this.triBatch),this.hud=new yu(this.hudBatch,this.hudBatch,this.atlas);let o=typeof navigator<"u"&&/mobile|android|iphone|ipad|ipod/i.test(navigator.userAgent),n=typeof window<"u"&&"ontouchstart"in window;this.input=new fm(this.canvas,n,o),this.sound=new Em,this.tween=new lv,this.screen=new cv({canvas:this.canvas,sound:this.sound,isPixelArt:()=>this.pixelArt,isRunning:()=>this.running,isDestroyed:()=>this.destroyed,markDirty:()=>(this.gpu??this.glr).markDirty()}),this.assets=new uv({atlas:()=>this.atlas,msdfRenderer:()=>this.msdf,msdfTexture:(c,h,f)=>this.gpu?Tm(this.gpu.device,c,h,f).createView():this.glr.msdfTexture(c),registerDeform:c=>this.gridBatch.register(c)}),this.post=new Rn(()=>this.postChain),this.backdrop=new Fn(()=>this.backdrops),this.input.pointerTracker.mapToWorld=(c,h)=>{let f=this.canvas.getBoundingClientRect();return{x:this.view.x+(c-f.left)/Math.max(1,f.width)*this.view.w,y:this.view.y+(h-f.top)/Math.max(1,f.height)*this.view.h}},this.roster=i.scenes??null,this.drawLoading=i.drawLoading,this.current=this.attach(new Pt);let l=this.view;l.h=this.worldHeight,l.w=this.worldHeight*((this.canvas.width||window.innerWidth)/Math.max(1,this.canvas.height||window.innerHeight)),e&&e.onRebuild(c=>{this.cutoutBatch.rebuild(c),this.blendBatch.rebuild(c),this.msdf.rebuild(c),this.addBatch.rebuild(c),this.fxBatch.rebuild(c),this.gridBatch.rebuild(c),this.triBatch.rebuild(c),this.vector.rebuild(c),this.glowPass.rebuild(c),this.ssaoPass?.rebuild(c),this.raysPass?.rebuild(c),this.hudBatch.rebuild(c),this.world?.rebuild(c),this.postChain.rebuild(c),this.backdrops.rebuild(c),this.depth=null,this.msaaColor=null,this.worldDepth=null,this.worldDepthView=null,this.textureReady=!1}),s&&s.onRebuild(()=>{this.textureReady=!1}),typeof window<"u"&&(window.game=this)}banner(){Ia.bannerShown||typeof console>"u"||(Ia.bannerShown=!0,console.log(`%c %c %c %c %c ${this.version} %c https://phaser.io`,"background: #ff47b6; padding: 2px 3px","background: #9742f5; padding: 2px 3px","background: #3d8bff; padding: 2px 3px","background: #2bd9c6; padding: 2px 3px","color: #ffffff; background: #0f1320; padding: 2px 8px","color: #3d8bff"))}static async create(e={}){let s=fv(e.container),i=e.overlay===!1?n=>console.error(n):wn(),a=typeof window<"u"&&(window.PHASER_WEBGPU===!1||typeof location<"u"&&/[?&]webgl(=|&|$)/.test(location.search)),r=a?null:await xn.init(s,{onError:i}),o=null;if(r||(o=await(await Promise.resolve().then(()=>(ec(),tc))).GlRenderer.init(s,{onError:i,pixelArt:e.pixelArt===!0}),o&&console.info(a?"Phaser AE: WebGL2 fallback forced (PHASER_WEBGPU=false / ?webgl).":"Phaser AE: WebGPU unavailable \u2014 using the WebGL2 fallback renderer.")),!r&&!o){let n=document.createElement("div");throw n.style.cssText="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:16px monospace;text-align:center;padding:24px",n.textContent="This game needs WebGPU or WebGL2 (any modern browser).",s.replaceWith(n),new Error("WebGPU and WebGL2 unavailable")}return s.style.touchAction="none",new Ia(r,o,e)}go(e,s){this.transition(e,s).catch(i=>{console.error(`Scene transition to '${e}' failed:`,i)})}async transition(e,s){let i={title:qp,gameOver:Yp},a=this.roster?.[e]??i[e];if(!a)throw new Error(`No scene registered for role '${e}'`);this.current?._deactivate(),this.input.reset();let r=this.attach(new a),o=new dm(this.sound,l=>this.loadModelDataVia(l)),n=r.preload(o);if(o.pending>0){let l=this.attach(new vm);l.progressFn=()=>o.progress,l.custom=this.drawLoading,this.current=l,await Promise.all([o.all(),Promise.resolve(n),new Promise(c=>setTimeout(c,300))])}else await Promise.all([o.all(),Promise.resolve(n)]);await al(),this.fx.clear(),await Promise.resolve(r.setup(s)),this.current?._deactivate(),this.current=r,r._activate(),this.input.ignoreFor(this.inputGrace),this.signalReady(),this.signalPlaying(e)}attach(e){return e.game=this,e.frameSizer=s=>this.assets.frameSize(s),e.viewRect=()=>this.view,e}project3d(e,s,i){let a=this.world?.project(e,s,i);if(!a)return null;let r=this.canvas.getBoundingClientRect(),o=this.input.toWorld({clientX:r.left+a.x,clientY:r.top+a.y});return{x:o.x,y:o.y,depth:a.depth,visible:a.visible}}applySsao(e=!0){if(this.glr){this.glWorld?this.glWorldFx()?.setSsao?.(e):this.pendingSsao=e;return}if(!this.ssaoPass){this.pendingSsao=e,this.load3d();return}if(e===!1){this.ssaoPass.enabled=!1;return}this.ssaoPass.enabled=!0,typeof e=="object"&&Object.assign(this.ssaoPass.opts,e)}applyRays(e=!0){if(this.glr){this.glWorld?this.glWorldFx()?.setRays?.(e):this.pendingRays=e;return}if(!this.raysPass){this.pendingRays=e,this.load3d();return}if(e===!1){this.raysPass.enabled=!1;return}this.raysPass.enabled=!0,typeof e=="object"&&Object.assign(this.raysPass.opts,e)}attachWorldFx(e){e._fx={ssao:s=>this.applySsao(s),rays:s=>this.applyRays(s)}}glWorldFx(){return this.glWorld}glWarned=new Set;warnGlOnly(e){this.glWarned.has(e)||(this.glWarned.add(e),console.warn(`Phaser AE: '${e}' is WebGPU-only \u2014 ignored on the WebGL fallback renderer.`))}load3d(){return this.core3d??=Promise.resolve().then(()=>(ch(),lh)).then(e=>(this.gpu&&(this.ssaoPass=new e.SsaoPass(this.gpu.device,this.gpu.format),this.raysPass=new e.RaysPass(this.gpu.device,this.gpu.format),this.pendingSsao!==null&&(this.applySsao(this.pendingSsao),this.pendingSsao=null),this.pendingRays!==null&&(this.applyRays(this.pendingRays),this.pendingRays=null)),e))}loadModelDataVia(e){return this.glr?Promise.resolve().then(()=>(Xo(),Wo)).then(s=>s.loadModelData(e)):this.load3d().then(s=>s.loadModelData(e))}world3d(e){return this.glr?this.worldP??=Promise.resolve().then(()=>(Xo(),Wo)).then(s=>(this.glWorld=new s.GlWorld3d(this.glr,this.atlas,{...e}),this.glWorld.canvasEl=this.canvas,this.glr.attachWorld(this.glWorld),this.pendingSsao!==null&&(this.glWorldFx()?.setSsao?.(this.pendingSsao),this.pendingSsao=null),this.pendingRays!==null&&(this.glWorldFx()?.setRays?.(this.pendingRays),this.pendingRays=null),this.world=this.glWorld,this.attachWorldFx(this.world),this.world)):this.worldP??=this.load3d().then(s=>{let i=this.pixelArt?"nearest":this.filter;return this.world=new s.World3d(this.gpu.device,this.gpu.format,this.atlas,{filter:i,...e}),this.world.canvasEl=this.canvas,this.atlasView&&this.world.setTexture(this.atlasView),this.attachWorldFx(this.world),this.world})}vw(e){return this.view.x+e*this.view.w}vh(e){return this.view.y+e*this.view.h}onStep(e){this.stepFns.push(e)}run(e){if(this.stop(),this.destroyed)return;this.last=-1,this.roster&&!this.booted?(this.booted=!0,this.go(this.roster.intro?"intro":this.roster.title?"title":"play")):!this.roster&&!this.booted&&(this.booted=!0,this.current._activate(),this.signalReady(),this.signalPlaying("play"));let s=i=>{if(!this.running||this.destroyed)return;this.raf=requestAnimationFrame(s);let a=this.last<0?0:Math.min(.05,(i-this.last)/1e3);this.last=i,this.time+=a;let r=this.gpu??this.glr;if(r.fit(),r.dead)return;(this.atlas.dirty||this.atlas.generation!==this.uploadedGen||!this.textureReady)&&this.uploadAtlas();let o=this.view;o.h=this.worldHeight,o.w=this.worldHeight*(this.canvas.width/Math.max(1,this.canvas.height));let n=this.clock.advance(a);for(let d=0;d<n;d++)for(let m of this.stepFns)m(this.clock.step);this.tween.update(a),this.input.tickGrace(a);let l=this.current;l.update(a),this.world?.physics?.update(a),this.fx.update(a),this.vector.update(a);let c=l.camera,h=c.zoom>0?c.zoom:1;o.w/=h,o.h/=h,c.update(a,o.w,o.h),o.x=c.x+c.shakeX,o.y=c.y+c.shakeY;let f=this.canvas.clientWidth||(typeof window<"u"?window.innerWidth:0)||this.canvas.width,u=this.canvas.clientHeight||(typeof window<"u"?window.innerHeight:0)||this.canvas.height;this.draw.begin(o.x,o.y,o.w,o.h,this.time),this.msdf.begin(o.x,o.y,o.w,o.h),this.triBatch.begin(o.x,o.y,o.w,o.h),this.vector.begin(o.x,o.y,o.w,o.h),this._lights2d?.begin(o.x,o.y,o.w,o.h,this.time),this.hud.begin(0,0,f,u,this.time),l.draw(this.draw),this.fx.draw(this.draw),e?.(this.draw,a,this.time),this.world?.tick(a),l.drawHud(this.hud),this.debugOpts&&this.debugOverlay.draw(this.draw,this.hud,l,this.debugOpts,{dt:a,view:o,particles:this.fx.count,counts3d:this.world?.counts??null,font:()=>this.assets.font({font:"13px monospace"})});let p=l.camera.flashRGBA;p&&this.hudBatch.push(0,0,f,u,this.atlas.frames[0],3,0,0,0,p[0],p[1],p[2],p[3]),this.backdrops.active&&this.backdrops.frame(this.canvas.width,this.canvas.height,this.time,o),this.glr?this.glr.renderFrame({width:this.canvas.width,height:this.canvas.height,bg:this.bg,time:this.time,world:this.glWorld,hudAboveFx:this.hudAboveFx}):this.renderFrameWebGpu(o,a),this.screen._shotPending&&this.screen._drainShot(),this.input.clearPressed()};this.tickFn=s,this.running=!0,this.raf=requestAnimationFrame(s)}renderFrameWebGpu(e,s){let i=this.gpu,a=i.device,r=a.createCommandEncoder(),[o,n,l,c]=this.bg,h=i.context.getCurrentTexture().createView(),f=this.ensureDepth().createView(),u=this.postChain.active,p=u?this.postChain.sceneView(this.canvas.width,this.canvas.height):h,d=!u||!this.hudAboveFx;if(this.world){let v=this.world.sampleCount>1,g={r:o*c,g:n*c,b:l*c,a:c},y=this.ensureWorldDepth(),T=this.worldDepthView,w=this.canvas.width/Math.max(1,this.canvas.height);this.world.prepare(r,w,s,y,this.canvas.width,this.canvas.height);let E=r.beginRenderPass({colorAttachments:[v?{view:this.ensureMsaa().color.createView(),clearValue:g,loadOp:"clear",storeOp:"store"}:{view:p,clearValue:g,loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:T,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}});this.backdrops.draw(E,v?this.world.sampleCount:1),this.world.renderOpaque(E),E.end();let z=r.beginRenderPass({colorAttachments:[v?{view:this.ensureMsaa().color.createView(),resolveTarget:p,loadOp:"load",storeOp:"discard"}:{view:p,loadOp:"load",storeOp:"store"}],depthStencilAttachment:{view:T,depthReadOnly:!0}});this.world.renderTranslucent(z),z.end();let P=this.world.projInfo;if(this.ssaoPass?.enabled&&P&&this.ssaoPass.render(r,y,P.proj,P.projA,P.projB,this.canvas.width,this.canvas.height),this.world.renderUnderwaterShafts(r,y,this.canvas.width,this.canvas.height),this.raysPass?.enabled){let k=this.world.sunScreen,M=this.world.underwater3d,x=M&&M.active&&!M.dead?M.fullUnder:0;k&&x>0&&(k={...k,intensity:k.intensity*(1-x)}),k&&x<1&&this.raysPass.render(r,y,k,this.canvas.width,this.canvas.height)}}this.vector.prepare(),this.vector.glowSize>0&&this.glowPass.wake(this.vector.glowSize),this.glowPass.active&&this.glowPass.render(r,this.canvas.width,this.canvas.height,v=>this.vector.stampGlow(v));let m=r.beginRenderPass({colorAttachments:[{view:p,clearValue:{r:o*c,g:n*c,b:l*c,a:c},loadOp:this.world?"load":"clear",storeOp:"store"}],depthStencilAttachment:{view:f,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});if(this.world||this.backdrops.draw(m,1),this.world&&this.ssaoPass?.composite(m),this.world&&this.worldDepth&&this.world.compositeUnderwater(m,this.worldDepth),this.world&&this.raysPass?.composite(m),this.glowPass.composite(m),this._lights2d?.draw(m,"under"),this.cutoutBatch.flush(m),this.blendBatch.flush(m),this.triBatch.flush(m),this.vector.draw(m),this.gridBatch.flush(m),this.fxBatch.flush(m),this.addBatch.flush(m),this._lights2d?.draw(m,"over"),this.msdf.flush(m),d&&this.hudBatch.flush(m),m.end(),u&&(this.postChain.run(r,h,this.time),!d)){let v=r.beginRenderPass({colorAttachments:[{view:h,loadOp:"load",storeOp:"store"}],depthStencilAttachment:{view:f,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});this.hudBatch.flush(v),v.end()}a.queue.submit([r.finish()]),this.world?.afterSubmit()}stop(){this.running=!1,this.raf&&cancelAnimationFrame(this.raf),this.raf=0}get paused(){return this.booted&&!this.running&&!this.destroyed}get isDestroyed(){return this.destroyed}pause(){!this.running||this.destroyed||(this.running=!1,this.raf&&(cancelAnimationFrame(this.raf),this.raf=0),this.soundMutedBeforePause=this.sound.muted,this.sound.mute(!0))}resume(){this.running||this.destroyed||!this.tickFn||(this.running=!0,this.last=-1,this.sound.mute(this.soundMutedBeforePause),this.raf=requestAnimationFrame(this.tickFn))}destroy(){if(!this.destroyed){this.destroyed=!0,this.running=!1,this.stop(),this.screen._destroy();for(let[e,s]of this.winListeners)window.removeEventListener(e,s);this.winListeners=[],this.current?._deactivate(),this.input.destroy(),this.sound.destroy(),this.tween.destroy(),this.msaaColor?.destroy(),this.msaaColor=null,this.worldDepth?.destroy(),this.worldDepth=null,this.worldDepthView=null,this.depth?.destroy(),this.depth=null,this.gpu?.destroy(),this.glr?.destroy(),nl()}}signalReady(){if(this._readyFired||(this._readyFired=!0,typeof window>"u"))return;let e=window.PhaserGameReady;if(typeof e=="function")try{e()}catch(s){console.error("window.PhaserGameReady() threw:",s)}}signalPlaying(e){if(this._playingFired||e!=="play"||(this._playingFired=!0,typeof window>"u"))return;let s=window.PhaserGamePlaying;if(typeof s=="function")try{s()}catch(i){console.error("window.PhaserGamePlaying() threw:",i)}}ensureMsaa(){let{width:e,height:s}=this.canvas,i=this.world?.sampleCount??4;return(!this.msaaColor||this.msaaColor.width!==e||this.msaaColor.height!==s)&&(this.msaaColor?.destroy(),this.msaaColor=this.gpu.device.createTexture({size:{width:e,height:s},format:this.gpu.format,sampleCount:i,usage:16})),{color:this.msaaColor}}ensureWorldDepth(){let{width:e,height:s}=this.canvas,i=this.world?.sampleCount??4;return(!this.worldDepth||this.worldDepth.width!==e||this.worldDepth.height!==s)&&(this.worldDepth?.destroy(),this.worldDepth=this.gpu.device.createTexture({size:{width:e,height:s},format:Y,sampleCount:i,usage:20}),this.worldDepthView=this.worldDepth.createView()),this.worldDepth}ensureDepth(){let{width:e,height:s}=this.canvas;return(!this.depth||this.depth.width!==e||this.depth.height!==s)&&(this.depth?.destroy(),this.depth=this.gpu.device.createTexture({size:{width:e,height:s},format:Y,usage:16})),this.depth}uploadAtlas(){if((this.atlas.dirty||!this.atlas.canvas)&&this.atlas.build(),this.glr){this.glr.uploadAtlas(this.atlas.canvas),this.uploadedGen=this.atlas.generation,this.textureReady=!0;return}let e=Qa(this.gpu.device,this.atlas.canvas).createView();this.atlasView=e,this.cutoutBatch.setTexture(e),this.blendBatch.setTexture(e),this.addBatch.setTexture(e),this.fxBatch.setTexture(e),this.gridBatch.setTexture(e),this.glowPass.setTexture(e),this.hudBatch.setTexture(e),this.world?.setTexture(e),this.uploadedGen=this.atlas.generation,this.textureReady=!0}};function fv(t){let e=document.createElement("canvas"),s=typeof t=="string"?document.querySelector(t):t??null;return s?(e.style.cssText="display:block;width:100%;height:100%",s.appendChild(e)):(e.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;display:block",document.body.appendChild(e)),e}var tf=[1,1,0,-1,-1,-1,0,1],dv=[0,1,1,1,0,-1,-1,-1],rn=Math.SQRT2,G1=tf.map((t,e)=>e&1?rn:1),V1=tf.map((t,e)=>t/(e&1?rn:1)),U1=dv.map((t,e)=>t/(e&1?rn:1));var O1=Math.PI*2;function ef(t={}){let e=t.size??64,s=t.kind??"soft",i=Math.min(1,Math.max(0,t.core??.5)),a=document.createElement("canvas");a.width=a.height=e;let r=a.getContext("2d"),o=e/2,n=(c,h=1)=>{let f=r.createRadialGradient(o,o,0,o,o,o);f.addColorStop(0,`rgba(255,255,255,${h})`),f.addColorStop(Math.max(.01,c*.35),`rgba(255,255,255,${h*.9})`),f.addColorStop(.55,`rgba(255,255,255,${h*.25})`),f.addColorStop(1,"rgba(255,255,255,0)"),r.fillStyle=f,r.fillRect(0,0,e,e)},l=(c,h,f,u)=>{r.save(),r.translate(o,o),r.rotate(c);let p=r.createLinearGradient(-h,0,h,0);p.addColorStop(0,"rgba(255,255,255,0)"),p.addColorStop(.5,`rgba(255,255,255,${u})`),p.addColorStop(1,"rgba(255,255,255,0)"),r.fillStyle=p,r.beginPath(),r.ellipse(0,0,h,f,0,0,Math.PI*2),r.fill(),r.restore()};switch(s){case"soft":n(i);break;case"flare":n(i*.8,.9),l(0,o*.98,o*.06,.9),l(Math.PI/2,o*.98,o*.06,.9),n(.1,.5);break;case"ring":{let c=r.createRadialGradient(o,o,0,o,o,o),h=.55+i*.15;c.addColorStop(Math.max(0,h-.28),"rgba(255,255,255,0)"),c.addColorStop(h,"rgba(255,255,255,1)"),c.addColorStop(Math.min(1,h+.28),"rgba(255,255,255,0)"),r.fillStyle=c,r.fillRect(0,0,e,e);break}case"star":{n(.15,.55);let c=t.points??5,h=o*(.5+i*.3),f=h*.45;r.beginPath();for(let u=0;u<c*2;u++){let p=u%2===0?h:f,d=u/(c*2)*Math.PI*2-Math.PI/2;r[u===0?"moveTo":"lineTo"](o+Math.cos(d)*p,o+Math.sin(d)*p)}r.closePath(),r.fillStyle="rgba(255,255,255,0.85)",r.filter=`blur(${Math.max(1,e/32)}px)`,r.fill(),r.filter="none",r.fill();break}case"spark":l(0,o*.95,o*.14,1),n(.1,.35);break;case"petal":{let c=o*.62,h=o*.86,f=o*.9,u=o*.22;r.save(),r.translate(o,o),r.beginPath(),r.moveTo(0,f),r.bezierCurveTo(-c*.55,f*.55,-c,-h*.15,-c*.72,-h*.72),r.bezierCurveTo(-c*.55,-h*.95,-c*.2,-h,-c*.16,-h*.98),r.quadraticCurveTo(0,-h+u,c*.16,-h*.98),r.bezierCurveTo(c*.2,-h,c*.55,-h*.95,c*.72,-h*.72),r.bezierCurveTo(c,-h*.15,c*.55,f*.55,0,f),r.closePath();let p=r.createRadialGradient(0,-h*.15,0,0,0,o);p.addColorStop(0,"rgba(255,255,255,1)"),p.addColorStop(.55,"rgba(255,255,255,0.92)"),p.addColorStop(1,"rgba(255,255,255,0.55)"),r.fillStyle=p,r.filter=`blur(${Math.max(1,e/64)}px)`,r.fill(),r.filter="none",r.fill(),r.restore();break}}return a}var N1=Math.PI/2-.02;var pv="#0b0e1a";var mv="#game",sf={container:mv,background:pv,pixelArt:!1},af="Challenge of Arran",rf="made by dormesgaetan22@gmail.com";var rt={logo:"/assets/3P84fpXqLJe/art/challenge-of-arran/logo-d75cd83099.png",worldMapBg:"/assets/3P84fpXqLJe/art/world-map/bg-c0b846a392.png",trophy:"/assets/3P84fpXqLJe/art/trophy/trophy-1-9754353717.png",hero:"/assets/3P84fpXqLJe/art/hero/hero-1-677a4c20f8.png",bosses:{forest:"/assets/3P84fpXqLJe/art/boss-troll/boss-troll-1-47f1dc164d.png",desert:"/assets/3P84fpXqLJe/art/boss-sandgolem/boss-sandgolem-1-7324444f9f.png",volcano:"/assets/3P84fpXqLJe/art/boss-firedragon/boss-firedragon-1-c27c4c7dda.png"},worlds:{forest:"/assets/3P84fpXqLJe/art/forest-world/bg-eb306d051d.png",desert:"/assets/3P84fpXqLJe/art/desert-world/bg-0349389d8a.png",volcano:"/assets/3P84fpXqLJe/art/volcano-world/bg-9d9e82b77e.png"},enemies:{forest:{zombie:"/assets/3P84fpXqLJe/art/forest-enemies/forest-enemies-1-0158cb953b.png",beast:"/assets/3P84fpXqLJe/art/forest-enemies/forest-enemies-2-6ea8f304a4.png",boar:"/assets/3P84fpXqLJe/art/forest-enemies/forest-enemies-3-ce770d30d9.png",bat:"/assets/3P84fpXqLJe/art/forest-enemies/forest-enemies-4-bab4a0aa96.png"},desert:{scorpion:"/assets/3P84fpXqLJe/art/desert-enemies/desert-enemies-1-21273100dc.png",mummy:"/assets/3P84fpXqLJe/art/desert-enemies/desert-enemies-2-d1e82f969c.png",snake:"/assets/3P84fpXqLJe/art/desert-enemies/desert-enemies-3-cdc7924d0f.png",vulture:"/assets/3P84fpXqLJe/art/desert-enemies/desert-enemies-4-df5aff57a7.png"},volcano:{lavaSlime:"/assets/3P84fpXqLJe/art/volcano-enemies/volcano-enemies-1-e973575cce.png",fireDemon:"/assets/3P84fpXqLJe/art/volcano-enemies/volcano-enemies-2-f033e2c2b2.png",rockGolem:"/assets/3P84fpXqLJe/art/volcano-enemies/volcano-enemies-3-336e51816a.png",flameBat:"/assets/3P84fpXqLJe/art/volcano-enemies/volcano-enemies-4-9f45f7bb2c.png"}}},Li={title:"/assets/3P84fpXqLJe/music/a-heroic-adventure-platformer-title-scre-513d9af33c58.mp3",forest:"/assets/3P84fpXqLJe/music/a-lush-green-forest-adventure-level-play-8de0e9df558e.mp3",desert:"/assets/3P84fpXqLJe/music/a-hot-desert-adventure-level-exotic-and-05b95fea4c5e.mp3",volcano:"/assets/3P84fpXqLJe/music/a-fiery-volcano-boss-battle-level-intens-ae8df3a58685.mp3"},of="#FF1744",ns="#FFD700",Bt=["forest","desert","volcano"],ye=5,tt={forest:{name:"For\xEAt",nameEn:"Forest",groundColor:"#3f6d3a",skyColor:"#bfe6ff",enemies:["zombie","beast","boar","bat"],bossName:"Troll G\xE9ant",bossNameEn:"Giant Troll",music:Li.forest,bg:rt.worlds.forest},desert:{name:"D\xE9sert",nameEn:"Desert",groundColor:"#c99a53",skyColor:"#5fd3d0",enemies:["scorpion","mummy","snake","vulture"],bossName:"Golem de Sable",bossNameEn:"Sand Golem",music:Li.desert,bg:rt.worlds.desert},volcano:{name:"Volcan",nameEn:"Volcano",groundColor:"#3a2a2a",skyColor:"#3a1414",enemies:["lavaSlime","fireDemon","rockGolem","flameBat"],bossName:"Dragon de Feu",bossNameEn:"Fire Dragon",music:Li.volcano,bg:rt.worlds.volcano}},nf=1900,lf=260,cf=2600,hf=2400,uf=-700,ff=56,on=76,df=1,Oa=5,pf=46,mf=1,vf=.28,gf=3,yf=130,xf=3.2,bf=2,wf=460,Tf=.9,Sf=1.4,Fi={zombie:{hp:3,speed:35,damage:1,scoreValue:50},beast:{hp:2,speed:130,damage:1,scoreValue:60},boar:{hp:3,speed:80,damage:1,scoreValue:55},bat:{hp:2,speed:90,damage:1,fly:!0,scoreValue:45},scorpion:{hp:2,speed:55,damage:1,scoreValue:50},mummy:{hp:3,speed:30,damage:1,ranged:!0,scoreValue:65},snake:{hp:2,speed:140,damage:1,scoreValue:55},vulture:{hp:2,speed:100,damage:1,fly:!0,dive:!0,scoreValue:60},lavaSlime:{hp:2,speed:40,damage:1,scoreValue:55},fireDemon:{hp:4,speed:45,damage:1,ranged:!0,scoreValue:80},rockGolem:{hp:4,speed:35,damage:1,ranged:!0,scoreValue:85},flameBat:{hp:2,speed:110,damage:1,fly:!0,scoreValue:50}},Mf={forest:{hp:34,speed:60,damage:1,attackCooldown:1.6,scoreValue:500},desert:{hp:42,speed:70,damage:1,attackCooldown:1.4,scoreValue:650},volcano:{hp:52,speed:85,damage:1,attackCooldown:1.1,scoreValue:800}},Ef=2200,Pf=340,Tt=560,Qt=420;var zf=40,Af=65,nn="challenge-of-arran-save-v1",dt=(()=>{let t="";for(let e=32;e<127;e++)t+=String.fromCharCode(e);return t+="\xE0\xE2\xE4\xE9\xE8\xEA\xEB\xEE\xEF\xF4\xF6\xF9\xFB\xFC\xE7\xC0\xC2\xC4\xC9\xC8\xCA\xCB\xCE\xCF\xD4\xD6\xD9\xDB\xDC\xC7\u2605\u2606\u2665\u2661\u2019\u2018",t+="\u{1FA99}\u23F1\u2699\u{1F512}\u{1F451}\u27F5\u{1F3C6}",t})();function ln(){let t={};for(let e of Bt)t[e]=0;return{heroName:"Arran",language:"fr",soundOn:!0,musicOn:!0,totalCoins:0,unlockedWorldIndex:0,unlockedLevelIndex:t,levelResults:{},seenTutorial:!1}}function kf(){try{let t=typeof localStorage<"u"?localStorage.getItem(nn):null;if(!t)return ln();let e=JSON.parse(t);return{...ln(),...e}}catch{return ln()}}function De(t){try{typeof localStorage<"u"&&localStorage.setItem(nn,JSON.stringify(t))}catch{}}function ls(t,e){return`${t}-${e}`}function cn(t,e,s){let i=s>0&&e>=s;return t<=zf&&i?3:t<=Af?2:1}function hn(t){return Math.max(0,Math.min(Oa,t))}function un(){return df}function fn(t,e,s){return s<=t.unlockedLevelIndex[e]}function dn(t,e){return t.unlockedLevelIndex[e]>=ye}function pn(t,e){return e<=t.unlockedWorldIndex}function _f(t,e,s,i){let a=ls(e,s),r=t.levelResults[a];return t.levelResults[a]=r?{stars:Math.max(r.stars,i.stars),coins:Math.max(r.coins,i.coins),timeSec:Math.min(r.timeSec,i.timeSec)}:i,s>=t.unlockedLevelIndex[e]&&(t.unlockedLevelIndex[e]=s+1),t}function Rf(t,e,s){let i=ls(e,"boss"),a=t.levelResults[i];t.levelResults[i]=a?{stars:Math.max(a.stars,s.stars),coins:Math.max(a.coins,s.coins),timeSec:Math.min(a.timeSec,s.timeSec)}:s,t.unlockedLevelIndex[e]=ye+1;let r=Bt.indexOf(e);return r>=0&&r+1>t.unlockedWorldIndex&&r+1<Bt.length&&(t.unlockedWorldIndex=r+1),t}function Cf(t){return Bt.every(e=>t.unlockedLevelIndex[e]>=ye+1)}var H=kf(),It={lives:un(),score:0};function Na(){It.lives=un(),It.score=0}function Be(){De(H)}var Wa=class extends Pt{constructor(){super(...arguments),this.logoFrame=0,this.editingName=!1,this.settingsOpen=!1,this.musicStarted=!1,this.cursorT=0}preload(e){e.image(rt.logo)}setup(){this.font=this.game.assets.font({font:"bold 22px system-ui",charset:dt}),this.smallFont=this.game.assets.font({font:"14px system-ui",charset:dt}),this.bigFont=this.game.assets.font({font:"bold 30px system-ui",charset:dt}),this.logoFrame=this.game.assets.framesOf(rt.logo),this.game.backdrop.clear(),this.game.backdrop.add("sky",{curve:1.2}),this.game.backdrop.add("stars").set("density",.7),this.input.onTap(s=>this.handleTap(s.x,s.y)),this.input.bind({del:["Backspace"],confirm:["Enter"],start:["Space"]}),this.input.onText(s=>{this.editingName&&H.heroName.length<12&&/[a-zA-Z0-9 ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇàâäéèêëîïôöùûüç-]/.test(s)&&(H.heroName+=s)})}startMusic(){this.musicStarted||!H.musicOn||(this.musicStarted=!0,this.sound.music(Li.title,{loop:!0,volume:.45,fadeIn:1}))}handleTap(e,s){this.startMusic();let i={cx:this.centerX,cy:this.vh(.46),w:this.vw(.9)-this.vw(.1),h:this.vh(.09)};if(Math.abs(e-i.cx)<i.w/2&&Math.abs(s-i.cy)<i.h/2){this.editingName=!0;return}this.editingName=!1;let r={cx:this.centerX,cy:this.vh(.62),r:this.vh(.07)};if(Lf(e,s,r.cx,r.cy)<r.r*3){this.goPlay();return}let o={cx:this.vw(.93),cy:this.vh(.08),r:this.vh(.05)};if(Lf(e,s,o.cx,o.cy)<o.r*2.2){this.settingsOpen=!this.settingsOpen;return}if(this.settingsOpen){let n=this.vh(.2);if(Math.abs(s-n)<this.vh(.04)&&Math.abs(e-this.vw(.5))<this.vw(.35)){H.language=H.language==="fr"?"en":"fr",De(H);return}let l=this.vh(.28);if(Math.abs(s-l)<this.vh(.04)&&Math.abs(e-this.vw(.5))<this.vw(.35)){H.soundOn=!H.soundOn,this.sound.mute(!H.soundOn),De(H);return}let c=this.vh(.36);if(Math.abs(s-c)<this.vh(.04)&&Math.abs(e-this.vw(.5))<this.vw(.35)){H.musicOn=!H.musicOn,H.musicOn?this.startMusic():this.sound.stopMusic({fadeOut:.5}),De(H);return}}}goPlay(){H.heroName.trim().length===0&&(H.heroName="Arran"),De(H),Na(),this.game.go("worldmap")}update(e){super.update(e),this.cursorT+=e,this.editingName?(this.input.keys.confirm.pressed&&(this.editingName=!1),this.input.keys.del.pressed&&(H.heroName=H.heroName.slice(0,-1))):(this.input.keys.confirm.pressed||this.input.keys.start.pressed)&&(this.startMusic(),this.goPlay())}drawHud(e){let s=e.w/2,i=Math.min(e.w*.42,380),a=i*.63;e.sprite(this.logoFrame,s-i/2,e.h*.15-a/2,{w:i,h:a});let r=H.language==="fr";e.text(this.font,r?"NOM DU HEROS":"HERO NAME",s,e.h*.4,{align:"center",color:"#cfd8ec"});let o=e.w*.5,n=e.h*.08,l=e.h*.46;e.rect(s-o/2,l-n/2,o,n,this.editingName?"#2a3a5c":"#1a2338",.9);let c=Math.floor(this.cursorT*2)%2===0;e.text(this.font,H.heroName+(this.editingName&&c?"_":""),s,l,{align:"center",color:"#ffd54a"});let h=e.h*.075;e.circle(s,e.h*.62,h,"#3fae56"),e.text(this.bigFont,r?"JOUER":"PLAY",s,e.h*.62,{align:"center",color:"#ffffff"}),e.text(this.smallFont,r?"Cours, saute, tranche, foudroie et enflamme tes ennemis !":"Run, jump, slash, strike and blaze through your enemies!",s,e.h*.73,{align:"center",color:"#9fb0d0"});let f=e.w*.93,u=e.h*.08,p=e.h*.045;e.circle(f,u,p,"#22304f"),e.text(this.smallFont,"\u2699",f,u+5,{align:"center",color:"#e6e9f5"}),this.settingsOpen&&(e.rect(e.w*.15,e.h*.14,e.w*.7,e.h*.3,"#0c1424",.92),e.text(this.font,`${r?"Langue":"Language"}: ${H.language.toUpperCase()}`,e.w/2,e.h*.2,{align:"center",color:"#e6e9f5"}),e.text(this.font,`${r?"Son":"Sound"}: ${H.soundOn?"ON":"OFF"}`,e.w/2,e.h*.28,{align:"center",color:"#e6e9f5"}),e.text(this.font,`${r?"Musique":"Music"}: ${H.musicOn?"ON":"OFF"}`,e.w/2,e.h*.36,{align:"center",color:"#e6e9f5"})),e.text(this.smallFont,rf,s,e.h-14,{align:"center",color:"#5b6b8c"}),e.text(this.smallFont,af,s,e.h-30,{align:"center",color:"#3a4666"})}};function Lf(t,e,s,i){return Math.hypot(t-s,e-i)}var Xa=class extends Pt{constructor(){super(...arguments),this.bgFrame=0,this.worldFrames={},this.selected=null}preload(e){e.image(rt.worldMapBg);for(let s of Bt)e.image(rt.worlds[s])}setup(e){e?.world&&(this.selected=e.world),this.font=this.game.assets.font({font:"bold 20px system-ui",charset:dt}),this.smallFont=this.game.assets.font({font:"13px system-ui",charset:dt}),this.bigFont=this.game.assets.font({font:"bold 26px system-ui",charset:dt}),this.bgFrame=this.game.assets.framesOf(rt.worldMapBg);for(let s of Bt)this.worldFrames[s]=this.game.assets.framesOf(rt.worlds[s]);this.input.onTap(s=>this.handleTap(s.x,s.y))}worldCardRect(e){return{cx:this.vw(.2+e*.3),cy:this.vh(.48),w:this.vw(.24)-this.vw(0),h:this.vh(.5)}}handleTap(e,s){if(this.selected){if(e<this.vw(.12)&&s<this.vh(.14)){this.selected=null;return}let i=[0,1,2,3,4,"boss"];for(let a=0;a<i.length;a++){let r=this.vw(.14+a*.145),o=this.vh(.55),n=this.vh(.09);if(Math.hypot(e-r,s-o)<n*1.3){let l=i[a],c=this.selected;(l==="boss"?dn(H,c):fn(H,c,l))&&this.game.go("play",{world:c,stage:l});return}}return}for(let i=0;i<Bt.length;i++){let a=this.worldCardRect(i);if(Math.abs(e-a.cx)<a.w/2&&Math.abs(s-a.cy)<a.h/2){pn(H,i)&&(this.selected=Bt[i]);return}}}drawHud(e){e.sprite(this.bgFrame,0,0,{w:e.w,h:e.h}),e.rect(0,0,e.w,e.h,"#05070f",.28);let s=H.language==="fr";if(e.text(this.bigFont,s?"CHOISIS TON MONDE":"CHOOSE YOUR WORLD",e.w/2,e.h*.09,{align:"center",color:"#ffe14d"}),!this.selected)Bt.forEach((i,a)=>{let r=e.w*(.2+a*.3),o=e.h*.48,n=e.w*.24,l=e.h*.5,c=pn(H,a);e.rect(r-n/2,o-l/2,n,l,"#0c1424",c?.85:.9),e.sprite(this.worldFrames[i],r-n/2+8,o-l/2+8,{w:n-16,h:l*.55,alpha:c?1:.35}),e.text(this.font,s?tt[i].name:tt[i].nameEn,r,o+l*.1,{align:"center",color:c?"#ffffff":"#556"});let h=vv(i);e.text(this.smallFont,`${"\u2605".repeat(Math.min(3,Math.ceil(h/ye)))} ${h}/${(ye+1)*3}`,r,o+l*.22,{align:"center",color:ns}),c||e.text(this.bigFont,"\u{1F512}",r,o,{align:"center",color:"#ffffff"})}),e.text(this.smallFont,s?"Touche un monde pour voir ses niveaux":"Tap a world to see its levels",e.w/2,e.h*.94,{align:"center",color:"#9fb0d0"});else{let i=this.selected;e.text(this.font,"\u27F5",e.w*.06,e.h*.09,{align:"center",color:"#e6e9f5"}),e.text(this.bigFont,s?tt[i].name:tt[i].nameEn,e.w/2,e.h*.2,{align:"center",color:"#ffe14d"}),[0,1,2,3,4,"boss"].forEach((r,o)=>{let n=e.w*(.14+o*.145),l=e.h*.55,c=e.h*.08,h=r==="boss"?dn(H,i):fn(H,i,r),f=ls(i,r),u=H.levelResults[f];e.circle(n,l,c,r==="boss"?"#7a2f2f":h?"#2a3a5c":"#151b2c"),e.text(this.font,r==="boss"?"\u{1F451}":String(r+1),n,l+6,{align:"center",color:h?"#ffffff":"#556"}),h&&u?e.text(this.smallFont,"\u2605".repeat(u.stars)+"\u2606".repeat(3-u.stars),n,l+c+16,{align:"center",color:ns}):h||e.text(this.smallFont,"\u{1F512}",n,l+c+14,{align:"center",color:"#556"})}),e.text(this.smallFont,s?`Boss: ${tt[i].bossName}`:`Boss: ${tt[i].bossNameEn}`,e.w/2,e.h*.94,{align:"center",color:"#9fb0d0"})}}};function vv(t){let e=0;for(let s=0;s<ye;s++)e+=H.levelResults[ls(t,s)]?.stars??0;return e+=H.levelResults[ls(t,"boss")]?.stars??0,e}var gv=4096;function Ff(t){return Number.isFinite(t)?Math.min(gv,Math.max(1,Math.floor(t))):1}function yv(t,e){let s=document.createElement("canvas");return s.width=Ff(t),s.height=Ff(e),s}function cs(t,e){let s=yv(t,e),i=s.getContext("2d");return i.imageSmoothingEnabled=!1,{canvas:s,ctx:i}}function mn(t){let e=t|0||1;return()=>(e=e*1103515245+12345&2147483647,e/2147483647)}function Df(t={}){let e=t.size??16,s=t.base??"#3a7d34",i=t.detail??"#2c5f28",a=t.accent??"#5bbf4f",{canvas:r,ctx:o}=cs(e,e);o.fillStyle=s,o.fillRect(0,0,e,e);let n=mn(t.seed??7);o.fillStyle=i;for(let l=0;l<e;l++)o.fillRect(n()*e|0,n()*e|0,1,1);o.fillStyle=a;for(let l=0;l<e/3;l++){let c=n()*e|0,h=n()*e|0;o.fillRect(c,h,1,2)}return r}function Bf(t={}){let e=t.size??16,s=t.base??"#6b7079",i=t.detail??"#3f444b",a=t.accent??"#8a909a",{canvas:r,ctx:o}=cs(e,e);o.fillStyle=s,o.fillRect(0,0,e,e),o.fillStyle=a,o.fillRect(0,0,e,1),o.fillRect(0,0,1,e),o.fillStyle=i,o.fillRect(0,e-1,e,1),o.fillRect(e-1,0,1,e);let n=mn(t.seed??3);o.fillStyle=i;for(let l=0;l<e/2;l++)o.fillRect(n()*e|0,n()*e|0,1,1);return r}function If(t={}){let e=t.size??16,s=t.base??"#e3c98f",i=t.detail??"#c9a86a",a=t.accent??"#f4e6bf",{canvas:r,ctx:o}=cs(e,e);o.fillStyle=s,o.fillRect(0,0,e,e);let n=mn(t.seed??5);for(let l=0;l<e*1.5;l++)o.fillStyle=n()>.5?i:a,o.fillRect(n()*e|0,n()*e|0,1,1);o.fillStyle=i;for(let l=0;l<2;l++){let c=e*(.35+l*.4);for(let h=0;h<e;h++){let f=Math.round(c+Math.sin(h/e*Math.PI*2+l)*e*.05);o.fillRect(h,f,1,1)}}return r}function Gf(t={}){let e=t.size??16,s=t.base??"#b9854c",i=t.detail??"#6e4a25",a=t.accent??"#d8a868",{canvas:r,ctx:o}=cs(e,e),n=Math.max(3,Math.round(e*.3));o.fillStyle=s,o.fillRect(0,0,e,n),o.fillStyle=a,o.fillRect(0,0,e,1),o.fillStyle=i,o.fillRect(0,n-1,e,1);for(let l=0;l<e;l+=Math.max(4,e/2|0))o.fillRect(l,0,1,n);return r}function Vf(t={}){let e=t.size??16,s=t.color??"#ffcf3f",i=t.accent??"#fff1a8",a=t.detail??"#c98a1a",{canvas:r,ctx:o}=cs(e*4,e),n=[1,.55,.16,.55];for(let l=0;l<4;l++){let c=l*e+e/2,h=e/2,f=e*.42,u=Math.max(1,f*n[l]);o.fillStyle=l===2?a:s,o.beginPath(),o.ellipse(c,h,u,f,0,0,Math.PI*2),o.fill(),l!==2&&(o.strokeStyle=a,o.lineWidth=1,o.stroke(),o.fillStyle=i,o.beginPath(),o.ellipse(c-u*.3,h-f*.25,Math.max(.6,u*.35),f*.45,0,0,Math.PI*2),o.fill())}return r}function Uf(t={}){let e=t.size??16,s=t.color??"#e23d4c",i=t.accent??"#ff7a86",{canvas:a,ctx:r}=cs(e,e),o=e/2;return r.fillStyle=s,r.beginPath(),r.arc(o-e*.14,e*.58,e*.28,0,Math.PI*2),r.arc(o+e*.14,e*.58,e*.28,0,Math.PI*2),r.fill(),r.fillStyle=i,r.beginPath(),r.ellipse(o-e*.14,e*.46,e*.07,e*.11,-.4,0,Math.PI*2),r.fill(),r.strokeStyle="#6b3a1e",r.lineWidth=Math.max(1,e*.06),r.beginPath(),r.moveTo(o,e*.36),r.lineTo(o,e*.2),r.stroke(),r.fillStyle="#3fae4a",r.beginPath(),r.ellipse(o+e*.12,e*.22,e*.12,e*.06,-.6,0,Math.PI*2),r.fill(),a}function bv(t){let e=t>>>0;return()=>{e=e+1831565813>>>0;let s=e;return s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296}}function wv(t,e){let s=t==="forest"?1:t==="desert"?2:3,i=e==="boss"?99:e+1;return s*1e3+i*37}function Of(t,e){let s=bv(wv(t,e)),i=e==="boss",a=i?4:e,r=tt[t].enemies;if(i)return{world:t,stage:e,length:1500,startY:Tt,grounds:[{x:0,w:1500}],platforms:[{x:1500*.3,y:Tt-160,w:220},{x:1500*.62,y:Tt-160,w:220}],enemyGroups:[],hazards:t==="volcano"?[{kind:"fireball",x:1500*.5,y:0}]:[],coins:Array.from({length:6},(T,w)=>({x:220+w*180,y:Tt-40})),lifeFruits:[{x:1240,y:Tt-40}],goalX:1380,isBoss:!0};let o=Ef+a*Pf,n=[],l=[],c=[],h=[],f=[],u=[],p=Math.ceil(o/Qt),d=0,m=260,v=260;for(let y=0;y<p;y++){let T=d,w=T<m||T>o-v,E=y>0&&n.length>0&&n[n.length-1].x+n[n.length-1].w<T-1;if(!w&&!E&&s()<.22+a*.02){let P=110+s()*70;d+=P,P>150&&s()<.5&&l.push({x:T+P/2-60,y:Tt-90,w:120});continue}if(n.push({x:T,w:Qt}),d+=Qt,!w&&s()<.35&&l.push({x:T+60,y:Tt-(140+s()*120),w:160}),!w&&s()<.3+a*.03){let P=s(),k=t==="volcano"?P<.4?"fireball":P<.7?"saw":"spike":t==="desert"?P<.4?"bird":P<.7?"spike":"fallingPlatform":P<.4?"saw":P<.7?"spike":"fallingPlatform";k==="fallingPlatform"?h.push({kind:k,x:T+40,y:Tt-130,range:140}):k==="bird"?h.push({kind:k,x:T+Qt/2,y:Tt-220,range:100}):k==="fireball"?h.push({kind:k,x:T+Qt/2,y:0}):h.push({kind:k,x:T+Qt/2,y:Tt-18})}if(!w&&s()<.55){let P=2+Math.floor(s()*3),k=Array.from({length:P},()=>r[Math.floor(s()*r.length)]);c.push({x:T+Qt*.5,y:Tt-40,kinds:k})}s()<.7&&f.push({x:T+40+s()*(Qt-80),y:Tt-60-s()*100})}a%2===0&&u.push({x:o*.55,y:Tt-60});let g=Math.max(0,d-Qt*.4);return{world:t,stage:e,length:d,startY:Tt,grounds:n,platforms:l,enemyGroups:c,hazards:h,coins:f,lifeFruits:u,goalX:g,isBoss:!1}}function vn(t){return t.coins.length}var Gt=class extends Et{constructor(e){super({maxVelocity:{x:lf+40,y:1e3},collideWorldBounds:!1,deform:{kind:"sway",amount:4,speed:.6},...e}),this.facing=1,this.invulnerable=0,this.swordCooldown=0,this.swordActiveTimer=0,this.lightningCooldown=0,this.lightningFlashTimer=0,this.fireballCooldown=0,this.t=0,this.wasOnGround=!0,this.landSquash=0,this.baseW=this.w,this.baseH=this.h}moveInput(e,s){this.swordActiveTimer>0&&(e=0),e!==0?(this.facing=e,this.flipX=e<0,this.acceleration.x=e*cf,this.friction.x=0):(this.acceleration.x=0,this.friction.x=hf)}tryJump(){this.touching.down&&(this.vel.y=uf)}canSwing(){return this.swordCooldown<=0&&!this.dead}swingSword(){this.canSwing()&&(this.swordCooldown=vf,this.swordActiveTimer=.14)}canLightning(){return this.lightningCooldown<=0&&!this.dead}castLightning(){this.canLightning()&&(this.lightningCooldown=xf,this.lightningFlashTimer=.3)}canFireball(){return this.fireballCooldown<=0&&!this.dead}markFireballThrown(){this.fireballCooldown=Tf}hurt(){return this.invulnerable>0||this.dead?!1:(this.invulnerable=Sf,this.fx={flash:{color:"#ffffff",duration:.2},tint:{color:"#ff6b6b",amount:.5}},!0)}clearHurtTint(){this.fx?.tint&&(this.fx={...this.fx,tint:void 0})}update(e){super.update(e),this.t+=e,this.swordCooldown>0&&(this.swordCooldown-=e),this.swordActiveTimer>0&&(this.swordActiveTimer-=e),this.lightningCooldown>0&&(this.lightningCooldown-=e),this.lightningFlashTimer>0&&(this.lightningFlashTimer-=e),this.fireballCooldown>0&&(this.fireballCooldown-=e),this.invulnerable>0&&(this.invulnerable-=e,this.alpha=Math.floor(this.t*16)%2===0?.4:1,this.invulnerable<=0&&(this.alpha=1,this.clearHurtTint())),this.touching.down&&!this.wasOnGround&&(this.landSquash=.18),this.wasOnGround=this.touching.down,this.landSquash>0&&(this.landSquash-=e);let s=Math.abs(this.vel.x)>20,i=!this.touching.down,a=1,r=1,o=0;if(this.landSquash>0){let n=this.landSquash/.18;r=1-.22*n,a=1+.16*n}else i?(r=this.vel.y<0?1.12:.94,a=this.vel.y<0?.92:1.06):this.swordActiveTimer>0?(a=1.08,r=.96):s?(r=1+Math.sin(this.t*16)*.035,o=this.facing*.05,this.deform={kind:"sway",amount:8,speed:1.4}):(r=1+Math.sin(this.t*3)*.015,this.deform={kind:"sway",amount:3,speed:.6});this.w=this.baseW*a,this.h=this.baseH*r,this.rot=o}};var Vt=class extends Et{constructor(e){let{kind:s,isBoss:i,hp:a,speed:r,damage:o,fly:n,dive:l,ranged:c,scoreValue:h,target:f,spawnProjectile:u,onDeath:p,...d}=e;super({body:"dynamic",maxVelocity:{x:r+60,y:900},...d}),this.t=Math.random()*10,this.rangedTimer=1+Math.random()*1.5,this.diveTimer=2+Math.random()*2,this.diving=!1,this.hitFlash=0,this.dying=!1,this.dissolveT=0,this.kind=s,this.isBoss=!!i,this.hp=a,this.maxHp=a,this.speed=r,this.damage=o,this.fly=!!n,this.dive=!!l,this.ranged=!!c,this.scoreValue=h,this.target=f,this.spawnProjectile=u,this.onDeath=p,this.baseY=this.y,this.fly&&(this.gravity=0)}hit(e){this.dying||(this.hp-=e,this.hitFlash=.12,this.fx={flash:{color:"#ffffff",duration:.12}},this.hp<=0&&(this.dying=!0,this.fx={dissolve:{t:0}},this.vel.x=0,this.vel.y=this.fly?0:this.vel.y,this.onDeath(this)))}update(e){if(super.update(e),this.t+=e,this.hitFlash>0&&(this.hitFlash-=e),this.dying){this.dissolveT+=e/.5,this.fx={dissolve:{t:Math.min(1,this.dissolveT)}},this.dissolveT>=1&&this.kill();return}let s=this.target.x-this.x,i=Math.abs(s),a=this.isBoss?900:340;if(this.flipX=s<0,this.fly)this.y=this.baseY+Math.sin(this.t*2.4)*18,this.dive&&i<260&&(this.diveTimer-=e,this.diveTimer<=0&&(this.diving=!0,this.diveTimer=3+Math.random()*1.5)),this.diving&&(this.y+=220*e,this.y>this.target.y-20&&(this.diving=!1)),this.vel.x=i<a?Math.sign(s||1)*this.speed:Math.sin(this.t*.7)*this.speed*.4;else{if(i<a&&i>30)this.vel.x=Math.sign(s)*this.speed;else if(i<=30)this.vel.x=0;else{let r=Math.sin(this.t*.5);this.vel.x=r*this.speed*.5}this.touching.left&&(this.vel.x=Math.abs(this.vel.x||this.speed*.3)),this.touching.right&&(this.vel.x=-Math.abs(this.vel.x||this.speed*.3))}this.ranged&&(this.rangedTimer-=e,this.rangedTimer<=0&&i<480&&i>60&&(this.rangedTimer=this.isBoss?1.3:2.2+Math.random(),this.spawnProjectile(this)))}};var xe=class extends Et{constructor(e){let{owner:s,damage:i,...a}=e;super({body:"sensor",gravity:0,...a}),this.life=2.5,this.owner=s,this.damage=i}update(e){super.update(e),this.rot+=e*6,this.life-=e,this.life<=0&&this.kill()}};var hs=class extends Et{constructor(e){let{kind:s,...i}=e;super({body:"sensor",gravity:0,...i}),this.t=Math.random()*6,this.kind=s,this.baseY=this.y}update(e){super.update(e),this.t+=e,this.y=this.baseY+Math.sin(this.t*3)*6,this.rot=this.kind==="coin"?Math.sin(this.t*4)*.5:0}};var Ie=class extends Et{constructor(e){let{kind:s,range:i,...a}=e;super({body:"sensor",gravity:0,...a}),this.t=Math.random()*6,this.kind=s,this.range=i??90,this.originX=this.x,this.originY=this.y}update(e){super.update(e),this.t+=e,this.kind==="saw"?(this.x=this.originX+Math.sin(this.t*1.6)*this.range,this.rot+=e*10):this.kind==="bird"&&(this.x=this.originX+Math.sin(this.t*1.1)*this.range,this.y=this.originY+Math.cos(this.t*2.2)*22,this.flipX=Math.sin(this.t*1.1)<0)}};var oe=class extends Et{constructor(e){let{falling:s,...i}=e;super({body:"static",...i}),this.triggered=!1,this.shakeTimer=0,this.falling=!!s,this.origX=this.x}trigger(){!this.falling||this.triggered||(this.triggered=!0,this.shakeTimer=.5)}update(e){super.update(e),this.triggered&&(this.shakeTimer>0?(this.shakeTimer-=e,this.x=this.origX+(Math.random()-.5)*4,this.shakeTimer<=0&&(this.body="dynamic",this.gravity=2.2)):this.y>2e3&&this.kill())}},Di=class extends Et{constructor(e){super({body:"sensor",gravity:0,...e})}update(e){super.update(e),this.rot+=e*.8}},Bi=class extends Et{constructor(e){super({body:"sensor",gravity:0,alpha:0,...e}),this.life=.12}update(e){super.update(e),this.life-=e,this.life<=0&&this.kill()}};var gn=[{key:"jump",fx:.9,fy:.86,r:.085,label:"SAUT",color:"#4fa3ff"},{key:"sword",fx:.74,fy:.9,r:.062,label:"EPEE",color:"#e6e9f5"},{key:"lightning",fx:.74,fy:.68,r:.062,label:"FOUDRE",color:"#ffe14d"},{key:"fire",fx:.94,fy:.64,r:.062,label:"FEU",color:"#ff7a3d"}],Ha=class{constructor(e){this.scene=e,this.moveDir=0,this.joyPointerId=null,this.joyBase={x:0,y:0},this.joyThumb={x:0,y:0},this.pressed={},this.held={},e.input.onPointerDown(s=>{let i=s.x,a=s.y;for(let r of gn){let o=e.vw(r.fx),n=e.vh(r.fy),l=r.r*e.height;if(Tv(i,a,o,n)<=l){this.pressed[r.key]=!0,this.held[r.key]=s.id;return}}i<e.vw(.55)&&a>e.vh(.4)&&this.joyPointerId===null&&(this.joyPointerId=s.id,this.joyBase={x:i,y:a},this.joyThumb={x:i,y:a})}),e.input.onPointerMove(s=>{if(s.id!==this.joyPointerId)return;let i=.1*e.height,a=s.x-this.joyBase.x,r=s.y-this.joyBase.y,o=Math.hypot(a,r)||1,n=Math.min(o,i);this.joyThumb={x:this.joyBase.x+a/o*n,y:this.joyBase.y+r/o*n},this.moveDir=a>i*.25?1:a<-i*.25?-1:0}),e.input.onPointerUp(s=>{s.id===this.joyPointerId&&(this.joyPointerId=null,this.moveDir=0);for(let i of Object.keys(this.held))this.held[i]===s.id&&(this.held[i]=null)})}consume(e){return this.pressed[e]?(this.pressed[e]=!1,!0):!1}draw(e,s){let i=.1*e.h,a=e.w*.13,r=e.h*.8;e.circle(a,r,i,"#00000055"),e.ring(a,r,i,3,"#ffffff66");let o=this.joyPointerId!==null,n=e.w/this.scene.width,l=e.h/this.scene.height,c=o?a+(this.joyThumb.x-this.joyBase.x)*n:a,h=o?r+(this.joyThumb.y-this.joyBase.y)*l:r;e.circle(c,h,i*.45,o?"#ffffffcc":"#ffffff99");for(let f of gn){let u=e.w*f.fx,p=e.h*f.fy,d=f.r*e.h,m=!!this.held[f.key];e.circle(u,p,d,m?f.color:f.color+"99"),e.ring(u,p,d,3,"#ffffffaa"),s&&e.text(s,f.label,u,p+d+16,{align:"center",color:"#ffffff",scale:.85})}}buttonLayout(){return gn}};function Tv(t,e,s,i){return Math.hypot(t-s,e-i)}var qa=class extends Pt{constructor(){super(...arguments),this.startX=0,this.startY=0,this.score=0,this.coinsCollected=0,this.elapsed=0,this.ended=!1,this.showTutorial=!1,this.heroFrame=0,this.bgFrame=0,this.enemyFrame={},this.bossFrame=0,this.glowFrame=0,this.coinFrame=0,this.fruitFrame=0,this.groundFrame=0,this.plankFrame=0,this.fireballSpots=[],this.fireballTimer=1.5}async setup(e){this.world=e.world,this.stage=e.stage,this.plan=Of(this.world,this.stage),await this.game.assets.loadFrames(rt.hero),await this.game.assets.loadFrames(rt.worlds[this.world]);for(let s of tt[this.world].enemies)await this.game.assets.loadFrames(rt.enemies[this.world][s]);this.plan.isBoss&&await this.game.assets.loadFrames(rt.bosses[this.world]),this.heroFrame=this.game.assets.framesOf(rt.hero),this.bgFrame=this.game.assets.framesOf(rt.worlds[this.world]);for(let s of tt[this.world].enemies)this.enemyFrame[s]=this.game.assets.framesOf(rt.enemies[this.world][s]);this.plan.isBoss&&(this.bossFrame=this.game.assets.framesOf(rt.bosses[this.world])),this.glowFrame=this.game.assets.frames(ef({kind:"soft"})),this.coinFrame=this.game.assets.frames(Vf({size:20}),20),this.fruitFrame=this.game.assets.frames(Uf({size:22})),this.groundFrame=this.game.assets.frames(Df({size:32})),this.plankFrame=this.game.assets.frames(Gf({size:32})),this.world==="desert"&&(this.groundFrame=this.game.assets.frames(If({size:32}))),this.world==="volcano"&&(this.groundFrame=this.game.assets.frames(Bf({size:32}))),this.font=this.game.assets.font({font:"bold 15px system-ui",charset:dt}),this.hudFont=this.game.assets.font({font:"bold 18px system-ui",charset:dt}),this.bigFont=this.game.assets.font({font:"bold 30px system-ui",charset:dt}),this.gravity=nf,this.camera.bounds={x:0,y:-400,w:this.plan.length+200,h:2e3},this.buildLevel(),this.controls=new Ha(this),this.keys=this.input.bind({left:["ArrowLeft","KeyA"],right:["ArrowRight","KeyD"],jump:["Space","ArrowUp","KeyW"],sword:["KeyJ"],lightning:["KeyK"],fire:["KeyL"]}),this.solid(Gt,oe),this.solid(Vt,oe),this.on(Gt,Vt,(s,i)=>{i.dying||this.onPlayerHit()}),this.on(Bi,Vt,(s,i)=>this.onSwordHitEnemy(i)),this.on(xe,Vt,(s,i)=>{let a=s;a.owner==="player"&&!i.dying&&(i.hit(a.damage),a.kill(),this.game.fx.emit({x:a.x,y:a.y,count:10,speed:100,colors:["#ffd147","#ff5533"],add:!0}))}),this.on(xe,Gt,s=>{let i=s;i.owner==="enemy"&&(i.kill(),this.onPlayerHit())}),this.on(Gt,hs,(s,i)=>this.onPickup(i)),this.on(Gt,Ie,()=>this.onPlayerHit()),this.on(Gt,Di,()=>this.onLevelComplete()),this.on(Gt,oe,(s,i)=>{i.falling&&i.trigger()}),H.musicOn&&this.sound.music(tt[this.world].music,{loop:!0,volume:.4,fadeIn:.8}),this.showTutorial=this.world==="forest"&&this.stage===0&&!H.seenTutorial,this.input.onTap(()=>{this.showTutorial&&(this.showTutorial=!1,H.seenTutorial=!0,Be())})}buildLevel(){let e=this.plan;this.startX=80,this.startY=e.startY-120;for(let i of e.grounds)this.add(new oe({x:i.x,y:e.startY,w:i.w,h:2e3-e.startY,frames:this.groundFrame,uvRepeat:{x:i.w/32,y:(2e3-e.startY)/32}}));for(let i of e.platforms)this.add(new oe({x:i.x,y:i.y,w:i.w,h:24,frames:this.plankFrame,uvRepeat:{x:i.w/32}}));for(let i of e.hazards)if(i.kind==="fallingPlatform")this.add(new oe({x:i.x,y:i.y,w:i.range??140,h:22,frames:this.plankFrame,uvRepeat:{x:(i.range??140)/32},tint:"#ff9d6b",falling:!0}));else if(i.kind==="spike")this.add(new Ie({kind:"spike",x:i.x,y:i.y,w:30,h:30,tint:"#e63946",rot:Math.PI/4}));else if(i.kind==="saw")this.add(new Ie({kind:"saw",x:i.x,y:i.y,w:34,h:34,tint:"#c8c8d0",range:i.range??90}));else if(i.kind==="bird"){let a=this.sizeFrame(this.enemyFrame[tt[this.world].enemies.find(r=>Fi[r].fly)??tt[this.world].enemies[0]],40);this.add(new Ie({kind:"bird",x:i.x,y:i.y,w:a.w,h:a.h,frames:this.enemyFrame[tt[this.world].enemies.find(r=>Fi[r].fly)??tt[this.world].enemies[0]],tint:"#1a1a22",range:i.range??100}))}else i.kind==="fireball"&&this.fireballSpots.push(i.x);for(let i of e.coins)this.add(new hs({kind:"coin",x:i.x,y:i.y,w:20,h:20,frames:this.coinFrame}));for(let i of e.lifeFruits)this.add(new hs({kind:"fruit",x:i.x,y:i.y,w:24,h:24,frames:this.fruitFrame}));let s=this.sizeFrame(this.heroFrame,on);this.player=this.add(new Gt({frames:this.heroFrame,x:this.startX,y:this.startY,w:Math.min(s.w,ff*1.4),h:on})),this.camera.follow(this.player,{lerp:8});for(let i of e.enemyGroups)i.kinds.forEach((a,r)=>this.spawnEnemy(a,i.x+r*46-i.kinds.length*23,i.y));e.isBoss?this.spawnBoss():this.add(new Di({x:e.goalX,y:e.startY-140,w:60,h:140,frames:this.glowFrame,tint:"#8affc1"}))}sizeFrame(e,s){let i=this.game.assets.frameSize(e),a=i.w>0&&i.h>0?i.w/i.h:1;return{w:s*a,h:s}}spawnEnemy(e,s,i){let a=Fi[e];if(!a)return;let r=a.fly?46:60,o=this.sizeFrame(this.enemyFrame[e],r);this.add(new Vt({kind:e,hp:a.hp,speed:a.speed,damage:a.damage,fly:a.fly,dive:a.dive,ranged:a.ranged,scoreValue:a.scoreValue,target:this.player,spawnProjectile:n=>this.spawnEnemyProjectile(n),onDeath:n=>this.onEnemyDeath(n),frames:this.enemyFrame[e],x:s,y:a.fly?i-90:i-o.h+40,w:o.w,h:o.h,gravity:a.fly?0:1}))}spawnBoss(){let e=Mf[this.world],s=this.sizeFrame(this.bossFrame,220),i=this.plan.length*.7,a=this.plan.startY-s.h+30;this.add(new Vt({kind:`${this.world}Boss`,isBoss:!0,hp:e.hp,speed:e.speed,damage:e.damage,ranged:!0,scoreValue:e.scoreValue,target:this.player,spawnProjectile:r=>this.spawnEnemyProjectile(r),onDeath:r=>this.onEnemyDeath(r),frames:this.bossFrame,x:i,y:a,w:s.w,h:s.h,gravity:1}))}spawnEnemyProjectile(e){let s=this.player.centerX-e.centerX||1,i=e.kind.includes("mummy")||e.kind==="desertBoss"?{speed:260,gravity:.15,tint:"#e8dfc0",size:20}:e.kind.includes("fireDemon")||e.kind==="volcanoBoss"?{speed:340,gravity:0,tint:"#ff6a2f",size:22}:{speed:220,gravity:.35,tint:"#8a8a8a",size:24};this.add(new xe({owner:"enemy",damage:e.damage,frames:this.glowFrame,tint:i.tint,x:e.centerX,y:e.centerY,w:i.size,h:i.size,vx:Math.sign(s)*i.speed,vy:-i.gravity*260,gravity:i.gravity}))}onSwordHitEnemy(e){e.dying||(e.hit(mf),this.game.fx.emit({x:e.centerX,y:e.centerY,count:8,speed:90,colors:["#ffffff","#ffe14d"],add:!0,life:.25}),this.sound.play({type:"square",freq:900,freqEnd:400,duration:.06}))}onEnemyDeath(e){this.score+=e.scoreValue,It.score=this.score,this.game.fx.emit({x:e.centerX,y:e.centerY,count:26,speed:160,colors:["#ffd147","#ff5533","#ffffff"],add:!0}),this.sound.play({type:"noise",duration:.2,filter:{type:"lowpass",freq:1800,freqEnd:200}}),e.isBoss&&this.onBossDefeated()}spawnSwordHit(){let e=this.player,s=pf,i=56,a=e.facing>0?e.centerX+6:e.centerX-6-s;this.add(new Bi({x:a,y:e.centerY-i/2,w:s,h:i})),this.game.fx.emit({x:e.centerX+e.facing*26,y:e.centerY,count:10,speed:90,colors:["#ffe14d","#ffffff"],add:!0,life:.18})}castLightningNow(){let e=this.player;this.camera.flash("#eaf6ff",.15),this.game.fx.emit({x:e.centerX,y:e.centerY-60,count:34,speed:210,colors:["#eaf6ff","#ffe14d"],add:!0,life:.4});for(let s of this.getSpritesByType(Vt)){if(s.dying)continue;Math.hypot(s.centerX-e.centerX,s.centerY-e.centerY)<=yf&&(s.hit(gf),this.game.fx.emit({x:s.centerX,y:s.centerY,count:16,speed:130,colors:["#eaf6ff"],add:!0}))}this.sound.play({type:"sawtooth",freq:1300,freqEnd:220,duration:.28,filter:{type:"highpass",freq:400}})}spawnFireball(){let e=this.player;this.add(new xe({owner:"player",damage:bf,frames:this.glowFrame,tint:"#ff8a3d",x:e.facing>0?e.centerX+14:e.centerX-40,y:e.centerY-8,w:28,h:28,vx:wf*e.facing,vy:0,gravity:0,vfx:"flameTrail"})),this.sound.play({type:"sawtooth",freq:520,freqEnd:160,duration:.16})}onPickup(e){e.dead||(e.kill(),e.kind==="coin"?(this.coinsCollected++,this.score+=10,It.score=this.score,H.totalCoins++,this.sound.play({notes:"C6:1 E6:1",step:.05,type:"square"})):(It.lives=hn(It.lives+1),this.sound.play({notes:"C5:1 E5:1 G5:2",step:.08,type:"triangle"})),this.game.fx.emit({x:e.centerX,y:e.centerY,count:14,speed:80,life:.4,colors:[ns,"#fff2b0"],add:!0}))}onPlayerHit(){this.ended||!this.player.hurt()||(this.camera.shake(6,.3),this.sound.play({type:"noise",duration:.25,filter:{type:"lowpass",freq:900,freqEnd:100}}),It.lives=hn(It.lives-1),It.lives<=0?(this.ended=!0,Be(),this.gotoGameOver({world:this.world,stage:this.stage,score:this.score,heroName:H.heroName})):(this.player.x=this.startX,this.player.y=this.startY,this.player.vel.x=0,this.player.vel.y=0))}onLevelComplete(){if(this.ended||this.plan.isBoss)return;this.ended=!0;let e=vn(this.plan),s=cn(this.elapsed,this.coinsCollected,e);_f(H,this.world,this.stage,{stars:s,coins:this.coinsCollected,timeSec:this.elapsed}),Be(),this.sound.play({notes:"C5 E5 G5 C6",step:.11,type:"triangle"}),this.game.go("levelcomplete",{world:this.world,stage:this.stage,isBoss:!1,stars:s,coins:this.coinsCollected,totalCoins:e,score:this.score,timeSec:this.elapsed})}onBossDefeated(){if(this.ended)return;this.ended=!0;let e=vn(this.plan),s=cn(this.elapsed,this.coinsCollected,e);Rf(H,this.world,{stars:s,coins:this.coinsCollected,timeSec:this.elapsed}),Be(),this.camera.shake(10,.6),this.sound.play({notes:"C5 E5 G5 C6 G6",step:.13,type:"square"}),this.game.go("levelcomplete",{world:this.world,stage:"boss",isBoss:!0,stars:s,coins:this.coinsCollected,totalCoins:e,score:this.score,timeSec:this.elapsed})}update(e){if(super.update(e),this.ended)return;if(this.showTutorial){this.player.moveInput(0,e);return}this.elapsed+=e;let s=this.controls.moveDir;s===0&&(this.keys.left.held?s=-1:this.keys.right.held&&(s=1)),this.player.moveInput(s,e),(this.keys.jump.pressed||this.controls.consume("jump"))&&this.player.tryJump(),(this.keys.sword.pressed||this.controls.consume("sword"))&&this.player.canSwing()&&(this.player.swingSword(),this.spawnSwordHit(),this.sound.play({type:"square",freq:700,freqEnd:300,duration:.07})),(this.keys.lightning.pressed||this.controls.consume("lightning"))&&this.player.canLightning()&&(this.player.castLightning(),this.castLightningNow()),(this.keys.fire.pressed||this.controls.consume("fire"))&&this.player.canFireball()&&(this.player.markFireballThrown(),this.spawnFireball()),this.player.y>this.plan.startY+500&&this.onPlayerHit();for(let i of this.fireballSpots)this.fireballTimer-=e,this.fireballTimer<=0&&Math.abs(this.player.centerX-i)<260&&(this.fireballTimer=1.8+Math.random(),this.add(new xe({owner:"enemy",damage:1,frames:this.glowFrame,tint:"#ff5533",x:i,y:this.camera.y-20,w:26,h:26,vx:0,vy:300,gravity:0})))}draw(e){let s=this.camera.x,i=this.width*1.4;if(e.sprite(this.bgFrame,s*.2-i*.06,-80,{w:i,h:this.plan.startY+260}),e.rect(s*.5,this.plan.startY-170,this.width*1.5,200,tt[this.world].groundColor+"70"),super.draw(e),this.player.lightningFlashTimer>0){let a=[];for(let o=0;o<=6;o++){let n=o/6;a.push({x:this.player.centerX+(Math.random()-.5)*22*(1-n),y:this.player.centerY-260+n*260})}e.poly(a,4,"#eaf6ff"),e.poly(a,8,"#8ecbff55")}}drawHud(e){let s=H.language==="fr",i=s?tt[this.world].name:tt[this.world].nameEn,a=this.plan.isBoss?"BOSS":`${s?"Niveau":"Level"} ${this.stage+1}`;e.text(this.hudFont,H.heroName,14,22,{color:"#ffffff"}),e.text(this.font,`${i} \u2014 ${a}`,14,42,{color:"#cfd8ec"}),e.text(this.hudFont,`SCORE ${this.score}`,e.w/2,24,{align:"center",color:"#ffe14d"});let r=e.w-14;e.text(this.hudFont,`\u{1FA99} ${this.coinsCollected}`,r,22,{align:"right",color:ns});let o=Array.from({length:Oa},(c,h)=>h<It.lives?"\u2665":"\u2661").join(" ");e.text(this.font,o,r,42,{align:"right",color:of});let n=Math.floor(this.elapsed);e.text(this.font,`\u23F1 ${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`,r,60,{align:"right",color:"#9fb0d0"});let l=this.getSpritesByType(Vt).find(c=>c.isBoss&&!c.dying);if(l){let c=e.w*.5,h=14,f=e.w/2-c/2,u=74;e.rect(f,u,c,h,"#1a0e0e",.85),e.rect(f,u,c*Math.max(0,l.hp/l.maxHp),h,"#e63946"),e.text(this.font,s?tt[this.world].bossName:tt[this.world].bossNameEn,e.w/2,u-6,{align:"center",color:"#ffffff"})}this.controls.draw(e,this.font),this.showTutorial&&(e.rect(e.w*.1,e.h*.28,e.w*.8,e.h*.4,"#0c1424",.92),(s?["Joystick: courir","SAUT: sauter","EPEE: tailler","FOUDRE: zone","FEU: boule de feu","","Touche l'ecran pour commencer"]:["Joystick: run","JUMP to jump","SWORD to slash","LIGHTNING for an AoE strike","FIRE to throw a fireball","","Tap the screen to begin"]).forEach((h,f)=>e.text(this.font,h,e.w/2,e.h*.34+f*24,{align:"center",color:"#e6e9f5"})))}};var Ya=class extends Pt{constructor(){super(...arguments),this.trophyFrame=0,this.gameComplete=!1}preload(e){e.image(rt.trophy)}setup(e){this.data=e,this.font=this.game.assets.font({font:"bold 20px system-ui",charset:dt}),this.bigFont=this.game.assets.font({font:"bold 30px system-ui",charset:dt}),this.hugeFont=this.game.assets.font({font:"bold 48px system-ui",charset:dt}),this.trophyFrame=this.game.assets.framesOf(rt.trophy),this.gameComplete=e.isBoss&&Cf(H),this.game.backdrop.clear(),this.game.backdrop.add("sky",{curve:.8}),this.game.backdrop.add("stars").set("density",1.4),this.game.fx.emit({x:this.centerX,y:this.centerY,count:60,speed:220,colors:["#ffd700","#ffe14d","#ffffff"],add:!0,life:1.2}),this.sound.stopMusic({fadeOut:.4}),this.input.bind({next:["Space","Enter"]}),this.input.onTap(()=>this.goNext())}update(e){super.update(e),this.input.keys.next.pressed&&this.goNext()}goNext(){if(this.gameComplete){this.game.go("worldmap");return}this.game.go("worldmap",{world:this.data.world})}drawHud(e){let s=H.language==="fr",i=e.w/2;if(e.rect(0,0,e.w,e.h,"#05070f",.35),this.data.isBoss){let a=Math.min(e.h*.28,220);e.sprite(this.trophyFrame,i-a/2,e.h*.14,{w:a,h:a}),e.text(this.hugeFont,"WOUHOU GAGNANT !",i,e.h*.48,{align:"center",color:"#ffd700"});let r=s?tt[this.data.world].bossName:tt[this.data.world].bossNameEn;e.text(this.bigFont,s?`${r} vaincu !`:`${r} defeated!`,i,e.h*.56,{align:"center",color:"#ffffff"}),this.gameComplete&&e.text(this.bigFont,s?"Aventure termin\xE9e \u2014 bravo h\xE9ros !":"Adventure complete \u2014 well done, hero!",i,e.h*.64,{align:"center",color:"#8affc1"})}else{e.text(this.hugeFont,s?"NIVEAU TERMINE !":"LEVEL COMPLETE!",i,e.h*.24,{align:"center",color:"#8affc1"});let a="\u2605".repeat(this.data.stars)+"\u2606".repeat(3-this.data.stars);e.text(this.hugeFont,a,i,e.h*.4,{align:"center",color:"#ffd700"})}e.text(this.font,`${s?"Pi\xE8ces":"Coins"}: ${this.data.coins}/${this.data.totalCoins}`,i,e.h*.72,{align:"center",color:"#ffd700"}),e.text(this.font,`${s?"Temps":"Time"}: ${this.data.timeSec.toFixed(1)}s`,i,e.h*.78,{align:"center",color:"#9fb0d0"}),e.text(this.font,`Score: ${this.data.score}`,i,e.h*.84,{align:"center",color:"#e6e9f5"}),e.text(this.font,s?"Touche pour continuer":"Tap to continue",i,e.h*.93,{align:"center",color:"#5b6b8c"})}};var ja=class extends Pt{setup(e){this.result=e,this.font=this.game.assets.font({font:"bold 20px system-ui",charset:dt}),this.bigFont=this.game.assets.font({font:"bold 44px system-ui",charset:dt}),this.game.backdrop.clear(),this.game.backdrop.add("sky",{curve:1.6}),this.sound.stopMusic({fadeOut:.3}),this.input.bind({start:["Space","Enter"]}),this.input.onTap(()=>this.retry())}update(e){super.update(e),this.input.keys.start.pressed&&this.retry()}retry(){Na(),Be(),this.game.go("worldmap")}drawHud(e){let s=H.language==="fr",i=e.w/2,a=e.h/2;e.rect(0,0,e.w,e.h,"#1a0808",.4),e.text(this.bigFont,"GAME OVER",i,a-40,{align:"center",color:"#ff6b6b"}),this.result&&e.text(this.font,`Score: ${this.result.score}`,i,a+10,{align:"center",color:"#e6e9f5"}),e.text(this.font,s?"Touche pour retenter":"Tap to try again",i,a+50,{align:"center",color:"#9fb0d0"})}};var Sv=await Qu.create({...sf,scenes:{title:Wa,worldmap:Xa,play:qa,levelcomplete:Ya,gameOver:ja}});Sv.run();
/*!
* All equations are adapted from Thomas Fuchs'
* [Scripty2](https://github.com/madrobby/scripty2/blob/master/src/effects/transitions/penner.js).
*
* Based on Easing Equations (c) 2003 [Robert
* Penner](http://www.robertpenner.com/), all rights reserved. This work is
* [subject to terms](http://www.robertpenner.com/easing_terms_of_use.html).
*/
/*!
*  TERMS OF USE - EASING EQUATIONS
*  Open source under the BSD License.
*  Easing Equations (c) 2003 Robert Penner, all rights reserved.
*/
