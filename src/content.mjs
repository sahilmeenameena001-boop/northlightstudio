// All words on the site live here. Run `npm run pages` (or dev/build) after editing.
// Film ids are the file names in public/media/films (see scripts/media.py).

export const site = {
  name: 'Northlight Studio',
  short: 'Northlight',
  line: 'Photography, videography, editing and colour grading',
  description:
    'Northlight Studio is a photo and film crew for events, brands and campuses. We shoot, edit and grade aftermovies, reels, brand films and event photography.',
  instagram: 'https://www.instagram.com/northlightcrewstudio',
  instagramHandle: '@northlightcrewstudio',
  people: [
    { name: 'Jiten Kumar Behera', role: 'Founder', phone: '+91 98713 51639', tel: '+919871351639' },
    { name: 'Vikash Kesarwani', role: 'Co-founder', phone: '+91 79826 59409', tel: '+917982659409' },
  ],
};

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/services/', label: 'Services' },
  { href: '/about/', label: 'Studio' },
  { href: '/contact/', label: 'Contact' },
];

export const hero = {
  lines: ['We film it', 'the way it felt.'],
  sub: 'A photo and film crew for events, brands and campuses. One team shoots, edits and grades, so the film you get looks like the day you had.',
  slides: ['hop-aftermovie', 'iit-delhi-aftermovie', 'smk-ride-helmet', 'iit-delhi-day-2-recap', 'jim-corbett-annual-outing-1-0', 'devfolio-x-ethindia-1-o'],
};

export const manifesto =
  'North light is the light painters and photographers trust: soft, steady and honest about colour. We work the same way. We turn up early, stay close to the people, and hand back films and photographs that are true to the room.';

export const services = [
  {
    id: 'photography',
    name: 'Photography',
    short: 'Event, corporate and brand photography, edited and delivered as a finished set.',
    long: 'Conferences, launches, summits and brand days. We cover the room, the stage and the people in it: wide frames that show the scale, portraits of speakers and guests, and the details your team spent weeks on.',
    points: ['Corporate events and conferences', 'Launches and store openings', 'Speaker and guest portraits', 'Edited, colour-matched photo sets'],
  },
  {
    id: 'videography',
    name: 'Videography',
    short: 'Aftermovies, day recaps, reels and brand films, shot on the ground and from the air.',
    long: 'Multi-camera crews for festivals, launches and offsites. We shoot wide 16:9 for the aftermovie and vertical 9:16 for reels in the same day, with aerial footage when the venue calls for it.',
    points: ['Event aftermovies', 'Day-by-day recaps', 'Vertical reels for social', 'Aerial and ride footage'],
  },
  {
    id: 'editing',
    name: 'Editing',
    short: 'Cuts built around music and pace, in every size your channels need.',
    long: 'The edit is where a day of footage becomes a story. We cut to the music, keep the moments that matter, and deliver the same film in the lengths and shapes each platform needs.',
    points: ['Story and music-led cuts', 'Titles and captions', 'Horizontal and vertical versions', 'Recaps turned around during the event'],
  },
  {
    id: 'grading',
    name: 'Colour grading',
    short: 'Consistent colour and skin tones from the first frame to the last.',
    long: 'Grading is the last step and the one people feel without naming. We balance every shot, match cameras, protect skin tones and give the film one look that suits the brand.',
    points: ['Shot matching across cameras', 'Skin-tone correction', 'A look built for the brand', 'Photo sets graded to match the film'],
  },
];

export const process = [
  { name: 'Brief', text: 'You tell us the event, the audience and where the film will be shown. We agree the list of deliverables before anyone picks up a camera.' },
  { name: 'Shoot', text: 'The crew arrives early and covers the day: stage, people, details and the moments in between.' },
  { name: 'Edit', text: 'We cut the story to music and share a first version for your notes.' },
  { name: 'Grade', text: 'Every shot is balanced and matched, then given one consistent look.' },
  { name: 'Deliver', text: 'Final films in each size you need, and photographs as an edited set.' },
];

