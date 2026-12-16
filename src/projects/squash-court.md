---
title: Squash Court
description: A slingshot physics game. Fling goggled squashes at forts full of garden gnomes, with 8-bit sound.
category: Miscellaneous
order: 230
emoji: '🎃'
background: 'linear-gradient(135deg, #3d9be6 0%, #74b356 100%)'
tags: [Game, Physics, Canvas, Web Audio API]
source: public/demo/squash-court.html
iframe:
  src: /demo/squash-court.html
  title: Squash Court Demo
frame:
  height: 70vh
  minHeight: 340px
---

An original take on the slingshot demolition games that took over everyone's phones around 2010. Garden gnomes have built forts in the squash patch, and the squashes want it back.

Drag back anywhere and let go to fling. Some squashes have a trick, set off by a tap in mid-air: the acorn squash slams down, the pattypan skims level, and the kabocha bursts into seeds. There are eight levels, and fewer shots earn a better ribbon. On a phone, turn it sideways. With a keyboard, click the game first, then aim with the arrow keys and fling with the space bar.

The forts are made of timber, terracotta, straw, and stone, each with its own weight, grip, and breaking point. <a href="https://github.com/piqnt/planck.js" target="_blank" rel="noopener noreferrer">Planck.js</a>, a JavaScript port of Box2D, handles the physics. Everything on screen is drawn in code on a canvas.

The sound has no samples either. A small software sound chip modeled on the NES has two pulse channels, a stepped triangle, and shift-register noise, with 16 volume levels and settings that change 60 times a second. Each effect is written as a short list of instructions for that chip, rendered once, and played through the Web Audio API.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
