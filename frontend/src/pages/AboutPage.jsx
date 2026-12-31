import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchAboutProfile, getImageUrl } from '../api';
import MarkdownRenderer from '../components/MarkdownRenderer';

const DEFAULT_BIO = `I build software, explore AI, travel when I get the chance, and write about the things I'm trying to understand a little better.

I currently work as a software engineer, spending a large part of my time around intelligent agent systems, modern web tools, and building resilient backend architecture.

Outside of work, I travel slowly, take quiet road trips through scenic country roads, read widely, and jot down field notes on what catches my attention.

This website is where I keep all of it — code experiments, travel essays, field notes, and everything in between.`;

export default function AboutPage() {
  const [profile, setProfile] = useState({
    headline: 'A developer\'s mind, a traveler\'s heart.',
    bio: DEFAULT_BIO,
    avatar_image: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAbout() {
      try {
        const data = await fetchAboutProfile();
        if (data) {
          // Headline is pinned in code; the backend profile headline
          // ('A little bit about me.') should not override it.
          setProfile({ ...data, headline: "A developer's mind, a traveler's heart." });
        }
      } catch (err) {
        console.warn('Could not load dynamic about profile, using default:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAbout();
  }, []);

  const avatarSrc = profile.avatar_image ? getImageUrl(profile.avatar_image) : '/santheri.jpg';

  return (
    <main className="wrap" id="about-page-container" style={{ paddingBottom: '90px' }}>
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

        <div className="eyebrow g">About Santheri</div>
        <h1 className="serif">
          {profile.headline || "A developer's mind, a traveler's heart."}
          <span className="sq"></span>
        </h1>
      </div>

      {/* Main Two-Column About Section */}
      <div className="abt">
        <div className="copy">
          {profile.bio ? (
            <MarkdownRenderer content={profile.bio} />
          ) : (
            <>
              <p>
                I build software, explore AI, travel when I get the chance, and write
                about the things I'm trying to understand a little better.
              </p>
              <p>
                I currently work as a software engineer, spending a large part of my time
                around intelligent agent systems, modern web tools, and building resilient backend
                architecture.
              </p>
              <p>
                Outside of work, I travel slowly, take quiet road trips through scenic
                country roads, read widely, and jot down field notes on what catches my
                attention.
              </p>
              <p>
                This website is where I keep all of it — code experiments, travel essays,
                field notes, and everything in between.
              </p>
            </>
          )}

          <div className="acts">
            <Link className="btn" to="/writing" id="btn-read-stories">
              Read my stories →
            </Link>
            <Link className="btn ghost" to="/projects" id="btn-view-projects">
              View projects →
            </Link>
          </div>
        </div>

        {/* Right Column: Animated Portrait with concentric spinning rings + Love & Explore cards */}
        <div>
          <div className="portrait">
            <div className="r1" aria-hidden="true"></div>
            <div className="r2" aria-hidden="true"></div>
            <div className="halo">
              <img
                src={avatarSrc}
                alt="Santheri"
                className="avatar-photo"
                onError={(e) => {
                  e.currentTarget.src = '/santheri.jpg';
                }}
              />
            </div>
            <div className="cap">DEVELOPER &amp; TRAVELER</div>
          </div>

          <div className="love" style={{ marginTop: '74px' }}>
            <div className="eyebrow" style={{ color: 'var(--leaf)' }}>Principles &amp; craft</div>
            <h3 className="serif">Things I value</h3>
            <ul>
              <li>
                <span className="ic" aria-hidden="true">✦</span>
                <span>Clean, well-thought-out code and systems</span>
              </li>
              <li>
                <span className="ic" aria-hidden="true">✦</span>
                <span>Slow travel, quiet roads, and long drives</span>
              </li>
              <li>
                <span className="ic" aria-hidden="true">✦</span>
                <span>Good books on technology and human nature</span>
              </li>
              <li>
                <span className="ic" aria-hidden="true">✦</span>
                <span>Fresh morning coffee and unhurried thoughts</span>
              </li>
            </ul>
          </div>

          <div className="explore">
            <div className="eyebrow">Next destinations</div>
            <p className="t">
              Quiet backwaters, winding mountain roads, and places where connectivity fades.
            </p>
          </div>
        </div>
      </div>

      {/* Outside of code 4-card grid */}
      <section style={{ marginTop: '90px' }}>
        <div className="eyebrow g">Life away from screens</div>
        <h2 className="serif" style={{ fontSize: '38px', fontWeight: 300, margin: '10px 0 0' }}>
          Outside of code.
        </h2>

        <div className="outside" style={{ marginTop: '28px' }}>
          <div className="out" style={{ background: 'var(--sage)' }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              <path d="M6 6h10M6 10h10M6 14h6" />
            </svg>
            <div>
              <h4>Books</h4>
              <p>Philosophy, computing, essays, and human behavior.</p>
            </div>
          </div>

          <div className="out" style={{ background: 'var(--blush)' }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
              <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
              <line x1="6" y1="1" x2="6" y2="4" />
              <line x1="10" y1="1" x2="10" y2="4" />
              <line x1="14" y1="1" x2="14" y2="4" />
            </svg>
            <div>
              <h4>Filter Coffee</h4>
              <p>Brewed fresh, dark, and unhurried every single morning.</p>
            </div>
          </div>

          <div className="out" style={{ background: 'var(--sand)' }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
            <div>
              <h4>Road Trips</h4>
              <p>Exploring quiet village lanes, ghat roads, and backwaters.</p>
            </div>
          </div>

          <div className="out" style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <div>
              <h4>Photography</h4>
              <p>Capturing the quiet geometry of light, textures, and landscapes.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
