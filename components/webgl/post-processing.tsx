'use client';

import { useRef, useMemo, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useThree, useFrame, extend } from '@react-three/fiber';
import {
  EffectComposer,
  Bloom,
  Vignette,
  ChromaticAberration,
  Noise,
  ToneMapping,
} from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';

interface PostProcessingProps {
  bloomStrength?: number;
  bloomRadius?: number;
  bloomThreshold?: number;
  vignetteIntensity?: number;
  grainIntensity?: number;
  chromaticAberration?: number;
}

/**
 * Premium post-processing pipeline
 * - UnrealBloomPass equivalent (Bloom)
 * - Vignette for cinematic look
 * - Film grain for texture
 * - Chromatic aberration for depth
 * - ACES Filmic tone mapping
 */
export function PostProcessing({
  bloomStrength = 0.4,
  bloomRadius = 0.85,
  bloomThreshold = 0.6,
  vignetteIntensity = 0.35,
  grainIntensity = 0.08,
  chromaticAberration = 0.001,
}: PostProcessingProps) {
  return (
    <EffectComposer multisampling={8}>
      {/* Bloom for glow effects */}
      <Bloom
        intensity={bloomStrength}
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={bloomRadius}
        mipmapBlur
      />
      
      {/* Chromatic aberration for depth */}
      <ChromaticAberration
        offset={new THREE.Vector2(chromaticAberration, chromaticAberration)}
        blendFunction={BlendFunction.NORMAL}
        radialModulation={true}
        modulationOffset={0.5}
      />
      
      {/* Film grain for texture */}
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={grainIntensity}
      />
      
      {/* Vignette for cinematic look */}
      <Vignette
        offset={0.3}
        darkness={vignetteIntensity}
        blendFunction={BlendFunction.NORMAL}
      />
      
      {/* ACES Filmic tone mapping */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

/**
 * Dynamic post-processing with scroll-based adjustments
 */
export function DynamicPostProcessing({
  scroll = 0,
  mouseVelocity = 0,
}: {
  scroll?: number;
  mouseVelocity?: number;
}) {
  // Adjust effects based on scroll and mouse velocity
  const bloomIntensity = 0.3 + scroll * 0.3 + mouseVelocity * 0.1;
  const vignetteStrength = 0.3 + scroll * 0.2;
  const chromaticStrength = 0.0005 + mouseVelocity * 0.002;

  return (
    <EffectComposer multisampling={8}>
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={0.5}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      
      <ChromaticAberration
        offset={new THREE.Vector2(chromaticStrength, chromaticStrength)}
        blendFunction={BlendFunction.NORMAL}
        radialModulation={true}
        modulationOffset={0.3}
      />
      
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={0.06}
      />
      
      <Vignette
        offset={0.2}
        darkness={vignetteStrength}
        blendFunction={BlendFunction.NORMAL}
      />
      
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

/**
 * Minimal post-processing for mobile performance
 */
export function MobilePostProcessing() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom
        intensity={0.25}
        luminanceThreshold={0.7}
        luminanceSmoothing={0.5}
        mipmapBlur
      />
      
      <Vignette
        offset={0.3}
        darkness={0.25}
        blendFunction={BlendFunction.NORMAL}
      />
      
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
