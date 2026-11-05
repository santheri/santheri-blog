import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ marginTop: '80px', padding: '44px 0 56px', borderTop: '1px solid var(--line)', background: 'transparent' }} id="site-footer">
      <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '24px', flexWrap: 'wrap' }}>
        <div>
          <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
            <i></i>
            <span>SANTHERI</span>
          </Link>
          <small style={{ display: 'block', color: 'var(--ink-soft)', marginTop: '8px', fontSize: '13.5px' }}>
            Built with curiosity, kept with care. © 2026 Santheri
          </small>
        </div>

        <nav aria-label="Footer navigation" style={{ display: 'flex', gap: '20px', color: 'var(--ink-soft)', fontSize: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link to="/writing" style={{ transition: 'color 0.2s ease' }}>Writing</Link>
          <Link to="/projects" style={{ transition: 'color 0.2s ease' }}>Projects</Link>
          <Link to="/notes" style={{ transition: 'color 0.2s ease' }}>Notes</Link>
          <Link to="/about" style={{ transition: 'color 0.2s ease' }}>About</Link>
          <span style={{ color: 'var(--line)' }}>·</span>
          <a href="https://github.com/santheri" target="_blank" rel="noopener noreferrer" style={{ transition: 'color 0.2s ease' }}>GitHub</a>
          <a href="https://www.linkedin.com/in/santheri-bhat-349312212/" target="_blank" rel="noopener noreferrer" style={{ transition: 'color 0.2s ease' }}>LinkedIn</a>
          <a href="mailto:bhatsantheri@gmail.com" style={{ transition: 'color 0.2s ease' }}>Email</a>
        </nav>
      </div>
      <div className="bigmark" aria-hidden="true">Santheri</div>
    </footer>
  );
}
