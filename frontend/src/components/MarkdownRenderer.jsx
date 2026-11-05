import React, { useState, useEffect } from 'react';
import { marked } from 'marked';
import mermaid from 'mermaid';
import { getImageUrl } from '../api';
import { Check, Copy } from 'lucide-react';

// Configure marked for GitHub Flavored Markdown and tables
marked.setOptions({
  gfm: true,
  breaks: true
});

// Initialize Mermaid once
try {
  mermaid.initialize({
    startOnLoad: false,
    theme: 'neutral',
    securityLevel: 'loose',
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif'
  });
} catch (e) {
  console.warn('Failed to initialize mermaid:', e);
}

function MermaidDiagram({ chart }) {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function renderChart() {
      try {
        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const { svg: renderedSvg } = await mermaid.render(id, chart.trim());
        if (isMounted) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Diagram syntax error');
        }
      }
    }
    if (chart && chart.trim()) {
      renderChart();
    }
    return () => { isMounted = false; };
  }, [chart]);

  if (error) {
    return (
      <div style={{ margin: '24px 0', padding: '16px', background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '8px', fontSize: '13px', color: '#991b1b' }}>
        <strong>Mermaid syntax error:</strong> {error}
        <pre style={{ marginTop: '8px', fontSize: '12px', overflowX: 'auto' }}><code>{chart}</code></pre>
      </div>
    );
  }

  if (!svg) {
    return (
      <div style={{ margin: '24px 0', padding: '24px', textAlign: 'center', color: 'var(--ink-soft)', background: 'var(--sage)', borderRadius: '12px', fontSize: '14px' }}>
        Rendering diagram...
      </div>
    );
  }

  return (
    <div
      className="mermaid-wrapper"
      style={{
        margin: '32px 0',
        padding: '24px 16px',
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: '16px',
        overflowX: 'auto',
        display: 'flex',
        justifyContent: 'center',
        boxShadow: '0 2px 12px rgba(38, 54, 47, 0.04)'
      }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="article-code-wrapper"
      style={{
        margin: '32px 0',
        borderRadius: '14px',
        overflow: 'hidden',
        background: '#1d2621',
        border: '1px solid #2e3a33',
        boxShadow: '0 8px 24px rgba(38, 54, 47, 0.12)'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 16px',
          background: '#161d19',
          borderBottom: '1px solid rgba(255, 255, 255, 0.07)'
        }}
      >
        <span
          style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#9bb0a3',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            fontFamily: 'ui-monospace, monospace'
          }}
        >
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            background: copied ? '#2d4739' : 'transparent',
            border: 'none',
            color: copied ? '#a7f3d0' : '#8fa296',
            cursor: 'pointer',
            fontSize: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 8px',
            borderRadius: '4px',
            transition: 'all 0.15s ease'
          }}
          title="Copy code snippet"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check size={12} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre style={{ margin: 0, padding: '20px', overflowX: 'auto', background: 'transparent' }}>
        <code
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '14.5px',
            lineHeight: '1.65',
            color: '#f4f1ea',
            display: 'block',
            tabSize: 2
          }}
        >
          {code}
        </code>
      </pre>
    </div>
  );
}

function renderInlineTokens(tokens) {
  if (!tokens) return null;
  if (typeof tokens === 'string') return tokens;

  return tokens.map((t, idx) => {
    switch (t.type) {
      case 'text':
        return t.tokens ? renderInlineTokens(t.tokens) : t.text;
      case 'strong':
        return <strong key={idx}>{renderInlineTokens(t.tokens || t.text)}</strong>;
      case 'em':
        return <em key={idx}>{renderInlineTokens(t.tokens || t.text)}</em>;
      case 'codespan':
        return (
          <code
            key={idx}
            style={{
              background: 'var(--sage)',
              color: 'var(--leaf)',
              padding: '2px 7px',
              borderRadius: '6px',
              fontSize: '0.88em',
              fontFamily: 'ui-monospace, monospace'
            }}
          >
            {t.text}
          </code>
        );
      case 'link':
        return (
          <a
            key={idx}
            href={t.href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'var(--clay)',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              fontWeight: 500
            }}
          >
            {renderInlineTokens(t.tokens || t.text)}
          </a>
        );
      case 'image':
        return (
          <img
            key={idx}
            src={getImageUrl(t.href)}
            alt={t.text || ''}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            style={{
              maxWidth: '100%',
              borderRadius: '12px',
              margin: '20px 0',
              border: '1px solid var(--line)'
            }}
          />
        );
      case 'del':
        return <del key={idx}>{renderInlineTokens(t.tokens || t.text)}</del>;
      case 'br':
        return <br key={idx} />;
      case 'escape':
        return t.text;
      default:
        return t.raw || t.text || null;
    }
  });
}

function renderListTokens(tokens) {
  if (!tokens) return null;
  return tokens.map((t, idx) => {
    if (t.type === 'text') {
      return (
        <React.Fragment key={idx}>
          {t.tokens ? renderInlineTokens(t.tokens) : t.text}
        </React.Fragment>
      );
    }
    if (t.type === 'paragraph') {
      return (
        <div key={idx} style={{ marginTop: idx > 0 ? '6px' : 0 }}>
          {t.tokens ? renderInlineTokens(t.tokens) : t.text}
        </div>
      );
    }
    return renderToken(t, idx);
  });
}

