import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { fetchPosts } from '../api';

const DEFAULT_EDITORIAL_POSTS = [
  {
    id: 'llm-article',
    slug: 'what-actually-happens-when-you-call-an-llm',
    title: 'What Actually Happens When You Call an LLM?',
    category: 'Technology',
    description: 'Before jumping straight into AI agents, what actually happens when we make a call to an LLM? Breaking down the transition from simple prompts to augmented mental models and autonomous agentic loops.',
    reading_time: '6 min read',
    created_at: '2026-10-05T12:00:00Z',
  },
  {
    id: 'slowing-down',
    slug: 'the-art-of-slowing-down-in-an-accelerating-world',
    title: 'The Art of Slowing Down in an Accelerating World',
    category: 'Life',
    description: 'Observations on finding stillness, uncoupling identity from output, and learning to enjoy the quiet hours between major milestones.',
    reading_time: '4 min read',
    created_at: '2026-10-04T12:00:00Z',
  },
  {
    id: 'vizag-colony',
    slug: 'vizag-colony-backwaters',
    title: 'Vizag Colony Backwaters',
    category: 'Travel',
    description: 'A day trip full of quiet roads, unexpected stops, and fresh air.',
    reading_time: '7 min read',
    created_at: '2026-09-20T12:00:00Z',
  }
];

