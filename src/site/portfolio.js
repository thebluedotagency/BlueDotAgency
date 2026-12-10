// Portfolio projects for the spinning Work ring on the homepage.
//
// To add a project:
//   1. Make a folder in public/assets/blue-dot/work/<folder>/ with:
//      - card-1.webp, card-2.webp, ... portrait cards, 400 x 600
//      - page-1.webp, page-2.webp, ... case study pages, 1280 x 720 (page-1 is the hero)
//   2. Copy one project block below, change the words, and set `cards` and `pages`.
// To update a project: edit its words here, or replace an image file with the same name.
// To hide a project without deleting it: set `hidden: true`.
// `tags` puts a project under the category buttons at the top right of the ring.
// A category only shows once at least one visible project has it.
//
// `kind` on each card keeps look-alike cards apart in the ring, so two "aa" cards
// or two "palette" cards never sit next to each other. Use one of:
// logo, icon, photo, type, palette, aa, cards, app, tee, book, icons.

export const categories = ['Websites', 'Brand Books', 'Apps', 'Commercials', 'Passion Projects'];

const base = (folder) => `/assets/blue-dot/work/${folder}`;

export const portfolio = [
  {
    id: 'david-speaks',
    folder: 'david',
    name: 'David Speaks',
    client: 'David Lee',
    year: '2026',
    category: 'Brand Identity',
    tags: ['Brand Books', 'Websites'],
    made: 'Logo, brand book, book cover, speaker website',
    text: [
      'A brand for David Lee, a debate champion who speaks to students, youth groups and teams.',
      'The logo stacks his name like a marquee, with a green quote mark for the moment right before someone speaks. The brand book covers the logo, colors, type, his book cover and how it all looks on stage, posters and social.',
    ],
    pages: 17,
    cards: ['logo', 'icon', 'photo', 'book', 'type', 'photo', 'palette', 'aa', 'cards', 'app'],
  },
  {
    id: 'eric-harris',
    folder: 'eric',
    name: 'Eric Harris',
    client: 'Eric Harris',
    year: '2026',
    category: 'Personal Brand',
    tags: ['Websites', 'Brand Books'],
    made: 'Personal brand website, brand book',
    text: [
      'A personal brand for Eric Harris, founder of Canary MedTech.',
      'Black and white, with heavy magazine-cover type around his EH monogram, where the E and the H share one crossbar. The brand book turns the website’s look into rules for cards, talks and social.',
    ],
    pages: 15,
    cards: ['icon', 'photo', 'type', 'logo', 'palette', 'aa', 'cards', 'icon', 'type', 'icon'],
  },
  {
    id: 'ticos',
    folder: 'ticos',
    name: 'Tico’s Housekeeping',
    client: 'Tico’s Housekeeping',
    year: '2026',
    category: 'App and Brand',
    tags: ['Apps', 'Brand Books'],
    made: 'Scheduling app, brand book',
    text: [
      'A custom scheduling app that plans each month of cleanings from client routines, for a family-run housekeeping business.',
      'The brand book keeps the app, uniforms, signs and cards in one forest green and cream look.',
    ],
    pages: 15,
    cards: ['logo', 'icon', 'icon', 'tee', 'palette', 'aa', 'app', 'logo', 'cards', 'icon'],
  },
  {
    id: 'the-fold',
    folder: 'fold',
    // Hidden until Eric Harris approves in writing. Canary's contract requires it.
    // Its images are not in the repo yet, so nothing is public. Add them to
    // public/assets/blue-dot/work/fold/ when he says yes, then delete `hidden`.
    hidden: true,
    name: 'The Fold',
    client: 'Canary MedTech',
    year: '2026',
    category: 'Website and Systems',
    tags: ['Websites'],
    made: 'Pre-order website, email newsletter, inventory system',
    text: ['A pre-order website, email newsletter and inventory system for Fold, the at-home wheelchair scale.'],
    credit:
      'Fold’s brand identity and brand book were created by Canary MedTech. Blue Dot built the website, newsletter and inventory system on top of it.',
    pages: 18,
    cards: ['photo', 'logo', 'photo', 'tee', 'photo', 'photo', 'photo', 'palette', 'icons', 'photo'],
  },
];

export const cardSrc = (project, n) => `${base(project.folder)}/card-${n}.webp`;
export const pageSrc = (project, n) => `${base(project.folder)}/page-${n}.webp`;
