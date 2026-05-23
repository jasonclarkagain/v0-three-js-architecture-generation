'use client';

import { useRef, useEffect, useState, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, PerspectiveCamera, Float, Preload } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  scrollProgress: number;
  mousePosition: THREE.Vector2;
}

/**
 * Premium glass sphere - clean and elegant
 */
function GlassSphere({ mouse, scroll }: { mouse: THREE.Vector2; scroll: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (meshRef.current) {
      // Smooth rotation
      meshRef.current.rotation.y = time * 0.1 + mouse.x * 0.3;
      meshRef.current.rotation.x = Math.sin(time * 0.15) * 0.1 + mouse.y * 0.2;
      
      // Subtle scale based on scroll
      const scale = 1 + scroll * 0.2;
      meshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.2, 64, 64]} />
      <meshPhysicalMaterial
        transmission={0.95}
        roughness={0.05}
        thickness={2}
        clearcoat={1.0}
        clearcoatRoughness={0.1}
        ior={1.5}
        envMapIntensity={1}
        iridescence={0.3}
        iridescenceIOR={1.3}
        iridescenceThicknessRange={[100, 400]}
        color="#ffffff"
      />
    </mesh>
  );
}

/**
 * Inner geometric core
 */
function InnerCore({ mouse }: { mouse: THREE.Vector2 }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (meshRef.current) {
      meshRef.current.rotation.x = time * 0.2;
      meshRef.current.rotation.y = time * 0.3;
      meshRef.current.position.x = mouse.x * 0.1;
      meshRef.current.position.y = mouse.y * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} scale={0.5}>
      <octahedronGeometry args={[0.6, 1]} />
      <meshStandardMaterial
        color="#6366f1"
        metalness={0.8}
        roughness={0.2}
        emissive="#6366f1"
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}

/**
 * Orbital ring
 */
function OrbitalRing({ radius = 2, mouse }: { radius?: number; mouse: THREE.Vector2 }) {
  const ringRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI * 0.4 + mouse.y * 0.1;
      ringRef.current.rotation.z = time * 0.15;
    }
  });

  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[radius, 0.015, 16, 100]} />
      <meshStandardMaterial
        color="#06b6d4"
        metalness={0.9}
        roughness={0.1}
        emissive="#06b6d4"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

/**
 * Main 3D Scene - clean and simple
 */
function Scene({ scrollProgress, mousePosition }: SceneProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  
  // Smooth camera movement based on scroll
  useFrame(() => {
    const targetZ = 5 - scrollProgress * 1.5;
    const targetY = scrollProgress * 0.8;
    
    camera.position.z += (targetZ - camera.position.z) * 0.03;
    camera.position.y += (targetY - camera.position.y) * 0.03;
    camera.position.x += (mousePosition.x * 0.3 - camera.position.x) * 0.02;
    
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />
      
      {/* Simple lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <pointLight position={[-3, 3, -3]} intensity={0.3} color="#6366f1" />
      <pointLight position={[3, -3, 3]} intensity={0.3} color="#06b6d4" />
      
      {/* Environment for reflections */}
      <Environment preset="city" background={false} />
      
      {/* Main scene group */}
      <group ref={groupRef}>
        <Float speed={1} rotationIntensity={0.1} floatIntensity={0.2}>
          <GlassSphere mouse={mousePosition} scroll={scrollProgress} />
          <InnerCore mouse={mousePosition} />
        </Float>
        
        <OrbitalRing radius={1.8} mouse={mousePosition} />
        <OrbitalRing radius={2.2} mouse={mousePosition} />
      </group>
      
      <Preload all />
    </>
  );
}

/**
 * Main WebGL Experience - simplified
 */
export function WebGLExperience() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mousePosition, setMousePosition] = useState(new THREE.Vector2(0, 0));
  
  // Smooth scroll tracking
  useEffect(() => {
    let currentScroll = 0;
    let targetScroll = 0;
    let rafId: number;
    
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      targetScroll = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
    };
    
    const animate = () => {
      currentScroll += (targetScroll - currentScroll) * 0.05;
      setScrollProgress(currentScroll);
      rafId = requestAnimationFrame(animate);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    animate();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);
  
  // Mouse tracking
  useEffect(() => {
    let currentMouse = new THREE.Vector2(0, 0);
    let targetMouse = new THREE.Vector2(0, 0);
    let rafId: number;
    
    const handleMouseMove = (e: MouseEvent) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    
    const animate = () => {
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.08;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.08;
      setMousePosition(currentMouse.clone());
      rafId = requestAnimationFrame(animate);
    };
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    animate();
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);
  
  const dpr = useMemo(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(window.devicePixelRatio, 2);
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full" style={{ zIndex: 0 }}>
      <Canvas
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
          alpha: true,
        }}
        dpr={dpr}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
      >
        <color attach="background" args={['#030712']} />
        <Suspense fallback={null}>
          <Scene scrollProgress={scrollProgress} mousePosition={mousePosition} />
        </Suspense>
      </Canvas>
    </div>
  );
}
