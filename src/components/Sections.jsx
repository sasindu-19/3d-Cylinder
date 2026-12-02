import React, { useState } from 'react';
import { MapPin, Phone, Clock, CalendarCheck, ArrowDown } from 'lucide-react';

const CATEGORIES = ['All', 'Mains', 'Pasta', 'Seafood', 'Cocktails', 'Desserts', 'Ambiance'];

export function StorySection({ onOpenReserve, onExploreGallery }) {
  return (
    <section id="story" className="story-wrapper">
      <div className="story-grid">
        <div>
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
            hand-rolled pasta finished over glowing white oak embers. Explore our interactive
            3D culinary gallery below before reserving your evening table.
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

        <img
          src="/images/restaurant-interior.jpg"
          alt="Aurelia Bistro Dining Room"
          className="story-image"
        />
      </div>
    </section>
  );
}

export function MenuAndContactSections({ items, onSelectDish }) {
  const [selectedCat, setSelectedCat] = useState('All');

  const filtered =
    selectedCat === 'All'
      ? items.slice(0, 9)
      : items.filter((item) => item.category === selectedCat);

  return (
    <main className="content-sections">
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
            <article key={item.id} className="menu-card" onClick={() => onSelectDish(item)}>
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
        Aurelia Bistro · Three.js Hero + 3D Cylinder Showcase Prototype (React + Vite)
      </footer>
    </main>
  );
}
