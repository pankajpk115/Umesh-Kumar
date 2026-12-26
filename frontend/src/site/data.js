import images from '../data/images.json';

const ratioOf = (src) => {
  const size = images[src];
  return size ? size[0] / size[1] : 16 / 9;
};
const drive = (id) => `https://drive.google.com/file/d/${id}/preview`;

/** Short name for a piece in a link or a file, such as "play-with-me" */
export const slug = ({ title }) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Films with a small copy on our own storage, named after their title. The rest
// play from Google Drive, and so does any of these if its copy cannot be loaded.
const MEDIA = import.meta.env.VITE_MEDIA_URL || 'https://media.umeshkumar.online';
const hosted = new Set([
  'mahabharat-secrets', '2d-character-motion', 'ghar-ka-khana', 'quantum-dots', 'y-gut-ibs-sachets', 'spirulina', 'gallbladder-stone',
  'mahakaal-temple', 'soul-miracle', 'content-studio-intro', 'kiwi-watch',
]);

const film = (type, kind, title, src, id) => {
  const name = slug({ title });
  return { type, kind, title, src, embed: drive(id), ratio: ratioOf(src), ...(hosted.has(name) && { video: `${MEDIA}/${name}.mp4` }) };
};
const still = (type, kind, title, src) => ({ type, kind, title, src, ratio: ratioOf(src) });
// Shoots without a designed cover use the frame Google Drive makes for them
const shoot = (title, id, ratio) => ({
  type: 'camera',
  kind: 'Product film',
  title,
  src: `https://drive.google.com/thumbnail?id=${id}&sz=w1280`,
  embed: drive(id),
  ratio,
});

// The films at the top of the home page, in the order they play
export const reel = [
  film('motion', 'Motion graphics', 'Marlboro: surrogate advertising', '/motion/marlboro.png', '1RyPFw9bLQ_xk887YvUIUgfwG9wMrIvwo'),
  film('motion', 'Motion graphics', 'Mahakaal Temple', '/motion/shiv_mandir.png', '1imcsTtWMXvIiLwgYKdA9Y8jFbezM7Nmg'),
  film('motion', 'Channel intro', 'Soul Miracle', '/motion/soul_miracle.png', '1_1rjkp80KLlcWGNqAmHuP1aJvJtlHu6t'),
  film('motion', 'Logo animation', 'Content Studio intro', '/motion/CS_intro.png', '16_ZK4vUAAfTHweFuzMU0uzuwXCuX874v'),
  film('3d', '3D product film', 'Kiwi watch', '/3D/3dThumbnails/Kiwi.png', '1NTHpzdMmApAV5tCBYQhK7ApKcKmnmHZ6'),
  film('motion', 'Motion graphics', 'Content Studio podcasts', '/motion/cs_podcasts.png', '1aFCrvVCToGs9QF-uymIjvQjsQBwq1DpP'),
  film('motion', 'Motion graphics', '100 Solutions', '/motion/hundred_solutions.png', '1RhGT4GHG4rqAGKhTjR7ZceAUwEnLJ4cR'),
];
const [marlboro, mahakaal, soulMiracle, studioIntro, kiwi, podcasts, solutions] = reel;

const animations = [
  film('3d', '3D animation', 'PUBG emote', '/3D/3dThumbnails/Pubg.png', '18rH4kLPP5T7o-9_7huONE8j5xZp7OhAi'),
  film('3d', '3D animation', 'Lord Ram', '/3D/3dThumbnails/Ram.png', '1S1O2iWjDu9dwcFlxetBqMCS4UXI2mNqL'),
  film('3d', '3D animation', 'Weight lifting', '/3D/3dThumbnails/Weight_lifting.png', '1AXV0_gXNAFs8Y8jEGcchSKWajEOkXciF'),
  film('3d', '3D animation', 'Tom got dumped', '/3D/3dThumbnails/tom.png', '14VRI7cqIdnCBXC0YL8zIeuR4V6DYL1xh'),
  film('3d', '3D animation', 'Shiva', '/3D/3dThumbnails/Shiva.png', '1SVMzDaGvjmUdn3r-n7RY0WBiyWcSebji'),
];
const [pubg, ram, weights, tom, shiva] = animations;

/** The films mixed in with the thumbnails in the YouTube section */
export const channel = [soulMiracle, weights, kiwi, mahakaal];

