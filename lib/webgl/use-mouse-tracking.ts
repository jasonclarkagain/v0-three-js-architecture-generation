'use client';

import { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';

interface MouseState {
  current: THREE.Vector2;
  target: THREE.Vector2;
  normalized: THREE.Vector2;
  velocity: THREE.Vector2;
  isMoving: boolean;
}

/**
 * Hook for tracking mouse position with smooth interpolation
 * Converts to NDC (Normalized Device Coordinates) for raycasting
 */
export function useMouseTracking(ease: number = 0.1) {
  const mouseState = useRef<MouseState>({
    current: new THREE.Vector2(0, 0),
    target: new THREE.Vector2(0, 0),
    normalized: new THREE.Vector2(0, 0),
    velocity: new THREE.Vector2(0, 0),
    isMoving: false,
  });

  const rafId = useRef<number | null>(null);
  const lastMoveTime = useRef<number>(0);
  const idleTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Linear interpolation for vectors
  const lerpVector = useCallback((
    current: THREE.Vector2,
    target: THREE.Vector2,
    factor: number
  ) => {
    current.x += (target.x - current.x) * factor;
    current.y += (target.y - current.y) * factor;
  }, []);

  // Convert screen coordinates to NDC (-1 to 1)
  const toNDC = useCallback((x: number, y: number): THREE.Vector2 => {
    return new THREE.Vector2(
      (x / window.innerWidth) * 2 - 1,
      -(y / window.innerHeight) * 2 + 1
    );
  }, []);

  // Animation loop
  const animate = useCallback(() => {
    const state = mouseState.current;
    const prevX = state.current.x;
    const prevY = state.current.y;

    // Lerp current towards target
    lerpVector(state.current, state.target, ease);

    // Calculate velocity
    state.velocity.x = state.current.x - prevX;
    state.velocity.y = state.current.y - prevY;

    // Update normalized coordinates
    state.normalized.copy(toNDC(state.current.x, state.current.y));

    rafId.current = requestAnimationFrame(animate);
  }, [ease, lerpVector, toNDC]);

  // Mouse move handler
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const state = mouseState.current;
    state.target.set(e.clientX, e.clientY);
    state.isMoving = true;
    lastMoveTime.current = performance.now();

    // Set idle state after movement stops
    if (idleTimeout.current) {
      clearTimeout(idleTimeout.current);
    }
    idleTimeout.current = setTimeout(() => {
      state.isMoving = false;
    }, 100);
  }, []);

  // Touch move handler for mobile
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const state = mouseState.current;
      state.target.set(touch.clientX, touch.clientY);
      state.isMoving = true;
    }
  }, []);

  // Get smooth mouse position
  const getPosition = useCallback((): THREE.Vector2 => {
    return mouseState.current.current.clone();
  }, []);

  // Get NDC coordinates for raycasting
  const getNDC = useCallback((): THREE.Vector2 => {
    return mouseState.current.normalized.clone();
  }, []);

  // Get velocity
  const getVelocity = useCallback((): THREE.Vector2 => {
    return mouseState.current.velocity.clone();
  }, []);

  // Get movement state
  const isMoving = useCallback((): boolean => {
    return mouseState.current.isMoving;
  }, []);

  // Initialize
  useEffect(() => {
    // Set initial position to center
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    mouseState.current.current.set(centerX, centerY);
    mouseState.current.target.set(centerX, centerY);

    animate();

    // Event listeners
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
      if (idleTimeout.current) {
        clearTimeout(idleTimeout.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [animate, handleMouseMove, handleTouchMove]);

  return {
    mouseState,
    getPosition,
    getNDC,
    getVelocity,
    isMoving,
  };
}

/**
 * Hook for raycasting with mouse position
 */
export function useMouseRaycaster() {
  const raycaster = useRef(new THREE.Raycaster());
  const { getNDC } = useMouseTracking();

  // Update raycaster with current mouse position and camera
  const updateRaycaster = useCallback((camera: THREE.Camera) => {
    const ndc = getNDC();
    raycaster.current.setFromCamera(ndc, camera);
  }, [getNDC]);

  // Check intersections with objects
  const checkIntersections = useCallback((
    objects: THREE.Object3D[],
    camera: THREE.Camera
  ): THREE.Intersection[] => {
    updateRaycaster(camera);
    return raycaster.current.intersectObjects(objects, true);
  }, [updateRaycaster]);

  // Get point on plane at mouse position
  const getPointOnPlane = useCallback((
    camera: THREE.Camera,
    planeNormal: THREE.Vector3 = new THREE.Vector3(0, 0, 1),
    planeConstant: number = 0
  ): THREE.Vector3 | null => {
    updateRaycaster(camera);
    const plane = new THREE.Plane(planeNormal, planeConstant);
    const point = new THREE.Vector3();
    raycaster.current.ray.intersectPlane(plane, point);
    return point;
  }, [updateRaycaster]);

  return {
    raycaster: raycaster.current,
    updateRaycaster,
    checkIntersections,
    getPointOnPlane,
  };
}