function renderToken(token, index) {
  switch (token.type) {
    case 'space':
      return null;

    case 'hr':
      return (
        <hr
          key={index}
          className="article-hr"
          style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '40px 0' }}
        />
      );

    case 'heading': {
      const depth = Math.min(Math.max(token.depth, 2), 4);
      const HeadingTag = `h${depth}`;
      return (
        <HeadingTag
          key={index}
          className="serif"
          style={{
            marginTop: depth === 2 ? '44px' : '32px',
            marginBottom: '16px',
            fontWeight: depth === 2 ? 400 : 500,
            color: 'var(--ink)'
          }}
        >
          {renderInlineTokens(token.tokens || marked.Lexer.lexInline(token.text))}
        </HeadingTag>
      );
    }

    case 'code':
      if (token.lang === 'mermaid') {
        return <MermaidDiagram key={index} chart={token.text} />;
      }
      return <CodeBlock key={index} code={token.text} lang={token.lang} />;

    case 'table':
      return (
        <div
          key={index}
          className="article-table-wrapper"
          style={{
            margin: '36px 0',
            overflowX: 'auto',
            borderRadius: '14px',
            border: '1px solid var(--line)',
            boxShadow: '0 2px 12px rgba(38, 54, 47, 0.03)'
          }}
        >
          <table
            className="article-table"
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              background: 'var(--surface)'
            }}
          >
            <thead>
              <tr style={{ background: 'var(--sage)', borderBottom: '1.5px solid var(--line)' }}>
                {token.header.map((col, colIdx) => (
                  <th
                    key={colIdx}
                    style={{
                      padding: '14px 18px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: 'var(--leaf)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      textAlign: token.align[colIdx] || 'left'
                    }}
                  >
                    {renderInlineTokens(col.tokens || marked.Lexer.lexInline(col.text))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {token.rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  style={{
                    borderBottom: rowIdx === token.rows.length - 1 ? 'none' : '1px solid var(--line)',
                    background: rowIdx % 2 === 1 ? 'rgba(250, 248, 244, 0.7)' : 'var(--surface)'
                  }}
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      style={{
                        padding: '14px 18px',
                        fontSize: '16px',
                        lineHeight: '1.6',
                        color: 'var(--ink)',
                        textAlign: token.align[cellIdx] || 'left'
                      }}
                    >
                      {renderInlineTokens(cell.tokens || marked.Lexer.lexInline(cell.text))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'list': {
      if (token.ordered) {
        return (
          <ol
            key={index}
            start={token.start || 1}
            className="article-ordered-list"
            style={{
              margin: '24px 0',
              paddingLeft: '28px',
              listStyleType: 'decimal',
              color: 'var(--ink)'
            }}
          >
            {token.items.map((item, itemIdx) => (
              <li
                key={itemIdx}
                style={{
                  marginBottom: '10px',
                  lineHeight: '1.7',
                  fontSize: '18px'
                }}
              >
                {item.tokens ? renderListTokens(item.tokens) : item.text}
              </li>
            ))}
          </ol>
        );
      }

      return (
        <ul
          key={index}
          className="article-unordered-list"
          style={{
            margin: '24px 0',
            paddingLeft: '28px',
            listStyleType: 'disc',
            color: 'var(--ink)'
          }}
        >
          {token.items.map((item, itemIdx) => (
            <li
              key={itemIdx}
              style={{
                marginBottom: '10px',
                lineHeight: '1.7',
                fontSize: '18px'
              }}
            >
              {item.tokens ? renderListTokens(item.tokens) : item.text}
            </li>
          ))}
        </ul>
      );
    }

    case 'blockquote':
      return (
        <blockquote
          key={index}
          style={{
            margin: '28px 0',
            padding: '16px 24px',
            borderLeft: '4px solid var(--clay)',
            background: 'var(--blush)',
            borderRadius: '0 12px 12px 0',
            fontStyle: 'italic',
            color: 'var(--ink)'
          }}
        >
          {token.tokens ? token.tokens.map((t, i) => renderToken(t, i)) : token.text}
        </blockquote>
      );

    case 'paragraph': {
      // Check if it's a standalone image
      if (token.tokens && token.tokens.length === 1 && token.tokens[0].type === 'image') {
        const img = token.tokens[0];
        return (
          <figure key={index} style={{ margin: '36px 0', textAlign: 'center' }}>
            <img
              src={getImageUrl(img.href)}
              alt={img.text || ''}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              style={{
                maxWidth: '100%',
                borderRadius: '16px',
                border: '1px solid var(--line)',
                boxShadow: '0 8px 24px rgba(38, 54, 47, 0.06)'
              }}
            />
            {img.text && (
              <figcaption
                style={{
                  fontSize: '13.5px',
                  color: 'var(--ink-soft)',
                  marginTop: '10px',
                  fontStyle: 'italic'
                }}
              >
                {img.text}
              </figcaption>
            )}
          </figure>
        );
      }

      return (
        <p
          key={index}
          style={{
            marginBottom: '22px',
            lineHeight: '1.75',
            fontSize: '19px',
            color: 'var(--ink)'
          }}
        >
          {renderInlineTokens(token.tokens || marked.Lexer.lexInline(token.text))}
        </p>
      );
    }

    default:
      if (token.text) {
        return (
          <p key={index} style={{ marginBottom: '22px', lineHeight: '1.75', fontSize: '19px', color: 'var(--ink)' }}>
            {renderInlineTokens(marked.Lexer.lexInline(token.text))}
          </p>
        );
      }
      return null;
  }
}

export default function MarkdownRenderer({ content, className = '' }) {
  if (!content) return null;

  // Use marked lexer to reliably parse GFM tokens without destructive string splitting
  const tokens = marked.lexer(content);

  return (
    <div className={`article-body ${className}`}>
      {tokens.map((token, index) => renderToken(token, index))}
    </div>
  );
}