export const reels = [
  film('motion', 'Reel', 'Mahabharat secrets', '/motion/mahabharat.png', '1rTrGKfdEwzELAfiLFiE4m2QEtu392zzF'),
  // filmRatio: only needed when the film has another shape than its cover
  { ...film('motion', 'Reel', '2D character motion', '/motion/2d_character_animation.png', '16hY-pNNDvFwDb8sewwf8Lz52sDHky1p5'), filmRatio: 0.77 },
  film('motion', 'Reel', 'Ghar ka khana', '/motion/ghar_ka_khana.png', '1KdVHB1y21k-TNfeTlmtK7XNbirinlyKH'),
  film('motion', 'Reel', 'Quantum dots', '/motion/Quantum_dots.png', '1gqx5fNzRvW4T--_mfPRUX_BVzpW8mLvZ'),
  film('motion', 'Reel', 'Fitoja app', '/motion/FITOJA_app.png', '1FHVaar5inmGt_RXEDoO8xO6XkOdfTCrL'),
  film('motion', 'Reel', 'Y-Gut IBS sachets', '/motion/y-gut.png', '1nDUg2vwR21B5elj_-l6LmOtRzfbiCN6Z'),
  film('motion', 'Reel', 'Spirulina', '/motion/spirulina_2.png', '1Gpa8evobQLhORGJJmY7YWJrPibMvXRr_'),
  film('motion', 'Reel', 'Gallbladder stone', '/motion/Gallbladder_stone.png', '1lrf77kj5CxOSk0nRNwphxbbPuye-pdeE'),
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

// `model` is the real 3D file the editor opens; `floats` keeps it off the floor, `turn` faces it forward,
// `follow` keeps one that runs around in the middle,
// `backdrop` is the colour behind it on the home page, taken from its sheet
const model = (title, src, file, faces, more) => ({ ...still('3d', '3D model', title, src), model: `/models/${file}.glb`, faces, ...more });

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
  shoot('Cycle rickshaw', '1bQroDG569dF_GLTePZzjuRuGOj_41B7j', 16 / 9),
  shoot('Yogveda juice and tablets', '181oXyZ23iJ9fPoidpP24Yxz60U3LD_Gm', 1280 / 675),
  shoot('Neem Karela and Jamun', '1XM5ufaGz2NLvfXGIAxiRZVSbR5wnt6CO', 1280 / 595),
  shoot('Kidney care', '1jh-QbewT336BYE_ZLvHx_I2WBoprI0L-', 1280 / 595),
];

export const allWork = [
  mahakaal, reels[0], posters[0], pubg, photos[0], reels[1], soulMiracle, photos[1], posters[1],
  ...shoots.slice(0, 2), podcasts, reels[2], ram, banners[0], reels[3], photos[2], weights, posters[2],
  thumbnails[0], models[0], kiwi, reels[4], photos[3], tom, banners[1], ...shoots.slice(2), solutions,
  posters[3], reels[5], photos[4], thumbnails[1], shiva, models[1], reels[6], photos[5], marlboro,
  thumbnails[2], models[2], reels[7], photos[6], banners[2], thumbnails[3], models[3], photos[7],
  studioIntro, models[4], models[5], ...banners.slice(3),
];

// `poster` stars Umesh; `tone` is the main light colour in that poster
export const crafts = [
  { id: 'motion', name: 'Motion graphics', poster: '/assets/images/MG.png', tone: '#7ad0c8', alt: 'Umesh with a glowing green drawn-on mask, arms crossed, over red and teal lettering' },
  { id: '3d', name: '3D', poster: '/assets/images/3d_artist.png', tone: '#f2716b', alt: 'Umesh in a red T-shirt holding a glowing 3D object beside a wireframe head' },
  { id: 'design', name: 'Graphic design', poster: '/assets/images/GD.png', tone: '#f3a4dd', alt: 'Umesh sitting on a grey sofa with a Photoshop cushion, in front of pink lettering' },
  { id: 'camera', name: 'Camera work', poster: '/assets/images/CH.png', tone: '#f8a91c', alt: 'Umesh with a camera on his shoulder, in front of orange lettering' },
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

export const contact = {
  email: 'umeshuk037@gmail.com',
  resume: '/assets/Umesh_Resume.pdf',
  links: [
    ['Instagram', 'https://www.instagram.com/umeshkumar_69'],
    ['ArtStation', 'https://www.artstation.com/umeshkumar47'],
    ['LinkedIn', 'https://www.linkedin.com/in/umesh-kumar-72204b1b4/'],
  ],
};

