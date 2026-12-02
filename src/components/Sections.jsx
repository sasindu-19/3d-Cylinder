import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Phone, Clock, CalendarCheck, ArrowDown } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = ['All', 'Mains', 'Pasta', 'Seafood', 'Cocktails', 'Desserts', 'Ambiance'];

function handle3DCardMove(e) {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  const rotateY = (x - 0.5) * 11;
  const rotateX = (0.5 - y) * 10;
  card.style.setProperty('--mx', `${x * 100}%`);
  card.style.setProperty('--my', `${y * 100}%`);
  card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
}

function handle3DCardLeave(e) {
  const card = e.currentTarget;
  card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
}

export function StorySection({ onOpenReserve, onExploreGallery }) {
  const storyRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.story-copy-anim', {
        y: 42,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: storyRef.current,
          start: 'top 78%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.story-image', {
        scale: 0.9,
        y: 35,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: storyRef.current,
          start: 'top 78%',
          toggleActions: 'play none none reverse',
        },
      });
    }, storyRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="story" ref={storyRef} className="story-wrapper">
      <div className="story-grid tilt-glass-panel">
        <div className="story-copy-anim">
          <div className="section-kicker">Our Culinary Philosophy</div>
          <h2 className="section-heading" style={{ marginBottom: 14 }}>
            Wood-Fired Heritage Meets Modern Artistry
          </h2>
          <p
            style={{
              fontSize: '0.96rem',
              lineHeight: 1.7,
              color: 'var(--text-secondary)',
              marginBottom: 20,
            }}
          >
            Every plate at Aurelia Bistro celebrates seasonal harvests, dry-aged cuts, and
            hand-rolled pasta finished over glowing white oak embers. Scroll into our 3D
            culinary carousel below to explore signature dishes from every angle.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" className="reserve-pill" onClick={() => onOpenReserve(null)}>
              <CalendarCheck size={16} />
              <span>Book Private Tasting</span>
            </button>
            <button type="button" className="hero-cta-secondary" onClick={onExploreGallery}>
              <span>Jump to 3D Gallery</span>
              <ArrowDown size={15} />
            </button>
          </div>

          <div className="story-stats">
            <div>
              <div className="stat-value">18+</div>
              <div className="stat-label">Signature Creations</div>
            </div>
            <div>
              <div className="stat-value">42 Days</div>
              <div className="stat-label">In-House Dry Aging</div>
            </div>
            <div>
              <div className="stat-value">4.9 ★</div>
              <div className="stat-label">Guest Experience</div>
            </div>
          </div>
        </div>

        <div className="story-image-frame">
          <img
            src="/images/restaurant-interior.jpg"
            alt="Aurelia Bistro Dining Room"
            className="story-image"
          />
        </div>
      </div>
    </section>
  );
}

export function MenuAndContactSections({ items, onSelectDish }) {
  const [selectedCat, setSelectedCat] = useState('All');
  const mainRef = useRef(null);

  const filtered =
    selectedCat === 'All'
      ? items.slice(0, 9)
      : items.filter((item) => item.category === selectedCat);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.menu-card', {
        y: 36,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.menu-grid',
          start: 'top 82%',
          toggleActions: 'play none none none',
        },
      });

      gsap.from('.contact-info-card', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '#contact',
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });
    }, mainRef);

    return () => ctx.revert();
  }, [selectedCat]);

  return (
    <main ref={mainRef} className="content-sections">
      {/* Signature Menu Section */}
      <section id="menu">
        <div className="section-header">
          <div>
            <div className="section-kicker">Curated Tasting Menu</div>
            <h2 className="section-heading">Crafted for the Senses</h2>
          </div>

          <div className="category-filter-row">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip ${selectedCat === cat ? 'active' : ''}`}
                onClick={() => setSelectedCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="menu-grid">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="menu-card tilt-3d-card"
              onClick={() => onSelectDish(item)}
              onMouseMove={handle3DCardMove}
              onMouseLeave={handle3DCardLeave}
            >
              <div className="menu-card-img-wrap">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span className="menu-card-tag">{item.category}</span>
              </div>
              <div className="menu-card-body">
                <div className="menu-card-top">
                  <h3 className="menu-card-title">{item.title}</h3>
                  <span className="menu-card-price">{item.price}</span>
                </div>
                <p className="menu-card-desc">{item.tagline}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Contact / Experience Band */}
      <section
        id="contact"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 18,
          marginBottom: 48,
        }}
      >
        <div
          className="contact-info-card tilt-3d-card"
          onMouseMove={handle3DCardMove}
          onMouseLeave={handle3DCardLeave}
          style={{
            padding: 24,
            borderRadius: 18,
            background: 'var(--card-surface)',
            border: '1px solid var(--card-border)',
          }}
        >
          <MapPin size={22} color="var(--accent)" style={{ marginBottom: 10 }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>Location</h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            48 Cinnamon Gardens Ave, Colombo 07 (Demo Address)
          </p>
        </div>

        <div
          className="contact-info-card tilt-3d-card"
          onMouseMove={handle3DCardMove}
          onMouseLeave={handle3DCardLeave}
          style={{
            padding: 24,
            borderRadius: 18,
            background: 'var(--card-surface)',
            border: '1px solid var(--card-border)',
          }}
        >
          <Clock size={22} color="var(--accent)" style={{ marginBottom: 10 }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>Opening Hours</h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Tue – Sun · 12:00 PM – 11:30 PM
          </p>
        </div>

        <div
          className="contact-info-card tilt-3d-card"
          onMouseMove={handle3DCardMove}
          onMouseLeave={handle3DCardLeave}
          style={{
            padding: 24,
            borderRadius: 18,
            background: 'var(--card-surface)',
            border: '1px solid var(--card-border)',
          }}
        >
          <Phone size={22} color="var(--accent)" style={{ marginBottom: 10 }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>Concierge</h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            +94 11 234 5678 · reservations@aurelia.demo
          </p>
        </div>
      </section>

      <footer className="footer-bar">
        Aurelia Bistro · Three.js + GSAP + Lenis Smooth Scroll Showcase (React + Vite)
      </footer>
    </main>
  );
}
