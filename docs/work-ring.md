# Work Ring (Homepage Portfolio)

The spinning Rolodex of project cards right under the "Voice receptionists, chatbots..." line. Clicking a card pulls it out of the ring, flips it open, and lands on that project's case study in a full-screen dialog.

## Files

| File                                    | What it holds                                                           |
| --------------------------------------- | ----------------------------------------------------------------------- |
| `src/site/portfolio.js`                 | Every project: words, card list, page count, `hidden` switch            |
| `public/assets/blue-dot/work/<folder>/` | `card-N.webp` (600 x 400), `page-N.webp` and `poster.webp` (1280 x 720) |
| `src/site/WorkRing.jsx`                 | The ring, the open animation and the case study dialog                  |
| `src/site/work-ring.css`                | Its styles (uses the site tokens in `src/styles.css`)                   |
| `src/lib/ring-order.js`                 | Orders cards so no project or card type sits next to itself             |

## Add a Project

1. Make a folder: `public/assets/blue-dot/work/<folder>/`.
2. Add 6 cards as `card-1.webp` to `card-6.webp`. Landscape, 600 x 400. One subject on a flat brand color, no cut-off text.
3. Add the case study pages as `page-1.webp`, `page-2.webp` and so on, 1280 x 720. `page-1` is the hero the card flips into.
4. Add `poster.webp`, 1280 x 720. It shows in the lower right corner on hover. A cover-style poster of the brand: big name type behind the subject, no "brand book" text.
5. In `src/site/portfolio.js`, copy a project block and change it:
   - `id`: short, lowercase, with dashes (`queen-of-comfy`)
   - `folder`: the folder name from step 1
   - `name`, `client`, `year`, `category`, `made`: the facts list on the case study
   - `text`: one or two short paragraphs
   - `pages`: how many page files there are
   - `tags`: which category buttons it shows under (`Websites`, `Brand Books`, `Apps`, `Commercials`, `Passion Projects`)
   - `cards`: one kind per card file, in order (`logo`, `icon`, `photo`, `type`, `palette`, `aa`, `cards`, `app`, `tee`, `book`, `icons`)
6. Push. The ring re-orders itself.

## Update a Project

- Words: edit the block in `portfolio.js`.
- Images: replace the file with one of the same name and size.
- Hide it: `hidden: true`. Show it again: delete that line.

## Rules

- Real work only. Credit anything Blue Dot didn't make with `credit`.
- **The Fold is hidden on purpose.** Canary's contract needs Eric Harris's written OK before their work is shown. Remove `hidden: true` only after that. Its image files are kept out of the repo until then, because anything in `public/` can be opened by URL even when hidden.
- No em dashes in any copy.

## Behavior Notes

- Drag spins the ring. Hovering a card stops the ring, lifts only that card and shows its project in the bottom right corner.
- The category buttons at the top right bring that category's cards forward and sink the rest. A category only appears once a visible project is tagged with it.
- The project names under the ring open the same case studies without the animation (keyboard and screen reader path).
- Reduced motion: no spin, no flight. The case study opens straight away.
- Escape or Close shuts the dialog and puts focus back on the card or name that opened it.
