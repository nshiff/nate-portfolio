---
title: Alien Caretaker 2.0
description: A virtual pet with procedurally generated SVG aliens, rebuilt in React. Learn its tastes and earn its trust.
category: Miscellaneous
order: 160
emoji: '🛸'
background: 'linear-gradient(135deg, #0d0d14 0%, #34d399 100%)'
tags: [Virtual Pet, SVG, React]
source: src/react-demos/alien-caretaker
demo: alien-caretaker-2
---

A virtual pet, and a rebuild of the original [Alien Caretaker](/project/alien-caretaker/). Each alien is drawn from a single seed: body, antennae, eyes, limbs, markings, colors, and name. The generator is kept from the original, so a seed produces the same alien in both versions.

2.0 keeps to three chunky buttons, like the handheld toys it borrows from, and adds depth behind them. Bond grows from care the pet actually needed, and is never lost. Every alien loves one snack and hates another, and you find out which by feeding it. Your pet is saved in your browser, and the game boots to a Continue / New game menu. When you come back, the pet reflects the time you were away. Its habitat follows your clock from day to night.

Under the hood, the alien is drawn with React components and the rules are pure TypeScript functions that take the current time, covered by unit tests.

Alien Caretaker 2.0 is built with <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
