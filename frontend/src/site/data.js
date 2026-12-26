import images from '../data/images.json';

const ratioOf = (src) => {
  const size = images[src];
  return size ? size[0] / size[1] : 16 / 9;
};

/** Short name for a piece in a link or a file, such as "play-with-me" */
export const slug = ({ title }) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Every film is a small MP4 on our own storage, named after its title: the reel
// "Quantum dots" is quantum-dots.mp4. Upload the file there before adding a film here.
export const MEDIA = import.meta.env.VITE_MEDIA_URL || 'https://media.umeshkumar.online';

const film = (type, kind, title, src) => ({ type, kind, title, src, video: `${MEDIA}/${slug({ title })}.mp4`, ratio: ratioOf(src) });
const still = (type, kind, title, src) => ({ type, kind, title, src, ratio: ratioOf(src) });
const shoot = (title) => film('camera', 'Product film', title, `/camera-handling/films/${slug({ title })}.jpg`);

// The films at the top of the home page, in the order they play
export const reel = [
  film('motion', 'Motion graphics', 'Marlboro: surrogate advertising', '/motion/marlboro.png'),
  film('motion', 'Motion graphics', 'Mahakaal Temple', '/motion/shiv_mandir.png'),
  film('motion', 'Channel intro', 'Soul Miracle', '/motion/soul_miracle.png'),
  film('motion', 'Logo animation', 'Content Studio intro', '/motion/CS_intro.png'),
  film('3d', '3D product film', 'Kiwi watch', '/3D/3dThumbnails/Kiwi.png'),
  film('motion', 'Motion graphics', 'Content Studio podcasts', '/motion/cs_podcasts.png'),
  film('motion', 'Motion graphics', '100 Solutions', '/motion/hundred_solutions.png'),
];
const [marlboro, mahakaal, soulMiracle, studioIntro, kiwi, podcasts, solutions] = reel;

const animations = [
  film('3d', '3D animation', 'PUBG emote', '/3D/3dThumbnails/Pubg.png'),
  film('3d', '3D animation', 'Lord Ram', '/3D/3dThumbnails/Ram.png'),
  film('3d', '3D animation', 'Weight lifting', '/3D/3dThumbnails/Weight_lifting.png'),
  film('3d', '3D animation', 'Tom got dumped', '/3D/3dThumbnails/tom.png'),
  film('3d', '3D animation', 'Shiva', '/3D/3dThumbnails/Shiva.png'),
];
const [pubg, ram, weights, tom, shiva] = animations;

/** The films mixed in with the thumbnails in the YouTube section */
export const channel = [soulMiracle, weights, kiwi, mahakaal];

export const reels = [
  film('motion', 'Reel', 'Mahabharat secrets', '/motion/mahabharat.png'),
  // filmRatio: only needed when the film has another shape than its cover
  { ...film('motion', 'Reel', '2D character motion', '/motion/2d_character_animation.png'), filmRatio: 0.77 },
  film('motion', 'Reel', 'Ghar ka khana', '/motion/ghar_ka_khana.png'),
  film('motion', 'Reel', 'Quantum dots', '/motion/Quantum_dots.png'),
  film('motion', 'Reel', 'Fitoja app', '/motion/FITOJA_app.png'),
  film('motion', 'Reel', 'Y-Gut IBS sachets', '/motion/y-gut.png'),
  film('motion', 'Reel', 'Spirulina', '/motion/spirulina_2.png'),
  film('motion', 'Reel', 'Gallbladder stone', '/motion/Gallbladder_stone.png'),
];

export const posters = [
  still('design', 'Film poster', 'Akasmaat', '/graphic/poster/AKASMAAT_Poster-1 copy.png'),
  still('design', 'Film poster', 'Play With Me', '/graphic/poster/Horror_poster_1.png'),
  still('design', 'Film poster', 'Akasmaat, by the sea', '/graphic/poster/AKASMAAT_P_Poster-1.png'),
  still('design', 'Film poster', 'Play With Me, in green', '/graphic/poster/Horror_poster_2.png'),
];

export const thumbnails = [
  still('design', 'YouTube thumbnail', 'Furniture business', '/graphic/thumbnails/EP-1.png'),
  still('design', 'YouTube thumbnail', 'RJD politics', '/graphic/thumbnails/Samajik.png'),
  still('design', 'YouTube thumbnail', 'Kahani ke pichhe ka sach', '/graphic/thumbnails/HINGLISH.png'),
  still('design', 'YouTube thumbnail', 'Decision-making like a leader', '/graphic/thumbnails/EP-8.png'),
];

