'use client';

import { useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';

interface SmoothScrollState {
  current: number;
  target: number;
  limit: number;
  ease: number;
}

/**
 * Custom hook for smooth kinetic scrolling with lerp interpolation
 * Maps scroll position to camera/scene transformations
 */
export function useSmoothScroll(ease: number = 0.075) {
  const scrollState = useRef<SmoothScrollState>({
    current: 0,
    target: 0,
    limit: 0,
    ease,
  });

  const rafId = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Linear interpolation function
  const lerp = useCallback((start: number, end: number, factor: number) => {
    return start + (end - start) * factor;
  }, []);

  // Get normalized scroll progress (0-1)
  const getProgress = useCallback(() => {
    const { current, limit } = scrollState.current;
    if (limit === 0) return 0;
    return Math.min(Math.max(current / limit, 0), 1);
  }, []);

  // Get scroll velocity for motion effects
  const getVelocity = useCallback(() => {
    const { current, target } = scrollState.current;
    return target - current;
  }, []);

  // Scroll to specific position
  const scrollTo = useCallback((position: number, duration: number = 1) => {
    gsap.to(scrollState.current, {
      target: position,
      duration,
      ease: 'power3.out',
    });
  }, []);

  // Scroll to specific progress (0-1)
  const scrollToProgress = useCallback((progress: number, duration: number = 1) => {
    const targetPosition = scrollState.current.limit * progress;
    scrollTo(targetPosition, duration);
  }, [scrollTo]);

  // Animation loop with lerp
  const animate = useCallback(() => {
    const state = scrollState.current;
    
    // Lerp current towards target
    state.current = lerp(state.current, state.target, state.ease);
    
    // Clamp values
    state.current = Math.max(0, Math.min(state.current, state.limit));
    
    rafId.current = requestAnimationFrame(animate);
  }, [lerp]);

  // Handle scroll input
  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      scrollState.current.target = containerRef.current.scrollTop;
    } else {
      scrollState.current.target = window.scrollY;
    }
  }, []);

  // Handle wheel for smooth virtual scroll
  const handleWheel = useCallback((e: WheelEvent) => {
    // Allow native scroll, just track it
    scrollState.current.target = Math.max(
      0,
      Math.min(
        scrollState.current.target + e.deltaY,
        scrollState.current.limit
      )
    );
  }, []);

  // Update scroll limit on resize
  const updateLimit = useCallback(() => {
    if (containerRef.current) {
      scrollState.current.limit = 
        containerRef.current.scrollHeight - containerRef.current.clientHeight;
    } else {
      scrollState.current.limit = 
        document.documentElement.scrollHeight - window.innerHeight;
    }
  }, []);

  // Initialize scroll tracking
  useEffect(() => {
    updateLimit();
    animate();

    // Event listeners
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateLimit);
    
    // Cleanup
    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateLimit);
    };
  }, [animate, handleScroll, updateLimit]);

  return {
    scrollState,
    containerRef,
    getProgress,
    getVelocity,
    scrollTo,
    scrollToProgress,
    updateLimit,
  };
}

/**
 * Hook for mapping scroll progress to 3D transformations
 */
export function useScrollAnimation() {
  const { scrollState, getProgress, getVelocity } = useSmoothScroll();

  // Map progress to camera position
  const getCameraPosition = useCallback((
    startPos: [number, number, number],
    endPos: [number, number, number]
  ): [number, number, number] => {
    const progress = getProgress();
    return [
      lerp(startPos[0], endPos[0], progress),
      lerp(startPos[1], endPos[1], progress),
      lerp(startPos[2], endPos[2], progress),
    ];
  }, [getProgress]);

  // Map progress to rotation
  const getCameraRotation = useCallback((
    startRot: [number, number, number],
    endRot: [number, number, number]
  ): [number, number, number] => {
    const progress = getProgress();
    return [
      lerp(startRot[0], endRot[0], progress),
      lerp(startRot[1], endRot[1], progress),
      lerp(startRot[2], endRot[2], progress),
    ];
  }, [getProgress]);

  // Map progress to focal length
  const getFocalLength = useCallback((start: number, end: number): number => {
    return lerp(start, end, getProgress());
  }, [getProgress]);

  return {
    scrollState,
    getProgress,
    getVelocity,
    getCameraPosition,
    getCameraRotation,
    getFocalLength,
  };
}

function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}
