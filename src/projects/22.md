---
title: Web Audio API demo
description: A demo of sound in the browser, via the Web Audio API.
category: Browser APIs
order: 120
emoji: '🔊'
background: 'linear-gradient(135deg, #1a0b2e 0%, #3a1c5c 100%)'
tags: [Web Audio API, Canvas, React]
source: src/react-demos/web-audio
demo: web-audio
frameClass: viz-container-22
---

An original piece of music, "Afterglow", played live in the browser by a small software synthesizer, with a visualizer in the style of the Windows Media Player visualizations of the 2000s. Press Play to hear it: glowing Bezier ribbons thicken and speed up as the music gets louder, and jump outward and shift color on every beat of the bass.

Every sound, drums included, comes from one instrument built on the Web Audio API: oscillators and noise through a filter, shaped by an ADSR envelope, with an optional echo. The piece, in A minor at 112 BPM, is written in a compact text notation and scheduled ahead on the audio clock. Each animation frame, an AnalyserNode measures the mix's loudness and listens for bass hits, and those two signals steer the curves.

The instrument, the composition, and the visualizer were all written by Claude, using <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
