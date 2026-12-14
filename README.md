# God With Us

An illustrated walk through the Bible's story of God coming to live among His people, from Genesis to Revelation. It has seven map-and-stations pages and four 3D walkthroughs of the places where God dwelt: the tabernacle, Solomon's temple, Herod's temple and Ezekiel's temple. Many cards include "Pointing to Christ" notes.

The whole site is in English and Swedish. Swedish Bible quotations come from the 1917 church Bible (1917 års kyrkobibel), and each was checked word for word. Every Swedish Bible reference links to Svenska Folkbibeln on bible.com.

## Running it

The site is plain HTML, CSS and JavaScript and needs no build step. Open `index.html` in a browser, or serve the folder with any static host (for example GitHub Pages). The 3D pages load three.js from cdnjs.

## Pages

| File | Page |
|---|---|
| index.html | Opening page: "The story of the Bible" and "Where God dwelt" |
| genesis.html | In the Beginning: Genesis 1 – Exodus 12 |
| wilderness.html | The Wilderness Journey |
| kings.html | Into the Land: Joshua to the birth of Jesus |
| jesus.html | The Life of Jesus |
| passion.html | The Last Week |
| acts.html | To the Ends of the Earth (Swedish: Till alla folk) |
| revelation.html | Revelation |
| tabernacle.html, temple.html, herod.html, ezekiel.html | 3D walkthroughs, each with a guided tour |

## How the languages work

- `i18n.js` remembers the chosen language and links Swedish Bible references to Folkbibeln.
- Each story page has a Swedish text file (`genesis.sv.js` and so on), applied by `story.js`.
- The 3D walkthroughs have separate Swedish copies (`*.sv.html`, which use `engine.sv.js`). Herod's and Ezekiel's temples share `engine.js`; the tabernacle and Solomon's temple are self-contained.
