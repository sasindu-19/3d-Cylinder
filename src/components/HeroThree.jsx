import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  CalendarCheck,
  Sparkles,
  Award,
  Flame,
  Wine,
  ArrowUpRight,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const THEME_PALETTES = {
  bistro: {
    primary: 0xd97706,
    secondary: 0xf59e0b,
    accent: 0xb45309,
    wave: 0xb45309,
    particle: 0xd97706,
    core: 0xe69f3a,
  },
  sky: {
    primary: 0x0284c7,
    secondary: 0x38bdf8,
    accent: 0x0369a1,
    wave: 0x0ea5e9,
    particle: 0x0284c7,
    core: 0x38bdf8,
  },
  midnight: {
    primary: 0xf59e0b,
    secondary: 0xfbbf24,
    accent: 0xd97706,
    wave: 0xd97706,
    particle: 0xfbbf24,
    core: 0xf59e0b,
  },
};

function createGlowSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function createFloatingCardTexture(src, label) {
  const w = 380;
  const h = 460;
  const r = 28;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const drawRounded = () => {
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(w - r, 0);
    ctx.quadraticCurveTo(w, 0, w, r);
    ctx.lineTo(w, h - r);
    ctx.quadraticCurveTo(w, h, w - r, h);
    ctx.lineTo(r, h);
    ctx.quadraticCurveTo(0, h, 0, h - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
  };

  drawRounded();
  ctx.fillStyle = '#14171f';
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    drawRounded();
    ctx.clip();

    const scale = Math.max(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

    const vig = ctx.createLinearGradient(0, h * 0.52, 0, h);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8,10,14,0.84)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(label, 24, h - 26);

    ctx.restore();

    ctx.save();
    drawRounded();
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    texture.needsUpdate = true;
  };
  img.src = src;

  return texture;
}

