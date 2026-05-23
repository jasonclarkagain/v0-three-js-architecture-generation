'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowDown, Sparkles, Zap, Globe } from 'lucide-react';

/**
 * Hero section with animated text and scroll indicator
 */
export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -100]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);
  
  const springY = useSpring(y, { stiffness: 100, damping: 30 });
  const springScale = useSpring(scale, { stiffness: 100, damping: 30 });

  return (
    <section
      ref={ref}
      className="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6"
    >
      <motion.div
        style={{ opacity, y: springY, scale: springScale }}
        className="text-center z-10 max-w-4xl mx-auto"
      >
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6"
        >
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">Immersive Experience</span>
        </motion.div>
        
        {/* Main heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance mb-6"
        >
          <span className="text-glow">Code</span>
          <span className="text-muted-foreground"> + </span>
          <span className="text-primary">Art</span>
        </motion.h1>
        
        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty mb-8"
        >
          A premium WebGL experience featuring morphing glass artifacts, 
          real-time shader effects, and cinematic post-processing.
        </motion.p>
        
        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
            Explore Experience
          </button>
          <button className="px-6 py-3 rounded-full border border-border text-foreground font-medium hover:bg-muted transition-colors">
            View Source
          </button>
        </motion.div>
      </motion.div>
      
      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-2 text-muted-foreground"
        >
          <span className="text-sm font-medium">Scroll to explore</span>
          <ArrowDown className="w-5 h-5" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/**
 * Features section with scroll-triggered animations
 */
export function FeaturesSection() {
  const features = [
    {
      icon: Sparkles,
      title: 'Custom GLSL Shaders',
      description: 'Hand-crafted vertex and fragment shaders for liquid distortion and organic morphing effects.',
    },
    {
      icon: Zap,
      title: '60 FPS Performance',
      description: 'Optimized with instanced meshes, DPR capping, and efficient memory management.',
    },
    {
      icon: Globe,
      title: 'Premium PBR Materials',
      description: 'Physical-based rendering with transmission, iridescence, and HDR reflections.',
    },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 py-24">
      <div className="max-w-6xl mx-auto w-full z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4">
            Technical Excellence
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto text-pretty">
            Built with modern WebGL techniques for stunning visuals and silky-smooth performance.
          </p>
        </motion.div>
        
        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border hover:border-primary/30 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Showcase section for the artifact
 */
export function ShowcaseSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 py-24">
      <div className="max-w-4xl mx-auto w-full z-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1 }}
        >
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight mb-6 text-glow">
            The Artifact
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto text-pretty mb-8">
            Move your cursor to interact with the morphing glass structure. 
            Scroll to transform the scene and unlock new perspectives.
          </p>
          
          {/* Tech stack badges */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {['Three.js', 'React Three Fiber', 'GLSL', 'Post-Processing', 'GSAP'].map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 text-sm rounded-full bg-muted/50 text-muted-foreground border border-border"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/**
 * Footer section
 */
export function FooterSection() {
  return (
    <footer className="relative py-12 px-4 sm:px-6 z-10">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground">WebGL Experience</span>
          <span>•</span>
          <span>Built with R3F</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-foreground transition-colors">GitHub</a>
          <a href="#" className="hover:text-foreground transition-colors">Twitter</a>
          <a href="#" className="hover:text-foreground transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  );
}
