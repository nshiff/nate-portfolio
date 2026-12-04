import { Link } from 'react-router';
import { ProjectPage } from '../components/ProjectPage';
import { SearchParty2 } from '../search-party/SearchParty2';

export function Project21() {
  return (
    <ProjectPage
      title="Search Party 2.0"
      tags={['Zork-like', 'Text Adventure', 'React']}
      source="src/search-party"
      demo={<SearchParty2 />}
      frameClassName="viz-container-21"
    >
      <p>
        A Zork-like text adventure, and a rebuild of the original <Link to="/project/20">Search Party</Link>.
      </p>
      <p>
        The original is a single script on a standalone page. 2.0 runs inside the portfolio's React
        app and is written in TypeScript. Rooms, items, and color zones are plain data, and the game
        itself is one pure function that takes the current state and a line of input and returns the
        output and the next state. The terminal component knows nothing about the game. Unit tests
        check the map and play through the game command by command.
      </p>
      <p>
        Search Party 2.0 is built with <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
      </p>
    </ProjectPage>
  );
}
