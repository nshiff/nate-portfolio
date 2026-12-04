import { ProjectPage } from '../components/ProjectPage';

export function Project14() {
  return (
    <ProjectPage
      title="Noise Visualizer"
      tags={['HTML Canvas', 'Procedural Generation', 'Algorithms']}
      source="public/demo/noise-visualizer.html"
      iframe={{ src: '/demo/noise-visualizer.html', title: 'Noise Visualizer Demo' }}
      frame={{ height: '80vh', minHeight: '700px', background: '#000' }}
    >
      <p>
        An interactive visualizer demonstrating various noise algorithms commonly used in procedural generation and computer graphics. Compare uniform white noise against smooth Perlin noise, complex Fractal Brownian Motion, and cellular Worley noise.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
