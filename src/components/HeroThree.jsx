import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  CalendarCheck,
  Sparkles,
  Flame,
  Wine,
  Award,
  MousePointer2,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const THEME_PALETTES = {
  bistro: {
    c1: 0xf59e0b, // warm amber
    c2: 0xd97706, // burnished gold
    c3: 0xfde68a, // soft champagne
    c4: 0xe7c39c, // warm sand
    highlight: 0xfbbf24,
  },
  sky: {
    c1: 0x0ea5e9, // sky blue
    c2: 0x0284c7, // azure
    c3: 0x7dd3fc, // soft ice cyan
    c4: 0xbae6fd, // pale mist
    highlight: 0x38bdf8,
  },
  midnight: {
    c1: 0xfbbf24, // gold
    c2: 0xf59e0b, // amber
    c3: 0xfef3c7, // warm ivory glow
    c4: 0x78716c, // warm stone
    highlight: 0xfde68a,
  },
};

export default function HeroThree({ theme, onExploreGallery, onOpenReserve }) {
  const sectionRef = useRef(null);
  const hostRef = useRef(null);
  const paletteRef = useRef(THEME_PALETTES[theme] || THEME_PALETTES.bistro);
  const scrollStateRef = useRef({ progress: 0 });

  useEffect(() => {
    paletteRef.current = THEME_PALETTES[theme] || THEME_PALETTES.bistro;
  }, [theme]);

  // GSAP Entrance & Scroll-Out Parallax
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.from('.ag-hero-pill', {
        y: 16,
        opacity: 0,
        duration: 0.6,
      })
        .from(
          '.hero-line-inner',
          {
            yPercent: 112,
            duration: 0.85,
            stagger: 0.08,
          },
          '-=0.35'
        )
        .from(
          '.ag-hero-sub',
          {
            y: 18,
            opacity: 0,
            duration: 0.65,
          },
          '-=0.45'
        )
        .from(
          '.ag-hero-actions',
          {
            y: 16,
            opacity: 0,
            duration: 0.6,
          },
          '-=0.4'
        )
        .from(
          '.ag-hero-dock',
          {
            y: 14,
            opacity: 0,
            duration: 0.6,
          },
          '-=0.38'
        );

      gsap.to('.ag-hero-center', {
        y: -70,
        scale: 0.97,
        opacity: 0.12,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.75,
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

  // Three.js Clean Antigravity Halo Field (Clear center space + fluid 3D cursor flow)
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, 12.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    // Layer A: Delicate slender 3D dashes (unshadowed luminous material so never muddy brown)
    const DASH_COUNT = 520;
    const dashGeom = new THREE.CapsuleGeometry(0.011, 0.085, 4, 8);
    const dashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
    });
    const dashMesh = new THREE.InstancedMesh(dashGeom, dashMat, DASH_COUNT);
    dashMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(dashMesh);

    // Layer B: Soft glowing micro-spheres for airy 3D depth
    const ORB_COUNT = 420;
    const orbGeom = new THREE.SphereGeometry(0.028, 10, 10);
    const orbMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
    });
    const orbMesh = new THREE.InstancedMesh(orbGeom, orbMat, ORB_COUNT);
    orbMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(orbMesh);

    const TOTAL = DASH_COUNT + ORB_COUNT;
    const baseX = new Float32Array(TOTAL);
    const baseY = new Float32Array(TOTAL);
    const baseZ = new Float32Array(TOTAL);
    const posX = new Float32Array(TOTAL);
    const posY = new Float32Array(TOTAL);
    const posZ = new Float32Array(TOTAL);
    const velX = new Float32Array(TOTAL);
    const velY = new Float32Array(TOTAL);
    const velZ = new Float32Array(TOTAL);
    const phases = new Float32Array(TOTAL);
    const speeds = new Float32Array(TOTAL);
    const scales = new Float32Array(TOTAL);
    const colorIdx = new Uint8Array(TOTAL);

    for (let i = 0; i < TOTAL; i++) {
      // Elliptical orbital ring with a generous clear breathing zone in the center
      const theta = Math.random() * Math.PI * 2;
      const radialSpread = Math.pow(Math.random(), 0.72);
      const rx = 4.35 + radialSpread * 5.2;
      const ry = 2.65 + radialSpread * 3.1;

      const x = Math.cos(theta) * rx + (Math.random() - 0.5) * 0.75;
      const y = Math.sin(theta) * ry + (Math.random() - 0.5) * 0.55;
      const z = (Math.random() - 0.5) * 4.8 - 0.6;

      baseX[i] = x;
      baseY[i] = y;
      baseZ[i] = z;
      posX[i] = x;
      posY[i] = y;
      posZ[i] = z;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.35 + Math.random() * 0.55;
      scales[i] = 0.55 + Math.random() * 0.85;
      colorIdx[i] = Math.floor(Math.random() * 4);
    }

    const mouse = {
      ndcX: 0,
      ndcY: 0,
      worldX: 0,
      worldY: 0,
      prevWorldX: 0,
      prevWorldY: 0,
      velX: 0,
      velY: 0,
      active: false,
      smoothNdcX: 0,
      smoothNdcY: 0,
    };

    const projVec = new THREE.Vector3();
    const rayDir = new THREE.Vector3();

    const updateMouseWorld = () => {
      projVec.set(mouse.ndcX, mouse.ndcY, 0.5).unproject(camera);
      rayDir.copy(projVec).sub(camera.position).normalize();
      const distance = (0 - camera.position.z) / rayDir.z;
      const target = camera.position.clone().add(rayDir.multiplyScalar(distance));
      mouse.prevWorldX = mouse.worldX;
      mouse.prevWorldY = mouse.worldY;
      mouse.worldX = target.x;
      mouse.worldY = target.y;
      mouse.velX = THREE.MathUtils.clamp((mouse.worldX - mouse.prevWorldX) * 0.38, -0.45, 0.45);
      mouse.velY = THREE.MathUtils.clamp((mouse.worldY - mouse.prevWorldY) * 0.38, -0.45, 0.45);
    };

    const onPointerMove = (e) => {
      mouse.ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
      mouse.active = true;
      updateMouseWorld();
    };

    const onPointerLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const paletteColors = [
      new THREE.Color(),
      new THREE.Color(),
      new THREE.Color(),
      new THREE.Color(),
    ];
    const highlightColor = new THREE.Color();

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const scrollP = scrollStateRef.current.progress;
      const p = paletteRef.current;

      paletteColors[0].setHex(p.c1);
      paletteColors[1].setHex(p.c2);
      paletteColors[2].setHex(p.c3);
      paletteColors[3].setHex(p.c4);
      highlightColor.setHex(p.highlight);

      mouse.smoothNdcX += ((mouse.active ? mouse.ndcX : Math.sin(t * 0.22) * 0.2) - mouse.smoothNdcX) * 0.045;
      mouse.smoothNdcY += ((mouse.active ? mouse.ndcY : Math.cos(t * 0.18) * 0.15) - mouse.smoothNdcY) * 0.045;

      camera.position.x = mouse.smoothNdcX * 0.65;
      camera.position.y = mouse.smoothNdcY * 0.42 - scrollP * 1.1;
      camera.position.z = 12.2 - scrollP * 1.8;
      camera.lookAt(0, -scrollP * 0.4, 0);

      mouse.velX *= 0.9;
      mouse.velY *= 0.9;

      // Gentle ambient focal wave when cursor is idle
      const fx = mouse.active ? mouse.worldX : Math.cos(t * 0.45) * 5.2;
      const fy = mouse.active ? mouse.worldY : Math.sin(t * 0.55) * 2.8;

      const influenceRadius = mouse.active ? 3.5 : 2.6;
      const influenceRadiusSq = influenceRadius * influenceRadius;

      for (let i = 0; i < TOTAL; i++) {
        // Gentle orbital rotation of the entire outer ring
        const orbitAngle = t * 0.035;
        const cosO = Math.cos(orbitAngle);
        const sinO = Math.sin(orbitAngle);
        const bx = baseX[i] * cosO - baseY[i] * sinO * 0.25;
        const by = baseY[i] + Math.sin(orbitAngle + baseX[i] * 0.2) * 0.18;
        const bz = baseZ[i];

        const ph = phases[i];
        const sp = speeds[i];

        const tx = bx + Math.sin(t * sp + ph) * 0.28;
        const ty = by + Math.cos(t * sp * 0.85 + ph) * 0.24 + scrollP * 1.6;
        const tz = bz + Math.sin(t * 0.5 + ph) * 0.35;

        let px = posX[i];
        let py = posY[i];
        let pz = posZ[i];

        const dx = px - fx;
        const dy = py - fy;
        const dz = pz;
        const distSq = dx * dx + dy * dy + dz * dz * 0.25;

        let energy = 0;
        if (distSq < influenceRadiusSq) {
          const dist = Math.sqrt(distSq) + 0.001;
          const norm = 1 - dist / influenceRadius;
          energy = norm * norm;

          const push = energy * (mouse.active ? 0.085 : 0.03);
          const swirl = energy * (mouse.active ? 0.065 : 0.022);
          velX[i] += (dx / dist) * push - (dy / dist) * swirl + mouse.velX * energy * 0.26;
          velY[i] += (dy / dist) * push + (dx / dist) * swirl + mouse.velY * energy * 0.26;
          velZ[i] += energy * 0.055;
        }

        velX[i] = (velX[i] + (tx - px) * 0.038) * 0.87;
        velY[i] = (velY[i] + (ty - py) * 0.038) * 0.87;
        velZ[i] = (velZ[i] + (tz - pz) * 0.038) * 0.87;

        px += velX[i];
        py += velY[i];
        pz += velZ[i];

        posX[i] = px;
        posY[i] = py;
        posZ[i] = pz;

        dummy.position.set(px, py, pz);

        const vx = velX[i];
        const vy = velY[i];
        const tangentAngle = Math.atan2(by, bx) + Math.PI / 2;
        dummy.rotation.set(
          Math.sin(t * 0.4 + ph) * 0.35 + vy * 2.5,
          Math.cos(t * 0.35 + ph) * 0.35 + vx * 2.5,
          tangentAngle + vx * 2.2 - vy * 2.2
        );

        const s = scales[i] * (1 + energy * 0.8);
        dummy.scale.set(s, s * (1 + energy * 0.45), s);
        dummy.updateMatrix();

        color.copy(paletteColors[colorIdx[i]]);
        if (energy > 0.01) {
          color.lerp(highlightColor, Math.min(1, energy * 1.1));
        }

        if (i < DASH_COUNT) {
          dashMesh.setMatrixAt(i, dummy.matrix);
          dashMesh.setColorAt(i, color);
        } else {
          const orbIdx = i - DASH_COUNT;
          orbMesh.setMatrixAt(orbIdx, dummy.matrix);
          orbMesh.setColorAt(orbIdx, color);
        }
      }

      dashMesh.instanceMatrix.needsUpdate = true;
      if (dashMesh.instanceColor) dashMesh.instanceColor.needsUpdate = true;
      orbMesh.instanceMatrix.needsUpdate = true;
      if (orbMesh.instanceColor) orbMesh.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      dashGeom.dispose();
      dashMat.dispose();
      orbGeom.dispose();
      orbMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section id="hero" ref={sectionRef} className="ag-hero-section">
      <div className="ag-hero-glow" aria-hidden="true" />
      <div className="ag-hero-center-backdrop" aria-hidden="true" />
      <div ref={hostRef} className="hero-three-canvas" aria-hidden="true" />

      <div className="ag-hero-center">
        <div className="ag-hero-pill">
          <span className="live-dot" />
          <Sparkles size={13} />
          <span>Aurelia Bistro · Interactive 3D Dining Experience</span>
        </div>

        <h1 className="ag-hero-title">
          <span className="hero-line-mask">
            <span className="hero-line-inner">Culinary Art</span>
          </span>{' '}
          <span className="hero-line-mask">
            <span className="hero-line-inner hero-title-accent">Suspended</span>
          </span>
          <br />
          <span className="hero-line-mask">
            <span className="hero-line-inner">in Fire &amp; Craft</span>
          </span>
        </h1>

        <p className="ag-hero-sub">
          42-day dry-aged cuts, hand-rolled truffle pasta, and smoked cellar pairings —
          crafted over glowing oak embers and explored in real-time 3D.
        </p>

        <div className="ag-hero-actions">
          <button type="button" className="reserve-pill hero-cta-primary" onClick={onOpenReserve}>
            <CalendarCheck size={17} />
            <span>Reserve a Table</span>
          </button>

          <button type="button" className="hero-cta-secondary" onClick={onExploreGallery}>
            <span>Enter 3D Gallery</span>
            <ArrowDown size={16} />
          </button>
        </div>

        <div className="ag-hero-dock">
          <div className="ag-dock-item">
            <Flame size={15} color="var(--accent)" />
            <span>White Oak Hearth</span>
          </div>
          <div className="ag-dock-item">
            <Wine size={15} color="var(--accent)" />
            <span>120+ Sommelier Labels</span>
          </div>
          <div className="ag-dock-item">
            <Award size={15} color="var(--accent)" />
            <span>7-Course Chef&apos;s Table</span>
          </div>
          <div className="ag-dock-item ag-dock-hint">
            <MousePointer2 size={14} color="var(--accent)" />
            <span>Move cursor to ripple 3D halo</span>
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
