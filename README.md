# Northlight Studio

Portfolio site for Northlight Studio: photography, videography, editing and colour grading.
Multipage static site built with Vite, GSAP (ScrollTrigger, SplitText, MorphSVG) and Lenis.

## Run it

    npm install
    npm run dev       # http://localhost:5210
    npm run build     # output in dist/

## Where things live

- `src/content.mjs`: every word on the site, the client list and which films belong to which client.
- `scripts/build-pages.mjs`: turns the content into the HTML pages (runs automatically before dev and build).
- `src/main.js`, `src/style.css`: animation and design.
- `src/marks.js`: the logo shapes (N, north star, frame, play) used by the morph.
- `public/media`: web-ready posters, photos and clips. Generated, do not edit by hand.

## Adding the films

The site currently shows a still for each film. The videos sit in the client's Google Drive and are large,
so they are brought in with two steps:

    npm run fetch     # downloads each Drive video once and writes a 720p copy to _source/video
    npm run media     # cuts hover loops and watchable films into public/media and updates src/media.json
    npm run build

`_source/video` and `_source/photos` are not committed. A film gets a play button on the site as soon as its
video exists in `public/media/films`.

## To confirm with the client

- The logo comes from the two PDFs in `LOGO/`: the square mark is the main logo and it morphs into the circle mark (`src/marks.js`).
- Client and project names were read from file names and frames: check IIT Delhi (festival name), DP World Tour,
  Shiv Nadar, ProcDNA, "Summit stage reel" (file was named IIM C) and the Foot Locker film.
- No email or address was supplied, so the site lists phones and Instagram only.
- The flat/graded slider simulates the flat look with a filter. Swap in a real ungraded frame if available.
