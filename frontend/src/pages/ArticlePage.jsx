import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPost, getImageUrl, subscribeToNewsletter } from '../api';
import MarkdownRenderer from '../components/MarkdownRenderer';

export default function ArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Bottom newsletter state
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState('idle');
  const [subMsg, setSubMsg] = useState('');

  useEffect(() => {
    async function loadPost() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPost(slug);
        setPost(data);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch (err) {
        setError(err.message || 'Article not found');
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [slug]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setSubStatus('error');
      setSubMsg('Please enter a valid email address.');
      return;
    }
    try {
      setSubStatus('loading');
      const res = await subscribeToNewsletter(email);
      setSubStatus('success');
      setSubMsg(res?.message || 'Thank you for subscribing! Check your inbox soon.');
      setEmail('');
    } catch (err) {
      setSubStatus('error');
      setSubMsg(err.message || 'Could not subscribe right now. Please try again.');
    }
  };

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const getCategoryTheme = (category) => {
    const cat = (category || '').toLowerCase();
    if (cat === 'travel') return { label: 'Travel', color: '#7a6b52', bg: 'var(--sand)' };
    if (cat === 'technology') return { label: 'Technology', color: 'var(--leaf)', bg: 'var(--sage)' };
    return { label: 'Life', color: 'var(--clay)', bg: 'var(--blush)' };
  };

  if (loading) {
    return (
      <main className="wrap" style={{ padding: '120px 0', textAlign: 'center', color: 'var(--ink-soft)' }}>
        Loading article...
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="wrap" style={{ padding: '120px 0', textAlign: 'center' }}>
        <h2 className="serif" style={{ fontSize: '32px', marginBottom: '16px' }}>Article not found</h2>
        <p style={{ color: 'var(--ink-soft)', marginBottom: '24px' }}>
          The article you are looking for might have been moved or removed.
        </p>
        <Link to="/writing" className="btn">
          ← Back to all writing
        </Link>
      </main>
    );
  }

  const theme = getCategoryTheme(post.category);

  return (
    <article className="wrap" id="article-page" style={{ maxWidth: '860px', paddingBottom: '90px' }}>
      {/* Header Area */}
      <div className="ph" style={{ paddingTop: '28px' }}>
        <svg className="contours" viewBox="0 0 760 760" aria-hidden="true">
          <path d="M380 60c140 0 260 90 290 210s-30 250-150 330-290 80-380-10S10 380 90 250 240 60 380 60z" />
          <path d="M380 110c120 0 220 76 250 180s-24 220-128 288-250 66-326-14S58 380 126 270 260 110 380 110z" />
          <path d="M380 160c100 0 184 62 210 150s-20 190-106 246-208 52-272-18S106 380 162 292 280 160 380 160z" />
        </svg>

        <div style={{ marginBottom: '30px' }}>
          <Link to="/writing" className="back" id="back-to-writing-link">
            <b>←</b> Back to writing
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <span
            className="chip"
            style={{
              background: theme.bg,
              color: theme.color,
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em'
            }}
          >
            {theme.label}
          </span>
          {post.is_featured && (
            <span
              style={{
                fontSize: '12px',
                padding: '5px 12px',
                borderRadius: '99px',
                background: 'var(--sage)',
                color: 'var(--leaf)',
                fontWeight: 600
              }}
            >
              ✦ Featured story
            </span>
          )}
        </div>

        <h1
          className="serif"
          id="article-main-title"
          style={{
            fontSize: 'clamp(36px, 5.2vw, 56px)',
            lineHeight: '1.12',
            fontWeight: 400,
            color: 'var(--ink)',
            margin: '14px 0 16px'
          }}
        >
          {post.title}
          <span className="sq"></span>
        </h1>

        {post.description && (
          <p
            id="article-description"
            style={{
              fontSize: '20px',
              lineHeight: '1.6',
              color: 'var(--ink-soft)',
              maxWidth: '720px',
              marginBottom: '20px'
            }}
          >
            {post.description}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: 'var(--ink-soft)',
            fontSize: '14px',
            paddingTop: '16px',
            borderTop: '1px solid var(--line)'
          }}
        >
          <span>{formatDate(post.created_at)}</span>
          <span>·</span>
          <span>{post.reading_time || '5 min read'}</span>
          <span>·</span>
          <span>Santheri Bhat</span>
        </div>
      </div>

      {/* Featured Cover Image if present */}
      {post.cover_image && (
        <div style={{ margin: '36px 0 44px' }}>
          <img
            src={getImageUrl(post.cover_image)}
            alt={post.title}
            id="article-cover-image"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            style={{
              width: '100%',
              maxHeight: '480px',
              objectFit: 'cover',
              borderRadius: '24px',
              border: '1px solid var(--line)',
              boxShadow: '0 12px 30px rgba(38, 54, 47, 0.08)'
            }}
          />
        </div>
      )}

      {/* Article Body Content */}
      <div
        className="article-body-prose"
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '20px',
          lineHeight: '1.75',
          color: 'var(--ink)',
          marginTop: post.cover_image ? '0' : '36px'
        }}
      >
        <MarkdownRenderer content={post.content} />
      </div>

      {/* Bottom Newsletter Banner */}
      <div className="join-banner" style={{ marginTop: '72px' }}>
        <div className="bgc" aria-hidden="true"></div>
        <div>
          <div className="eyebrow g">Enjoyed this story?</div>
          <h3 className="serif">Get the next one in your inbox.</h3>
          <p style={{ color: 'var(--ink-soft)', fontSize: '15px', marginTop: '6px' }}>
            Thoughtful essays on technology, travel, and the quiet hours between milestones.
          </p>
        </div>

        <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%', maxWidth: '440px' }}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            required
            style={{
              flex: 1,
              minWidth: '220px',
              padding: '12px 18px',
              borderRadius: '99px',
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              fontFamily: 'inherit',
              fontSize: '15px',
              color: 'var(--ink)',
              outline: 'none'
            }}
          />
          <button
            type="submit"
            className="btn"
            disabled={subStatus === 'loading'}
            style={{ cursor: 'pointer' }}
          >
            {subStatus === 'loading' ? 'Subscribing...' : 'Join →'}
          </button>
        </form>

        {subMsg && (
          <div
            style={{
              width: '100%',
              fontSize: '14px',
              color: subStatus === 'error' ? '#dc2626' : 'var(--leaf)',
              fontWeight: 500,
              marginTop: '4px'
            }}
          >
            {subMsg}
          </div>
        )}
      </div>
    </article>
  );
}
