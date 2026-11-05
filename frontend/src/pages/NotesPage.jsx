import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchNotes } from '../api';

const DEFAULT_NOTES = [
  {
    id: 'default-1',
    created_at: '2026-10-04T12:00:00Z',
    title: 'The illusion of immediate comprehension',
    thought: 'Reading about an architecture pattern gives you the feeling of knowing it. Building it and watching edge cases break at 2 AM is when you actually understand it.'
  },
  {
    id: 'default-2',
    created_at: '2026-09-28T12:00:00Z',
    title: 'Why agents need constrained memory, not infinite context',
    thought: 'Expanding the context window is like giving someone a bigger desk. It helps, but if their filing system is broken, more space just means more clutter.'
  },
  {
    id: 'default-3',
    created_at: '2026-09-19T12:00:00Z',
    title: 'Field note: Telangana backroads',
    thought: 'The moment you lose 5G signal on country roads, your attention shifts outward. The trees look sharper, the air smells like damp soil, and you realize how much background mental bandwidth connectivity consumes.'
  },
  {
    id: 'default-4',
    created_at: '2026-09-10T12:00:00Z',
    title: 'On building software with taste',
    thought: 'Speed and features are cheap. Restraint, clarity, and thoughtful typography are expensive because they require deliberate decisions about what NOT to build.'
  }
];

