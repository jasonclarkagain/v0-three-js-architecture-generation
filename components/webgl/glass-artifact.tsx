'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { blobVertexShader, blobFragmentShader } from '@/lib/webgl/shaders';

interface GlassArtifactProps {
  mouse: THREE.Vector2;
  scroll: number;
}

/**
 * High-fidelity morphing organic glass artifact
 * Features: BufferGeometry, custom shaders, PBR-like appearance, mouse reactivity
 */
export function GlassArtifact({ mouse, scroll }: GlassArtifactProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  // Create custom shader material with uniforms
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uNoiseScale: { value: 1.2 },
      uNoiseStrength: { value: 0.35 },
      uMouseInfluence: { value: 0.8 },
      uColor1: { value: new THREE.Color('#6366f1') }, // Indigo
      uColor2: { value: new THREE.Color('#06b6d4') }, // Cyan
      uColor3: { value: new THREE.Color('#ec4899') }, // Pink
      uFresnelPower: { value: 2.5 },
      uIridescence: { value: 0.6 },
    }),
    []
  );

  // Animation frame updates
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = time;
      
      // Smooth mouse interpolation
      const targetX = mouse.x;
      const targetY = mouse.y;
      const currentMouse = materialRef.current.uniforms.uMouse.value;
      currentMouse.x += (targetX - currentMouse.x) * 0.05;
      currentMouse.y += (targetY - currentMouse.y) * 0.05;
    }
    
    if (meshRef.current) {
      // Subtle rotation animation
      meshRef.current.rotation.y = time * 0.15 + scroll * Math.PI * 0.5;
      meshRef.current.rotation.x = Math.sin(time * 0.2) * 0.1;
      
      // Scale pulse
      const scale = 1 + Math.sin(time * 0.5) * 0.02;
      meshRef.current.scale.setScalar(scale);
      
      // Position based on scroll
      meshRef.current.position.y = Math.sin(scroll * Math.PI) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <icosahedronGeometry args={[1.5, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={blobVertexShader}
        fragmentShader={blobFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Premium glass sphere with MeshPhysicalMaterial
 * Full PBR with transmission, roughness, clearcoat, iridescence
 */
export function PremiumGlassSphere({ mouse, scroll }: GlassArtifactProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (meshRef.current) {
      // Organic floating motion
      meshRef.current.position.y = Math.sin(time * 0.4) * 0.3;
      meshRef.current.position.x = Math.cos(time * 0.3) * 0.2;
      
      // Mouse-based rotation
      meshRef.current.rotation.x += (mouse.y * 0.5 - meshRef.current.rotation.x) * 0.05;
      meshRef.current.rotation.y += (mouse.x * 0.5 - meshRef.current.rotation.y) * 0.05;
      
      // Scroll-based scale
      const scrollScale = 1 + scroll * 0.3;
      meshRef.current.scale.setScalar(scrollScale);
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <sphereGeometry args={[1.2, 128, 128]} />
      <meshPhysicalMaterial
        transmission={0.9}
        roughness={0.15}
        thickness={1.5}
        clearcoat={1.0}
        clearcoatRoughness={0.1}
        ior={1.5}
        envMapIntensity={1.5}
        iridescence={1}
        iridescenceIOR={1.3}
        iridescenceThicknessRange={[100, 800]}
        color="#ffffff"
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

/**
 * Inner core geometry for added visual depth
 */
export function InnerCore({ mouse }: { mouse: THREE.Vector2 }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (meshRef.current) {
      // Counter-rotation for visual interest
      meshRef.current.rotation.x = time * 0.3;
      meshRef.current.rotation.y = time * -0.4;
      meshRef.current.rotation.z = Math.sin(time * 0.2) * 0.5;
      
      // Mouse influence
      meshRef.current.position.x = mouse.x * 0.3;
      meshRef.current.position.y = mouse.y * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} scale={0.6}>
      <octahedronGeometry args={[0.8, 2]} />
      <meshPhysicalMaterial
        color="#6366f1"
        metalness={0.9}
        roughness={0.1}
        emissive="#6366f1"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

/**
 * Ambient floating particles using instanced mesh for performance
 */
export function AmbientParticles({ count = 200 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Generate particle positions
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      temp.push({
        position: new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        ),
        scale: 0.02 + Math.random() * 0.04,
        speed: 0.5 + Math.random() * 0.5,
        offset: Math.random() * Math.PI * 2,
      });
    }
    return temp;
  }, [count]);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    particles.forEach((particle, i) => {
      const { position, scale, speed, offset } = particle;
      
      dummy.position.set(
        position.x + Math.sin(time * speed + offset) * 0.5,
        position.y + Math.cos(time * speed + offset) * 0.5,
        position.z + Math.sin(time * speed * 0.5 + offset) * 0.3
      );
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      
      meshRef.current?.setMatrixAt(i, dummy.matrix);
    });
    
    if (meshRef.current) {
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial
        color="#a5b4fc"
        transparent
        opacity={0.6}
      />
    </instancedMesh>
  );
}

/**
 * Orbital ring for added visual complexity
 */
export function OrbitalRing({ radius = 2.5, mouse }: { radius?: number; mouse: THREE.Vector2 }) {
  const ringRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI * 0.4 + mouse.y * 0.2;
      ringRef.current.rotation.z = time * 0.2;
      ringRef.current.rotation.y = mouse.x * 0.2;
    }
  });

  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[radius, 0.02, 16, 100]} />
      <meshPhysicalMaterial
        color="#06b6d4"
        metalness={0.9}
        roughness={0.1}
        emissive="#06b6d4"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}
