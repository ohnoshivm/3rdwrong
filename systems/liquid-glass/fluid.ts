import { createTexture, declareProgram, linkedProgram, SCREEN_VERT, uniforms, type GL } from './gl';

/*
 * The page lies at the bottom of a shallow pool. The pointer drags a wake and
 * raises real waves; a press drops a crater that rebounds into rings. The last
 * pass looks down through the surface: letters and pictures bend, waves cast
 * shadows and light on them, and dry parts of the page stay untouched.
 */
const TUNING = {
  // Simulation grid & frame-rate-independent fixed-step timing
  targetDiagDiv: 460,      // ~401x226 cells at 1440x810
  minCellPx: 3.0,
  maxCellPx: 4.2,
  fixedDt: 1 / 120,        // 120 Hz internal wave substep
  maxSubsteps: 4,

  // Dual-scale wave physics (isotropic sweet spot of 9-pt Laplacian -> 100% round waves)
  gravitySpeed: 0.52,      // broad sculptural swells (cells / substep)
  capillarySpeed: 0.67,    // crisp faster surface-tension ripples
  gravityVelDamp: 1.78,    // per second
  gravityHeightDamp: 0.65, // per second
  capillaryVelDamp: 2.15,  // per second
  capillaryHeightDamp: 0.85,
  gravToCapCoupling: 0.085,

  // Sculptural liquid-glass wake (advected momentum sheet)
  wakeVelDamp: 2.25,       // per second
  wakeSwellDamp: 2.00,     // per second
  wakeCrownDamp: 2.65,     // per second

  // Settling & sleep (words crisp within ~1.4s, clean sleep under 2.0s)
  calmStartMs: 1200,
  sleepMs: 1920,

  // 3-Plane Optical Depth (CSS pixels)
  poolDepthPx: 50.0,       // visible parallax gap between water surface and submerged page
  waveHeightPx: 28.0,      // vertical elevation parallax lever arm
  normalStrength: 9.0,     // crisp sculptural meniscus lens slopes
  flowRefractPx: 28.0,     // silky liquid-glass drag shear
  causticScale: 18.5,      // sharp focused caustic ribbons without crinkled-foil ringing
  lightDir: [-0.36, 0.50, 0.79], // upper-left studio skylight -> shadows & caustics project down-right
};

// Pass 1: Coupled dual-channel wave solver with viscous k^2 Nyquist suppression (R=hg, G=vg, B=hc, A=vc)
const WAVE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_wave;
uniform sampler2D u_wake;
uniform vec2 u_size;
uniform vec2 u_invSize;
uniform float u_dt;
uniform float u_scroll;
uniform float u_extraDamp;
uniform vec4 u_stroke;      // prevXY, currXY in cells
uniform vec4 u_moveInfo;    // dirX, dirY, radius, speedNorm
uniform vec4 u_whip;        // posX, posY, amp, swirlSign
uniform int u_dropCount;
uniform vec4 u_drops[4];    // x, y, plungeOrRebound, crownCap
uniform vec4 u_params;      // cG^2, cC^2, coupling, cellScale
uniform vec4 u_damps;       // vG, hG, vC, hC multipliers per substep

in vec2 v_uv;
out vec4 o;