export default function NotesPage() {
  const [notes, setNotes] = useState(DEFAULT_NOTES);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);

  useEffect(() => {
    loadNotes();
  }, []);

  // Keyboard shortcut (ESC) to dismiss modal popup
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedNote(null);
      }
    };
    if (selectedNote) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedNote]);

  const loadNotes = async () => {
    try {
      const data = await fetchNotes();
      if (Array.isArray(data) && data.length > 0) {
        setNotes(data);
      }
    } catch (err) {
      console.warn('Could not load dynamic notes from backend, using defaults:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Field Note';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const handleCopyNote = (note, e) => {
    if (e) e.stopPropagation();
    const textToCopy = `"${note.thought}" — Santheri (${note.title})`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(note.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredNotes = notes.filter((n) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (n.title && n.title.toLowerCase().includes(q)) ||
      (n.thought && n.thought.toLowerCase().includes(q))
    );
  });

  const spineColors = ['var(--leaf)', 'var(--clay)', 'var(--moss)', 'var(--sand-deep)'];

  return (
    <main className="wrap" id="notes-page-container" style={{ paddingBottom: '90px' }}>
      {/* Editorial Page Header */}
      <div className="ph" style={{ paddingTop: '28px' }}>
        <svg className="contours" viewBox="0 0 760 760" aria-hidden="true">
          <path d="M380 60c140 0 260 90 290 210s-30 250-150 330-290 80-380-10S10 380 90 250 240 60 380 60z" />
          <path d="M380 110c120 0 220 76 250 180s-24 220-128 288-250 66-326-14S58 380 126 270 260 110 380 110z" />
          <path d="M380 160c100 0 184 62 210 150s-20 190-106 246-208 52-272-18S106 380 162 292 280 160 380 160z" />
          <path d="M380 210c82 0 148 50 170 120s-16 156-86 202-166 38-218-22S154 380 200 312 300 210 380 210z" />
          <path d="M380 262c62 0 112 38 128 90s-12 120-66 156-124 22-160-26 0-112 36-150 24-70 62-70z" />
        </svg>

        <div style={{ marginBottom: '30px' }}>
          <Link className="back" to="/" id="link-back-home">
            <b>←</b> Back home
          </Link>
        </div>

        <div className="nh">
          <div className="nbicon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              <path d="M6 6h10M6 10h10M6 14h6" />
            </svg>
          </div>
          <div>
            <div className="eyebrow">Field notes & observations</div>
            <h1 className="serif">
              Small thoughts & field notes<span className="sq"></span>
            </h1>
          </div>
        </div>
      </div>

      {/* Tools: Search bar and count */}
      <div className="tools">
        <div className="sbox">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            placeholder="Search through notes…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              width: '100%',
              fontSize: '16px',
              fontFamily: 'inherit',
              color: 'var(--ink)'
            }}
            aria-label="Search through field notes"
          />
        </div>
        <div className="count">
          Showing <b>{filteredNotes.length}</b> {filteredNotes.length === 1 ? 'thought' : 'thoughts'}
        </div>
      </div>

      {/* Notes Grid */}
      <section style={{ marginTop: '30px' }}>
        {loading ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--ink-soft)' }}>
            Loading field notes...
          </div>
        ) : filteredNotes.length === 0 ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--ink-soft)', fontFamily: 'var(--font-serif)', fontSize: '20px' }}>
            No notes found matching "{searchQuery}".
          </div>
        ) : (
          <div className="notes-grid">
            {filteredNotes.map((note, idx) => (
              <article
                key={note.id}
                className="ncard"
                onClick={() => setSelectedNote(note)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNote(note);
                  }
                }}
                id={`note-card-${note.id}`}
                title="Click to open note in popup window"
              >
                <div className="sp" style={{ background: spineColors[idx % spineColors.length] }}></div>
                <div className="top">
                  <span>{formatDate(note.created_at || note.date)} · FIELD NOTE</span>
                  <span
                    className="cp"
                    onClick={(e) => handleCopyNote(note, e)}
                    role="button"
                    tabIndex={0}
                  >
                    {copiedId === note.id ? 'Copied ✓' : 'Copy quote'}
                  </span>
                </div>
                <h3>{note.title}</h3>
                <p>{note.thought}</p>
                <span className="rd">
                  Open note
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Tilted Reminder Sticky Note */}
      <div className="reminder">
        <div className="eyebrow" style={{ color: 'var(--leaf)' }}>A gentle reminder</div>
        <h4>Write it down while it is fresh.</h4>
        <p>
          The half-baked ideas forgotten by tomorrow are often the ones that held the most honest truth.
        </p>
      </div>

      {/* Note Reader Modal Popup Window */}
      {selectedNote && (
        <div
          className="note-modal-backdrop"
          onClick={() => setSelectedNote(null)}
          id="note-modal-overlay"
        >
          <div
            className="note-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-modal-title"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: '24px',
              padding: '36px',
              maxWidth: '620px',
              width: '92%',
              boxShadow: '0 24px 60px rgba(38, 54, 47, 0.16)',
              position: 'relative'
            }}
          >
            {/* Top Bar: Clean typography on left, isolated close button on right */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginBottom: '22px' }}>
              <div>
                <span className="eyebrow" style={{ color: 'var(--leaf)' }}>
                  {formatDate(selectedNote.created_at || selectedNote.date)} · FIELD NOTE
                </span>
                <span style={{ fontSize: '13px', color: 'var(--ink-soft)', fontStyle: 'italic', fontFamily: 'var(--font-serif)', display: 'block', marginTop: '4px' }}>
                  Santheri Bhat's Notebook
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                style={{
                  background: 'var(--sage)',
                  border: 'none',
                  color: 'var(--ink)',
                  cursor: 'pointer',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  lineHeight: '1',
                  transition: 'background 0.15s ease'
                }}
                aria-label="Close note popup"
                title="Close (ESC)"
              >
                ✕
              </button>
            </div>

            {/* Note Title */}
            <h2
              id="note-modal-title"
              className="serif"
              style={{
                fontSize: '28px',
                lineHeight: '1.25',
                color: 'var(--ink)',
                marginBottom: '20px'
              }}
            >
              {selectedNote.title}
            </h2>

            {/* Note Full Thought / Content */}
            <div
              style={{
                background: 'var(--bg)',
                padding: '24px',
                borderRadius: '16px',
                border: '1px solid var(--line)',
                marginBottom: '28px'
              }}
            >
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '18px',
                  lineHeight: '1.75',
                  color: 'var(--ink)',
                  whiteSpace: 'pre-wrap',
                  margin: 0
                }}
              >
                "{selectedNote.thought}"
              </p>
            </div>

            {/* Footer with actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                onClick={(e) => handleCopyNote(selectedNote, e)}
                className="chip c-s"
                style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit' }}
              >
                {copiedId === selectedNote.id ? 'Copied to clipboard ✓' : 'Copy quote'}
              </button>

              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="btn sm"
                style={{ cursor: 'pointer' }}
              >
                Close note
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
