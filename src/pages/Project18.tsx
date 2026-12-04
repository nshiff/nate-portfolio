import { ProjectPage } from '../components/ProjectPage';

export function Project18() {
  return (
    <ProjectPage
      title="Space-Filling Curves"
      tags={['Mathematics', 'Canvas', 'JavaScript']}
      iframe={{ src: '/demo/space-filling.html', title: 'Space-Filling Curves Demo' }}
      frameClassName="viz-container-18"
    >
      <p>
        An interactive visualization of space-filling curves — mathematical constructs that pass through every point
        in a bounded region. Explore the Hilbert, Peano, and Moore curves across multiple iterations.
      </p>
      <p style={{ marginTop: '1rem' }}>
        This project was created using AI-assisted development with <a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude</a>.
      </p>
    </ProjectPage>
  );
}