export default function WritingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeCategory = searchParams.get('category');
  const activeSearch = searchParams.get('search') || '';

  const [posts, setPosts] = useState(DEFAULT_EDITORIAL_POSTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      setLoading(true);
      try {
        const data = await fetchPosts(activeCategory || '', activeSearch);
        if (Array.isArray(data) && data.length > 0) {
          setPosts(data);
        } else if (!activeCategory && !activeSearch) {
          setPosts(DEFAULT_EDITORIAL_POSTS);
        } else {
          setPosts([]);
        }
      } catch (err) {
        console.error('Error fetching writing posts:', err);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, [activeCategory, activeSearch]);

  const handleCategoryClick = (category) => {
    const params = new URLSearchParams(searchParams);
    if (!category || category.toLowerCase() === 'all') {
      params.delete('category');
    } else {
      params.set('category', category);
    }
    const query = params.toString();
    navigate(query ? `/writing?${query}` : '/writing');
  };

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const selectedCat = activeCategory ? activeCategory.toLowerCase() : 'all';

  return (
    <main className="wrap" id="writing-page-container" style={{ paddingBottom: '100px' }}>
      {/* Page Header with Contours & Back Button */}
      <div className="ph" style={{ paddingTop: '28px' }}>
        <svg className="contours" viewBox="0 0 760 760" aria-hidden="true">
          <path d="M380 60c140 0 260 90 290 210s-30 250-150 330-290 80-380-10S10 380 90 250 240 60 380 60z" />
          <path d="M380 110c120 0 220 76 250 180s-24 220-128 288-250 66-326-14S58 380 126 270 260 110 380 110z" />
          <path d="M380 160c100 0 184 62 210 150s-20 190-106 246-208 52-272-18S106 380 162 292 280 160 380 160z" />
          <path d="M380 210c82 0 148 50 170 120s-16 156-86 202-166 38-218-22S154 380 200 312 300 210 380 210z" />
          <path d="M380 262c62 0 112 38 128 90s-12 120-66 156-124 22-160-26 0-112 36-150 24-70 62-70z" />
        </svg>

        <div style={{ marginBottom: '30px' }}>
          <Link to="/" className="back" id="link-back-home">
            <b>←</b> Back home
          </Link>
        </div>

        <div className="eyebrow g">Writing</div>
        <h1 className="serif">
          Things I've written while trying to understand the world a little better<span className="sq"></span>
        </h1>

        {activeSearch && (
          <p style={{ marginTop: '16px', color: 'var(--ink-soft)', fontSize: '17px' }}>
            Showing results for <strong style={{ color: 'var(--ink)' }}>"{activeSearch}"</strong>
            {activeCategory && <span> in <strong>{activeCategory}</strong></span>}
          </p>
        )}
      </div>

      {/* Category Filter Chips */}
      <div style={{ display: 'flex', gap: '12px', padding: '30px 0 28px', flexWrap: 'wrap' }} id="writing-filters">
        <button
          type="button"
          onClick={() => handleCategoryClick('All')}
          className={`chip ${selectedCat === 'all' ? 'c-i' : ''}`}
          style={{ cursor: 'pointer', padding: '10px 22px', fontSize: '14px', border: '1px solid var(--line)' }}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => handleCategoryClick('Technology')}
          className={`chip ${selectedCat === 'technology' ? 'c-i' : 'c-s'}`}
          style={{ cursor: 'pointer', padding: '10px 22px', fontSize: '14px', border: '1px solid var(--line)' }}
        >
          Technology
        </button>
        <button
          type="button"
          onClick={() => handleCategoryClick('Travel')}
          className={`chip ${selectedCat === 'travel' ? 'c-i' : 'c-b'}`}
          style={{ cursor: 'pointer', padding: '10px 22px', fontSize: '14px', border: '1px solid var(--line)' }}
        >
          Travel
        </button>
        <button
          type="button"
          onClick={() => handleCategoryClick('Life')}
          className={`chip ${selectedCat === 'life' ? 'c-i' : 'c-d'}`}
          style={{ cursor: 'pointer', padding: '10px 22px', fontSize: '14px', border: '1px solid var(--line)' }}
        >
          Life
        </button>
      </div>

      {/* Stories Listing */}
      <div style={{ borderTop: '1px solid var(--line)' }}>
        {loading ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--ink-soft)' }}>
            Loading writing collection...
          </div>
        ) : posts.length === 0 ? (
          <div style={{ padding: '60px 0', color: 'var(--ink-soft)', fontFamily: 'var(--font-serif)', fontSize: '20px' }}>
            No articles found {activeCategory ? `in ${activeCategory}` : ''} {activeSearch ? `matching "${activeSearch}"` : ''}.
          </div>
        ) : (
          posts.map((post) => {
            const cat = (post.category || 'Technology').toLowerCase();
            const catColor = cat === 'technology' ? 'var(--leaf)' : cat === 'life' ? 'var(--clay)' : '#7a6b52';
            const bgArt = cat === 'technology' ? 'var(--sage)' : cat === 'life' ? 'var(--blush)' : 'var(--sand)';

            return (
              <Link 
                key={post.id} 
                to={`/writing/${post.slug || post.id}`} 
                className="story-row"
                id={`story-item-${post.id}`}
              >
                <div className="cat">
                  <b style={{ color: catColor }}>{post.category || 'Story'}</b>
                  <span className="feat">✦ Featured story</span>
                </div>

                <div>
                  <h2 className="serif">{post.title}</h2>
                  {post.description && <p>{post.description}</p>}
                  <div className="meta">
                    <span>{formatDate(post.created_at)}</span>
                    <span>·</span>
                    <span>{post.reading_time || '5 min read'}</span>
                  </div>
                </div>

                <div className="art">
                  {cat === 'technology' && (
                    <svg viewBox="0 0 170 130" style={{ background: bgArt }}>
                      <g stroke="#7E947F" strokeWidth="1.2" opacity=".7">
                        <path d="M40 70 90 40M40 70 100 90M40 70 30 105M90 40 140 62M100 90 140 62" />
                      </g>
                      <circle cx="105" cy="62" r="34" fill="#F5E6DF" opacity=".8" />
                      <circle cx="105" cy="62" r="22" fill="#C4D3BD" />
                      <g stroke="#4A5E4F" strokeWidth="2.4" strokeLinecap="round">
                        <path d="M105 46v32M89 62h32M94 51l22 22M116 51 94 73" />
                      </g>
                      <g fill="#4A5E4F">
                        <circle cx="40" cy="70" r="5" />
                        <circle cx="90" cy="40" r="4" />
                      </g>
                      <g fill="#B07A64"><circle cx="140" cy="62" r="4" /></g>
                    </svg>
                  )}

                  {cat === 'life' && (
                    <svg viewBox="0 0 170 130" style={{ background: bgArt }}>
                      <g fill="none" stroke="#E3B9A7" strokeWidth="1.2">
                        <circle cx="85" cy="64" r="34" />
                        <circle cx="85" cy="64" r="50" />
                        <circle cx="85" cy="64" r="66" />
                      </g>
                      <path d="M85 92C58 74 52 60 58 48c6-12 22-12 27 0 5-12 21-12 27 0 6 12 0 26-27 44z" fill="#E3B9A7" />
                      <path d="M63 56q22-15 44 0" stroke="#FFFEFB" strokeWidth="2" fill="none" strokeLinecap="round" />
                    </svg>
                  )}

                  {cat !== 'technology' && cat !== 'life' && (
                    <svg viewBox="0 0 170 130" style={{ background: bgArt }}>
                      <circle cx="138" cy="30" r="14" fill="#E3B9A7" opacity=".6" />
                      <path d="M0 90 40 62l26 20 30-30 40 34 34-26v70H0z" fill="#C9BBA3" opacity=".4" />
                      <path d="M14 68c22-34 46-34 68-6s52 28 78-10" stroke="#7E947F" strokeWidth="5" fill="none" strokeLinecap="round" />
                      <circle cx="46" cy="50" r="8" fill="#B07A64" />
                      <circle cx="132" cy="66" r="8" fill="#B07A64" />
                      <circle cx="46" cy="50" r="3" fill="#FFFEFB" />
                      <circle cx="132" cy="66" r="3" fill="#FFFEFB" />
                    </svg>
                  )}
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* Bottom Newsletter Callout */}
      <div className="join-banner">
        <div className="bgc"></div>
        <div>
          <div className="eyebrow g">Enjoyed a story?</div>
          <h3 className="serif">Get the next one in your inbox.</h3>
        </div>
        <Link to="/#newsletter" className="btn" id="btn-join-newsletter">
          Join the newsletter →
        </Link>
      </div>
    </main>
  );
}
