/**
 * Custom GLSL Shaders for Premium WebGL Experience
 * Handles dynamic mouse-reactive liquid distortion and noise waves
 */

// Vertex shader for morphing organic blob with noise displacement
export const blobVertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uNoiseScale;
  uniform float uNoiseStrength;
  uniform float uMouseInfluence;
  
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying float vDisplacement;
  
  // Simplex 3D noise
  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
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
    
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
  
  // Fractional Brownian Motion for organic feel
  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    
    for (int i = 0; i < 4; i++) {
      value += amplitude * snoise(p * frequency);
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    return value;
  }
  
  void main() {
    vUv = uv;
    vNormal = normal;
    
    // Calculate base displacement using FBM noise
    vec3 noisePos = position * uNoiseScale + vec3(uTime * 0.3);
    float noise = fbm(noisePos) * uNoiseStrength;
    
    // Add secondary wave pattern
    float wave = sin(position.x * 3.0 + uTime * 0.5) * 
                 cos(position.y * 3.0 + uTime * 0.4) * 
                 sin(position.z * 3.0 + uTime * 0.6) * 0.1;
    
    // Mouse influence - creates magnetic pulling effect
    vec3 mousePos3D = vec3(uMouse.x * 2.0, uMouse.y * 2.0, 0.5);
    float mouseDistance = length(position - mousePos3D);
    float mouseEffect = smoothstep(2.0, 0.0, mouseDistance) * uMouseInfluence;
    
    // Combine all displacement effects
    float totalDisplacement = noise + wave + mouseEffect * 0.3;
    vDisplacement = totalDisplacement;
    
    // Apply displacement along normal
    vec3 newPosition = position + normal * totalDisplacement;
    
    // Add subtle rotation based on time
    float angle = uTime * 0.1;
    mat3 rotationY = mat3(
      cos(angle), 0.0, sin(angle),
      0.0, 1.0, 0.0,
      -sin(angle), 0.0, cos(angle)
    );
    
    newPosition = rotationY * newPosition;
    vPosition = newPosition;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

// Fragment shader for glass-like iridescent material
export const blobFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  uniform float uFresnelPower;
  uniform float uIridescence;
  uniform sampler2D uEnvMap;
  
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying float vDisplacement;
  
  // HSV to RGB conversion for iridescence
  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }
  
  void main() {
    // Calculate view direction
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    
    // Fresnel effect for edge glow
    float fresnel = pow(1.0 - max(dot(viewDirection, vNormal), 0.0), uFresnelPower);
    
    // Iridescence based on view angle and normal
    float iridAngle = dot(viewDirection, vNormal);
    float hue = fract(iridAngle * 0.5 + uTime * 0.05 + vDisplacement * 0.3);
    vec3 iridColor = hsv2rgb(vec3(hue, 0.6, 0.9)) * uIridescence;
    
    // Base color gradient based on position and displacement
    float gradientMix = smoothstep(-1.0, 1.0, vPosition.y + vDisplacement);
    vec3 baseColor = mix(uColor1, uColor2, gradientMix);
    baseColor = mix(baseColor, uColor3, fresnel * 0.5);
    
    // Add displacement-based color variation
    float dispColorMix = smoothstep(-0.3, 0.3, vDisplacement);
    baseColor = mix(baseColor, uColor3, dispColorMix * 0.3);
    
    // Combine all effects
    vec3 finalColor = baseColor + iridColor * fresnel;
    finalColor += fresnel * uColor2 * 0.5; // Edge glow
    
    // Add subtle inner glow
    float innerGlow = smoothstep(0.0, 1.0, 1.0 - fresnel) * 0.1;
    finalColor += uColor1 * innerGlow;
    
    // Output with slight transparency for glass effect
    float alpha = 0.85 + fresnel * 0.15;
    
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

// Custom vignette and film grain fragment shader
export const vignetteFragmentShader = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uVignetteIntensity;
  uniform float uVignetteRoundness;
  uniform float uGrainIntensity;
  uniform float uTime;
  uniform vec2 uResolution;
  
  varying vec2 vUv;
  
  // Film grain noise function
  float random(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
  }
  
  void main() {
    vec4 color = texture2D(tDiffuse, vUv);
    
    // Vignette effect
    vec2 center = vUv - 0.5;
    float dist = length(center * vec2(uVignetteRoundness, 1.0));
    float vignette = smoothstep(0.8, 0.2, dist * uVignetteIntensity);
    
    // Apply vignette
    color.rgb *= vignette;
    
    // Film grain
    float grain = random(vUv + fract(uTime)) * uGrainIntensity;
    color.rgb += grain - uGrainIntensity * 0.5;
    
    // Subtle color aberration at edges
    float aberration = dist * 0.002;
    float r = texture2D(tDiffuse, vUv + vec2(aberration, 0.0)).r;
    float b = texture2D(tDiffuse, vUv - vec2(aberration, 0.0)).b;
    color.r = mix(color.r, r, 0.3);
    color.b = mix(color.b, b, 0.3);
    
    gl_FragColor = color;
  }
`;

export const vignetteVertexShader = /* glsl */ `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Particles vertex shader for ambient floating particles
export const particlesVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  
  attribute float aScale;
  attribute vec3 aRandomness;
  
  varying vec3 vColor;
  
  void main() {
    vec3 pos = position;
    
    // Floating animation
    pos.x += sin(uTime * 0.3 + aRandomness.x * 10.0) * 0.5;
    pos.y += cos(uTime * 0.2 + aRandomness.y * 10.0) * 0.5;
    pos.z += sin(uTime * 0.4 + aRandomness.z * 10.0) * 0.3;
    
    vec4 modelPosition = modelMatrix * vec4(pos, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;
    
    gl_Position = projectedPosition;
    gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -viewPosition.z);
    
    // Color based on position
    vColor = vec3(0.7 + pos.y * 0.1, 0.5 + pos.x * 0.1, 0.9);
  }
`;

export const particlesFragmentShader = /* glsl */ `
  varying vec3 vColor;
  
  void main() {
    // Circular particle with soft edge
    float dist = length(gl_PointCoord - vec2(0.5));
    float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
    
    if (alpha < 0.01) discard;
    
    gl_FragColor = vec4(vColor, alpha * 0.6);
  }
`;