const banners = [
  still('design', 'Web banner', 'NephroGuard', '/graphic/banner/NephroGuard.png'),
  still('design', 'Web banner', 'Digestive Blend', '/graphic/banner/Digestive.png'),
  still('design', 'Web banner', 'Healthy lifestyle', '/graphic/banner/appleCider.png'),
  still('design', 'Channel cover', 'Aman Tyagi', '/graphic/banner/aman_tyagi.png'),
  still('design', 'Channel cover', 'Kheraj Beniwal', '/graphic/banner/Kheraj_beniwal_2.jpg'),
];

// The 3D files are on our own storage too; model-originals/ keeps a copy of each.
// `model` is the real 3D file the editor opens; `floats` keeps it off the floor, `turn` faces it forward,
// `follow` keeps one that runs around in the middle,
// `backdrop` is the colour behind it on the home page, taken from its sheet
const model = (title, src, file, faces, more) => ({ ...still('3d', '3D model', title, src), model: `${MEDIA}/${file}.glb`, faces, ...more });

export const models = [
  model('M416', '/3D/3dModeling/M416.jpg', 'm416', 18171, { backdrop: '#c3cad1', floats: true }),
  model('Baboon', '/3D/3dModeling/baboon.jpg', 'baboon', null, { backdrop: '#ffb3b1', kind: 'Animated 3D character', follow: true }),
  model('Messi', '/3D/3dModeling/messi.jpg', 'messi', null, { backdrop: '#bcd9ee', kind: 'Animated 3D character', floats: true }),
  model('Obama', '/3D/3dModeling/obama.jpg', 'obama', null, { backdrop: '#f4cf6a', kind: 'Animated 3D character', turn: 0.5 }),
  model('Dog', '/3D/3dModeling/dog.jpg', 'dog', null, { backdrop: '#dfe7d6', kind: 'Animated 3D character', follow: true }),
  model('Dino Boy', '/3D/3dModeling/dino-boy.png', 'dino-boy', null, { backdrop: '#e0d7cf', kind: 'Animated 3D character', turn: -0.95 }),
];

export const photos = [
  still('camera', 'Portrait', 'Woman in an embroidered kurta', '/camera-handling/portrait/model2.JPG'),
  still('camera', 'Product photo', 'Buddha figures', '/camera-handling/portrait/prod2.JPG'),
  still('camera', 'Portrait', 'Singer with a microphone', '/camera-handling/portrait/model4.JPG'),
  still('camera', 'Product photo', 'Coffee and grinder', '/camera-handling/portrait/coffee.JPG'),
  still('camera', 'Portrait', 'Woman beside a red stool', '/camera-handling/portrait/model3.JPG'),
  still('camera', 'Product photo', 'Dancer figurine', '/camera-handling/portrait/prod1.JPG'),
  still('camera', 'Product photo', 'White vase', '/camera-handling/portrait/prod3.JPG'),
  still('camera', 'Portrait', 'Man wrapped in a cable', '/camera-handling/portrait/model1.JPG'),
];

export const shoots = [
  shoot('Cycle rickshaw'),
  shoot('Yogveda juice and tablets'),
  shoot('Neem Karela and Jamun'),
  shoot('Kidney care'),
];

// Ads fronted by presenters who were generated with AI. `who` is the word for each in the headline.
const presenter = (who, title) => ({ ...film('ugc', 'UGC ad with an AI presenter', title, `/ugc/${slug({ title })}.jpg`), who });
export const ugc = [
  presenter('man', 'One pen, every day'),
  presenter('woman', 'Help for first-time buyers'),
  presenter('man', 'Don’t give up on home buying'),
  presenter('woman', 'Closer to your own home'),
  presenter('woman', 'New Jersey home buying mistakes'),
  presenter('man', 'Your first home in Florida'),
  presenter('woman', 'Home equity for a new kitchen'),
  presenter('woman', 'DSCR loans for investors'),
  presenter('woman', 'VA loan, zero down payment'),
];

