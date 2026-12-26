const tones = ['#f2716b', '#7ad0c8', '#f3a4dd', '#ffffff'];
const some = (from, to) => from + Math.random() * (to - from);

/** What the enquiry title does when a visitor picks a service: each one moves the way that work does */
const moves = {
  // Dropped in with an overshoot
  'Motion graphics': ({ letters }) => letters.forEach((l, i) => l.animate(
    [{ transform: 'translateY(-110%)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none' }],
    { duration: 750, delay: i * 35, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' }
  )),
  // Jump cuts
  'Video editing': ({ words }) => words.forEach((word, i) => word.animate(
    [
      { transform: `translateX(${i % 2 ? -8 : 14}%)`, clipPath: 'inset(0 0 52% 0)' },
      { transform: `translateX(${i % 2 ? 9 : -6}%)`, clipPath: 'inset(48% 0 0 0)', offset: 0.25 },
      { transform: `translateX(${i % 2 ? -5 : 5}%)`, clipPath: 'inset(-10%)', offset: 0.5 },
      { transform: 'none', clipPath: 'inset(-10%)', offset: 0.75 },
      { transform: 'none', clipPath: 'inset(-10%)' },
    ],
    { duration: 640, delay: i * 60, easing: 'steps(1, end)', fill: 'backwards' }
  )),
  // Turned on a stand
  '3D animation': ({ letters }) => letters.forEach((l, i) => l.animate(
    [{ transform: 'perspective(4em) rotateY(0deg)' }, { transform: 'perspective(4em) rotateY(360deg)' }],
    { duration: 1100, delay: i * 45, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' }
  )),
  // Set in colour blocks
  'Graphic design': ({ letters }) => letters.forEach((l, i) => {
    const block = { backgroundColor: tones[i % tones.length], transform: `rotate(${i % 2 ? 5 : -5}deg)` };
    l.animate([{ ...block, transform: 'scale(0.7)' }, { ...block, offset: 0.25 }, { ...block, offset: 0.75 }, { backgroundColor: 'transparent', transform: 'none' }], { duration: 1200, delay: i * 30, easing: 'ease-out' });
  }),
  // Finding focus
  Filming: ({ words }) => words.forEach((word, i) => word.animate(
    [{ filter: 'blur(0.16em)' }, { filter: 'blur(0.02em)', offset: 0.4 }, { filter: 'blur(0.08em)', offset: 0.65 }, { filter: 'blur(0)' }],
    { duration: 1100, delay: i * 130, easing: 'ease-in-out', fill: 'backwards' }
  )),
  // Coming together out of noise
  'AI video': ({ letters }) => letters.forEach((l) => {
    const noise = () => ({ transform: `translate(${some(-0.35, 0.35)}em, ${some(-0.35, 0.35)}em) rotate(${some(-25, 25)}deg)`, fontWeight: Math.round(some(100, 900)) });
    l.animate([{ ...noise(), filter: 'blur(0.12em)' }, { ...noise(), filter: 'blur(0.06em)', offset: 0.35 }, { transform: 'none', filter: 'blur(0)' }], { duration: some(800, 1300), easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
  }),
  // Word by word, like the captions in the ads
  'UGC video': ({ words }) => words.forEach((word, i) => {
    const said = { backgroundColor: '#141414', color: '#fff' };
    word.animate(
      [{ ...said, transform: 'scale(0.75)' }, { ...said, transform: 'scale(1.06)', offset: 0.2 }, { ...said, transform: 'none', offset: 0.85 }, { backgroundColor: 'transparent', color: '#141414', transform: 'none' }],
      { duration: 620, delay: i * 300, easing: 'ease-out' }
    );
  }),
};

export const moveTitle = (title, need) => {
  const words = [...title.querySelectorAll('.title-word')];
  const letters = words.flatMap((word) => [...word.children]);
  [...words, ...letters].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  moves[need]?.({ words, letters });
};
