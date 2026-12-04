import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';

const REPO = 'https://github.com/nshiff/nate-portfolio';

const FRAME: CSSProperties = {
  width: '100%',
  borderRadius: '12px',
  marginBottom: '3rem',
  overflow: 'hidden',
};

// Iframe demos sit on a faint panel, sized 60vh / 400px unless the page says otherwise
const IFRAME_FRAME: CSSProperties = {
  position: 'relative',
  background: 'rgba(255,255,255,0.05)',
};
const DEFAULT_SIZE: CSSProperties = { height: '60vh', minHeight: '400px' };

const IFRAME: CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  border: 'none',
};

const TAG: CSSProperties = {
  padding: '0.25rem 0.75rem',
  background: 'rgba(6, 182, 212, 0.1)',
  color: 'var(--accent-color)',
  borderRadius: '999px',
  fontSize: '0.875rem',
};

type Demo =
  /** A self-contained page in public/demo/, the usual case */
  | { iframe: { src: string; title: string; style?: CSSProperties }; demo?: never }
  /** A React component rendered in the page itself */
  | { demo: ReactNode; iframe?: never };

type ProjectPageProps = Demo & {
  title: string;
  tags: string[];
  /** Repo path of the demo's source, e.g. 'public/demo/fortune.html' or 'src/web-audio' */
  source?: string;
  /** Overrides for the box around the demo (size, background, border) */
  frame?: CSSProperties;
  /** A class in index.css for responsive heights; when set, it owns the iframe frame's size */
  frameClassName?: string;
  /** The write-up under the title: plain <p> elements, credit line included */
  children: ReactNode;
};

export function ProjectPage({ iframe, demo, title, tags, source, frame, frameClassName, children }: ProjectPageProps) {
  const frameStyle: CSSProperties = iframe
    ? { ...FRAME, ...IFRAME_FRAME, ...(frameClassName ? {} : DEFAULT_SIZE), ...frame }
    : { ...FRAME, ...frame };

  // Files are linked as blob/, folders as tree/
  const sourceUrl = source && `${REPO}/${/\.\w+$/.test(source) ? 'blob' : 'tree'}/main/${source}`;

  return (
    <main style={{ flex: 1, padding: '2rem 0' }}>
      <div className="container">
        <Link to="/" style={{ display: 'inline-block', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
          &larr; Back to Portfolio
        </Link>

        <div className={frameClassName} style={frameStyle}>
          {iframe
            ? <iframe src={iframe.src} title={iframe.title} style={{ ...IFRAME, ...iframe.style }} />
            : demo}
        </div>

        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontWeight: 700, lineHeight: 1.2 }}>{title}</h1>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          {tags.map((tag) => <span key={tag} style={TAG}>{tag}</span>)}
        </div>

        <div style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', lineHeight: '1.8', maxWidth: '800px' }}>
          {sourceUrl && (
            <p><a href={sourceUrl} target="_blank" rel="noopener noreferrer">Source code</a></p>
          )}
          {children}
        </div>
      </div>
    </main>
  );
}
