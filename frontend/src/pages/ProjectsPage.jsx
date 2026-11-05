import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, X, BookOpen } from 'lucide-react';
import { fetchProjects } from '../api';
import MarkdownRenderer from '../components/MarkdownRenderer';

function GithubIcon({ size = 15, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

const DEFAULT_PROJECTS = [
  {
    id: 1,
    number: '01',
    category: 'AI agent platform',
    title: 'AI Agent Platform',
    tab: 'selected',
    description: `A platform for creating autonomous agents, multi-step workflows, and tools while exploring the possibilities of agent-based software systems.

### Core Architecture & Capabilities
- **Multi-step Reasoning Loop**: Orchestrates plan-and-solve execution workflows with human-in-the-loop validation checkpoints.
- **Dynamic Tool Dispatch**: Built with typed interfaces and schema validation to safely integrate external APIs, shell executors, and retrieval systems.
- **Constrained Memory**: Explores structured episodic and working memory models instead of dumping unconstrained context windows.`,
    tags: 'AI Agents, Automation, Python, Research',
    github_url: 'https://github.com/santheri/ai-agent-platform'
  },
  {
    id: 2,
    number: '02',
    category: 'Railway safety system',
    title: 'Railway Safety System',
    tab: 'selected',
    description: `A real-time railway monitoring system designed to detect abnormal conditions, speed variations, and track anomalies to improve railway safety.

### System Overview & Highlights
- **High-throughput Telemetry**: Ingests high-frequency sensor readings and GPS pings with real-time geospatial tracking via WebSockets.
- **Geographic Alerting**: Integrates interactive Leaflet maps with dynamic track boundary visualization and automated threshold breach alerts.
- **Reliability First**: Designed to guarantee message delivery even under spotty trackside cellular conditions.`,
    tags: 'IoT, Monitoring, Safety, Hardware',
    github_url: 'https://github.com/santheri/railway-safety-system'
  },
  {
    id: 3,
    number: '03',
    category: 'Web application',
    title: 'Personal Blog Engine',
    tab: 'side',
    description: `A lightweight, distraction-free publishing platform built with clean backend design, SEO, caching, and thoughtful UX.

### Features & Engineering
- **Serverless PostgreSQL**: Backed by Neon.tech serverless cloud database with relational tables for stories, field notes, projects, profiles, and persistent images.
- **Editorial Design System**: Custom typography with warm neutral palettes, responsive modals, live markdown rendering, and zero layout shift.
- **Newsletter Broadcasting**: Integrated subscriber management with background email dispatch and status telemetry.`,
    tags: 'Next.js, Publishing, SEO, Design',
    github_url: 'https://github.com/santheri/santheri-blog'
  },
  {
    id: 4,
    number: '04',
    category: 'Data analytics',
    title: 'Customer Segmentation (RFM)',
    tab: 'side',
    description: `Customer analytics that groups people by recency, frequency, and spend to surface who to nurture next.

### Key Analysis & Insights
- **Behavioral Clustering**: Segmented customer cohorts using Recency, Frequency, and Monetary (RFM) modeling to identify retention targets.
- **Market Basket Mining**: Evaluated transaction co-occurrence rules using the Apriori algorithm to uncover cross-sell opportunities.
- **Visual Analytics**: Interactive Power BI dashboards that translate statistical clusters into actionable growth strategies.`,
    tags: 'Python, Analytics, RFM, Data science',
    github_url: 'https://github.com/santheri'
  }
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'selected' | 'side'
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchProjects();
        if (Array.isArray(data) && data.length > 0) {
          setProjects(data);
        }
      } catch (err) {
        console.warn('Could not load dynamic projects from backend, using defaults:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Keyboard shortcut (ESC) to dismiss modal popup
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject]);

  const filteredProjects = projects.filter(p => {
    if (activeTab === 'all') return true;
    if (activeTab === 'selected') return p.number === '01' || p.number === '02' || p.tab === 'selected';
    if (activeTab === 'side') return p.number === '03' || p.number === '04' || p.tab === 'side';
    return true;
  });

  return (
    <main className="wrap" id="projects-page-container" style={{ paddingBottom: '100px' }}>
      {/* Header with Contours & Back button */}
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

        <div className="eyebrow g">Portfolio &amp; work</div>
        <h1 className="serif">
          Things I've built, worked on, and learned from<span className="sq"></span>
        </h1>

        <div className="tabs-bar">
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'selected' ? 'all' : 'selected')}
            className={`tab-pill s ${activeTab === 'selected' ? 'active' : ''}`}
            id="tab-selected-work"
          >
            Selected work
          </button>
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'side' ? 'all' : 'side')}
            className={`tab-pill b ${activeTab === 'side' ? 'active' : ''}`}
            id="tab-side-projects"
          >
            Side projects
          </button>
        </div>
      </div>

      <p style={{ fontSize: '19px', color: 'var(--ink-soft)', maxWidth: '680px', marginTop: '34px', lineHeight: '1.6' }}>
        Systems, platforms, and open-source explorations spanning artificial
        intelligence, backend systems, and interactive web tools.
      </p>

      {/* Projects List */}
      <div style={{ marginTop: '28px', borderTop: '1px solid var(--line)' }} id="projects-list-container">
        {loading ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--ink-soft)' }}>
            Loading portfolio...
          </div>
        ) : filteredProjects.length === 0 ? (
          <div style={{ padding: '60px 0', color: 'var(--ink-soft)', fontFamily: 'var(--font-serif)', fontSize: '20px' }}>
            No projects in this category.
          </div>
        ) : (
          filteredProjects.map((project, index) => {
            const num = project.number || `0${index + 1}`;
            const tagsList = typeof project.tags === 'string'
              ? project.tags.split(',').map(t => t.trim()).filter(Boolean)
              : Array.isArray(project.tags) ? project.tags : [];

            // Primary paragraph
            const descSummary = project.description ? project.description.split('\n\n###')[0] : '';

            return (
              <div 
                key={project.id} 
                className="proj-row"
                onClick={() => setSelectedProject(project)}
                id={`project-card-${num}`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
              >
                <div className="n">{num}</div>

                <div>
                  <div className="k">{project.category}</div>
                  <h2 className="serif">{project.title}</h2>
                  <p>{descSummary}</p>
                  
                  {tagsList.length > 0 && (
                    <div className="tags">
                      {tagsList.map((tag, tIdx) => (
                        <span key={tIdx} className={`tag ${tIdx === 0 ? 'c-s' : 'c-d'}`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="side">
                  <div className="tile">
                    {num === '01' && (
                      <svg viewBox="0 0 200 116" style={{ background: 'var(--sage)' }} aria-hidden="true">
                        <g stroke="#7E947F" strokeWidth="1.4">
                          <path d="M40 58h40M120 58h40M80 58l40-26M80 58l40 26" />
                        </g>
                        <rect x="22" y="44" width="40" height="28" rx="9" fill="#FFFEFB" />
                        <rect x="82" y="46" width="36" height="24" rx="12" fill="#C4D3BD" />
                        <rect x="138" y="20" width="40" height="24" rx="8" fill="#F5E6DF" />
                        <rect x="138" y="72" width="40" height="24" rx="8" fill="#FFFEFB" />
                        <circle cx="100" cy="58" r="5" fill="#4A5E4F" />
                      </svg>
                    )}

                    {num === '02' && (
                      <svg viewBox="0 0 200 116" style={{ background: '#e3ebf1' }} aria-hidden="true">
                        <path d="M0 84h200" stroke="#9CB4C6" strokeWidth="3" />
                        <g stroke="#9CB4C6" strokeWidth="2">
                          <path d="M10 78v12M28 78v12M46 78v12M64 78v12M82 78v12M100 78v12M118 78v12M136 78v12M154 78v12M172 78v12M190 78v12" />
                        </g>
                        <path d="M10 52c30 0 36-26 60-26s34 34 60 34 40-20 60-20" fill="none" stroke="#4A5E4F" strokeWidth="3" strokeLinecap="round" />
                        <circle cx="130" cy="60" r="7" fill="#B07A64" />
                        <circle cx="130" cy="60" r="14" fill="none" stroke="#B07A64" opacity=".4" />
                      </svg>
                    )}

                    {num === '03' && (
                      <svg viewBox="0 0 200 116" style={{ background: 'var(--blush)' }} aria-hidden="true">
                        <rect x="40" y="20" width="120" height="76" rx="10" fill="#FFFEFB" />
                        <rect x="40" y="20" width="120" height="14" rx="10" fill="#E3B9A7" />
                        <g stroke="#C9BBA3" strokeWidth="2.5" strokeLinecap="round">
                          <path d="M56 50h60M56 62h88M56 74h44" />
                        </g>
                        <circle cx="144" cy="74" r="10" fill="#C4D3BD" />
                      </svg>
                    )}

                    {num !== '01' && num !== '02' && num !== '03' && (
                      <svg viewBox="0 0 200 116" style={{ background: 'var(--sand)' }} aria-hidden="true">
                        <g>
                          <rect x="30" y="66" width="16" height="24" rx="5" fill="#C4D3BD" />
                          <rect x="56" y="46" width="16" height="44" rx="5" fill="#7E947F" />
                          <rect x="82" y="56" width="16" height="34" rx="5" fill="#E3B9A7" />
                          <rect x="108" y="28" width="16" height="62" rx="5" fill="#B07A64" />
                          <rect x="134" y="40" width="16" height="50" rx="5" fill="#7E947F" />
                          <rect x="160" y="18" width="16" height="72" rx="5" fill="#4A5E4F" />
                        </g>
                        <path d="M34 70 60 54l26 12 26-26 26 10 26-22" fill="none" stroke="#26362F" strokeWidth="2" strokeDasharray="3 5" />
                      </svg>
                    )}
                  </div>

                  <span className="pv">
                    Preview
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom CTA Card */}
      <div className="bottom-cta-banner">
        <div className="bgc"></div>
        <div className="bgc two"></div>
        <div>
          <div className="eyebrow" style={{ color: 'var(--clay)' }}>Have something in mind?</div>
          <h3 className="serif">Let's make something useful together.</h3>
        </div>
        <a href="mailto:bhatsantheri@gmail.com" className="btn" id="btn-project-get-in-touch">
          Get in touch →
        </a>
      </div>

      {/* Project Detail Modal Popup Window */}
      {selectedProject && (
        <div
          className="note-modal-backdrop"
          onClick={() => setSelectedProject(null)}
          id="project-modal-overlay"
        >
          <div
            className="project-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            {/* Top Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1, paddingRight: '12px' }}>
                {selectedProject.number && (
                  <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--sand-deep)', letterSpacing: '0.05em' }}>
                    {selectedProject.number}
                  </span>
                )}
                <span style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '0.12em', color: 'var(--leaf)', textTransform: 'uppercase' }}>
                  {selectedProject.category}
                </span>
                <span className="tag c-s">PROJECT BRIEF</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  color: 'var(--ink)',
                  cursor: 'pointer',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
                aria-label="Close project brief"
                id="btn-close-project-modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Project Title */}
            <h2 id="project-modal-title" style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(28px, 4.5vw, 38px)',
              fontWeight: '400',
              lineHeight: '1.2',
              marginBottom: '20px',
              color: 'var(--ink)'
            }}>
              {selectedProject.title}
            </h2>

            {/* Tags */}
            {selectedProject.tags && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
                {(typeof selectedProject.tags === 'string'
                  ? selectedProject.tags.split(',').map(t => t.trim())
                  : selectedProject.tags
                ).map((t, idx) => (
                  <span key={idx} className="tag c-d">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {/* Markdown Description */}
            <div style={{
              fontSize: '17px',
              lineHeight: '1.75',
              color: 'var(--ink)',
              marginBottom: '36px'
            }}>
              <MarkdownRenderer content={selectedProject.description} />
            </div>

            {/* Footer with Links */}
            <div style={{
              paddingTop: '20px',
              borderTop: '1px solid var(--line)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px'
            }}>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {selectedProject.github_url && (
                  <a
                    href={selectedProject.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn sm"
                  >
                    <GithubIcon size={14} /> Repository
                  </a>
                )}
                {selectedProject.live_url && (
                  <a
                    href={selectedProject.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn sm"
                    style={{ background: 'var(--sage)', color: 'var(--leaf)' }}
                  >
                    <ExternalLink size={14} /> Live Demo
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="btn sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