void main() {
  vec2 uv = v_uv + vec2(0.0, u_scroll * u_invSize.y);

  vec2 dx = vec2(u_invSize.x, 0.0);
  vec2 dy = vec2(0.0, u_invSize.y);

  vec4 c  = texture(u_wave, uv);
  vec4 n  = texture(u_wave, uv + dy);
  vec4 s  = texture(u_wave, uv - dy);
  vec4 e  = texture(u_wave, uv + dx);
  vec4 w  = texture(u_wave, uv - dx);
  vec4 ne = texture(u_wave, uv + dx + dy);
  vec4 nw = texture(u_wave, uv - dx + dy);
  vec4 se = texture(u_wave, uv + dx - dy);
  vec4 sw = texture(u_wave, uv - dx - dy);

  // Flow-coupled advection so waves ride naturally with the moving liquid
  vec4 wk = texture(u_wake, uv);
  vec2 advUv = uv - wk.xy * u_invSize * (u_dt * 14.0);
  vec4 cAdv = mix(c, texture(u_wave, advUv), 0.20);

  // 9-point isotropic neighbor average & Laplacian (eliminates square-grid anisotropy)
  vec4 avg9 = (4.0 * (n + s + e + w) + (ne + nw + se + sw)) * (1.0 / 20.0);
  float lapG = (avg9.r - c.r) * (20.0 / 6.0);
  float lapC = (avg9.b - c.b) * (20.0 / 6.0);

  // Physical viscous k^2 damping kills grid-scale chatter while keeping ripples razor-smooth
  float vLapG = avg9.g - c.g;
  float vLapC = avg9.a - c.a;

  float vg = cAdv.g + lapG * u_params.x + vLapG * 0.055;
  float vc = cAdv.a + lapC * u_params.y + vLapC * 0.135;

  // Gentle cross-scale coupling: steep gravity wave crests birth sleek capillary precursors
  vc += lapG * u_params.z;

  // Wide absorbing border sponge prevents bathtub reflections
  vec2 edgeDist = min(v_uv * u_size, (1.0 - v_uv) * u_size);
  float sponge = mix(0.82, 1.0, smoothstep(0.0, 16.0, min(edgeDist.x, edgeDist.y)));
  float settle = 1.0 - u_extraDamp;

  vg *= u_damps.x * sponge * settle;
  vc *= u_damps.z * sponge * settle;

  float hg = (mix(cAdv.r, avg9.r, 0.014) + vg) * u_damps.y * settle;
  float hc = (mix(cAdv.b, avg9.b, 0.036) + vc) * u_damps.w * settle;

  // Pointer Kelvin V-wake dipole + sleek bow capillary collar
  vec2 p = v_uv * u_size;
  float rad = u_moveInfo.z;
  float spd = u_moveInfo.w;
  if (rad > 0.05 && spd > 0.001) {
    vec2 a = u_stroke.xy;
    vec2 b = u_stroke.zw;
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    vec2 diff = p - (a + ab * t);
    float d2 = dot(diff, diff);
    float r2 = rad * rad;
    if (d2 < r2 * 5.0) {
      float env = exp(-d2 / max(r2 * 0.85, 1e-4));
      vec2 dir = u_moveInfo.xy;
      vec2 perp = vec2(-dir.y, dir.x);
      float along = dot(diff, dir) / max(rad, 1.0);
      float across = abs(dot(diff, perp)) / max(rad, 1.0);

      // Sculptural finger-through-water wake: bow crest + twin V-shoulders + scooped center trough
      float shoulders = exp(-pow((across - 0.90) / 0.48, 2.0)) * exp(-along * along * 0.78);
      float dipole = (along * 0.88 - 0.50) * env + shoulders * 0.68;
      vg += dipole * spd * (0.12 + 0.10 * t);

      // Smooth bow capillary ripple collar
      float d = sqrt(d2);
      float bowEnv = exp(-pow((d - rad * 1.06) / max(rad * 0.35, 1.6), 2.0));
      float innerDip = exp(-pow((d - rad * 0.62) / max(rad * 0.32, 1.4), 2.0));
      vc += (bowEnv * 0.88 - innerDip * 0.65) * (0.45 + 0.55 * max(0.0, along)) * spd * 0.15;
    }
  }

  // Sharp direction change (whip-snap): sleek breaking wave curl + directional capillary fan
  if (u_whip.z > 0.001) {
    vec2 wd = p - u_whip.xy;
    float rWhip = 28.0 / max(u_params.w, 0.5);
    float d = length(wd);
    if (d < rWhip * 3.0) {
      float rn = d / rWhip;
      float ring = exp(-pow((rn - 0.95) / 0.33, 2.0));
      float inner = exp(-pow((rn - 0.45) / 0.30, 2.0));
      float ang = atan(wd.y, wd.x);
      float fan = 0.70 + 0.30 * sin(ang * 2.0 + u_whip.w * 2.0);
      vg += (ring * 0.96 - inner * 0.88) * u_whip.z * 0.27;
      vc += (ring - inner * 0.85) * fan * u_whip.z * 0.32;
    }
  }

  // Click / Press: 2-beat Worthington cavity plunge + central rebound jet + twin concentric capillary crown
  for (int i = 0; i < 4; i++) {
    if (i >= u_dropCount) break;
    vec4 dr = u_drops[i];
    vec2 dd = p - dr.xy;
    float d = length(dd);
    float r0 = 38.0 / max(u_params.w, 0.5);
    if (d < r0 * 3.6) {
      float rn = d / r0;
      float bowl = exp(-rn * rn * 1.60);
      float collar = exp(-pow((rn - 1.16) / 0.40, 2.0));
      if (dr.z < 0.0) {
        // Beat 1: Deep concave optical lens crater + crisp circular collar rim
        float amp = -dr.z;
        vg += (-bowl * 1.32 + collar * 0.80) * amp * 0.38;
      } else if (dr.z > 0.0) {
        // Beat 2: Worthington central liquid jet rebounds UP into a magnifying crown dome!
        float jet = exp(-rn * rn * 2.95);
        vg += (jet * 1.58 - collar * 0.42) * dr.z * 0.40;
      }
      if (dr.w > 0.001) {
        // Cleanly resolved twin concentric capillary wave packet (zero Nyquist chatter)
        float rOuter = exp(-pow((rn - 1.10) / 0.25, 2.0));
        float rInner = exp(-pow((rn - 0.64) / 0.24, 2.0));
        vc += (rOuter - rInner * 0.92) * dr.w * 0.34;
      }
    }
  }

  // Smooth hyperbolic saturation keeps extreme interactions silky and unconditionally stable
  hg = 1.50 * tanh(hg * (1.0 / 1.50));
  vg = clamp(vg, -0.88, 0.88);
  hc = 0.92 * tanh(hc * (1.0 / 0.92));
  vc = clamp(vc, -0.68, 0.68);

  o = vec4(hg, vg, hc, vc);
}
`;

// Pass 2: Sculptural liquid-glass wake & momentum flow (R=vx, G=vy, B=swell, A=crownEnergy)
const WAKE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_wake;
uniform sampler2D u_wave;
uniform vec2 u_size;
uniform vec2 u_invSize;
uniform float u_dt;
uniform float u_time;
uniform float u_scroll;
uniform float u_extraDamp;
uniform vec4 u_stroke;      // prevXY, currXY in cells
uniform vec4 u_force;       // fx, fy, radius, speedNorm
uniform vec4 u_whip;        // posX, posY, amp, swirlSign
uniform int u_dropCount;
uniform vec4 u_drops[4];    // x, y, radialPush, crownGlow
uniform float u_cellScale;

in vec2 v_uv;
out vec4 o;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i), f), dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash2(i + 1.0), f - 1.0), u.x),
    u.y
  );
}

void main() {
  vec2 uv = v_uv + vec2(0.0, u_scroll * u_invSize.y);

  vec2 dx = vec2(u_invSize.x * 1.6, 0.0);
  vec2 dy = vec2(0.0, u_invSize.y * 1.6);
  vec4 w0 = texture(u_wake, uv);
  vec4 wAvg = (w0 * 2.0 + texture(u_wake, uv + dx) + texture(u_wake, uv - dx)
             + texture(u_wake, uv + dy) + texture(u_wake, uv - dy)) * (1.0 / 6.0);

  float flowMag = length(wAvg.xy);
  vec2 curl = vec2(0.0);
  if (flowMag > 0.02) {
    vec2 q = v_uv * u_size * (u_cellScale / 135.0);
    float eps = 0.09;
    float n0 = vnoise(q + u_time * 0.25);
    curl = vec2(vnoise(q + vec2(0.0, eps) + u_time * 0.25) - n0,
                n0 - vnoise(q + vec2(eps, 0.0) + u_time * 0.25)) / eps;
  }

  vec2 velAdv = wAvg.xy + curl * flowMag * 0.26;
  vec2 backUv = uv - velAdv * u_invSize * (u_dt * 125.0);
  vec4 adv = texture(u_wake, backUv);

  // Silky viscous cohesion on wake swell
  vec4 advSoft = (adv * 3.0 + texture(u_wake, backUv + dx) + texture(u_wake, backUv - dx)
                + texture(u_wake, backUv + dy) + texture(u_wake, backUv - dy)) * (1.0 / 7.0);
  adv = mix(adv, advSoft, clamp(u_dt * 18.0, 0.0, 0.55));

  float settle = 1.0 - u_extraDamp;
  adv.xy *= exp(-2.25 * u_dt) * settle;
  adv.z  *= exp(-2.00 * u_dt) * settle;
  adv.z   = max(0.0, adv.z - 0.015 * u_dt);
  adv.w  *= exp(-2.65 * u_dt) * settle;

  vec2 p = v_uv * u_size;
  float rad = u_force.z;
  float spd = u_force.w;
  if (rad > 0.05 && spd > 0.001) {
    vec2 a = u_stroke.xy;
    vec2 b = u_stroke.zw;
    vec2 ab = b - a;
    float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    float d = length(p - a - ab * h);
    float soft = exp(-(d * d) / max(rad * rad * 0.72, 1e-4));
    float blend = 1.0 - exp(-u_dt * 42.0);
    adv.xy = mix(adv.xy, u_force.xy, soft * blend * 0.72);
    float targetSwell = soft * (0.28 + 0.74 * spd);
    adv.z = max(adv.z, mix(adv.z, targetSwell, 0.78));
  }

  // Whip-snap vortex pinch: tangential swirl + brief crown optical clarity
  if (u_whip.z > 0.001) {
    vec2 wd = p - u_whip.xy;
    float rW = 30.0 / max(u_cellScale, 0.5);
    float d = length(wd);
    if (d < rW * 2.6) {
      float env = exp(-(d * d) / (rW * rW * 0.75));
      vec2 tang = vec2(-wd.y, wd.x) / max(d, 0.5) * u_whip.w;
      adv.xy += tang * env * u_whip.z * 2.8;
      adv.z = max(adv.z, env * u_whip.z * 0.72);
      adv.w = max(adv.w, env * u_whip.z * 1.0);
    }
  }

  // Click / Press: radial outward sheet expansion + Worthington crown focus boost
  for (int i = 0; i < 4; i++) {
    if (i >= u_dropCount) break;
    vec4 dr = u_drops[i];
    vec2 dd = p - dr.xy;
    float d = length(dd);
    float r0 = 44.0 / max(u_cellScale, 0.5);
    if (d < r0 * 2.8) {
      float rn = d / r0;
      float ringEnv = exp(-pow((rn - 0.80) / 0.52, 2.0));
      vec2 radDir = dd / max(d, 0.5);
      adv.xy += radDir * ringEnv * dr.z * 3.0;
      adv.z = max(adv.z, ringEnv * dr.z * 0.48);
      adv.w = max(adv.w, exp(-rn * rn * 1.05) * dr.w);
    }
  }

  vec2 edgeDist = min(v_uv * u_size, (1.0 - v_uv) * u_size);
  float edgeFade = smoothstep(0.0, 8.0, min(edgeDist.x, edgeDist.y));
  adv *= edgeFade;

  o = vec4(clamp(adv.xy, -4.4, 4.4), clamp(adv.z, 0.0, 1.0), clamp(adv.w, 0.0, 1.0));
}
`;