// `short` is the name under its small picture
const ai = (kind, title, short = title) => ({ ...film('ai', kind, title, `/ai/${slug({ title })}.jpg`), short });
/** The home page shows one film from each project; the Work page has them all */
export const aiFilms = [
  ai('AI film', 'Jhansi ki Rani: She was Manu', 'Jhansi ki Rani'),
  ai('AI film', 'The Billionaire’s Challenge: The offer', 'Billionaire’s Challenge'),
  ai('AI product film', '3TENX Hydrify gloss mist', '3TENX gloss mist'),
  ai('AI product film', 'TVS motorcycle'),
  ai('AI teaser', 'Samurai Jack teaser', 'Samurai Jack'),
  ai('AI product film', 'Ozone smart lock'),
  ai('AI product film', 'Patterned glass'),
  ai('AI explainer', 'Envigo'),
];
const moreAi = [ai('AI explainer', 'CitiusTech'), ai('AI product swap', 'Ozone product swap')];

const made = [
  mahakaal, reels[0], posters[0], pubg, photos[0], reels[1], soulMiracle, photos[1], posters[1],
  ...shoots.slice(0, 2), podcasts, reels[2], ram, banners[0], reels[3], photos[2], weights, posters[2],
  thumbnails[0], models[0], kiwi, reels[4], photos[3], tom, banners[1], ...shoots.slice(2), solutions,
  posters[3], reels[5], photos[4], thumbnails[1], shiva, models[1], reels[6], photos[5], marlboro,
  thumbnails[2], models[2], reels[7], photos[6], banners[2], thumbnails[3], models[3], photos[7],
  studioIntro, models[4], models[5], ...banners.slice(3),
];

// The Work page mixes the newer AI pieces in between the rest
const newer = [
  aiFilms[0], ugc[0], aiFilms[2], ugc[1], aiFilms[1], aiFilms[3], ugc[2], aiFilms[4], ugc[3], aiFilms[5],
  ugc[4], aiFilms[6], ugc[5], aiFilms[7], ugc[6], moreAi[0], ugc[7], moreAi[1], ugc[8],
];
export const allWork = made.flatMap((item, i) => (i % 2 && newer[(i - 1) / 2] ? [item, newer[(i - 1) / 2]] : [item])).concat(newer.slice(Math.floor(made.length / 2)));

// The cards on the first slide and the tabs on the Work page, each with a page of its own.
// `tone` is the main light colour in that poster. `title` and `description` are for search results.
export const crafts = [
  { id: 'motion', name: 'Motion graphics', poster: '/assets/images/MG.png', tone: '#7ad0c8', alt: 'Umesh with a glowing green drawn-on mask, arms crossed, over red and teal lettering',
    path: '/portfolio/motion-graphics', heading: 'Motion graphics and reels',
    intro: 'Ads, channel intros, logo animation and short reels. The reels cover food, health, science and stories from the Mahabharat. I work in After Effects and Premiere Pro.',
    title: 'Motion graphics and reels | Umesh Kumar, Gurugram',
    description: 'Motion graphics, reels, channel intros and logo animation by Umesh Kumar, a motion graphics artist in Gurugram, Delhi NCR. Watch the films.',
  },
  { id: '3d', name: '3D', poster: '/assets/images/3d_artist.png', tone: '#f2716b', alt: 'Umesh in a red T-shirt holding a glowing 3D object beside a wireframe head',
    path: '/portfolio/3d-animation', heading: '3D animation and product films',
    intro: 'Animated characters, 3D models and product films such as the Kiwi watch. Open a model to turn it around and see how it is built. I work in Maya.',
    title: '3D animation and models | Umesh Kumar, Gurugram',
    description: '3D animation, animated characters, models and product films by Umesh Kumar, a 3D and motion graphics artist in Gurugram, Delhi NCR.',
  },
  { id: 'design', name: 'Graphic design', poster: '/assets/images/GD.png', tone: '#f3a4dd', alt: 'Umesh sitting on a grey sofa with a Photoshop cushion, in front of pink lettering',
    path: '/portfolio/graphic-design', heading: 'Film posters, thumbnails and banners',
    intro: 'Posters for the Eleventh Frame Studio films Akasmaat and Play With Me, YouTube thumbnails, web banners and channel covers. I work in Photoshop.',
    title: 'Film posters and YouTube thumbnails | Umesh Kumar',
    description: 'Film posters, YouTube thumbnails, web banners and channel covers designed by Umesh Kumar in Gurugram, Delhi NCR.',
  },
  { id: 'camera', name: 'Camera work', poster: '/assets/images/CH.png', tone: '#f8a91c', alt: 'Umesh with a camera on his shoulder, in front of orange lettering',
    path: '/portfolio/photos-and-product-films', heading: 'Portraits, product photos and films',
    intro: 'I photograph people and products, and film short product videos. Open a photo to try your own edit.',
    title: 'Product photos, films and portraits | Umesh Kumar',
    description: 'Product photography, short product films and portraits by Umesh Kumar, a videographer and photographer in Gurugram, Delhi NCR.',
  },
  { id: 'ai', name: 'AI video', poster: '/assets/images/AI.png', tone: '#ffc04d', alt: 'An illustrated Rani of Jhansi in a red sari, in front of tall yellow lettering',
    path: '/portfolio/ai-video', heading: 'AI video and product films',
    intro: 'Stories, teasers, explainers and product films made with generative AI. Start with Jhansi ki Rani or The Billionaire’s Challenge.',
    title: 'AI video and AI product films | Umesh Kumar',
    description: 'AI films, teasers, explainers and product videos made with generative AI by Umesh Kumar in Gurugram, Delhi NCR.',
  },
  { id: 'ugc', name: 'UGC', poster: '/assets/images/UGC.png', tone: '#b5e550', alt: 'An AI-generated presenter in a dark jacket pointing at you, in front of green lettering',
    path: '/portfolio/ugc-ads', heading: 'UGC ads with AI presenters',
    intro: 'Short ads that look like a customer’s own phone video. The presenters are made with AI and are not real people. Most of these are about buying a home.',
    title: 'UGC ads with AI presenters | Umesh Kumar',
    description: 'UGC-style video ads fronted by AI presenters, made by Umesh Kumar in Gurugram, Delhi NCR. Watch nine examples.',
  },
];

