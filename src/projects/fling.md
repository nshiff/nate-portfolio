---
title: Fling
description: Grab a sphere, a cube or an icosahedron and throw it across an endless floor.
order: 240
emoji: '🟦'
background: 'linear-gradient(135deg, #5b5bd6 0%, #8ccfc0 100%)'
topics: [Physics, Simulation]
tech: [Three.js, WebGL]
source: public/demo/fling.html
iframe:
  src: /demo/fling.html
  title: Fling Demo
  background: '#8ccfc0'
frame:
  height: 75vh
  minHeight: 420px
---

Three shapes on a floor that never ends. Grab one with a finger or the mouse, swing it, and let go to fling it. Knock the others around while you're at it.

The view is isometric: there's no perspective, so near and far shapes are drawn at the same scale. The camera pulls back to keep all three in sight.

Drawn with <a href="https://threejs.org" target="_blank" rel="noopener noreferrer">Three.js</a>, with physics by <a href="https://github.com/pmndrs/cannon-es" target="_blank" rel="noopener noreferrer">cannon-es</a>.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