// Pass 3 (MRT): Smooth height, isotropic gradient, optical 2D Hessian, and light-padded activity mask
const OPTICS_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_wave;
uniform sampler2D u_wake;
uniform vec2 u_invSize;
uniform vec2 u_lightStepUv;

in vec2 v_uv;
layout(location = 0) out vec4 o_surf; // R=eta, G=dEta/dx, B=dEta/dy, A=activityMask
layout(location = 1) out vec4 o_hess; // R=eta_xx, G=eta_yy, B=eta_xy, A=crownEnergy

float totalHeight(vec2 uv) {
  vec4 wv = texture(u_wave, uv);
  vec4 wk = texture(u_wake, uv);
  return wk.z * 0.85 + wv.r * 1.15 + wv.b * 0.58;
}

void main() {
  vec2 dx = vec2(u_invSize.x, 0.0);
  vec2 dy = vec2(0.0, u_invSize.y);
  vec2 dx2 = dx * 2.0;
  vec2 dy2 = dy * 2.0;

  float hC  = totalHeight(v_uv);
  float hE  = totalHeight(v_uv + dx);
  float hW  = totalHeight(v_uv - dx);
  float hN  = totalHeight(v_uv + dy);
  float hS  = totalHeight(v_uv - dy);
  float hNE = totalHeight(v_uv + dx + dy);
  float hNW = totalHeight(v_uv - dx + dy);
  float hSE = totalHeight(v_uv + dx - dy);
  float hSW = totalHeight(v_uv - dx - dy);

  float hE2 = totalHeight(v_uv + dx2);
  float hW2 = totalHeight(v_uv - dx2);
  float hN2 = totalHeight(v_uv + dy2);
  float hS2 = totalHeight(v_uv - dy2);

  float hSmooth = (hC * 4.0 + (hE + hW + hN + hS) * 2.0 + (hNE + hNW + hSE + hSW)) * (1.0 / 16.0);

  // Isotropic multi-scale gradient for silky glassy slopes
  float gx1 = ((hE - hW) * 2.0 + (hNE - hNW) + (hSE - hSW)) * 0.125;
  float gy1 = ((hN - hS) * 2.0 + (hNE - hSE) + (hNW - hSW)) * 0.125;
  float gx2 = (hE2 - hW2) * 0.25;
  float gy2 = (hN2 - hS2) * 0.25;
  float gx = gx1 * 0.65 + gx2 * 0.35;
  float gy = gy1 * 0.65 + gy2 * 0.35;

  // Smooth optical 2D Hessian weighted toward 2-cell scale (continuous liquid caustic ribbons)
  float hxx1 = hE - 2.0 * hC + hW;
  float hyy1 = hN - 2.0 * hC + hS;
  float hxx2 = (hE2 - 2.0 * hC + hW2) * 0.25;
  float hyy2 = (hN2 - 2.0 * hC + hS2) * 0.25;

  float hxx = hxx1 * 0.34 + hxx2 * 0.66;
  float hyy = hyy1 * 0.34 + hyy2 * 0.66;
  float hxy = (hNE - hNW - hSE + hSW) * 0.25;

  // Light-padded activity mask so displaced floor shadows & caustics never clip at early-out
  vec4 wk = texture(u_wake, v_uv);
  vec4 wv = texture(u_wave, v_uv);
  float localAct = abs(hSmooth) + length(vec2(gx, gy)) * 5.5 + abs(wv.g) + abs(wv.a) + wk.z + wk.w;

  float hUp1 = abs(totalHeight(v_uv - u_lightStepUv * 0.5));
  float hUp2 = abs(totalHeight(v_uv - u_lightStepUv));
  float hUp3 = abs(totalHeight(v_uv - u_lightStepUv * 1.75));
  float hPad = abs(totalHeight(v_uv + dx * 6.0)) + abs(totalHeight(v_uv - dx * 6.0))
             + abs(totalHeight(v_uv + dy * 6.0)) + abs(totalHeight(v_uv - dy * 6.0));
  float act = max(localAct, max(max(hUp1, hUp2), max(hUp3, hPad * 0.5)) * 2.8);

  o_surf = vec4(hSmooth, gx, gy, act);
  o_hess = vec4(hxx, hyy, hxy, wk.w);
}
`;

// Pass 4: Full-Resolution 3-Plane Stratified Depth Display Pass (Luminance-Adaptive & Optimized)
const DISPLAY_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_scene;
uniform sampler2D u_optSurf;
uniform sampler2D u_optHess;
uniform sampler2D u_wake;
uniform vec2 u_size;
uniform vec2 u_invSize;
uniform vec2 u_view;
uniform float u_dark;
uniform float u_fade;
uniform vec4 u_depthParams;  // depthPx, heightPx, normalStrength, flowRefractPx
uniform vec4 u_lightParams;  // lightDir.xyz, causticScale

in vec2 v_uv;
out vec4 o;

// 4-tap hardware-accelerated C2 cubic B-spline interpolation: completely hides coarse sim cells
vec4 sampleBicubic(sampler2D tex, vec2 uv) {
  vec2 p = uv * u_size - 0.5;
  vec2 f = fract(p);
  vec2 i = p - f;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;

  vec2 w0 = (1.0 / 6.0) * (-f3 + 3.0 * f2 - 3.0 * f + 1.0);
  vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
  vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
  vec2 w3 = (1.0 / 6.0) * f3;

  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 h0 = (w1 / g0) - 0.5 + i;
  vec2 h1 = (w3 / g1) + 1.5 + i;

  vec4 t00 = texture(tex, vec2(h0.x, h0.y) * u_invSize);
  vec4 t10 = texture(tex, vec2(h1.x, h0.y) * u_invSize);
  vec4 t01 = texture(tex, vec2(h0.x, h1.y) * u_invSize);
  vec4 t11 = texture(tex, vec2(h1.x, h1.y) * u_invSize);

  return mix(mix(t00, t10, g1.x), mix(t01, t11, g1.x), g1.y);
}

// Smooth architectural caustic & shadow from soft-compressed C2 2D Hessian at full Retina res
void evalCaustic(vec3 hess, float k, out float focus, out float shadow) {
  float hMag = length(hess);
  vec3 hSoft = hess / (1.0 + hMag * 4.5);

  float det = (1.0 + k * hSoft.x) * (1.0 + k * hSoft.y) - (k * hSoft.z) * (k * hSoft.z);
  float fRaw = (1.0 / (max(det, 0.0) + 0.21)) - (1.0 / 1.21);
  float fold = exp(-max(0.0, -det) * 2.2);
  focus = max(0.0, fRaw) * smoothstep(0.96, 0.40, det) * fold;
  shadow = smoothstep(1.03, 2.02, det);
}

vec4 sampleFloor(vec2 uv, vec3 bg) {
  vec4 s = texture(u_scene, clamp(uv, vec2(0.0), vec2(1.0)));
  vec3 c = s.rgb + (1.0 - s.a) * bg;
  return vec4(c, s.a);
}

void main() {
  // Fast early-out for dry regions (2 taps total -> untouched page stays pure & GPU under budget)
  vec4 quick = texture(u_optSurf, v_uv);
  if (quick.a * u_fade < 0.002) {
    o = texture(u_scene, v_uv);
    return;
  }

  vec3 bg = mix(vec3(1.0), vec3(0.05098, 0.05098, 0.05882), u_dark);

  // LAYER 3: Water Surface at (x, y, z = H + eta)
  // C2 bicubic for sharp surface normals; fast 1-tap bilinear for already-diffused wake flow
  vec4 surf = sampleBicubic(u_optSurf, v_uv) * u_fade;
  vec4 wk   = texture(u_wake, v_uv) * u_fade;

  float eta = surf.r;
  vec2 grad = surf.gb;
  float steep = length(grad);
  float swell = wk.b;
  float crown = wk.a;

  // Smooth slope compression keeps refraction sculptural & clear even at peak velocity
  float gradComp = steep / (1.0 + steep * 2.5);
  vec2 gradSmooth = grad * (gradComp / max(steep, 1e-5));

  vec3 N = normalize(vec3(-gradSmooth * u_depthParams.z, 1.0));

  // Gentle perspective view vector produces true vertical elevation parallax between surface and floor
  vec2 viewTilt = (v_uv - 0.5) * 0.19;
  vec3 V = normalize(vec3(viewTilt, 1.0));

  // True Snell's Law refraction through optical pool depth (H + eta)
  float depthPx = max(16.0, u_depthParams.x + eta * u_depthParams.y);
  vec3 Tflat = refract(-V, vec3(0.0, 0.0, 1.0), 1.0 / 1.34);
  vec3 Twave = refract(-V, N, 1.0 / 1.34);

  vec2 snellShiftPx = (Twave.xy / max(abs(Twave.z), 0.25) - Tflat.xy / max(abs(Tflat.z), 0.25)) * depthPx
                    + (Tflat.xy / max(abs(Tflat.z), 0.25)) * (eta * u_depthParams.y);

  // Coupled liquid-glass momentum shear along wake flow
  vec2 flowShiftPx = -wk.xy * smoothstep(0.02, 0.42, swell) * u_depthParams.w;

  vec2 totalShiftPx = snellShiftPx + flowShiftPx;
  float shiftLen = length(totalShiftPx);
  float cappedLen = 98.0 * tanh(shiftLen * (1.0 / 98.0));
  totalShiftPx *= cappedLen / max(shiftLen, 1e-4);

  // LAYER 1: Submerged Page (Letters & Photo) with clean, jewel-thin chromatic dispersion
  vec3 floorRgb = vec3(0.0);
  vec3 wSum = vec3(0.0);
  float floorAlpha = 0.0;

  // Crisp optical dispersion (8% to 13% — clean prismatic letter edges, zero muddy blotches)
  float dispSpread = 0.08 + 0.052 * smoothstep(8.0, 52.0, cappedLen);
  for (int i = 0; i < 6; i++) {
    float t = float(i) / 5.0;
    float scale = mix(1.0 - dispSpread, 1.0 + dispSpread, t);
    vec3 specW = max(vec3(0.0), vec3(
      smoothstep(0.58, 0.08, t),
      1.0 - abs(t - 0.5) * 1.94,
      smoothstep(0.42, 0.92, t)
    ));

    vec2 tapUv = v_uv + (totalShiftPx * scale) / u_view;
    vec4 sTap = sampleFloor(tapUv, bg);
    floorRgb += sTap.rgb * specW;
    wSum += specW;
    floorAlpha += sTap.a * (1.0 / 6.0);
  }
  floorRgb /= max(wSum, vec3(1e-4));

  // LAYER 2: Depth-Displaced Floor Shadow + Refracted Prismatic Caustics
  vec3 L = normalize(u_lightParams.xyz);
  vec2 lightProjDir = vec2(-L.x, -L.y) / max(L.z, 0.35);
  vec2 uvFloorMid = v_uv + totalShiftPx / u_view;
  vec2 lightOffsetUv = (lightProjDir * depthPx) / u_view;
  vec2 uvLightSurf = clamp(uvFloorMid - lightOffsetUv, vec2(0.001), vec2(0.999));

  // C2 bicubic on Hessian for Retina-crisp caustic ribbons; 1-tap bilinear on soft elevation shadow
  vec4 hessRaw = sampleBicubic(u_optHess, uvLightSurf) * u_fade;
  vec4 surfAbove = texture(u_optSurf, uvLightSurf) * u_fade;
  vec3 hess = hessRaw.rgb;
  float crownFloor = hessRaw.a;

  // Tight crystal dispersion in refracted sunlight -> sunlit ribbons with subtle prism edges
  float kBase = u_lightParams.w * (1.0 + crownFloor * 0.42);
  float focR, focG, focB;
  float shdR, shdG, shdB;
  evalCaustic(hess, kBase * 0.92, focR, shdR);
  evalCaustic(hess, kBase * 1.00, focG, shdG);
  evalCaustic(hess, kBase * 1.09, focB, shdB);

  vec3 causticFocus = min(vec3(focR, focG, focB), vec3(2.6));
  float waveShadow = (shdR + shdG + shdB) * (1.0 / 3.0);

  // Soft displaced shadow cast by the raised wave column above the floor
  float steepAbove = length(surfAbove.gb);
  float bodyAbove = smoothstep(0.02, 0.40, max(0.0, surfAbove.r));
  float castShadow = clamp(waveShadow * 0.74 + smoothstep(0.014, 0.135, steepAbove) * 0.36 + bodyAbove * 0.14, 0.0, 1.0);

  // Bright caustic ribbons carve cleanly through the shadow!
  float focusPeak = max(causticFocus.r, max(causticFocus.g, causticFocus.b));
  castShadow *= (1.0 - clamp(focusPeak * 0.56, 0.0, 0.94));

  vec3 col = floorRgb;
  float floorLuma = dot(col, vec3(0.299, 0.587, 0.114));

  // Local luminance-adaptive mode: handles bright paper on dark film & dark ink on light hero seamlessly!
  float localDark = mix(u_dark, 1.0 - smoothstep(0.18, 0.74, floorLuma), floorAlpha * 0.72);

  // Apply displaced wave shadow onto the submerged page (letters, photo, film, AND empty floor!)
  vec3 shadowMul = mix(vec3(0.77, 0.78, 0.86), vec3(0.42, 0.40, 0.54), localDark);
  float shadowStrength = mix(0.66, 0.52, localDark) * castShadow;
  col = mix(col, col * shadowMul, shadowStrength);

  // Apply luminous caustic ribbons onto the submerged page!
  float avgC = dot(causticFocus, vec3(0.3333));
  vec3 spectralCaustic = max(vec3(0.0), vec3(avgC) + (causticFocus - vec3(avgC)) * 1.32);
  // Subtle brand-harmonized crystal tint (#cdb3f9 whisper on dark, pure studio sunlight on light)
  vec3 causticTint = mix(vec3(1.0, 0.995, 1.02), vec3(0.87, 0.80, 1.0), localDark);
  vec3 causticColor = spectralCaustic * causticTint;

  // Stronger sunlit caustic glow across dark letters/obsidian floor; clean shadow-carving highlight on white
  float causticGainLight = mix(0.22, 0.56, 1.0 - floorLuma);
  float causticGainDark  = mix(0.36, 0.16, floorLuma);
  float causticGain = mix(causticGainLight, causticGainDark, localDark);
  col = col + causticColor * causticGain * (1.0 - col * mix(0.18, 0.50, localDark));

  // Whisper-thin Beer-Lambert optical clarity tint strictly inside thick swells
  float surfPresence = smoothstep(0.005, 0.04, abs(eta) + steep * 3.0 + swell * 0.8);
  float thick = clamp(max(0.0, eta) * 0.35 + swell * 0.26, 0.0, 1.0);
  vec3 beerTint = mix(vec3(0.96, 0.955, 0.992), vec3(0.84, 0.78, 0.98), localDark);
  col = mix(col, col * beerTint, thick * 0.18 * surfPresence);

  // LAYER 3: Water Surface Optical Interface (visibly floating IN PARALLAX above the floor & shadows!)
  float cosTheta = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - cosTheta, 3.7);

  // Overhead architectural studio skylight reflection
  vec3 H1 = normalize(L + V);
  float specRazor = pow(max(0.0, dot(N, H1)), 145.0);
  float specSoft  = pow(max(0.0, dot(N, H1)), 22.0);

  // Secondary lower-right studio rim kicker
  vec3 L2 = normalize(vec3(0.54, -0.42, 0.73));
  vec3 H2 = normalize(L2 + V);
  float specKicker = pow(max(0.0, dot(N, H2)), 68.0);

  float wall = smoothstep(0.010, 0.092, gradComp);
  vec2 gradDir = gradSmooth / max(gradComp, 1e-4);

  // Restrained physical thin-film sheen strictly along crisp meniscus walls
  float filmPhase = dot(gradDir, vec2(1.2, -1.0)) + eta * 1.6 + crown * 1.2;
  vec3 irid = 0.5 + 0.5 * cos(filmPhase * 1.6 + vec3(0.3, 2.2, 4.1));
  vec3 pearlRim = mix(vec3(0.92, 0.89, 1.0), mix(vec3(0.78, 0.87, 1.0), vec3(0.83, 0.70, 1.0), irid.r), 0.36);

  // Compute both bright-surface (dark-field horizon rim) & dark-surface (skylight glint) contributions and blend smoothly via localDark
  float darkSide = smoothstep(-0.35, 0.80, dot(gradDir, normalize(vec2(0.42, -0.76))));
  float brightSide = smoothstep(-0.25, 0.82, dot(gradDir, normalize(vec2(-0.42, 0.76))));

  // Dark-field crystal meniscus rim (gives unmistakable 3D clarity on pure white paper & bright photo areas!)
  float darkRimMask = fresnel * wall * (0.40 + 0.60 * darkSide) * (1.0 - localDark);
  vec3 horizonDark = vec3(0.14, 0.11, 0.24); // subtle #240959 architectural slate
  col = mix(col, horizonDark, clamp(darkRimMask * 0.66, 0.0, 0.48));

  // Whisper-thin crystal amethyst/ice edge along opposite bright meniscus crest on light surfaces
  vec3 prismEdge = mix(vec3(0.54, 0.67, 0.96), vec3(0.60, 0.40, 0.92), irid.r);
  float prismMask = fresnel * wall * brightSide * (1.0 - localDark) * (0.35 + 0.65 * (1.0 - floorAlpha * 0.45));
  col = mix(col, prismEdge, clamp(prismMask * 0.30, 0.0, 0.22));

  // Crisp studio skylight specular + obsidian-crystal Fresnel rim (scales seamlessly across dark & light)
  vec3 specWhite = vec3(0.99, 0.99, 1.0) * (specRazor * 0.98 + specSoft * 0.16 + specKicker * 0.28) * wall;
  vec3 darkFresnel = (pearlRim * (fresnel * wall * 0.60 + specKicker * 0.18 * wall)
                    + vec3(0.545, 0.290, 0.890) * crown * fresnel * wall * 0.30) * localDark;
  col = col + (specWhite + darkFresnel) * (1.0 - col * mix(0.22, 0.38, localDark));

  col = clamp(col, vec3(0.0), vec3(1.0));

  // Exact minimal premultiplied-alpha solver:
  // Guarantees outRgb + (1 - outA) * bg == col, 0 <= outRgb <= outA <= 1, and alpha = 0 on untouched page!
  vec3 diff = col - bg;
  vec3 reqNeg = max(vec3(0.0), -diff) / max(bg, vec3(1e-4));
  vec3 reqPos = max(vec3(0.0),  diff) / max(vec3(1.0) - bg, vec3(1e-4));
  vec3 req = max(reqNeg, reqPos);
  float reqA = max(req.r, max(req.g, req.b));

  float outA = clamp(max(floorAlpha, reqA), 0.0, 1.0);
  if (outA < 0.0015) {
    o = vec4(0.0);
    return;
  }
  vec3 outRgb = clamp(col - (1.0 - outA) * bg, vec3(0.0), vec3(outA));
  o = vec4(outRgb, outA);
}
`;

