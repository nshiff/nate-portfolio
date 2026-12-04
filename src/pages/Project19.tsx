import { ProjectPage } from '../components/ProjectPage';

export function Project19() {
  return (
    <ProjectPage
      title="Wave Function Collapse"
      tags={['Mathematics', 'Canvas', 'JavaScript']}
      iframe={{ src: '/demo/wave-function-collapse.html', title: 'Wave Function Collapse Demo' }}
      frameClassName="viz-container-19"
    >
      <p>
        An interactive visualization of the Wave Function Collapse algorithm — a constraint-based procedural
        generation technique. Each grid cell starts able to become any tile from a 9-tile set; every step, the
        least-uncertain cell collapses to a single tile via weighted random selection, and that choice ripples
        outward through the grid via constraint propagation, eliminating incompatible options from neighboring
        cells until the whole grid resolves.
      </p>
      <p style={{ marginTop: '1rem' }}>
        This project was created using AI-assisted development with <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
      </p>
    </ProjectPage>
  );
}
