import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';

export default function ReserveModal({ isOpen, onClose, preselectedDish }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    guests: '2 Guests',
    date: '2026-12-12',
    time: '19:30',
    note: preselectedDish ? `Interested in tasting: ${preselectedDish.title}` : '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={resetAndClose} role="dialog" aria-modal="true">
      <div className="modal-card" style={{ padding: '28px 28px 26px' }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={resetAndClose} aria-label="Close">
          <X size={18} />
        </button>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '18px 8px' }}>
            <CheckCircle2 size={48} color="var(--accent)" style={{ margin: '0 auto 12px' }} />
            <h3
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: '1.8rem',
                marginBottom: 8,
              }}
            >
              Table Request Confirmed
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
              Demo reservation created for <strong>{form.name || 'Guest'}</strong> ({form.guests}) on{' '}
              <strong>{form.date}</strong> at <strong>{form.time}</strong>.
            </p>
            <button type="button" className="reserve-pill" onClick={resetAndClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="section-kicker">Client Demo Booking Flow</div>
            <h3
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: '1.9rem',
                marginBottom: 6,
              }}
            >
              Reserve Your Table
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
              Interactive reservation modal ready to connect to your client&apos;s booking API or WhatsApp.
            </p>

            <div className="form-grid" style={{ marginBottom: 14 }}>
              <div className="form-field">
                <label htmlFor="guest-name">Guest Name</label>
                <input
                  id="guest-name"
                  required
                  placeholder="e.g. Kasun Perera"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="guest-count">Party Size</label>
                <select
                  id="guest-count"
                  value={form.guests}
                  onChange={(e) => setForm({ ...form, guests: e.target.value })}
                >
                  <option>2 Guests</option>
                  <option>4 Guests</option>
                  <option>6 Guests</option>
                  <option>Private Chef&apos;s Table (8+)</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="res-date">Date</label>
                <input
                  id="res-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="res-time">Seating Time</label>
                <select
                  id="res-time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                >
                  <option value="18:30">18:30 — Sunset</option>
                  <option value="19:30">19:30 — Prime</option>
                  <option value="20:45">20:45 — Late Dining</option>
                </select>
              </div>
            </div>

            <div className="form-field" style={{ marginBottom: 18 }}>
              <label htmlFor="res-note">Special Request / Dish Note</label>
              <input
                id="res-note"
                placeholder="Window seat, anniversary, or tasting preference"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="filter-chip" onClick={resetAndClose}>
                Cancel
              </button>
              <button type="submit" className="reserve-pill">
                Confirm Demo Booking
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
