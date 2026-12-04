import { ProjectPage } from '../components/ProjectPage';

export function Project09() {
  return (
    <ProjectPage
      title="Galton Board Simulation"
      tags={['HTML Canvas', 'JavaScript']}
      source="public/demo/galton-board.html"
      iframe={{ src: '/demo/galton-board.html', title: 'Galton Board Simulation' }}
      frame={{ height: '80vh', minHeight: '600px' }}
    >
      <p>
        This interactive Galton Board simulation provides a real-time visualization of probability and statistics in action. As each ball drops, it encounters a series of pegs, with an equal chance of bouncing left or right at each collision. While the path of any single ball is governed by simulated physics—making its exact trajectory chaotic and effectively unpredictable—the collective behavior of the balls is entirely predictable. As they settle into the bins below, they inevitably form a classic bell curve, or normal distribution. It is a mesmerizing, visual demonstration of the Central Limit Theorem, revealing how profound mathematical order naturally emerges from underlying randomness.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