export default function HeroThree({ theme, onExploreGallery, onOpenReserve, onInspectFeatured }) {
  const sectionRef = useRef(null);
  const hostRef = useRef(null);
  const paletteRef = useRef(THEME_PALETTES[theme] || THEME_PALETTES.bistro);
  const materialsRef = useRef(null);
  const scrollStateRef = useRef({ progress: 0 });

  useEffect(() => {
    paletteRef.current = THEME_PALETTES[theme] || THEME_PALETTES.bistro;
    if (materialsRef.current) {
      const p = paletteRef.current;
      materialsRef.current.knotMat.color.setHex(p.core);
      materialsRef.current.ringMat1.color.setHex(p.primary);
      materialsRef.current.ringMat2.color.setHex(p.secondary);
      materialsRef.current.waveMat.color.setHex(p.wave);
      materialsRef.current.particleMat.color.setHex(p.particle);
      materialsRef.current.keyLight.color.setHex(p.secondary);
      materialsRef.current.rimLight.color.setHex(p.primary);
    }
  }, [theme]);

  // GSAP Entrance + Scroll-Out Parallax
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.from('.hero-kicker-pill', {
        y: 22,
        opacity: 0,
        duration: 0.75,
      })
        .from(
          '.hero-line-inner',
          {
            yPercent: 115,
            duration: 0.95,
            stagger: 0.11,
          },
          '-=0.45'
        )
        .from(
          '.hero-main-subtitle',
          {
            y: 24,
            opacity: 0,
            duration: 0.8,
          },
          '-=0.55'
        )
        .from(
          '.hero-cta-row > *',
          {
            y: 20,
            opacity: 0,
            duration: 0.65,
            stagger: 0.1,
          },
          '-=0.55'
        )
        .from(
          '.hero-highlight-item',
          {
            y: 16,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
          },
          '-=0.45'
        )
        .from(
          '.hero-floating-spotlight',
          {
            y: 36,
            scale: 0.94,
            opacity: 0,
            duration: 0.85,
          },
          '-=0.65'
        );

      // Scroll-driven exit parallax on the Hero copy & 3D progress
      gsap.to('.hero-copy-col', {
        y: -75,
        opacity: 0.18,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      gsap.to('.hero-floating-spotlight', {
        y: -50,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: '15% top',
          end: '75% top',
          scrub: 0.8,
        },
      });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Three.js Interactive 3D Hero Stage
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const palette = paletteRef.current;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.25, 9.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(palette.secondary, 26, 26);
    keyLight.position.set(4.5, 3.8, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(palette.primary, 18, 22);
    rimLight.position.set(-2.5, -2.5, 3.5);
    scene.add(rimLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
    dirLight.position.set(-3, 5, 6);
    scene.add(dirLight);

    // Main Sculpture Group
    const sculptureGroup = new THREE.Group();
    const updateLayout = () => {
      const w = host.clientWidth;
      if (w < 920) {
        sculptureGroup.position.set(0, 0.4, -1.6);
        sculptureGroup.scale.setScalar(0.72);
      } else {
        sculptureGroup.position.set(2.55, 0.22, 0);
        sculptureGroup.scale.setScalar(0.98);
      }
    };
    updateLayout();
    scene.add(sculptureGroup);

    // Glossy Iridescent Culinary Ribbon Knot
    const knotGeom = new THREE.TorusKnotGeometry(1.05, 0.29, 200, 36, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: palette.core,
      metalness: 0.42,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.65,
      iridescenceIOR: 1.35,
    });
    const knotMesh = new THREE.Mesh(knotGeom, knotMat);
    sculptureGroup.add(knotMesh);

    // Precision Halo Rings
    const ringGeom1 = new THREE.TorusGeometry(2.15, 0.018, 16, 128);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: palette.primary,
      metalness: 0.88,
      roughness: 0.18,
    });
    const ringMesh1 = new THREE.Mesh(ringGeom1, ringMat1);
    ringMesh1.rotation.set(Math.PI / 2.8, 0.35, 0);
    sculptureGroup.add(ringMesh1);

    const ringGeom2 = new THREE.TorusGeometry(2.62, 0.012, 16, 128);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: palette.secondary,
      metalness: 0.82,
      roughness: 0.22,
      transparent: true,
      opacity: 0.72,
    });
    const ringMesh2 = new THREE.Mesh(ringGeom2, ringMat2);
    ringMesh2.rotation.set(-Math.PI / 3.4, -0.42, 0.25);
    sculptureGroup.add(ringMesh2);

    // 3 Floating 3D Dish Showcase Cards orbiting the centerpiece
    const cardGeom = new THREE.PlaneGeometry(0.95, 1.15);
    const floatingSpecs = [
      { src: '/images/dish-steak.jpg', label: 'Dry-Aged Ribeye', radius: 2.35, angle: 0.4, yOff: 0.55 },
      { src: '/images/dish-pasta.jpg', label: 'Truffle Tagliatelle', radius: 2.45, angle: 2.5, yOff: -0.35 },
      { src: '/images/dish-cocktail.jpg', label: 'Smoked Old Fashioned', radius: 2.25, angle: 4.5, yOff: 0.25 },
    ];
    const floatingCards = [];
    const cardTextures = [];

    floatingSpecs.forEach((spec, idx) => {
      const tex = createFloatingCardTexture(spec.src, spec.label);
      cardTextures.push(tex);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.05,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(cardGeom, mat);
      mesh.userData = { ...spec, phase: idx * 2.1 };
      sculptureGroup.add(mesh);
      floatingCards.push(mesh);
    });

    // Undulating Silk Horizon Mesh
    const waveGeom = new THREE.PlaneGeometry(28, 12, 52, 22);
    waveGeom.rotateX(-Math.PI / 2.25);
    const waveMat = new THREE.MeshBasicMaterial({
      color: palette.wave,
      wireframe: true,
      transparent: true,
      opacity: 0.11,
    });
    const waveMesh = new THREE.Mesh(waveGeom, waveMat);
    waveMesh.position.set(0, -2.75, -2.5);
    scene.add(waveMesh);

    const wavePos = waveGeom.attributes.position;
    const waveOrigY = new Float32Array(wavePos.count);
    for (let i = 0; i < wavePos.count; i++) {
      waveOrigY[i] = wavePos.getY(i);
    }

    // Floating Bokeh Particles
    const particleCount = 420;
    const pPos = new Float32Array(particleCount * 3);
    const pSeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
      pSeeds[i] = Math.random() * Math.PI * 2;
    }
    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const glowTex = createGlowSpriteTexture();
    const particleMat = new THREE.PointsMaterial({
      color: palette.particle,
      size: 0.14,
      map: glowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    materialsRef.current = {
      knotMat,
      ringMat1,
      ringMat2,
      waveMat,
      particleMat,
      keyLight,
      rimLight,
    };

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      camera.updateProjectionMatrix();
      updateLayout();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const scrollP = scrollStateRef.current.progress;

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      camera.position.x = mouse.x * 0.45;
      camera.position.y = 0.25 + mouse.y * 0.26 - scrollP * 0.9;
      camera.position.z = 9.4 - scrollP * 1.4;
      camera.lookAt(0, -scrollP * 0.5, 0);

      knotMesh.rotation.y = t * 0.32 + mouse.x * 0.45 + scrollP * 2.1;
      knotMesh.rotation.x = t * 0.18 + mouse.y * 0.32;

      ringMesh1.rotation.z = t * 0.25 + scrollP * 1.2;
      ringMesh1.rotation.x = Math.PI / 2.8 + Math.sin(t * 0.4) * 0.14;
      ringMesh2.rotation.z = -t * 0.18 - scrollP * 0.9;
      ringMesh2.rotation.y = -0.42 + Math.cos(t * 0.35) * 0.18;

      floatingCards.forEach((card) => {
        const d = card.userData;
        const a = d.angle + t * 0.22 + scrollP * 1.4;
        card.position.set(
          Math.cos(a) * d.radius,
          d.yOff + Math.sin(t * 1.1 + d.phase) * 0.16,
          Math.sin(a) * d.radius * 0.72
        );
        card.lookAt(camera.position.x, camera.position.y + 0.15, camera.position.z);
      });

      for (let i = 0; i < wavePos.count; i++) {
        const x = wavePos.getX(i);
        const z = wavePos.getZ(i);
        wavePos.setY(
          i,
          waveOrigY[i] +
            Math.sin(x * 0.36 + t * 0.85) * 0.36 +
            Math.cos(z * 0.42 + t * 0.6) * 0.28
        );
      }
      wavePos.needsUpdate = true;

      const posAttr = particleGeom.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + 0.004;
        if (y > 5.5) y = -5.5;
        const x = posAttr.getX(i) + Math.sin(t * 0.45 + pSeeds[i]) * 0.002;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = mouse.x * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      knotGeom.dispose();
      knotMat.dispose();
      ringGeom1.dispose();
      ringMat1.dispose();
      ringGeom2.dispose();
      ringMat2.dispose();
      cardGeom.dispose();
      cardTextures.forEach((t) => t.dispose());
      floatingCards.forEach((c) => c.material.dispose());
      waveGeom.dispose();
      waveMat.dispose();
      particleGeom.dispose();
      particleMat.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      materialsRef.current = null;
    };
  }, []);

  return (
    <section id="hero" ref={sectionRef} className="three-hero-section">
      <div className="hero-ambient-glow" aria-hidden="true" />
      <div ref={hostRef} className="hero-three-canvas" aria-hidden="true" />

      <div className="hero-content-grid">
        <div className="hero-copy-col">
          <div className="hero-kicker-pill">
            <span className="live-dot" />
            <Sparkles size={13} />
            <span>Tonight&apos;s Seating Open · Wood-Fired Bistro</span>
          </div>

          <h1 className="hero-main-title">
            <span className="hero-line-mask">
              <span className="hero-line-inner">Where</span>
            </span>{' '}
            <span className="hero-line-mask">
              <span className="hero-line-inner hero-title-accent">Ember,</span>
            </span>
            <br />
            <span className="hero-line-mask">
              <span className="hero-line-inner">Craft &amp; Taste</span>
            </span>
            <br />
            <span className="hero-line-mask">
              <span className="hero-line-inner">Converge</span>
            </span>
          </h1>

          <p className="hero-main-subtitle">
            An intimate fine-dining experience built around 42-day dry-aged cuts, hand-rolled
            truffle pasta, and smoked cellar pairings — presented through tactile 3D storytelling.
          </p>

          <div className="hero-cta-row">
            <button type="button" className="reserve-pill hero-cta-primary" onClick={onOpenReserve}>
              <CalendarCheck size={17} />
              <span>Reserve a Table</span>
            </button>

            <button type="button" className="hero-cta-secondary" onClick={onExploreGallery}>
              <span>Explore 3D Gallery</span>
              <ArrowDown size={16} />
            </button>
          </div>

          <div className="hero-highlights-strip">
            <div className="hero-highlight-item">
              <Flame size={16} color="var(--accent)" />
              <span>White Oak Open Hearth</span>
            </div>
            <div className="hero-highlight-item">
              <Wine size={16} color="var(--accent)" />
              <span>120+ Sommelier Labels</span>
            </div>
            <div className="hero-highlight-item">
              <Award size={16} color="var(--accent)" />
              <span>7-Course Chef&apos;s Counter</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Modern Tasting Spotlight Card */}
      <button
        type="button"
        className="hero-floating-spotlight"
        onClick={onInspectFeatured}
        title="Inspect tonight's chef special"
      >
        <img
          src="/images/dish-steak.jpg"
          alt="Chef's Featured Ribeye"
          className="spotlight-thumb"
        />
        <div className="spotlight-meta">
          <span className="spotlight-kicker">Chef&apos;s Pick Tonight</span>
          <strong className="spotlight-title">42-Day Dry-Aged Ribeye</strong>
          <span className="spotlight-sub">Oak Ember · $48</span>
        </div>
        <span className="spotlight-arrow">
          <ArrowUpRight size={16} />
        </span>
      </button>

      <button
        type="button"
        className="hero-scroll-cue"
        onClick={onExploreGallery}
        aria-label="Scroll down to explore"
      >
        <span>SCROLL TO DISCOVER</span>
        <ArrowDown size={15} className="scroll-chevron" />
      </button>
    </section>
  );
}
