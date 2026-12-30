# Maachis

A New Year surprise you make for one friend. It is a matchbox that opens on their phone. You put their name on the label, write three predictions and a wish, and send a link. They strike each match to read a prediction by its light, then a rocket writes their name in fireworks and shows your wish.

They can open it right away, or save it for midnight on New Year's Eve. The countdown follows the clock where they are, so each friend gets their own country's midnight.

A 26-second video on the first screen shows how it works. On a first visit it starts by itself without sound, because phones block sound until someone taps, with a button to play the music. After that, "Watch how it works" plays it with the music. Where the video can't play, the same story is drawn live instead.

It is a plain website: no build step, no server, no accounts. A whole box, including a small print of a photo, is packed into the end of its link.

## Files

- `index.html`, `style.css`, `box.css`: the page
- `make.js`: making a box
- `open.js`: opening one, from the first tap to the fireworks
- `how-it-works.mp4`, `how-it-works.jpg`: the video with music, and its first picture
- `film.js`: the same story drawn live, for friends who tap "What is this?" and as a backup for the video
- `art.js`, `label.js`, `posters.js`, `night.js`: every drawing, made with code
- `box.js`: the 3D matchbox
- `pack.js`: folds a box into a link and back
- `places.js`: cities, time zones and distances
- `sound.js`: every sound, made in the browser

## Change the words

Slogans are in `art.js`, prediction ideas in `posters.js`, wishes in `make.js`.
