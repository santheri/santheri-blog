import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts, subscribeToNewsletter } from '../api';

const DEFAULT_POSTS = [
  {
    id: 'llm-article',
    slug: 'what-actually-happens-when-you-call-an-llm',
    title: 'What Actually Happens When You Call an LLM?',
    category: 'Technology',
    description: 'A friendly look at the systems behind the tools we use every day.',
    reading_time: '8 min read',
    created_at: '2026-10-05T12:00:00Z',
    theme: 'p1'
  },
  {
    id: 'slowing-down',
    slug: 'the-art-of-slowing-down-in-an-accelerating-world',
    title: 'The Art of Slowing Down in an Accelerating World',
    category: 'Life',
    description: 'Finding stillness, noticing details, and making room for what matters.',
    reading_time: '5 min read',
    created_at: '2026-10-04T12:00:00Z',
    theme: 'p2'
  },
  {
    id: 'vizag-colony',
    slug: 'vizag-colony-backwaters',
    title: 'Vizag Colony Backwaters: A slow travel story',
    category: 'Travel',
    description: 'A day trip full of quiet roads, unexpected stops, and fresh air.',
    reading_time: '6 min read',
    created_at: '2026-09-20T12:00:00Z',
    theme: 'p3'
  }
];

export default function HomePage() {
  const [posts, setPosts] = useState(DEFAULT_POSTS);
  const [loading, setLoading] = useState(true);

  // Newsletter state
  const [subEmail, setSubEmail] = useState('');
  const [subStatus, setSubStatus] = useState(null); // { type: 'success' | 'error', message: string }
  const [subLoading, setSubLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchPosts();
        if (Array.isArray(data) && data.length > 0) {
          // Merge with themes
          const themes = ['p1', 'p2', 'p3'];
          const enriched = data.slice(0, 3).map((p, idx) => ({
            ...p,
            theme: themes[idx % 3]
          }));
          setPosts(enriched);
        }
      } catch (err) {
        console.warn('Could not load dynamic posts, using editorial defaults:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!subEmail || !subEmail.includes('@')) {
      setSubStatus({ type: 'error', message: 'Enter a valid email address to subscribe.' });
      return;
    }
    setSubLoading(true);
    setSubStatus(null);
    try {
      const res = await subscribeToNewsletter(subEmail.trim());
      setSubStatus({ 
        type: 'success', 
        message: res.message || 'Subscribed. Watch your inbox for the next letter.' 
      });
      setSubEmail('');
    } catch (err) {
      setSubStatus({
        type: 'error',
        message: err.message || 'Unable to subscribe right now. Please try again.'
      });
    } finally {
      setSubLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div id="home-page-container">
      {/* =========================================================================
          HERO SECTION WITH CONTOURS & ANIMATED ASTROLABE STAGE
          ========================================================================= */}
      <div className="hero">
        <svg className="contours" viewBox="0 0 760 760" aria-hidden="true">
          <path d="M380 60c140 0 260 90 290 210s-30 250-150 330-290 80-380-10S10 380 90 250 240 60 380 60z" />
          <path d="M380 110c120 0 220 76 250 180s-24 220-128 288-250 66-326-14S58 380 126 270 260 110 380 110z" />
          <path d="M380 160c100 0 184 62 210 150s-20 190-106 246-208 52-272-18S106 380 162 292 280 160 380 160z" />
          <path d="M380 210c82 0 148 50 170 120s-16 156-86 202-166 38-218-22S154 380 200 312 300 210 380 210z" />
          <path d="M380 262c62 0 112 38 128 90s-12 120-66 156-124 22-160-26 0-112 36-150 24-70 62-70z" />
        </svg>

        <div className="wrap">
          <div>
            <div className="eyebrow">Software · AI · Life</div>
            <h1 className="serif">
              Hi, I'm Santheri<span className="sq"></span>
            </h1>
            <p className="lead">
              I build software, explore AI, travel when I get the chance, and
              write things down so I don't forget them.
            </p>

            <div className="cta-row">
              <Link to="/about" className="btn" id="btn-hero-about">
                About me
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </Link>
              <Link to="/projects" className="ghost" id="btn-hero-projects">
                View projects <span>→</span>
              </Link>
            </div>

            <div className="now-row">
              <span className="chip">
                <span className="dot"></span>
                <b>Now</b> building small tools
              </span>
              <span className="chip">
                <b>Reading</b> about how LLMs reason
              </span>
              <span className="chip">
                <b>Next trip</b> somewhere quiet
              </span>
            </div>
          </div>

          {/* Interactive Celestial Stage */}
          <div className="portrait-stage-card">
            <span className="tag">A little about me</span>
            <svg
              className="sparkle"
              style={{ right: '34px', top: '34px' }}
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 1c.6 5.6 5.4 10.4 11 11-5.6.6-10.4 5.4-11 11-.6-5.6-5.4-10.4-11-11 5.6-.6 10.4-5.4 11-11z" />
            </svg>
            <svg
              className="sparkle"
              style={{ left: '46px', bottom: '150px' }}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 1c.6 5.6 5.4 10.4 11 11-5.6.6-10.4 5.4-11 11-.6-5.6-5.4-10.4-11-11 5.6-.6 10.4-5.4 11-11z" />
            </svg>

            <div className="stage">
              <div className="ring2"></div>
              <div className="ring"></div>
              <div className="halo"></div>

              <svg className="orbit" viewBox="0 0 340 340" aria-hidden="true">
                <g fill="none" stroke="var(--blush-deep)" strokeWidth="1.2" opacity=".7">
                  <circle cx="170" cy="170" r="120" />
                  <circle cx="170" cy="170" r="84" />
                </g>
                <circle
                  className="ticks"
                  cx="170"
                  cy="170"
                  r="138"
                  fill="none"
                  stroke="var(--clay)"
                  strokeWidth="7"
                  strokeDasharray="1.2 10.5"
                  opacity=".45"
                />
                <g className="spin-slow">
                  <path d="M170 66 260 118 80 222Z" fill="none" stroke="var(--moss)" strokeWidth="1.2" opacity=".6" />
                  <circle cx="170" cy="66" r="5.5" fill="var(--clay)" />
                  <circle cx="260" cy="118" r="6.5" fill="var(--leaf)" />
                  <circle cx="80" cy="222" r="5" fill="var(--moss)" />
                </g>
                <path
                  d="M170 70 184 156 270 170 184 184 170 270 156 184 70 170 156 156Z"
                  transform="translate(170 170) rotate(45) scale(.7) translate(-170 -170)"
                  fill="var(--blush-deep)"
                  opacity=".8"
                />
                <g className="needle">
                  <path d="M170 70 184 156 270 170 184 184 170 270 156 184 70 170 156 156Z" fill="var(--leaf)" />
                  <path d="M170 70 184 156 156 156Z" fill="var(--clay)" />
                </g>
                <circle cx="170" cy="170" r="13" fill="var(--surface)" />
                <circle cx="170" cy="170" r="5" fill="var(--clay)" />
              </svg>

              {/* Floating Orbs */}
              <div className="orb o1" title="Code">
                <svg viewBox="0 0 24 24">
                  <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
                </svg>
              </div>
              <div className="orb o2" title="Travel">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="m15.5 8.5-2 5-5 2 2-5z" />
                </svg>
              </div>
              <div className="orb o3" title="Writing">
                <svg viewBox="0 0 24 24">
                  <path d="M4 20l1-4L16 5a2.1 2.1 0 0 1 3 3L8 19z" />
                  <path d="M14 7l3 3" />
                </svg>
              </div>
              <div className="orb o4" title="AI">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
                </svg>
              </div>

              {/* Real-time Code Typing Snippet */}
              <div className="snip" aria-hidden="true">
                <span className="dot"></span>
                <code>
                  <span className="typed">
                    <span className="kw">const</span> mood = <span className="str">"curious"</span>;
                  </span>
                </code>
              </div>
            </div>

            <div className="status">
              <div className="tick">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 12 5 5 9-10" />
                </svg>
              </div>
              <div>
                <strong>Curious by nature</strong>
                <span>Always learning something new</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          RIBBON MARQUEE WITH INFINITE ANIMATION
          ========================================================================= */}
      <div className="ribbon-wrap" aria-hidden="true">
        <div className="ribbon">
          <div className="track">
            <span>Software</span>
            <span>Artificial intelligence</span>
            <span>Slow travel</span>
            <span>Small notes</span>
            <span>Good tools</span>
            <span>Quiet roads</span>
            <span>Software</span>
            <span>Artificial intelligence</span>
            <span>Slow travel</span>
            <span>Small notes</span>
            <span>Good tools</span>
            <span>Quiet roads</span>
          </div>
        </div>
      </div>

      <main className="wrap">
        {/* =========================================================================
            LATEST WRITING / THE JOURNAL
            ========================================================================= */}
        <section id="writing" style={{ paddingTop: '72px' }}>
          <div className="sec-head">
            <div>
              <div className="eyebrow">The journal</div>
              <h2 className="serif">Latest writing</h2>
              <svg className="squiggle" width="120" height="12" viewBox="0 0 120 12" fill="none" stroke="var(--clay)" strokeWidth="2.4" strokeLinecap="round">
                <path d="M2 6c10-8 18 8 28 0s18 8 28 0 18 8 28 0 18 8 28 0" />
              </svg>
            </div>
            <Link to="/writing" className="ghost" id="link-view-all-stories">
              View all stories <span>→</span>
            </Link>
          </div>

          <div className="editorial-posts-grid">
            {posts.map((post, idx) => {
              const theme = post.theme || (idx === 0 ? 'p1' : idx === 1 ? 'p2' : 'p3');
              const catColor = (post.category || '').toLowerCase() === 'technology' ? 'var(--leaf)' : (post.category || '').toLowerCase() === 'life' ? 'var(--clay)' : '#7a6b52';
              
              return (
                <Link 
                  key={post.id} 
                  to={`/writing/${post.slug || post.id}`} 
                  className={`editorial-post-card ${theme}`}
                  id={`home-story-card-${post.id}`}
                >
                  <span className="pill" style={{ color: catColor }}>
                    {post.category || 'Story'}
                  </span>

                  {/* Editorial SVG art according to post theme */}
                  {theme === 'p1' && (
                    <svg className="art" viewBox="0 0 360 230" aria-hidden="true">
                      <g stroke="var(--moss)" strokeWidth="1.3" opacity=".7">
                        <path d="M120 120 220 70M120 120 230 150M120 120 90 190M220 70 290 120M230 150 290 120M220 70 250 30M230 150 270 200M90 190 230 150" />
                      </g>
                      <circle cx="250" cy="110" r="78" fill="var(--blush)" opacity=".75" />
                      <circle cx="250" cy="110" r="52" fill="var(--sage-deep)" />
                      <g stroke="var(--leaf)" strokeWidth="3" strokeLinecap="round">
                        <path d="M250 74v72M214 110h72M224 84l52 52M276 84l-52 52" />
                      </g>
                      <g fill="var(--leaf)">
                        <circle cx="120" cy="120" r="7" />
                        <circle cx="220" cy="70" r="5" />
                        <circle cx="90" cy="190" r="5" />
                      </g>
                      <g fill="var(--clay)">
                        <circle cx="290" cy="120" r="5" />
                        <circle cx="230" cy="150" r="4" />
                      </g>
                    </svg>
                  )}

                  {theme === 'p2' && (
                    <svg className="art" viewBox="0 0 360 230" aria-hidden="true">
                      <g fill="none" stroke="var(--blush-deep)" strokeWidth="1.2" opacity=".7">
                        <circle cx="190" cy="105" r="70" />
                        <circle cx="190" cy="105" r="95" />
                        <circle cx="190" cy="105" r="120" />
                      </g>
                      <g className="breathe">
                        <path d="M190 160C140 125 128 100 140 78c12-22 40-22 50 0 10-22 38-22 50 0 12 22 0 47-50 82z" fill="var(--blush-deep)" />
                        <path d="M150 100q40-28 80 0" stroke="var(--surface)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                      </g>
                      <g fill="var(--clay)" opacity=".7">
                        <circle cx="70" cy="60" r="4" />
                        <circle cx="300" cy="70" r="3" />
                        <circle cx="320" cy="150" r="5" />
                      </g>
                    </svg>
                  )}

                  {theme === 'p3' && (
                    <svg className="art" viewBox="0 0 360 230" aria-hidden="true">
                      <circle cx="290" cy="60" r="26" fill="var(--blush-deep)" opacity=".55" />
                      <path d="M20 160 90 110l50 36 60-56 70 60 70-50v130H20z" fill="var(--sand-deep)" opacity=".35" />
                      <path d="M40 120c40-60 90-60 130-10s100 50 150-20" stroke="var(--moss)" strokeWidth="7" fill="none" strokeLinecap="round" />
                      <path d="M60 150l40-30 40 20 40-30" stroke="var(--sand-deep)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                      <circle cx="92" cy="86" r="12" fill="var(--clay)" />
                      <circle cx="268" cy="126" r="12" fill="var(--clay)" />
                      <circle cx="92" cy="86" r="4" fill="var(--surface)" />
                      <circle cx="268" cy="126" r="4" fill="var(--surface)" />
                    </svg>
                  )}

                  <h3 className="serif">{post.title}</h3>
                  {post.description && <p>{post.description}</p>}

                  <div className="meta">
                    <span>{post.reading_time || '5 min read'} · {formatDate(post.created_at)}</span>
                    <span className="go" aria-hidden="true">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* =========================================================================
            ABOUT NOTE: "A developer's mind, a traveler's heart"
            ========================================================================= */}
        <section id="about" style={{ paddingTop: '84px' }}>
          <div className="editorial-note">
            <div className="bgcircle"></div>
            <div className="bgcircle two"></div>
            <div style={{ position: 'relative', zIndex: 2 }}>
              <div className="eyebrow" style={{ color: 'var(--leaf)' }}>
                A note from Santheri
              </div>
              <h2 className="serif">
                A developer's mind,<br />a traveler's heart.
              </h2>
              <p>
                I'm interested in the small things that make life and technology
                more thoughtful — good ideas, useful tools, and places worth
                exploring.
              </p>
              <div className="skills-list">
                <span>Software</span>
                <span>AI &amp; LLMs</span>
                <span>Writing</span>
                <span>Slow travel</span>
                <span>Photography</span>
                <span>Notes to self</span>
              </div>
              <Link to="/about" className="btn sm" id="btn-note-about">
                More about me
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </Link>
            </div>

            <div className="figure">
              <div className="big">
                <div className="ring-d"></div>
                <svg className="split" viewBox="0 0 300 300" aria-hidden="true">
                  <defs>
                    <clipPath id="disc-home">
                      <circle cx="150" cy="150" r="150" />
                    </clipPath>
                    <pattern id="dots-home" width="14" height="14" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="1.2" fill="var(--moss)" opacity=".55" />
                    </pattern>
                  </defs>
                  <g clipPath="url(#disc-home)">
                    <rect width="300" height="300" fill="var(--sand)" />
                    {/* Traveler's heart (mountains, sun & trail) */}
                    <circle cx="232" cy="86" r="22" fill="var(--blush-deep)" opacity=".8" />
                    <path d="M150 214 205 160 232 192 262 144 320 214V300H150Z" fill="var(--sand-deep)" opacity=".5" />
                    <path d="M150 252 212 204 246 238 280 198 320 230V300H150Z" fill="var(--moss)" opacity=".55" />
                    <path className="draw" style={{ strokeDasharray: '3 7' }} d="M178 288C204 262 244 272 232 244S262 220 276 198" fill="none" stroke="var(--clay)" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx="279" cy="190" r="7" fill="var(--clay)" />
                    <circle cx="279" cy="190" r="2.5" fill="var(--surface)" />

                    {/* Developer's mind (window & code cards) */}
                    <path d="M175 0C150 80 205 120 165 190S150 260 170 300L0 300 0 0Z" fill="var(--sage-deep)" />
                    <path d="M175 0C150 80 205 120 165 190S150 260 170 300L0 300 0 0Z" fill="url(#dots-home)" />
                    <path d="M52 78 92 48 128 82Z" fill="none" stroke="var(--leaf)" strokeWidth="1" opacity=".55" />
                    <circle cx="52" cy="78" r="5" fill="var(--clay)" />
                    <circle cx="92" cy="48" r="6" fill="var(--leaf)" />
                    <circle cx="128" cy="82" r="5" fill="var(--moss)" />
                    <g className="float">
                      <rect x="28" y="96" width="108" height="108" rx="14" fill="var(--surface)" />
                      <circle cx="42" cy="110" r="3" fill="var(--clay)" />
                      <circle cx="52" cy="110" r="3" fill="var(--sand-deep)" />
                      <circle cx="62" cy="110" r="3" fill="var(--moss)" />
                      <rect x="42" y="128" width="44" height="7" rx="3.5" fill="var(--clay)" />
                      <rect x="92" y="128" width="28" height="7" rx="3.5" fill="var(--moss)" />
                      <rect x="54" y="144" width="56" height="7" rx="3.5" fill="var(--leaf)" />
                      <rect x="54" y="160" width="34" height="7" rx="3.5" fill="var(--moss)" />
                      <rect x="94" y="160" width="24" height="7" rx="3.5" fill="var(--clay)" />
                      <rect x="42" y="176" width="70" height="7" rx="3.5" fill="var(--leaf)" opacity=".8" />
                      <rect x="42" y="190" width="26" height="7" rx="3.5" fill="var(--sage-deep)" />
                    </g>
                  </g>
                  <path d="M175 0C150 80 205 120 165 190S150 260 170 300" fill="none" stroke="var(--clay)" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="150" cy="150" r="149" fill="none" stroke="var(--sage-deep)" strokeWidth="2" />
                </svg>
              </div>
              <div className="badge b1">
                <span style={{ color: 'var(--clay)' }}>✦</span> Ships small, useful things
              </div>
              <div className="badge b2">
                <span style={{ color: 'var(--moss)' }}>●</span> Chasing quiet roads
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            JOURNEY SECTION: "Where the ideas and the roads meet"
            ========================================================================= */}
        <section id="journey" style={{ paddingTop: '84px' }}>
          <div className="journey-card">
            <div className="top">
              <div>
                <div className="eyebrow">Field notes</div>
                <h2 className="serif">Where the ideas and the roads meet</h2>
              </div>
              <div className="legend">
                <span><i style={{ background: 'var(--clay)' }}></i>Written up</span>
                <span><i style={{ background: 'var(--sage-deep)' }}></i>On the list</span>
              </div>
            </div>

            <svg
              className="map"
              viewBox="0 0 1000 260"
              role="img"
              aria-label="A dotted route linking places and projects"
            >
              <g fill="none" stroke="var(--line)" strokeWidth="1">
                <path d="M0 220c120-60 200-40 320-90s220 20 340-30 220-10 340-50" />
                <path d="M0 250c140-50 220-20 340-60s220 30 340-20 220 0 320-40" />
              </g>
              <path
                className="draw"
                d="M70 190C180 90 260 200 380 140S520 40 640 120s190 60 290-40"
                fill="none"
                stroke="var(--moss)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <g>
                <circle cx="70" cy="190" r="16" fill="var(--blush)" />
                <circle cx="70" cy="190" r="7" fill="var(--clay)" />
                <text className="place" x="70" y="232" textAnchor="middle">
                  Vizag Colony
                </text>
                <text x="70" y="250" textAnchor="middle">Backwaters</text>

                <circle cx="380" cy="140" r="16" fill="var(--sage)" />
                <circle cx="380" cy="140" r="7" fill="var(--sage-deep)" />
                <text className="place" x="380" y="104" textAnchor="middle">
                  Next quiet stop
                </text>
                <text x="380" y="122" textAnchor="middle">still being chosen</text>

                <circle cx="640" cy="120" r="16" fill="var(--blush)" />
                <circle cx="640" cy="120" r="7" fill="var(--clay)" />
                <text className="place" x="640" y="86" textAnchor="middle">
                  A tool worth sharing
                </text>
                <text x="640" y="104" textAnchor="middle">built on a slow weekend</text>

                <circle cx="930" cy="80" r="16" fill="var(--sage)" />
                <circle cx="930" cy="80" r="7" fill="var(--sage-deep)" />
                <text className="place" x="930" y="48" textAnchor="middle">
                  Open road
                </text>
              </g>
            </svg>
          </div>
        </section>

        {/* =========================================================================
            NOTEBOOK BANNER WITH TILTED STICKIES
            ========================================================================= */}
        <section id="notebook" style={{ paddingTop: '84px' }}>
          <div className="notebook-banner">
            <div style={{ position: 'relative', zIndex: 2 }}>
              <div className="eyebrow">From the notebook</div>
              <h2 className="serif">
                Small thoughts, things I'm learning, and everything in between.
              </h2>
              <p>Short notes from the edges of work, life, and curiosity.</p>
              <Link to="/notes" className="btn sm" id="btn-explore-notebook">
                Explore the notebook <span>→</span>
              </Link>
            </div>
            <div className="pad">
              <div className="sticky s1 lines" onClick={() => window.location.href = '/notes'}>
                Tokens aren't words. Worth remembering every time a prompt gets expensive.
                <small>AI · FIELD NOTE</small>
              </div>
              <div className="sticky s2 lines" onClick={() => window.location.href = '/notes'}>
                The best part of a trip is usually the unplanned detour.
                <small>TRAVEL · FIELD NOTE</small>
              </div>
              <div className="sticky s3 lines" onClick={() => window.location.href = '/notes'}>
                Write it down today. Future me always forgets.
                <small>LIFE · OBSERVATION</small>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            THE OCCASIONAL LETTER (NEWSLETTER)
            ========================================================================= */}
        <section style={{ paddingTop: '84px' }}>
          <div className="newsletter-card">
            <span className="corner c1"></span>
            <span className="corner c2"></span>
            <svg
              className="plane"
              viewBox="0 0 1000 380"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M-20 300C150 330 220 120 420 170s300-120 460-90 150 60 160 40" />
            </svg>

            <div style={{ position: 'relative', zIndex: 2 }}>
              <div className="eyebrow">The occasional letter</div>
              <h2 className="serif">Get new stories in your inbox.</h2>
              <p>
                Thoughtful notes on technology, travel, and the little things.
              </p>

              <form onSubmit={handleSubscribe} className="signup-box">
                <input
                  id="newsletter-email-input"
                  type="email"
                  placeholder="Your email address"
                  aria-label="Email address"
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                  disabled={subLoading}
                />
                <button className="btn" id="sub-button" type="submit" disabled={subLoading}>
                  {subLoading ? 'Subscribing…' : 'Subscribe'}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </button>
              </form>

              {subStatus && (
                <div 
                  style={{
                    marginTop: '18px',
                    fontSize: '14px',
                    color: subStatus.type === 'success' ? 'var(--leaf)' : '#dc2626',
                    fontWeight: '500'
                  }}
                  id="newsletter-feedback-msg"
                >
                  {subStatus.message}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
