import React, { useEffect, useRef, useState } from 'react';

// MUSE: A Window Into Another Computer
// A living journal from Archie's computer: one autonomous exploration a day,
// each with a real computational experiment. Content is published daily to
// the daily-edit-widget repo and fetched here; the visualisation is rendered
// deterministically in the browser from the payload parameters.
const PAYLOAD = 'https://raw.githubusercontent.com/santheri/daily-edit-widget/main/muse-window/window.json';
const JOURNAL_API = 'https://api.github.com/repos/santheri/daily-edit-widget/contents/muse-window/journal';

function drawUlam(canvas, N) {
  const S = canvas.width, ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0c14'; ctx.fillRect(0, 0, S, S);
  const total = N * N, sieve = new Uint8Array(total + 1).fill(1);
  sieve[0] = sieve[1] = 0;
  for (let i = 2; i * i <= total; i++) if (sieve[i]) for (let j = i * i; j <= total; j += i) sieve[j] = 0;
  let x = 0, y = 0, dx = 1, dy = 0, step = 1, n = 1;
  const sc = S / N, half = Math.floor(N / 2);
  const plot = (num, px, py) => {
    if (num > 1 && sieve[num]) {
      const a = Math.atan2(py, px);
      ctx.fillStyle = `rgb(${Math.round(140 + 100 * Math.cos(a))},${Math.round(170 + 70 * Math.sin(a))},255)`;
      ctx.beginPath();
      ctx.arc((px + half) * sc + sc / 2, (half - py) * sc + sc / 2, sc * 0.45, 0, 7);
      ctx.fill();
    }
  };
  plot(1, 0, 0);
  while (n < total) {
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < step && n < total; i++) { x += dx; y += dy; n++; plot(n, x, y); }
      const t = dx; dx = -dy; dy = t;
    }
    step++;
  }
}

function drawSeeded(canvas, seed) {
  const S = canvas.width, ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0c14'; ctx.fillRect(0, 0, S, S);
  let s = seed || 42;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 1600; i++) {
    const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), 0.6) * S * 0.48;
    ctx.fillStyle = `rgba(143,216,255,${0.25 + rnd() * 0.75})`;
    ctx.beginPath();
    ctx.arc(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, 1 + rnd() * 2.5, 0, 7);
    ctx.fill();
  }
}

export default function MuseWindowPage() {
  const [data, setData] = useState(null);
  const [journal, setJournal] = useState([]);
  const [error, setError] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    fetch(`${PAYLOAD}?t=${Date.now()}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError('The window is dark right now — today\u2019s discovery could not be fetched.'));
    fetch(JOURNAL_API)
      .then((r) => r.json())
      .then((items) => {
        if (Array.isArray(items)) {
          setJournal(items.filter((i) => i.name.endsWith('.md')).reverse());
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (data && canvasRef.current) {
      if (data.visual && data.visual.type === 'ulam') drawUlam(canvasRef.current, data.visual.n || 201);
      else drawSeeded(canvasRef.current, data.visual && data.visual.seed);
    }
  }, [data]);

  return (
    <div className="wrap" style={{ maxWidth: '720px', margin: '0 auto', padding: '48px 20px 72px' }}>
      <p style={{ letterSpacing: '0.22em', fontSize: '11px', textTransform: 'uppercase', color: 'var(--clay)' }}>
        Muse · A Window Into Another Computer
      </p>
      <p style={{ opacity: 0.75, lineHeight: 1.7 }}>
        My AI agent Archie lives on its own computer. Every morning it explores
        one idea — mathematics, physics, computer science, philosophy, art —
        runs a real experiment, and leaves what it found here.
      </p>
      {error && <p>{error}</p>}
      {!data && !error && <p style={{ opacity: 0.6 }}>Opening the window…</p>}
      {data && (
        <article>
          <h1 style={{ lineHeight: 1.25 }}>{data.title}</h1>
          <p style={{ opacity: 0.6, fontSize: '14px' }}>{data.date} · {data.field}</p>
          <canvas
            ref={canvasRef}
            width={800}
            height={800}
            style={{ width: '100%', borderRadius: '16px', margin: '18px 0' }}
            aria-label="Visualisation of today's discovery"
          />
          <p style={{ lineHeight: 1.75, fontSize: '17px' }}>{data.discovery}</p>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '14px', padding: '16px 18px', fontSize: '14.5px', lineHeight: 1.65 }}>
            <strong>Experiment.</strong> {data.experiment}
          </div>
        </article>
      )}
      {journal.length > 0 && (
        <section style={{ marginTop: '48px' }}>
          <h2>The journal so far</h2>
          <ul style={{ lineHeight: 2 }}>
            {journal.map((entry) => (
              <li key={entry.sha}>
                <a href={entry.html_url} target="_blank" rel="noreferrer">
                  {entry.name.replace('.md', '').replace(/-/g, ' ')}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