// kind: aftermovie | recap | reel | brand | photo
export const clients = [
  {
    slug: 'iit-delhi',
    name: 'IIT Delhi',
    project: 'Campus festival: a recap for every day and one aftermovie',
    summary:
      'Three days on campus, ending under a field of phone lights. We cut a recap for each day, then built the aftermovie from all of it.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'strip',
    films: [
      { id: 'iit-delhi-aftermovie', title: 'Festival aftermovie', kind: 'aftermovie' },
      { id: 'iit-delhi-day-01-recap', title: 'Day one recap', kind: 'recap' },
      { id: 'iit-delhi-day-2-recap', title: 'Day two recap', kind: 'recap' },
      { id: 'iit-delhi-day-3-recap', title: 'Day three recap', kind: 'recap' },
    ],
  },
  {
    slug: 'nykaa',
    name: 'Nykaa',
    project: 'Nykaaland and the Charlotte Tilbury Beauty Wonderland launch',
    summary:
      'Vertical films for a beauty festival and a store launch: brand spaces, crowds and creators, cut for stories and reels.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'fan',
    films: [
      { id: 'nykaa-land-reel-1-1', title: 'Nykaaland reel', kind: 'reel' },
      { id: 'loreal-nykaaland-1-10', title: 'L’Oréal at Nykaaland', kind: 'reel' },
      { id: 'first-story-final', title: 'Charlotte Tilbury launch, story one', kind: 'reel' },
      { id: 'second-story-2', title: 'Charlotte Tilbury launch, story two', kind: 'reel' },
    ],
  },
  {
    slug: 'keysight',
    name: 'Keysight',
    project: 'Make in India: event photography',
    summary:
      'A full day with Keysight’s team, guests and delegates: the demo floor, the keynote stage and the conversations in between, delivered as one edited set.',
    roles: ['Photography', 'Photo editing', 'Colour grading'],
    layout: 'sheet',
    photoSet: 'keysight',
    photos: ['dsc-7548', 'dsc-8256', 'dsc-7462', 'dsc-7776', 'dsc-8090', 'dsc-7629', 'dsc-7788', 'dsc-7946', 'dsc-7559', 'dsc-8180', 'dsc-7638', 'dsc-8094', 'dsc-7660', 'dsc-8127', 'dsc-7600', 'dsc-7834', 'dsc-8081', 'dsc-7774'],
    films: [],
  },
  {
    slug: 'hm',
    name: 'H&M',
    project: 'Store launch: creator reels',
    summary: 'Launch-day reels shot with creators at the new store, from the lit facade outside to the first walk through the floor.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'fan',
    films: [
      { id: 'prerna-h-m-store-launch-7', title: 'Store launch reel, Prerna', kind: 'reel' },
      { id: 'upalina-h-m-store-launch-10', title: 'Store launch reel, Upalina', kind: 'reel' },
    ],
  },
  {
    slug: 'dp-world-tour',
    name: 'DP World Tour',
    project: 'Golf tournament: press, junior clinic and brand films',
    summary: 'On the course and in the press room: player conferences, a junior clinic with young golfers, and films for brands on site.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'fan',
    films: [
      { id: 'conference', title: 'Press conference', kind: 'reel' },
      { id: 'junior-clinic-1-0', title: 'Junior clinic', kind: 'reel' },
      { id: 'junior-clinic-2', title: 'Junior clinic, second cut', kind: 'reel' },
      { id: 'brand-icn', title: 'Brand stand film', kind: 'brand' },
    ],
  },
  {
    slug: 'smk-helmets',
    name: 'SMK Helmets',
    project: 'Ride film',
    summary: 'A ride day filmed from the road and from the air, opening over the factory and following the riders out.',
    roles: ['Videography', 'Aerial', 'Editing', 'Colour grading'],
    layout: 'wide',
    films: [{ id: 'smk-ride-helmet', title: 'SMK ride film', kind: 'brand' }],
  },
  {
    slug: 'devfolio-ethindia',
    name: 'Devfolio × ETHIndia',
    project: 'Hackathon film',
    summary: 'Builders, whiteboards and very little sleep. A black-and-white film of a hackathon weekend.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'wide',
    films: [{ id: 'devfolio-x-ethindia-1-o', title: 'ETHIndia film', kind: 'aftermovie' }],
  },
  {
    slug: 'wah-taj',
    name: 'Wah Taj',
    project: 'Jashn-e-Rekhta: creator reels',
    summary: 'Reels with creators at the festival, from the painted gate to the crowd inside.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'fan',
    films: [
      { id: 'fatima-sana-wah-taj-final', title: 'Festival reel, Fatima Sana', kind: 'reel' },
      { id: 'kriti-wah-taj-final-1-0', title: 'Festival reel, Kriti', kind: 'reel' },
    ],
  },
  {
    slug: 'procdna',
    name: 'ProcDNA',
    project: 'Annual outing, Jim Corbett',
    summary: 'A company offsite filmed from the bus leaving the office to the last evening in Jim Corbett.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'wide',
    films: [
      { id: 'jim-corbett-annual-outing-1-0', title: 'Jim Corbett annual outing', kind: 'aftermovie' },
      { id: 'annual-outing-final', title: 'Annual outing film', kind: 'aftermovie' },
    ],
  },
  {
    slug: 'shiv-nadar',
    name: 'Shiv Nadar',
    project: 'Mint Money and a campus film',
    summary: 'A film for Mint Money, presented by Finvest, and an aerial-led film of the campus.',
    roles: ['Videography', 'Aerial', 'Editing', 'Colour grading'],
    layout: 'wide',
    films: [
      { id: 'shiv-nadar-8-0', title: 'Mint Money', kind: 'aftermovie' },
      { id: 'school-1-8', title: 'Campus film', kind: 'brand' },
    ],
  },
  {
    slug: 'bridal-fashion',
    name: 'Bridal and fashion',
    project: 'Fashion films for designers and stylists',
    summary: 'Slow, close films of couture and bridal wear, graded for fabric, jewellery and skin.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'fan',
    films: [
      { id: 'reel-2', title: 'Bridal film, aqua', kind: 'reel' },
      { id: 'reel-3', title: 'Bridal film, ivory veil', kind: 'reel' },
      { id: 'reel-1', title: 'Saree film', kind: 'reel' },
      { id: 'vishal-reel', title: 'Couture reel', kind: 'reel' },
      { id: 'vishal-reel-1', title: 'Couture reel, short cut', kind: 'reel' },
    ],
  },
  {
    slug: 'stage-and-brand',
    name: 'Stage, culture and brand',
    project: 'Aftermovies and reels for artists, festivals and stores',
    summary: 'Concert and kirtan aftermovies, a Kathak evening, a summit stage and store films.',
    roles: ['Videography', 'Editing', 'Colour grading'],
    layout: 'strip',
    films: [
      { id: 'hop-aftermovie', title: 'HOP aftermovie', kind: 'aftermovie' },
      { id: 'radhika-das-aftermovie', title: 'Radhika Das aftermovie', kind: 'aftermovie' },
      { id: 'kathak-triveni', title: 'Kathak Triveni', kind: 'aftermovie' },
      { id: 'f1-wella-video', title: 'Wella film', kind: 'reel' },
      { id: 'iim-c', title: 'Summit stage reel', kind: 'reel' },
      { id: 'whatsapp-video-2026-08-30-at-00-32-39', title: 'Foot Locker store film', kind: 'brand' },
    ],
  },
];

