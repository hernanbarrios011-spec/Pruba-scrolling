/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useScroll, useSpring } from 'motion/react';
import { ChevronDown, MousePointer2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Using a high-quality abstract nature video for the demo
const VIDEO_URL = "/mi_video.mp4";

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // For the progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;

    if (!video || !container) return;

    const initAnimation = () => {
      if (!video.duration) return;
      
      setIsReady(true);
      setError(null);
      const duration = video.duration;

      // Reset total scroll triggers
      ScrollTrigger.getAll().forEach(t => t.kill());

      // Scroll-based video control + Pinning
      gsap.to(video, {
        currentTime: duration,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.8, // Aumentado para filtrar micro-tirones del ratón
          pin: ".video-container",
          anticipatePin: 1,
          invalidateOnRefresh: true,
          fastScrollEnd: true, // Optimización para scrolls rápidos
        }
      });

      // Captions synchronization
      const captionsData = [
        { start: "10%", end: "25%", id: "cap1" },
        { start: "40%", end: "55%", id: "cap2" },
        { start: "70%", end: "85%", id: "cap3" },
      ];

      captionsData.forEach(cap => {
        gsap.fromTo(`#${cap.id}`, 
          { opacity: 0, y: 50 },
          { 
            opacity: 1, 
            y: 0, 
            ease: "power2.out",
            scrollTrigger: {
              trigger: container,
              start: `${cap.start} top`,
              end: `${cap.end} top`,
              scrub: true,
              toggleActions: "play reverse play reverse"
            }
          }
        );
      });
    };

    // If metadata is already loaded, init immediately
    if (video.readyState >= 1) {
      initAnimation();
    }

    const onLoadedMetadata = () => {
      initAnimation();
    };

    const onError = () => {
      setError("Error de video: Por favor asegúrate de que el archivo 'mi_video.mp4' no esté vacío y sea un video válido.");
      setIsReady(false);
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('error', onError);
    
    // Check periodically if duration is available (some browsers are picky)
    const checkDuration = setInterval(() => {
      if (video.duration && !isReady) {
        initAnimation();
        clearInterval(checkDuration);
      }
    }, 500);

    return () => {
      clearInterval(checkDuration);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('error', onError);
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [isReady]);

  return (
    <div className="scrollytelling-container bg-black">
      {/* Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-white/30 origin-left z-50 px-1"
        style={{ scaleX }}
      />

      {/* Hero / Intro section */}
      <section className="h-screen flex flex-col items-center justify-center relative z-20 text-center px-4">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl md:text-8xl font-display font-bold tracking-tight mb-4"
        >
          JOURNEY <br /> THROUGH <span className="text-white/50 italic">TIME</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-sm uppercase tracking-[0.3em] font-medium"
        >
          An immersive scrollytelling experience
        </motion.p>
        
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 flex flex-col items-center gap-2 opacity-40"
        >
          <span className="text-[10px] uppercase tracking-widest">Scroll to explore</span>
          <ChevronDown size={20} />
        </motion.div>
      </section>

      {/* Scrolling Video Section */}
      <div ref={containerRef} className="h-[600vh] relative">
        <div className="video-container">
          <div className="vignette" />
          {error && (
            <div className="absolute inset-0 flex items-center justify-center z-50 p-4 text-center">
              <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-2xl max-w-sm">
                <p className="text-red-400 text-sm font-medium mb-2">Error de Video</p>
                <p className="text-white/70 text-xs leading-relaxed">{error}</p>
              </div>
            </div>
          )}
          <video
            ref={videoRef}
            src={VIDEO_URL}
            muted
            playsInline
            preload="auto"
            className="opacity-80 scale-105"
          />
        </div>

        {/* Floating Captions */}
        <div id="cap1" className="caption-card top-[30%]">
          <h2 className="text-3xl font-display font-medium mb-4">The Convergence</h2>
          <p className="text-white/60 leading-relaxed">
            As history unfolds through motion, witness the delicate balance between 
            natural light and architectural form. Every frame tells a thousand souls' stories.
          </p>
        </div>

        <div id="cap2" className="caption-card top-[30%]">
          <h2 className="text-3xl font-display font-medium mb-4">Fluid Motion</h2>
          <p className="text-white/60 leading-relaxed">
            Physics and aesthetics collide. The way shadows dance across surfaces 
            defines the mood of the era we navigate.
          </p>
        </div>

        <div id="cap3" className="caption-card top-[30%]">
          <h2 className="text-3xl font-display font-medium mb-4">Eternal Echoes</h2>
          <p className="text-white/60 leading-relaxed">
            We leave behind footprints in the digital ether, moving forward but 
            always anchored to the beauty of the beginning.
          </p>
        </div>
      </div>

      {/* Conclusion section */}
      <section className="h-screen flex flex-col items-center justify-center bg-black relative z-20 text-center px-4">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="w-16 h-16 border border-white/20 rounded-full flex items-center justify-center mx-auto mb-8"
          >
            <MousePointer2 size={24} className="text-white/40" />
          </motion.div>
          <h3 className="text-3xl font-display mb-4">Built with Precision</h3>
          <p className="text-white/50 mb-8 leading-relaxed">
            This experience leverages the power of GSAP ScrollTrigger to bridge 
            the gap between video playback and user interaction.
          </p>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-8 py-3 border border-white/20 text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 rounded-full"
          >
            Replay Story
          </button>
        </div>
        
        <footer className="absolute bottom-10 text-[10px] uppercase tracking-widest text-white/20">
          © 2026 AI Studio • Scrollytelling Guide
        </footer>
      </section>
    </div>
  );
}

