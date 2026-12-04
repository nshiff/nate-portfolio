import { ProjectPage } from '../components/ProjectPage';

function pi() {
  return <span style={{ fontFamily: "serif" }}>π</span>;
}

export function Project13() {
  return (
    <ProjectPage
      title="Monte Carlo Pi Estimation"
      tags={['HTML Canvas', 'Vanilla JS', 'Mathematics']}
      source="public/demo/monte-carlo-pi.html"
      iframe={{ src: '/demo/monte-carlo-pi.html', title: 'Monte Carlo Pi Demo' }}
      frame={{ height: 'auto', minHeight: '830px', background: '#121212' }}
    >
      <p style={{ marginBottom: '1.5rem' }}>
        A high-performance visual simulation estimating the value of Pi using the Monte Carlo method.
      </p>
      <p style={{ marginBottom: '2rem' }}>
        Because the area of a circle is <strong>{pi()}r&sup2;</strong> and the area of its bounding square is <strong>(2r)&sup2;</strong> (or <strong>4r&sup2;</strong>), the ratio of the circle's area to the square's area is exactly <strong>{pi()} / 4</strong>. If we randomly scatter dots across the square, the ratio of dots that land <em>inside</em> the circle to the total number of dots will naturally approach this <strong>{pi()} / 4</strong> ratio. By simply multiplying our observed ratio by 4, we get an easy and elegant approximation of Pi!
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