// Which clients get a full section on the home page, in order.
export const featured = ['iit-delhi', 'nykaa', 'keysight', 'smk-helmets', 'hm', 'dp-world-tour'];

export const brands = ['IIT Delhi', 'Nykaa', 'L’Oréal', 'Charlotte Tilbury', 'H&M', 'DP World Tour', 'Keysight', 'SMK Helmets', 'Devfolio', 'ETHIndia', 'Wah Taj', 'ProcDNA', 'Wella', 'Foot Locker'];

export const kinds = { aftermovie: 'Aftermovie', recap: 'Recap', reel: 'Reel', brand: 'Brand film', photo: 'Photography' };

export const grade = { film: 'hop-aftermovie' };

export const about = {
  lead: 'Northlight Studio is a small crew that does the whole job: we shoot the photographs and the film, then edit and grade them ourselves.',
  paras: [
    'Most of our work happens where things only happen once: a festival night, a store opening, a keynote, a company offsite. There is no second take, so we plan the coverage, split the crew across the room and keep shooting until the lights go off.',
    'Because the people who shot the footage also cut and grade it, nothing gets lost between teams. The editor already knows which moment mattered, and the colourist knows what the room really looked like.',
    'We work with brands, agencies, colleges and artists, and we are as comfortable delivering a vertical reel the same evening as a full aftermovie the following week.',
  ],
  values: [
    { name: 'One crew, start to finish', text: 'The same team shoots, edits and grades, so the look stays consistent and the handover is simple.' },
    { name: 'Wide and vertical in one day', text: 'We frame for the aftermovie and for reels at the same event, so you are not choosing between them.' },
    { name: 'True colour', text: 'Skin, fabric and brand colours are graded to look the way they did in the room.' },
  ],
};
