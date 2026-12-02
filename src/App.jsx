import React, { useState, useEffect, useCallback, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import HeroThree from './components/HeroThree';
import CylinderGallery from './components/CylinderGallery';
import { StorySection, MenuAndContactSections } from './components/Sections';
import DishModal from './components/DishModal';
import ReserveModal from './components/ReserveModal';
import { RESTAURANT_ITEMS } from './data/restaurantItems';

gsap.registerPlugin(ScrollTrigger);

const THEME_ORDER = ['bistro', 'sky', 'midnight'];
const SECTION_IDS = ['hero', 'story', 'gallery', 'menu', 'contact'];

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedDish, setSelectedDish] = useState(null);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [reserveDish, setReserveDish] = useState(null);
  const [theme, setTheme] = useState('bistro');
  const lenisRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Lenis Smooth Scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis scroll while modal is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (selectedDish || reserveOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [selectedDish, reserveOpen]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.05 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavigate = useCallback((sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el && lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.3 });
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleOpenReserve = (dish = null) => {
    setReserveDish(dish);
    setReserveOpen(true);
  };

  const handleCycleTheme = () => {
    setTheme((prev) => {
      const idx = THEME_ORDER.indexOf(prev);
      return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    });
  };

  return (
    <div className="app-shell">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenReserve={() => handleOpenReserve(null)}
        theme={theme}
        onCycleTheme={handleCycleTheme}
      />

      {/* 1. Modern Three.js + GSAP Hero Section */}
      <HeroThree
        theme={theme}
        onExploreGallery={() => handleNavigate('gallery')}
        onOpenReserve={() => handleOpenReserve(null)}
        onInspectFeatured={() => setSelectedDish(RESTAURANT_ITEMS[0])}
      />

      {/* 2. Culinary Story Section */}
      <StorySection
        onOpenReserve={handleOpenReserve}
        onExploreGallery={() => handleNavigate('gallery')}
      />

      {/* 3. Interactive 3D Cylinder Gallery (Scroll-Animated in Middle of Site) */}
      <CylinderGallery
        items={RESTAURANT_ITEMS}
        onSelectDish={(dish) => setSelectedDish(dish)}
      />

      {/* 4. Signature Menu & Contact Sections */}
      <MenuAndContactSections
        items={RESTAURANT_ITEMS}
        onSelectDish={(dish) => setSelectedDish(dish)}
      />

      <DishModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onReserve={(dish) => handleOpenReserve(dish)}
      />

      <ReserveModal
        isOpen={reserveOpen}
        onClose={() => setReserveOpen(false)}
        preselectedDish={reserveDish}
      />
    </div>
  );
}
