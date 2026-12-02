import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, ChevronDown, Play, Pause, Eye } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

function createCurvedCardGeometry(width, height, radius, segments = 16) {
  const geom = new THREE.PlaneGeometry(width, height, segments, 1);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const theta = x / radius;
    const newX = radius * Math.sin(theta);
    const newZ = radius * Math.cos(theta) - radius;
    pos.setXYZ(i, newX, y, newZ);
  }
  geom.computeVertexNormals();
  return geom;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createCardTexture(item, index) {
  const width = 512;
  const height = 560;
  const radius = 26;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const drawPlaceholder = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    drawRoundedRectPath(ctx, 2, 2, width - 4, height - 4, radius);
    ctx.clip();

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.font = '700 44px sans-serif';
    ctx.fillText(String(index + 1).padStart(2, '0'), 32, 72);
    ctx.restore();
  };

  drawPlaceholder();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    drawRoundedRectPath(ctx, 2, 2, width - 4, height - 4, radius);
    ctx.clip();

    const scale = Math.max(width / img.width, height / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const dx = (width - drawW) / 2;
    const dy = (height - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);

    const vig = ctx.createLinearGradient(0, height * 0.55, 0, height);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(8, 10, 14, 0.8)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.shortTitle || item.title, 26, height - 30);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.price, 26, height - 58);

    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, 2, 2, width - 4, height - 4, radius);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    texture.needsUpdate = true;
  };
  img.src = item.image;

  return texture;
}

