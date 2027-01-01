---
title: Vowel Choir
description: Hold a chord on a grid of singing keys, then drag around a map of the mouth to change its vowel.
order: 250
emoji: '🎶'
background: 'linear-gradient(135deg, #2b2440 0%, #ffb454 100%)'
topics: [Browser APIs]
tech: [Web Audio API, SVG]
source: public/demo/vowel-choir.html
iframe:
  src: /demo/vowel-choir.html
  title: Vowel Choir
frame:
  height: 70vh
  minHeight: 764px
---

A playable choir, synthesized in the browser with no recordings. The keys choose the notes, and the map chooses the vowel they all sing. Hold a few keys and drag around the map to hear a chord change from "beet" to "bought".

The sixteen keys climb three octaves of the G major pentatonic scale, from the bottom left to the top right, and the wide key below them adds a low E. The scale has only five notes to an octave and none of them clash, so any handful of keys makes a chord. Slide across the keys to run up and down.

On a touchscreen, play with one hand and steer with the other. On a computer, click the demo first, then play the block of keys from 1 to V, with the space bar for the low E, and steer with the mouse or the arrow keys. The map also works by itself, singing the last note you played.

The four blue buttons speak. From left to right, they say "Systems online", "Data loading", "Access granted", and "Pattern detected". Hold one to hear its phrase, and let go to cut it off. On a computer, they're the keys from 5 to 8. The phrases are synthesized too, with consonants made of noise, silence, and fast slides between mouth positions, and each is spoken on a single low note: G, E, A, and D.

Each note has its own voice, the one from the <a href="/project/vowel-synthesis/">Vowel Synthesis Demo</a>: a plain buzz for the vocal cords and five filters for the mouth. High notes borrow a trick from sopranos, who open their mouths wider as they climb to keep the lowest resonance near the note they're singing.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