export const layers = [
  {
    name: 'Ozone Overseas', role: 'Senior executive, marketing', from: [2026, 5], to: null, dates: 'May 2026 to now', tone: '#f9d63a',
    text: 'I am the motion graphics artist at Ozone Overseas Private Limited, which makes and supplies architectural hardware fittings.',
  },
  {
    name: 'Content Studio', role: 'Senior motion graphics artist', from: [2023, 10], to: [2026, 2], dates: 'October 2023 to February 2026', tone: '#f8a91c',
    text: 'I led 2D motion graphics videos that mixed footage with graphic elements at this film, video and media production company. I also designed, worked directly with clients and reviewed the work of junior artists.',
  },
  {
    name: 'Essence Studios', role: 'Motion graphics artist and editor', from: [2022, 7], to: [2023, 9], dates: 'July 2022 to September 2023', tone: '#7ad0c8',
    text: 'I worked on the Divine Tales channel at this explainer video company. I edited reels and long podcasts, and designed graphics.',
  },
  {
    name: 'Ink Digital', role: 'Video editor', from: [2021, 3], to: [2021, 12], dates: 'March to December 2021', tone: '#f2716b',
    text: 'I made clean cutouts and rotoscoped objects for a digital marketing company.',
  },
  {
    name: 'MAAC', role: 'Interactive design and games', from: [2020, 10], to: [2022, 10], dates: 'October 2020 to October 2022', tone: '#f3a4dd',
    text: 'I studied the Advanced Program in Interactive Design & Games (ADIDG).',
  },
];

export const questions = [
  ['How much does a project cost?', 'It depends on the length, the style and how much has to be made from scratch. Tell me what you need and I will send you an estimate before any work starts.'],
  ['How long does it take?', 'That depends on the project too. We agree on a delivery date before I start, and I deliver on time.'],
  ['How many changes can I ask for?', 'Two rounds of changes are included.'],
  ['Which languages do you work in?', 'Hindi and English.'],
  ['What is a UGC ad with an AI presenter?', 'It is a short ad that looks like a customer’s own phone video. The presenter is made with AI and is not a real person.'],
];

export const contact = {
  email: 'umeshuk037@gmail.com',
  resume: '/assets/Umesh_Resume.pdf',
  links: [
    ['Instagram', 'https://www.instagram.com/umeshkumar_69'],
    ['ArtStation', 'https://www.artstation.com/umeshkumar47'],
    ['LinkedIn', 'https://www.linkedin.com/in/umesh-kumar-72204b1b4/'],
  ],
};

