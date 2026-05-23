'use client';

import dynamic from 'next/dynamic';
import {
  HeroSection,
  FeaturesSection,
  ShowcaseSection,
  FooterSection,
} from '@/components/sections/landing-sections';

// Dynamic import for WebGL to avoid SSR issues
const WebGLExperience = dynamic(
  () => import('@/components/webgl/webgl-experience').then((mod) => mod.WebGLExperience),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading experience...</p>
        </div>
      </div>
    ),
  }
);

/**
 * Main landing page component
 * Combines WebGL 3D experience with scrollable content sections
 */
export default function LandingPage() {
  return (
    <main className="relative">
      {/* Fixed WebGL background */}
      <WebGLExperience />
      
      {/* Scrollable content overlay */}
      <div className="relative z-10">
        <HeroSection />
        <FeaturesSection />
        <ShowcaseSection />
        <FooterSection />
      </div>
    </main>
  );
}