function shortestAngleDiff(from, to) {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export default function CylinderGallery({ items, onSelectDish, lenisRef }) {
  const stageRef = useRef(null);
  const canvasHostRef = useRef(null);
  const featuredContentRef = useRef(null);
  const counterRef = useRef(null);
  const pinTriggerRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [autoTour, setAutoTour] = useState(false);

  const stepAngle = (Math.PI * 2) / items.length;
  const totalSpanAngle = (items.length - 1) * stepAngle;

  const spinRef = useRef({
    scrollTarget: 0,
    dragOffset: 0,
    current: 0,
    isDragging: false,
    lastX: 0,
    dragDistance: 0,
  });

  const scrollRevealRef = useRef({
    scale: 0.72,
    posY: -2.0,
    rotX: -0.26,
  });

  const scrollToCardIndex = useCallback(
    (targetIdx) => {
      const clamped = Math.max(0, Math.min(items.length - 1, targetIdx));
      const st = pinTriggerRef.current;
      if (!st) return;
      const ratio = items.length > 1 ? clamped / (items.length - 1) : 0;
      const targetY = st.start + ratio * (st.end - st.start);
      if (lenisRef?.current) {
        lenisRef.current.scrollTo(targetY, { duration: 0.9 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [items.length, lenisRef]
  );

  const stepBy = useCallback(
    (dir) => {
      setAutoTour(false);
      scrollToCardIndex(activeIndex + dir);
    },
    [activeIndex, scrollToCardIndex]
  );

  // Subtle GSAP micro-animation when switching dishes
  useEffect(() => {
    if (featuredContentRef.current) {
      gsap.fromTo(
        featuredContentRef.current,
        { y: 10, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' }
      );
    }
    if (counterRef.current) {
      gsap.fromTo(
        counterRef.current,
        { y: 6, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }
      );
    }
  }, [activeIndex]);

  // Optional Auto-Tour (smoothly scrolls down through the pinned gallery)
  useEffect(() => {
    if (!autoTour) return undefined;
    const interval = setInterval(() => {
      const st = pinTriggerRef.current;
      if (!st) return;
      const currentY = window.scrollY;
      if (currentY < st.start - 10) {
        if (lenisRef?.current) {
          lenisRef.current.scrollTo(st.start + 40, { duration: 0.8 });
        }
        return;
      }
      if (currentY >= st.end - 12) {
        setAutoTour(false);
        return;
      }
      const nextY = Math.min(st.end, currentY + 190);
      if (lenisRef?.current) {
        lenisRef.current.scrollTo(nextY, { duration: 0.85 });
      } else {
        window.scrollTo({ top: nextY, behavior: 'smooth' });
      }
    }, 950);

    return () => clearInterval(interval);
  }, [autoTour, lenisRef]);

  // GSAP ScrollTrigger Pin + Full 1->18 Scrubbed Rotation + Entrance Reveal
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Entrance choreography as user approaches #gallery
      gsap.to(scrollRevealRef.current, {
        scale: 1,
        posY: -0.72,
        rotX: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 92%',
          end: 'top 6%',
          scrub: 0.9,
        },
      });

      gsap.from('.hero-word-left', {
        x: -75,
        opacity: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 82%',
          end: 'top 15%',
          scrub: 0.85,
        },
      });

      gsap.from('.hero-word-right', {
        x: 75,
        opacity: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 82%',
          end: 'top 15%',
          scrub: 0.85,
        },
      });

      gsap.from('.featured-card-wrapper', {
        y: 48,
        scale: 0.88,
        opacity: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 80%',
          end: 'top 12%',
          scrub: 0.9,
        },
      });

      gsap.from('.hero-bottom-hud', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 60%',
          toggleActions: 'play none none reverse',
        },
      });

      // 2. Pinned Scrubbed 3D Rotation: scroll from card 1 -> card 18 before next section appears
      pinTriggerRef.current = ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top top',
        end: () => `+=${Math.max(items.length * 190, 2800)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.85,
        onUpdate: (self) => {
          spinRef.current.scrollTarget = -self.progress * totalSpanAngle;
          setScrollProgress(self.progress);
        },
      });
    }, stageRef);

    return () => {
      pinTriggerRef.current = null;
      ctx.revert();
    };
  }, [items.length, totalSpanAngle]);

  // Keyboard Left/Right support while viewing gallery
  useEffect(() => {
    const onKeyDown = (e) => {
      const st = pinTriggerRef.current;
      if (!st) return;
      const inGallery = window.scrollY >= st.start - 150 && window.scrollY <= st.end + 150;
      if (!inGallery) return;
      if (e.key === 'ArrowRight') stepBy(1);
      if (e.key === 'ArrowLeft') stepBy(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepBy]);

  // Three.js WebGL Cylinder Ring
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      100
    );

    const updateCameraFraming = () => {
      const w = host.clientWidth;
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      const aspectFactor = w < 768 ? 15.2 : w < 1100 ? 13.0 : 11.8;
      camera.position.set(0, 2.35, aspectFactor);
      camera.lookAt(0, -0.62, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraFraming();

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, -0.72, 0);
    scene.add(ringGroup);

    const radius = 4.65;
    const cardWidth = 1.32;
    const cardHeight = 1.44;
    const sharedGeom = createCurvedCardGeometry(cardWidth, cardHeight, radius, 14);

    const cardMeshes = [];
    const textures = [];

    items.forEach((item, index) => {
      const texture = createCardTexture(item, index);
      textures.push(texture);

      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        alphaTest: 0.03,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(sharedGeom, mat);
      const angle = index * stepAngle;
      mesh.position.set(radius * Math.sin(angle), 0, radius * Math.cos(angle));
      mesh.rotation.y = angle;
      mesh.userData = { index, baseAngle: angle };

      ringGroup.add(mesh);
      cardMeshes.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let mouseTiltX = 0;
    let mouseTiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    const onPointerDown = (e) => {
      setAutoTour(false);
      spinRef.current.isDragging = true;
      spinRef.current.lastX = e.clientX;
      spinRef.current.dragDistance = 0;
    };

    const onPointerMove = (e) => {
      targetTiltX = (e.clientX / window.innerWidth - 0.5) * 0.14;
      targetTiltY = (e.clientY / window.innerHeight - 0.5) * 0.07;

      if (!spinRef.current.isDragging) return;
      const dx = e.clientX - spinRef.current.lastX;
      spinRef.current.lastX = e.clientX;
      spinRef.current.dragDistance += Math.abs(dx);
      spinRef.current.dragOffset += dx * 0.0046;
    };

    const onPointerUp = (e) => {
      if (!spinRef.current.isDragging) return;
      spinRef.current.isDragging = false;

      if (spinRef.current.dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(cardMeshes, false);
        if (hits.length > 0) {
          const hitIndex = hits[0].object.userData.index;
          scrollToCardIndex(hitIndex);
        }
      } else {
        // Snap scroll cleanly to whichever card was dragged closest to front
        const totalRot = spinRef.current.scrollTarget + spinRef.current.dragOffset;
        const approxIndex = Math.round(-totalRot / stepAngle);
        const wrapped = ((approxIndex % items.length) + items.length) % items.length;
        scrollToCardIndex(wrapped);
      }
    };

    const onResize = () => {
      if (!host) return;
      updateCameraFraming();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    let animId = 0;
    let lastReportedIndex = -1;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const spin = spinRef.current;
      const reveal = scrollRevealRef.current;

      if (!spin.isDragging) {
        spin.dragOffset *= 0.88;
      }

      mouseTiltX += (targetTiltX - mouseTiltX) * 0.06;
      mouseTiltY += (targetTiltY - mouseTiltY) * 0.06;

      const targetAngle = spin.scrollTarget + spin.dragOffset;
      spin.current += (targetAngle - spin.current) * 0.12;

      ringGroup.rotation.y = spin.current + mouseTiltX * 0.28;
      ringGroup.rotation.x = reveal.rotX + mouseTiltY * 0.55;
      ringGroup.position.x = mouseTiltX * 0.3;
      ringGroup.position.y = reveal.posY;
      ringGroup.scale.setScalar(reveal.scale);

      let closestIdx = 0;
      let smallestAngle = Infinity;

      cardMeshes.forEach((mesh, idx) => {
        const worldAngle = shortestAngleDiff(0, mesh.userData.baseAngle + spin.current);
        const absAngle = Math.abs(worldAngle);
        if (absAngle < smallestAngle) {
          smallestAngle = absAngle;
          closestIdx = idx;
        }
        const focusWeight = Math.max(0, 1 - absAngle / 0.65);
        const targetScale = 1 + focusWeight * 0.085;
        mesh.scale.setScalar(targetScale);
        mesh.position.y = focusWeight * 0.11;
      });

      if (closestIdx !== lastReportedIndex) {
        lastReportedIndex = closestIdx;
        setActiveIndex(closestIdx);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      sharedGeom.dispose();
      textures.forEach((t) => t.dispose());
      cardMeshes.forEach((m) => m.material.dispose());
      renderer.dispose();
      if (dom.parentNode === host) {
        host.removeChild(dom);
      }
    };
  }, [items, stepAngle, scrollToCardIndex]);

  const activeDish = items[activeIndex] || items[0];
  const progressPct = Math.max(
    (1 / items.length) * 100,
    Math.min(100, scrollProgress * 100 || ((activeIndex + 1) / items.length) * 100)
  );
  const atEnd = activeIndex >= items.length - 1;

  const handleContinueToMenu = () => {
    setAutoTour(false);
    const st = pinTriggerRef.current;
    const menuEl = document.getElementById('menu');
    if (st && !atEnd) {
      // Scroll one step forward or straight past pin
      const targetY = st.end + 80;
      if (lenisRef?.current) {
        lenisRef.current.scrollTo(targetY, { duration: 1.1 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    } else if (menuEl) {
      if (lenisRef?.current) {
        lenisRef.current.scrollTo(menuEl, { duration: 1.1 });
      } else {
        menuEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <section id="gallery" ref={stageRef} className="hero-stage">
      {/* Subtle Ambient Stage Halo */}
      <div className="cylinder-stage-glow" aria-hidden="true" />

      {/* Background Editorial Typography */}
      <div className="hero-word-left" aria-hidden="true">
        <span className="solid-dark">Flav</span>
        <span className="solid-accent">ors</span>
      </div>

      <div className="hero-word-right" aria-hidden="true">
        <span className="outlined-word">from</span>
        <span className="solid-brand">Aurelia</span>
      </div>

      {/* Featured Center Active Card */}
      <div
        className="featured-card-wrapper"
        onClick={() => onSelectDish(activeDish)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onSelectDish(activeDish);
        }}
        title="Click to inspect dish details"
      >
        <img
          key={activeDish.id}
          src={activeDish.image}
          alt={activeDish.title}
          className="featured-card-img"
        />
        <div ref={featuredContentRef} className="featured-card-overlay">
          <div className="featured-badge-row">
            <span className="featured-category">{activeDish.category}</span>
            <span className="featured-price">{activeDish.price}</span>
          </div>
          <h2 className="featured-title">{activeDish.title}</h2>
          <div className="featured-subtitle">
            <span>{activeDish.tagline}</span>
            <span className="featured-tap-hint">
              <Eye size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              Inspect
            </span>
          </div>
        </div>
      </div>

      {/* Three.js 3D Cylinder Ring Canvas */}
      <div ref={canvasHostRef} className="three-canvas-host" />

      {/* Bottom HUD */}
      <div className="hero-bottom-hud">
        <div className="hud-top-row">
          <div className="counter-block">
            <span ref={counterRef} className="counter-current">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span className="counter-total">/ {items.length}</span>
            <div className="counter-dish-meta">
              <span className="counter-dish-name">{activeDish.title}</span>
              <span className="counter-dish-sub">
                {atEnd
                  ? 'All 18 creations viewed · Keep scrolling for Menu'
                  : 'Keep scrolling to rotate 3D ring · Click any card'}
              </span>
            </div>
          </div>

          <div className="hud-controls-center">
            <button
              type="button"
              className="hud-arrow-btn"
              onClick={() => stepBy(-1)}
              disabled={activeIndex <= 0}
              aria-label="Previous dish"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className={`hud-arrow-btn ${autoTour ? 'is-playing' : ''}`}
              onClick={() => setAutoTour((prev) => !prev)}
              aria-label={autoTour ? 'Pause guided tour' : 'Start guided scroll tour'}
              title={autoTour ? 'Pause Guided Tour' : 'Auto-Tour All 18 Dishes'}
            >
              {autoTour ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button
              type="button"
              className="hud-arrow-btn"
              onClick={() => stepBy(1)}
              disabled={activeIndex >= items.length - 1}
              aria-label="Next dish"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <button
            type="button"
            className="scroll-indicator"
            onClick={handleContinueToMenu}
            title={atEnd ? 'Continue to Signature Menu' : 'Skip to Signature Menu'}
          >
            <span>{atEnd ? 'MENU' : 'SCROLL'}</span>
            <ChevronDown size={16} className="scroll-chevron" />
          </button>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>
    </section>
  );
}
