import { useSyncExternalStore } from 'react';
import { ProjectPage } from '../components/ProjectPage';
import NavigatorDashboard from '../components/NavigatorDashboard';

const noSubscribe = () => () => {};

export function Project10() {
  // The dashboard shows the visitor's own browser, so it can't be prerendered at
  // build time: false while prerendering and hydrating, true once in the browser.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);

  return (
    <ProjectPage
      title="Navigator Dashboard"
      tags={['React', 'Browser APIs']}
      source="src/components/NavigatorDashboard.jsx"
      demo={
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
          {inBrowser && <NavigatorDashboard />}
        </div>
      }
      frameClassName="viz-container-10"
      frame={{ position: 'relative', background: 'rgba(255,255,255,0.05)', minHeight: '600px' }}
    >
      <p>
        This project provides a sleek, real-time dashboard visualizing the metrics and capabilities exposed by the browser's <code>navigator</code> object.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
