import { ProjectPage } from '../components/ProjectPage';

export function Project02() {
  return (
    <ProjectPage
      title="Turing Machine Simulator"
      tags={['HTML5', 'JavaScript']}
      source="public/demo/turing-machine.html"
      iframe={{ src: '/demo/turing-machine.html', title: 'Turing Machine Simulator', style: { backgroundColor: 'white' } }}
      frame={{ minHeight: '600px' }}
    >
      <p>
        This project is an interactive Turing Machine simulator. It visualizes the core concepts of theoretical computer science, including the infinite tape, read/write head, and state transitions.
      </p>
      <p>
        You can load various pre-defined programs, control the execution speed, and watch the state machine evaluate the input tape step-by-step.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude</a>.
      </p>
    </ProjectPage>
  );
}