const WAVE_PROGRAM = declareProgram(SCREEN_VERT, WAVE_FRAG);
const WAKE_PROGRAM = declareProgram(SCREEN_VERT, WAKE_FRAG);
const OPTICS_PROGRAM = declareProgram(SCREEN_VERT, OPTICS_FRAG);
const DISPLAY_PROGRAM = declareProgram(SCREEN_VERT, DISPLAY_FRAG);

interface Target { tex: WebGLTexture; fb: WebGLFramebuffer }

function simTexture(gl: GL, w: number, h: number) {
  const texture = createTexture(gl);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
  return texture;
}
function createTarget(gl: GL, w: number, h: number) {
  const tex = simTexture(gl, w, h);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { tex, fb };
}

function createMrtTarget(gl: GL, w: number, h: number) {
  const tex0 = simTexture(gl, w, h);
  const tex1 = simTexture(gl, w, h);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex0, 0);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tex1, 0);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { tex0, tex1, fb };
}

export function createFluid(gl: GL) {
  // Without a filterable float target there is no water, only the scene.
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const waveProgram = linkedProgram(gl, WAVE_PROGRAM);
  const wakeProgram = linkedProgram(gl, WAKE_PROGRAM);
  const opticsProgram = linkedProgram(gl, OPTICS_PROGRAM);
  const displayProgram = linkedProgram(gl, DISPLAY_PROGRAM);
  const wave = uniforms(gl, waveProgram), wake = uniforms(gl, wakeProgram);
  const optic = uniforms(gl, opticsProgram), show = uniforms(gl, displayProgram);
  const vao = gl.createVertexArray();

  let viewW = 1, viewH = 1;
  let simW = 0, simH = 0, cellScale = 3.5;

  let waveA: Target | null = null, waveB: Target | null = null;
  let wakeA: Target | null = null, wakeB: Target | null = null;
  let optics: ReturnType<typeof createMrtTarget> | null = null;

  let alive = false;
  let lastActivity = 0;
  let lastMove = 0;
  let accum = 0;
  let fadeOut = 1.0;

  const ptr = { x: 0, y: 0 };
  const prevPtr = { x: 0, y: 0 };
  const smoothVel = { x: 0, y: 0 };
  let smoothRadius = 0;
  let hasMoved = false;

  const MAX_DROPS = 8;
  const drops: { x: number; y: number; age: number; active: boolean }[] = [];
  for (let i = 0; i < MAX_DROPS; i++) {
    drops.push({ x: 0, y: 0, age: 10, active: false });
  }
  const waveDropUniform = new Float32Array(16);
  const wakeDropUniform = new Float32Array(16);

  const lLen = Math.hypot(TUNING.lightDir[0], TUNING.lightDir[1], TUNING.lightDir[2]);
  const lx = TUNING.lightDir[0] / lLen;
  const ly = TUNING.lightDir[1] / lLen;
  const lz = TUNING.lightDir[2] / lLen;

  function freeTargets() {
    const pairs = [waveA, waveB, wakeA, wakeB];
    for (let i = 0; i < pairs.length; i++) {
      const t = pairs[i];
      if (!t) continue;
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fb);
    }
    waveA = waveB = wakeA = wakeB = null;
    if (optics) {
      gl.deleteTexture(optics.tex0);
      gl.deleteTexture(optics.tex1);
      gl.deleteFramebuffer(optics.fb);
      optics = null;
    }
  }

  function clearAllTargets() {
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    const pairs = [waveA, waveB, wakeA, wakeB];
    for (let i = 0; i < pairs.length; i++) {
      const t = pairs[i];
      if (!t) continue;
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (optics) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, optics.fb);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function calm() {
    alive = false;
    hasMoved = false;
    accum = 0;
    smoothRadius = 0;
    smoothVel.x = 0;
    smoothVel.y = 0;
    fadeOut = 1.0;
    for (let i = 0; i < MAX_DROPS; i++) drops[i].active = false;
    clearAllTargets();
  }

  function resize(w: number, h: number) {
    viewW = Math.max(1, w);
    viewH = Math.max(1, h);
    const diag = Math.hypot(viewW, viewH);
    cellScale = Math.max(TUNING.minCellPx, Math.min(TUNING.maxCellPx, diag / TUNING.targetDiagDiv));
    simW = Math.max(96, Math.round(viewW / cellScale));
    simH = Math.max(64, Math.round(viewH / cellScale));

    freeTargets();
    gl.disable(gl.BLEND);
    waveA = createTarget(gl, simW, simH);
    waveB = createTarget(gl, simW, simH);
    wakeA = createTarget(gl, simW, simH);
    wakeB = createTarget(gl, simW, simH);
    optics = createMrtTarget(gl, simW, simH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    alive = false;
    hasMoved = false;
    accum = 0;
  }

  function move(x: number, y: number, now: number) {
    if (simW === 0) return;
    const cx = (x / viewW) * simW;
    const cy = (1.0 - y / viewH) * simH;
    ptr.x = cx;
    ptr.y = cy;
    if (!alive || !hasMoved || now - lastMove > 180) {
      prevPtr.x = cx;
      prevPtr.y = cy;
      smoothVel.x = 0;
      smoothVel.y = 0;
    }
    hasMoved = true;
    lastMove = now;
    lastActivity = now;
    alive = true;
    fadeOut = 1.0;
  }

  function press(x: number, y: number, now: number) {
    if (simW === 0) return;
    const cx = (x / viewW) * simW;
    const cy = (1.0 - y / viewH) * simH;
    let pick = 0;
    let oldestAge = -1;
    for (let i = 0; i < MAX_DROPS; i++) {
      if (!drops[i].active) { pick = i; break; }
      if (drops[i].age > oldestAge) { oldestAge = drops[i].age; pick = i; }
    }
    drops[pick].x = cx;
    drops[pick].y = cy;
    drops[pick].age = 0;
    drops[pick].active = true;
    lastActivity = now;
    alive = true;
    fadeOut = 1.0;
  }

  /** Advance one frame. False once the water has settled. */
  function step(now: number, dt: number, scroll: number) {
    if (!alive || !waveA || !waveB || !wakeA || !wakeB || !optics) return false;

    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    const idleMs = now - lastActivity;
    if (idleMs > TUNING.sleepMs) {
      calm();
      return false;
    }

    let extraDamp = 0.0;
    if (idleMs > TUNING.calmStartMs) {
      const t = Math.min(1.0, (idleMs - TUNING.calmStartMs) / (TUNING.sleepMs - TUNING.calmStartMs));
      extraDamp = t * t * 0.05;
      fadeOut = 1.0 - t * t * t;
    } else {
      fadeOut = 1.0;
    }

    accum = Math.min(accum + clampedDt, TUNING.fixedDt * TUNING.maxSubsteps);
    let substeps = Math.floor(accum / TUNING.fixedDt);
    if (substeps < 1) substeps = 1;
    const hDt = Math.min(TUNING.fixedDt, accum / substeps);
    accum = Math.max(0, accum - hDt * substeps);

    const dx = hasMoved ? (ptr.x - prevPtr.x) : 0;
    const dy = hasMoved ? (ptr.y - prevPtr.y) : 0;
    const dist = Math.hypot(dx, dy);
    const speedPxPerSec = (dist / clampedDt) * cellScale;
    const speedNorm = dist < 0.02 ? 0 : Math.min(1.0, Math.pow(speedPxPerSec / 1400, 0.72));
    const dirX = dist > 1e-4 ? dx / dist : 0;
    const dirY = dist > 1e-4 ? dy / dist : 0;

    // Delicate ribbon on slow movement (~16px), bold sculptural swell on fast sweeps (~62px)
    const targetRadPx = dist < 0.02 ? 0 : Math.min(62, 16 + speedNorm * 46);
    const targetRadCells = targetRadPx / cellScale;
    const radLerp = 1.0 - Math.exp(-clampedDt * 20.0);
    smoothRadius += (targetRadCells - smoothRadius) * radLerp;

    // Sharp direction change (whip-snap) detection
    let whipAmp = 0;
    let whipSign = 1;
    const prevSpeed = Math.hypot(smoothVel.x, smoothVel.y);
    if (speedPxPerSec > 230 && prevSpeed > 190 && dist > 0.22) {
      const pDirX = smoothVel.x / prevSpeed;
      const pDirY = smoothVel.y / prevSpeed;
      const dotDir = dirX * pDirX + dirY * pDirY;
      const turn = Math.max(0, 0.5 * (1.0 - dotDir));
      if (turn > 0.11) {
        whipAmp = Math.min(1.0, (turn - 0.11) * 2.4 * Math.min(1.0, speedPxPerSec / 880));
        const cross = pDirX * dirY - pDirY * dirX;
        whipSign = cross >= 0 ? 1 : -1;
      }
    }
    const velLerp = 1.0 - Math.exp(-clampedDt * 11.0);
    smoothVel.x += (dirX * speedPxPerSec - smoothVel.x) * velLerp;
    smoothVel.y += (dirY * speedPxPerSec - smoothVel.y) * velLerp;

    const scrollCells = -(scroll / viewH) * simH;
    const scrollSub = scrollCells / substeps;

    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.viewport(0, 0, simW, simH);

    // Pass 1: Substepped coupled gravity + capillary wave solver
    gl.useProgram(waveProgram);
    const dtScale = hDt / TUNING.fixedDt;
    const cG2 = (TUNING.gravitySpeed * dtScale) * (TUNING.gravitySpeed * dtScale);
    const cC2 = (TUNING.capillarySpeed * dtScale) * (TUNING.capillarySpeed * dtScale);
    const dVG = Math.exp(-TUNING.gravityVelDamp * hDt);
    const dHG = Math.exp(-TUNING.gravityHeightDamp * hDt);
    const dVC = Math.exp(-TUNING.capillaryVelDamp * hDt);
    const dHC = Math.exp(-TUNING.capillaryHeightDamp * hDt);

    gl.uniform2f(wave('u_size'), simW, simH);
    gl.uniform2f(wave('u_invSize'), 1 / simW, 1 / simH);
    gl.uniform1f(wave('u_dt'), hDt);
    gl.uniform1f(wave('u_scroll'), scrollSub);
    gl.uniform1f(wave('u_extraDamp'), extraDamp);
    gl.uniform4f(wave('u_params'), cG2, cC2, TUNING.gravToCapCoupling * dtScale, cellScale);
    gl.uniform4f(wave('u_damps'), dVG, dHG, dVC, dHC);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, wakeA.tex);
    gl.uniform1i(wave('u_wake'), 1);
    gl.uniform1i(wave('u_wave'), 0);

    for (let s = 0; s < substeps; s++) {
      let activeWaveDrops = 0;
      for (let i = 0; i < MAX_DROPS; i++) {
        const dr = drops[i];
        if (!dr.active) continue;
        dr.age += hDt;
        dr.y -= scrollSub;
        if (dr.age > 0.31) {
          dr.active = false;
          continue;
        }
        if (activeWaveDrops < 4) {
          let plungeRebound = 0;
          if (dr.age < 0.088) {
            plungeRebound = -Math.sin((dr.age / 0.088) * Math.PI);
          } else if (dr.age < 0.225) {
            plungeRebound = 1.40 * Math.sin(((dr.age - 0.088) / 0.137) * Math.PI);
          }
          let crownCap = 0;
          if (dr.age > 0.04 && dr.age < 0.27) {
            crownCap = Math.sin(((dr.age - 0.04) / 0.23) * Math.PI);
          }
          const base = activeWaveDrops * 4;
          waveDropUniform[base] = dr.x;
          waveDropUniform[base + 1] = dr.y;
          waveDropUniform[base + 2] = plungeRebound * dtScale;
          waveDropUniform[base + 3] = crownCap * dtScale;
          activeWaveDrops++;
        }
      }

      const t0 = s / substeps;
      const t1 = (s + 1) / substeps;
      gl.bindFramebuffer(gl.FRAMEBUFFER, waveB.fb);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, waveA.tex);

      gl.uniform4f(wave('u_stroke'), prevPtr.x + dx * t0, prevPtr.y + dy * t0, prevPtr.x + dx * t1, prevPtr.y + dy * t1);
      gl.uniform4f(wave('u_moveInfo'), dirX, dirY, smoothRadius, speedNorm * dtScale);
      gl.uniform4f(wave('u_whip'), ptr.x, ptr.y, s === 0 ? whipAmp : 0, whipSign);
      gl.uniform1i(wave('u_dropCount'), activeWaveDrops);
      if (activeWaveDrops > 0) gl.uniform4fv(wave('u_drops'), waveDropUniform);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const tmp: Target = waveA; waveA = waveB; waveB = tmp;
    }

    // Pass 2: Sculptural liquid-glass wake
    let activeWakeDrops = 0;
    for (let i = 0; i < MAX_DROPS && activeWakeDrops < 4; i++) {
      const dr = drops[i];
      if (!dr.active) continue;
      const radialPush = dr.age < 0.165 ? Math.sin((dr.age / 0.165) * Math.PI) : 0;
      const crownGlow = Math.max(0, 1.0 - dr.age / 0.31);
      const base = activeWakeDrops * 4;
      wakeDropUniform[base] = dr.x;
      wakeDropUniform[base + 1] = dr.y;
      wakeDropUniform[base + 2] = radialPush;
      wakeDropUniform[base + 3] = crownGlow;
      activeWakeDrops++;
    }

    const forceMag = Math.min(3.4, speedNorm * 3.0);
    gl.useProgram(wakeProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER, wakeB.fb);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, wakeA.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
    gl.uniform1i(wake('u_wake'), 0);
    gl.uniform1i(wake('u_wave'), 1);
    gl.uniform2f(wake('u_size'), simW, simH);
    gl.uniform2f(wake('u_invSize'), 1 / simW, 1 / simH);
    gl.uniform1f(wake('u_dt'), clampedDt);
    gl.uniform1f(wake('u_time'), (now * 0.001) % 600);
    gl.uniform1f(wake('u_scroll'), scrollCells);
    gl.uniform1f(wake('u_extraDamp'), extraDamp * substeps);
    gl.uniform4f(wake('u_stroke'), prevPtr.x, prevPtr.y, ptr.x, ptr.y);
    gl.uniform4f(wake('u_force'), dirX * forceMag, dirY * forceMag, smoothRadius * 1.18, speedNorm);
    gl.uniform4f(wake('u_whip'), ptr.x, ptr.y, whipAmp, whipSign);
    gl.uniform1i(wake('u_dropCount'), activeWakeDrops);
    if (activeWakeDrops > 0) gl.uniform4fv(wake('u_drops'), wakeDropUniform);
    gl.uniform1f(wake('u_cellScale'), cellScale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    { const tmp: Target = wakeA; wakeA = wakeB; wakeB = tmp; }

    // Pass 3: Single-pass MRT Optics & Hessian pre-pass
    gl.useProgram(opticsProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER, optics.fb);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, wakeA.tex);
    gl.uniform1i(optic('u_wave'), 0);
    gl.uniform1i(optic('u_wake'), 1);
    gl.uniform2f(optic('u_invSize'), 1 / simW, 1 / simH);
    const lightOffX = (-lx / lz) * (TUNING.poolDepthPx / viewW);
    const lightOffY = (-ly / lz) * (TUNING.poolDepthPx / viewH);
    gl.uniform2f(optic('u_lightStepUv'), lightOffX, lightOffY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);

    prevPtr.x = ptr.x;
    prevPtr.y = ptr.y;
    return true;
  }

  function display(sceneTexture: WebGLTexture, dark: boolean) {
    if (!optics || !wakeA) return;
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.useProgram(displayProgram);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, optics.tex0);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, optics.tex1);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, wakeA.tex);

    gl.uniform1i(show('u_scene'), 0);
    gl.uniform1i(show('u_optSurf'), 1);
    gl.uniform1i(show('u_optHess'), 2);
    gl.uniform1i(show('u_wake'), 3);
    gl.uniform2f(show('u_size'), simW, simH);
    gl.uniform2f(show('u_invSize'), 1 / simW, 1 / simH);
    gl.uniform2f(show('u_view'), viewW, viewH);
    gl.uniform1f(show('u_dark'), dark ? 1.0 : 0.0);
    gl.uniform1f(show('u_fade'), fadeOut);
    gl.uniform4f(
      show('u_depthParams'),
      TUNING.poolDepthPx,
      TUNING.waveHeightPx,
      TUNING.normalStrength,
      TUNING.flowRefractPx
    );
    gl.uniform4f(show('u_lightParams'), lx, ly, lz, TUNING.causticScale);

    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);
  }

  /** The programs belong to the scene, which deletes them. */
  function dispose() {
    freeTargets();
    gl.deleteVertexArray(vao);
  }

  return { resize, move, press, step, display, calm, dispose };
}
