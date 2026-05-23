'use client';

import { useRef, useEffect, useState, useMemo, useCallback, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, PerspectiveCamera, Stars, Float, Preload } from '@react-three/drei';
import * as THREE from 'three';
import {
  GlassArtifact,
  PremiumGlassSphere,
  InnerCore,
  AmbientParticles,
  OrbitalRing,
} from './glass-artifact';
import { PostProcessing, MobilePostProcessing } from './post-processing';

interface SceneProps {
  scrollProgress: number;
  mousePosition: THREE.Vector2;
  mouseVelocity: number;
  isMobile: boolean;
}

/**
 * Main 3D Scene component
 * Handles camera animations, lighting, and scene composition
 */
function Scene({ scrollProgress, mousePosition, mouseVelocity, isMobile }: SceneProps) {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  
  // Camera animation based on scroll
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Smooth camera movement
    const targetZ = 5 - scrollProgress * 2;
    const targetY = scrollProgress * 1.5;
    const targetX = Math.sin(scrollProgress * Math.PI) * 1.5;
    
    camera.position.z += (targetZ - camera.position.z) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.x += (targetX - camera.position.x) * 0.05;
    
    // Mouse influence on camera
    camera.position.x += (mousePosition.x * 0.5 - camera.position.x) * 0.02;
    camera.position.y += (mousePosition.y * 0.3 - camera.position.y) * 0.02;
    
    // Look at center
    camera.lookAt(0, 0, 0);
    
    // Subtle scene rotation
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.05 + mousePosition.x * 0.1;
    }
  });

  return (
    <>
      {/* Camera setup */}
      <PerspectiveCamera
        makeDefault
        position={[0, 0, 5]}
        fov={50}
        near={0.1}
        far={100}
      />
      
      {/* Ambient lighting */}
      <ambientLight intensity={0.2} />
      
      {/* Key lights */}
      <directionalLight
        position={[10, 10, 5]}
        intensity={1}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      
      {/* Accent lights */}
      <pointLight position={[-5, 5, -5]} intensity={0.5} color="#6366f1" />
      <pointLight position={[5, -5, 5]} intensity={0.5} color="#06b6d4" />
      <pointLight position={[0, 5, 0]} intensity={0.3} color="#ec4899" />
      
      {/* Environment for reflections - using preset */}
      <Environment preset="night" background={false} />
      
      {/* Background stars */}
      <Stars
        radius={50}
        depth={50}
        count={isMobile ? 2000 : 5000}
        factor={4}
        saturation={0}
        fade
        speed={0.5}
      />
      
      {/* Main scene group */}
      <group ref={groupRef}>
        {/* Hero glass artifact with custom shader */}
        <Float
          speed={1.5}
          rotationIntensity={0.2}
          floatIntensity={0.3}
          floatingRange={[-0.1, 0.1]}
        >
          <GlassArtifact mouse={mousePosition} scroll={scrollProgress} />
        </Float>
        
        {/* Premium glass sphere overlay */}
        <PremiumGlassSphere mouse={mousePosition} scroll={scrollProgress} />
        
        {/* Inner geometric core */}
        <InnerCore mouse={mousePosition} />
        
        {/* Orbital rings */}
        <OrbitalRing radius={2.2} mouse={mousePosition} />
        <OrbitalRing radius={2.8} mouse={mousePosition} />
        
        {/* Ambient floating particles */}
        <AmbientParticles count={isMobile ? 100 : 200} />
      </group>
      
      {/* Post-processing pipeline */}
      {isMobile ? (
        <MobilePostProcessing />
      ) : (
        <PostProcessing
          bloomStrength={0.4}
          bloomRadius={0.85}
          bloomThreshold={0.6}
          vignetteIntensity={0.35}
          grainIntensity={0.08}
        />
      )}
      
      {/* Preload assets */}
      <Preload all />
    </>
  );
}

/**
 * Loading fallback for Suspense
 */
function Loader() {
  return null;
}

/**
 * Main WebGL Experience component
 * Handles canvas setup, resize, DPR capping, and performance optimization
 */
export function WebGLExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mousePosition, setMousePosition] = useState(new THREE.Vector2(0, 0));
  const [mouseVelocity, setMouseVelocity] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  
  const lastMousePosition = useRef(new THREE.Vector2(0, 0));
  const rafId = useRef<number | null>(null);
  
  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Smooth scroll tracking
  useEffect(() => {
    let currentScroll = 0;
    let targetScroll = 0;
    
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      targetScroll = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
    };
    
    const animate = () => {
      // Lerp scroll
      currentScroll += (targetScroll - currentScroll) * 0.075;
      setScrollProgress(currentScroll);
      rafId.current = requestAnimationFrame(animate);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    animate();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);
  
  // Mouse tracking with velocity
  useEffect(() => {
    let currentMouse = new THREE.Vector2(0, 0);
    let targetMouse = new THREE.Vector2(0, 0);
    
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1 to 1
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        targetMouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
      }
    };
    
    const animate = () => {
      // Lerp mouse position
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.1;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.1;
      
      // Calculate velocity
      const velocity = currentMouse.distanceTo(lastMousePosition.current);
      setMouseVelocity(velocity);
      lastMousePosition.current.copy(currentMouse);
      
      setMousePosition(currentMouse.clone());
      requestAnimationFrame(animate);
    };
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    animate();
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);
  
  // DPR capping for performance (max 2)
  const dpr = useMemo(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(window.devicePixelRatio, 2);
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full"
      style={{ zIndex: 0 }}
    >
      <Canvas
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
          alpha: true,
        }}
        dpr={dpr}
        shadows="soft"
        onCreated={({ gl }) => {
          // Force color management settings
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <Suspense fallback={<Loader />}>
          <Scene
            scrollProgress={scrollProgress}
            mousePosition={mousePosition}
            mouseVelocity={mouseVelocity}
            isMobile={isMobile}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
