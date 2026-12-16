---
title: Search Party 2.0
description: A Zork-like text adventure, rebuilt in React.
category: Miscellaneous
order: 200
emoji: '⌨️'
background: 'linear-gradient(135deg, #05080a 0%, #0d1a1f 100%)'
tags: [Zork-like, Text Adventure, React]
source: src/react-demos/search-party
demo: search-party-2
frameClass: viz-container-21
---

A Zork-like text adventure, and a rebuild of the original [Search Party](/project/search-party/).

The original is a single script on a standalone page. 2.0 is a React component built into this page and is written in TypeScript. Rooms, items, and color zones are plain data, and the game itself is one pure function that takes the current state and a line of input and returns the output and the next state. The terminal component knows nothing about the game. Unit tests check the map and play through the game command by command.

Search Party 2.0 is built with <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
