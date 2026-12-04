import { ProjectPage } from '../components/ProjectPage';
import { WebAudioAPIDemo } from '../web-audio/WebAudioAPIDemo';

export function Project22() {
  return (
    <ProjectPage
      title="Web Audio API demo"
      tags={['Web Audio API', 'Canvas', 'React']}
      source="src/web-audio"
      demo={<WebAudioAPIDemo />}
      frameClassName="viz-container-22"
    >
      <p>
        An original piece of music, "Afterglow", played live in the browser by a small software
        synthesizer, with a visualizer in the style of the Windows Media Player visualizations of the
        2000s. Press Play to hear it: glowing Bezier ribbons thicken and speed up as the music gets
        louder, and jump outward and shift color on every beat of the bass.
      </p>
      <p>
        Every sound, drums included, comes from one instrument built on the Web Audio API: oscillators
        and noise through a filter, shaped by an ADSR envelope, with an optional echo. The piece, in
        A minor at 112 BPM, is written in a compact text notation and scheduled ahead on the audio
        clock. Each animation frame, an AnalyserNode measures the mix's loudness and listens for bass
        hits, and those two signals steer the curves.
      </p>
      <p>
        The instrument, the composition, and the visualizer were all written by Claude, using <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
      </p>
    </ProjectPage>
  );
}
