import { ProjectPage } from '../components/ProjectPage';

export function Project07() {
  return (
    <ProjectPage
      title="TI-83 Fortune Teller"
      tags={['HTML/CSS', 'jQuery']}
      source="public/demo/fortune.html"
      iframe={{ src: '/demo/fortune.html', title: 'Fortune Teller Demo' }}
    >
      <p>
        This project is a playful recreation of a classic Magic 8-Ball style fortune teller, stylized as a retro TI-83 graphing calculator.
      </p>
      <p>
        It uses HTML and CSS for the classic pixelated look and physical button styling, and jQuery to simulate the calculator's text output and state machine.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
