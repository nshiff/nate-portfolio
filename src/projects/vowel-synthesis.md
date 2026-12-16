---
title: Vowel Synthesis Demo
description: Drag around a map of the mouth to make vowels, then let the same voice sing "Clementine".
category: Browser APIs
order: 125
emoji: '👄'
background: 'linear-gradient(135deg, #262c31 0%, #ff6b4a 100%)'
tags: [Web Audio API, Speech synthesis, JavaScript]
source: public/demo/vowel-synthesis.html
iframe:
  src: /demo/vowel-synthesis.html
  title: Vowel Synthesis Demo
frame:
  height: 70vh
  minHeight: 680px
---

A singing voice built from scratch in the browser, with no recordings. Press and drag on the map to make vowels, or press Sing to hear the first verse and chorus of "Oh My Darling, Clementine".

A plain buzz stands in for the vocal cords, and a row of five filters stands in for the mouth. Each filter adds a resonance, called a formant, and the lowest two are enough to tell most vowels apart. Those two are the map's directions: opening the mouth raises the first, and moving the tongue forward raises the second. The vowels sit at the averages for adult male American speakers in Peterson and Barney's 1952 study. Consonants are quick approximations made of noise, silence, and fast slides between positions.

The oscilloscope under the map shows the sound wave itself, 25 milliseconds at a time. Higher notes pack the repeats closer together, and each vowel gives them a different shape.

The inspiration is "Daisy Bell", which an IBM 704 sang at Bell Labs in 1961.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
