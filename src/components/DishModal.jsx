import React from 'react';
import { X, Flame, Clock, Sparkles, CalendarCheck } from 'lucide-react';

export default function DishModal({ dish, onClose, onReserve }) {
  if (!dish) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden' }}>
          <img
            src={dish.image}
            alt={dish.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(10,12,18,0.85), transparent 55%)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              padding: '20px 24px',
              color: '#fff',
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#fbbf24',
                }}
              >
                {dish.category}
              </span>
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontSize: '1.9rem',
                  fontWeight: 700,
                  lineHeight: 1.08,
                }}
              >
                {dish.title}
              </h2>
            </div>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fbbf24' }}>
              {dish.price}
            </span>
          </div>
        </div>

        <div style={{ padding: '22px 24px 26px' }}>
          <p style={{ fontSize: '0.94rem', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: 18 }}>
            {dish.description}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'var(--progress-track)',
              marginBottom: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}>
              <Clock size={15} color="var(--accent)" />
              <span>{dish.prepTime}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}>
              <Flame size={15} color="var(--accent)" />
              <span>{dish.highlight}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}>
              <Sparkles size={15} color="var(--accent)" />
              <span>{dish.pairing}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="filter-chip" onClick={onClose}>
              Back to 3D Ring
            </button>
            <button
              type="button"
              className="reserve-pill"
              onClick={() => {
                onClose();
                onReserve(dish);
              }}
            >
              <CalendarCheck size={16} />
              <span>Reserve Chef&apos;s Table</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
