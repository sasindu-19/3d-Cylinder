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

    // Subtle bottom editorial vignette + dish label
    const vig = ctx.createLinearGradient(0, height * 0.55, 0, height);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(8, 10, 14, 0.78)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.shortTitle || item.title, 26, height - 30);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.price, 26, height - 58);

    ctx.restore();

    // Subtle border rim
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

export default function CylinderGallery({ items, onSelectDish }) {
  const stageRef = useRef(null);
  const canvasHostRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);

  const rotationRef = useRef({
    current: 0,
    target: 0,
    isDragging: false,
    lastX: 0,
    dragDistance: 0,
    isHovered: false,
    snapTimer: null,
  });

  const autoSpinRef = useRef(autoSpin);
  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  const scrollRevealRef = useRef({
    scale: 0.62,
    posY: -2.4,
    rotX: -0.34,
    introSpin: -1.15,
  });

  // GSAP ScrollTrigger choreography for 3D Cylinder entry
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(scrollRevealRef.current, {
        scale: 1,
        posY: -0.72,
        rotX: 0,
        introSpin: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 90%',
          end: 'top 18%',
          scrub: 1.05,
        },
      });

      gsap.from('.hero-word-left', {
        x: -75,
        opacity: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 80%',
          end: 'top 25%',
          scrub: 0.9,
        },
      });

      gsap.from('.hero-word-right', {
        x: 75,
        opacity: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 80%',
          end: 'top 25%',
          scrub: 0.9,
        },
      });

      gsap.from('.featured-card-wrapper', {
        y: 55,
        scale: 0.86,
        opacity: 0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 78%',
          end: 'top 22%',
          scrub: 1.0,
        },
      });

      gsap.from('.hero-bottom-hud', {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 55%',
          toggleActions: 'play none none reverse',
        },
      });
    }, stageRef);

    return () => ctx.revert();
  }, []);

  const stepAngle = (Math.PI * 2) / items.length;

  const rotateToIndex = useCallback(
    (index) => {
      const targetAngleForIndex = -index * stepAngle;
      const cur = rotationRef.current.target;
      const delta = shortestAngleDiff(cur, targetAngleForIndex);
      rotationRef.current.target = cur + delta;
    },
    [stepAngle]
  );

  const stepBy = useCallback(
    (dir) => {
      const currentSnap = Math.round(-rotationRef.current.target / stepAngle);
      const next = currentSnap + dir;
      rotationRef.current.target = -next * stepAngle;
    },
    [stepAngle]
  );

  // Keyboard Left/Right support
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') stepBy(1);
      if (e.key === 'ArrowLeft') stepBy(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepBy]);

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
      // Pull camera back slightly on narrower screens so entire ring stays visible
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

    const scheduleSnap = () => {
      if (rotationRef.current.snapTimer) {
        clearTimeout(rotationRef.current.snapTimer);
      }
      rotationRef.current.snapTimer = setTimeout(() => {
        if (!rotationRef.current.isDragging) {
          const snappedIndex = Math.round(-rotationRef.current.target / stepAngle);
          rotationRef.current.target = -snappedIndex * stepAngle;
        }
      }, 220);
    };

    const onPointerDown = (e) => {
      rotationRef.current.isDragging = true;
      rotationRef.current.lastX = e.clientX;
      rotationRef.current.dragDistance = 0;
      if (rotationRef.current.snapTimer) {
        clearTimeout(rotationRef.current.snapTimer);
      }
    };

    const onPointerMove = (e) => {
      if (!rotationRef.current.isDragging) return;
      const dx = e.clientX - rotationRef.current.lastX;
      rotationRef.current.lastX = e.clientX;
      rotationRef.current.dragDistance += Math.abs(dx);
      rotationRef.current.target += dx * 0.0052;
    };

    const onPointerUp = (e) => {
      if (!rotationRef.current.isDragging) return;
      rotationRef.current.isDragging = false;

      if (rotationRef.current.dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(cardMeshes, false);
        if (hits.length > 0) {
          const hitIndex = hits[0].object.userData.index;
          rotateToIndex(hitIndex);
          return;
        }
      }
      scheduleSnap();
    };

    const onWheel = (e) => {
      // Allow normal vertical page scrolling; spin on horizontal trackpad swipe or Shift+Wheel
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        rotationRef.current.target -= e.deltaX * 0.0022;
        scheduleSnap();
      } else if (e.shiftKey) {
        e.preventDefault();
        rotationRef.current.target -= e.deltaY * 0.0022;
        scheduleSnap();
      }
    };

    const onResize = () => {
      if (!host) return;
      updateCameraFraming();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };

    const dom = renderer.domElement;
    const stageEl = stageRef.current;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    if (stageEl) {
      stageEl.addEventListener('wheel', onWheel, { passive: false });
    }
    window.addEventListener('resize', onResize);

    let animId = 0;
    let lastReportedIndex = -1;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const state = rotationRef.current;
      const reveal = scrollRevealRef.current;
      if (autoSpinRef.current && !state.isDragging && !state.isHovered) {
        state.target -= 0.0018;
      }

      state.current += (state.target - state.current) * 0.1;
      ringGroup.rotation.y = state.current + reveal.introSpin;
      ringGroup.rotation.x = reveal.rotX;
      ringGroup.position.y = reveal.posY;
      ringGroup.scale.setScalar(reveal.scale);

      // Determine front-most card & apply subtle lift
      let closestIdx = 0;
      let smallestAngle = Infinity;

      cardMeshes.forEach((mesh, idx) => {
        const worldAngle = shortestAngleDiff(0, mesh.userData.baseAngle + state.current);
        const absAngle = Math.abs(worldAngle);
        if (absAngle < smallestAngle) {
          smallestAngle = absAngle;
          closestIdx = idx;
        }
        const focusWeight = Math.max(0, 1 - absAngle / 0.65);
        const targetScale = 1 + focusWeight * 0.075;
        mesh.scale.setScalar(targetScale);
        mesh.position.y = focusWeight * 0.09;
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
      if (rotationRef.current.snapTimer) {
        clearTimeout(rotationRef.current.snapTimer);
      }
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (stageEl) {
        stageEl.removeEventListener('wheel', onWheel);
      }
      window.removeEventListener('resize', onResize);
      sharedGeom.dispose();
      textures.forEach((t) => t.dispose());
      cardMeshes.forEach((m) => m.material.dispose());
      renderer.dispose();
      if (dom.parentNode === host) {
        host.removeChild(dom);
      }
    };
  }, [items, stepAngle, rotateToIndex]);

  const activeDish = items[activeIndex] || items[0];
  const progressPct = ((activeIndex + 1) / items.length) * 100;

  return (
    <section
      id="gallery"
      ref={stageRef}
      className="hero-stage"
      onMouseEnter={() => {
        rotationRef.current.isHovered = true;
      }}
      onMouseLeave={() => {
        rotationRef.current.isHovered = false;
      }}
    >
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
        <div className="featured-card-overlay">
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

      {/* Bottom HUD matching reference screenshot */}
      <div className="hero-bottom-hud">
        <div className="hud-top-row">
          <div className="counter-block">
            <span className="counter-current">{String(activeIndex + 1).padStart(2, '0')}</span>
            <span className="counter-total">/ {items.length}</span>
            <div className="counter-dish-meta">
              <span className="counter-dish-name">{activeDish.title}</span>
              <span className="counter-dish-sub">Drag 3D ring, click any card, or use arrows</span>
            </div>
          </div>

          <div className="hud-controls-center">
            <button
              type="button"
              className="hud-arrow-btn"
              onClick={() => stepBy(-1)}
              aria-label="Previous dish"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="hud-arrow-btn"
              onClick={() => setAutoSpin((prev) => !prev)}
              aria-label={autoSpin ? 'Pause auto rotation' : 'Resume auto rotation'}
              title={autoSpin ? 'Pause Auto-Rotate' : 'Auto-Rotate'}
            >
              {autoSpin ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button
              type="button"
              className="hud-arrow-btn"
              onClick={() => stepBy(1)}
              aria-label="Next dish"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <button
            type="button"
            className="scroll-indicator"
            onClick={() => {
              const menuEl = document.getElementById('menu');
              if (menuEl) menuEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            title="Scroll to Signature Menu"
          >
            <span>MENU</span>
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
