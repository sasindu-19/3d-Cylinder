import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ArrowDown, CalendarCheck, Sparkles, Award, Flame, Wine } from 'lucide-react';

const THEME_PALETTES = {
  bistro: {
    primary: 0xd97706,
    secondary: 0xf59e0b,
    rim: 0x78350f,
    wave: 0xb45309,
    particle: 0xd97706,
    core: 0xfbbf24,
  },
  sky: {
    primary: 0x0284c7,
    secondary: 0x38bdf8,
    rim: 0x0369a1,
    wave: 0x0ea5e9,
    particle: 0x0284c7,
    core: 0x7dd3fc,
  },
  midnight: {
    primary: 0xf59e0b,
    secondary: 0xfbbf24,
    rim: 0x92400e,
    wave: 0xd97706,
    particle: 0xfbbf24,
    core: 0xfde68a,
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
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.65)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export default function HeroThree({ theme, onExploreGallery, onOpenReserve }) {
  const hostRef = useRef(null);
  const paletteRef = useRef(THEME_PALETTES[theme] || THEME_PALETTES.bistro);
  const materialsRef = useRef(null);

  useEffect(() => {
    paletteRef.current = THEME_PALETTES[theme] || THEME_PALETTES.bistro;
    if (materialsRef.current) {
      const p = paletteRef.current;
      materialsRef.current.coreMat.color.setHex(p.core);
      materialsRef.current.wireMat.color.setHex(p.primary);
      materialsRef.current.ringMat1.color.setHex(p.primary);
      materialsRef.current.ringMat2.color.setHex(p.secondary);
      materialsRef.current.waveMat.color.setHex(p.wave);
      materialsRef.current.particleMat.color.setHex(p.particle);
      materialsRef.current.keyLight.color.setHex(p.secondary);
    }
  }, [theme]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const palette = paletteRef.current;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.3, 8.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(palette.secondary, 18, 24);
    keyLight.position.set(4.5, 3.5, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 1.3);
    fillLight.position.set(-4, 2, 5);
    scene.add(fillLight);

    // 1. Sculptural 3D Centerpiece Group (positioned on the right on desktop)
    const sculptureGroup = new THREE.Group();
    const updateSculptureLayout = () => {
      const w = host.clientWidth;
      if (w < 900) {
        sculptureGroup.position.set(0, 0.5, -1.5);
        sculptureGroup.scale.setScalar(0.78);
      } else {
        sculptureGroup.position.set(2.45, 0.12, 0);
        sculptureGroup.scale.setScalar(1.0);
      }
    };
    updateSculptureLayout();
    scene.add(sculptureGroup);

    const coreGeom = new THREE.IcosahedronGeometry(1.05, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: palette.core,
      metalness: 0.72,
      roughness: 0.18,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    sculptureGroup.add(coreMesh);

    const wireGeom = new THREE.IcosahedronGeometry(1.38, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: palette.primary,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.Mesh(wireGeom, wireMat);
    sculptureGroup.add(wireMesh);

    const ringGeom1 = new THREE.TorusGeometry(1.95, 0.022, 16, 120);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: palette.primary,
      metalness: 0.85,
      roughness: 0.2,
    });
    const ringMesh1 = new THREE.Mesh(ringGeom1, ringMat1);
    ringMesh1.rotation.set(Math.PI / 3, 0.4, 0);
    sculptureGroup.add(ringMesh1);

    const ringGeom2 = new THREE.TorusGeometry(2.38, 0.014, 16, 120);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: palette.secondary,
      metalness: 0.8,
      roughness: 0.25,
      transparent: true,
      opacity: 0.72,
    });
    const ringMesh2 = new THREE.Mesh(ringGeom2, ringMat2);
    ringMesh2.rotation.set(-Math.PI / 4, -0.5, 0.3);
    sculptureGroup.add(ringMesh2);

    // Orbiting miniature nodes
    const orbGeom = new THREE.SphereGeometry(0.065, 16, 16);
    const orbs = [];
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(orbGeom, ringMat2);
      const angle = (i / 6) * Math.PI * 2;
      orb.userData = { angle, radius: i % 2 === 0 ? 1.95 : 2.38, speed: 0.35 + i * 0.06 };
      sculptureGroup.add(orb);
      orbs.push(orb);
    }

    // 2. Undulating 3D Silk Wave Horizon
    const waveGeom = new THREE.PlaneGeometry(26, 12, 48, 22);
    waveGeom.rotateX(-Math.PI / 2.25);
    const waveMat = new THREE.MeshBasicMaterial({
      color: palette.wave,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const waveMesh = new THREE.Mesh(waveGeom, waveMat);
    waveMesh.position.set(0, -2.55, -2.2);
    scene.add(waveMesh);

    const wavePos = waveGeom.attributes.position;
    const waveOrigY = new Float32Array(wavePos.count);
    for (let i = 0; i < wavePos.count; i++) {
      waveOrigY[i] = wavePos.getY(i);
    }

    // 3. Ambient Glowing Particles
    const particleCount = 460;
    const pPositions = new Float32Array(particleCount * 3);
    const pSeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 20;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
      pSeeds[i] = Math.random() * Math.PI * 2;
    }
    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const glowTex = createGlowSpriteTexture();
    const particleMat = new THREE.PointsMaterial({
      color: palette.particle,
      size: 0.13,
      map: glowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    materialsRef.current = {
      coreMat,
      wireMat,
      ringMat1,
      ringMat2,
      waveMat,
      particleMat,
      keyLight,
    };

    // Mouse Parallax
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouse.targetX = nx;
      mouse.targetY = ny;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      camera.updateProjectionMatrix();
      updateSculptureLayout();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // Subtle camera parallax
      camera.position.x = mouse.x * 0.45;
      camera.position.y = 0.3 + mouse.y * 0.28;
      camera.lookAt(0, 0, 0);

      // Sculpture motion
      coreMesh.rotation.y = t * 0.35 + mouse.x * 0.4;
      coreMesh.rotation.x = t * 0.2 + mouse.y * 0.3;
      wireMesh.rotation.y = -t * 0.22;
      wireMesh.rotation.z = t * 0.15;

      ringMesh1.rotation.z = t * 0.28;
      ringMesh1.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.18;
      ringMesh2.rotation.z = -t * 0.2;
      ringMesh2.rotation.y = -0.5 + Math.cos(t * 0.35) * 0.22;

      orbs.forEach((orb, idx) => {
        const a = orb.userData.angle + t * orb.userData.speed;
        const r = orb.userData.radius;
        if (idx % 2 === 0) {
          orb.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.52, Math.sin(a) * r * 0.72);
        } else {
          orb.position.set(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.65, -Math.cos(a) * r * 0.55);
        }
      });

      // Wave ripples
      for (let i = 0; i < wavePos.count; i++) {
        const x = wavePos.getX(i);
        const z = wavePos.getZ(i);
        const ripple =
          Math.sin(x * 0.38 + t * 0.85) * 0.36 +
          Math.cos(z * 0.45 + t * 0.65) * 0.28;
        wavePos.setY(i, waveOrigY[i] + ripple);
      }
      wavePos.needsUpdate = true;

      // Gentle upward ember drift
      const posAttr = particleGeom.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + 0.0045;
        if (y > 5.5) y = -5.5;
        const x = posAttr.getX(i) + Math.sin(t * 0.5 + pSeeds[i]) * 0.002;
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
      coreGeom.dispose();
      coreMat.dispose();
      wireGeom.dispose();
      wireMat.dispose();
      ringGeom1.dispose();
      ringMat1.dispose();
      ringGeom2.dispose();
      ringMat2.dispose();
      orbGeom.dispose();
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
    <section id="hero" className="three-hero-section">
      <div ref={hostRef} className="hero-three-canvas" aria-hidden="true" />

      <div className="hero-content-grid">
        <div className="hero-copy-col">
          <div className="hero-kicker-pill">
            <Sparkles size={14} />
            <span>Modern Wood-Fired Gastronomy</span>
          </div>

          <h1 className="hero-main-title">
            Where <span className="hero-title-accent">Ember</span>, Craft &amp; Taste Converge
          </h1>

          <p className="hero-main-subtitle">
            An intimate fine-dining experience built around 42-day dry-aged cuts, hand-rolled
            truffle pasta, and smoked cellar pairings — brought to life with interactive 3D
            storytelling.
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
