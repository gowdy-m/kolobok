/** The story: one chapter per page. Beats are short; choices are remembered and change later pages. */
export type Picks = Record<string, string>;
export interface Beat { who?: string; text: string | ((p: Picks) => string) }
export interface Option { label: string; say: Beat[]; set: string }
export interface Choice { q: string; key: string; options: Option[] }
export interface Chapter { beats: Beat[]; choice?: Choice }

const N = 'narrator';

export const chapters: Chapter[] = [
  // 0 cover
  {
    beats: [
      { who: N, text: 'Once upon a time, Grandma baked a bun. A very round, very golden bun.' },
      { who: 'grandma', text: 'Cool down on the windowsill, my little one.' },
      { who: 'kolobok', text: 'Cool down? I have places to be and opinions to share.' },
      { who: 'kolobok', text: 'Oksi, will you colour my adventure? I would like to look fabulous.' },
    ],
  },
  // 1 oven
  {
    beats: [
      { who: N, text: 'Kolobok sat on the windowsill, steaming gently and feeling rather smug.' },
      { who: 'grandpa', text: 'Sniff, sniff. Is that a bun? It smells like breakfast.' },
      { who: 'kolobok', text: 'It is a bun. It is also a person. Please remember that.' },
    ],
    choice: {
      q: 'What should Kolobok do?', key: 'oven',
      options: [
        { label: 'Hop off the windowsill', set: 'hop', say: [
          { who: 'kolobok', text: 'Boing! Goodbye, windowsill!' },
          { who: 'grandpa', text: 'Wait! My snack is leaving!' },
        ] },
        { label: 'Sing a little song', set: 'sing', say: [
          { who: 'kolobok', text: 'La la la, I am round and brown and I shall not be eaten!' },
          { who: 'grandpa', text: 'That is a very catchy tune. Annoying, though, when you are hungry.' },
        ] },
      ],
    },
  },
  // 2 gate
  {
    beats: [
      { who: N, text: 'Out of the door, down the step and through the gate rolled Kolobok.' },
      { who: 'kolobok', text: 'Freedom! It smells of grass and a bit of cabbage.' },
      { who: N, text: 'Then the road split in two. One way ran through a sunny meadow. The other led into the dark pine wood.' },
    ],
    choice: {
      q: 'Which way?', key: 'route',
      options: [
        { label: 'The sunny meadow', set: 'meadow', say: [{ who: 'kolobok', text: 'Meadow! Flowers are friendly. Mostly.' }] },
        { label: 'The pine wood', set: 'forest', say: [{ who: 'kolobok', text: 'The wood! Dramatic, spooky and very good for rolling.' }] },
      ],
    },
  },
  // 3 hare
  {
    beats: [
      { who: N, text: (p) => p.route === 'forest'
        ? 'Deep in the pine wood, a Hare leapt out from behind a very large tree.'
        : 'Out in the sunny meadow, a Hare popped up from the long grass.' },
      { who: 'hare', text: 'I\'m going to eat you!' },
      { who: 'kolobok', text: 'Bold of you. Let me sing you something first.' },
    ],
    choice: {
      q: 'What does Kolobok sing?', key: 'hare',
      options: [
        { label: 'The brave song', set: 'brave', say: [
          { who: 'kolobok', text: 'I left Grandma, I left Grandpa, and I\'ll leave you, Hare!' },
          { who: 'hare', text: 'Well! That is very brave for a bun.' },
        ] },
        { label: 'A silly song', set: 'silly', say: [
          { who: 'kolobok', text: 'Hare, Hare, fluffy underwear, wobble to the left and then you are not there!' },
          { who: 'hare', text: 'I have never been so confused. Please go away.' },
        ] },
      ],
    },
  },
  // 4 wolf
  {
    beats: [
      { who: N, text: 'Next came the Wolf, with a grumpy face and a grumblier tummy.' },
      { who: 'wolf', text: 'Little bun, little bun, I shall eat you up!' },
    ],
    choice: {
      q: 'What now?', key: 'wolf',
      options: [
        { label: 'Flatter him', set: 'flatter', say: [
          { who: 'kolobok', text: 'What lovely teeth! And such a magnificent tail. Are you famous?' },
          { who: 'wolf', text: 'Well, yes. A little. Ahem. Carry on.' },
          { who: 'kolobok', text: 'Thank you! Bye!' },
        ] },
        { label: 'Sing the song again', set: 'song', say: [
          { who: 'kolobok', text: 'I left Grandma, I left Grandpa, I left Hare, and I\'ll leave you, Wolf!' },
          { who: 'wolf', text: 'Hmm. Catchy. Rude, but catchy.' },
        ] },
      ],
    },
  },
  // 5 bear
  {
    beats: [
      { who: N, text: 'The Bear was very big and very hungry, but mostly for honey.' },
      { who: 'bear', text: 'Mmm. Round thing. Is it a bun? Is it honey? I am not sure.' },
    ],
    choice: {
      q: 'Quick, think!', key: 'bear',
      options: [
        { label: 'Point at the bees', set: 'bees', say: [
          { who: 'kolobok', text: 'Look! A whole tree full of honey, right over there!' },
          { who: 'bear', text: 'Honey! Goodbye, bun.' },
        ] },
        { label: 'Roll between his feet', set: 'roll', say: [
          { who: 'kolobok', text: 'Wheee! Excuse me, coming through!' },
          { who: 'bear', text: 'Hey! Oh. He is gone. Still, nice roll.' },
        ] },
      ],
    },
  },
  // 6 fox
  {
    beats: [
      { who: N, text: 'Last of all came the Fox. Her fur was shiny and her smile was suspiciously nice.' },
      { who: 'fox', text: 'Hello, little bun. In the old story, I eat you. Between us, I find that a bit rude.' },
      { who: 'fox', text: 'In Foxik\'s version, I put the kettle on. Shall we?' },
    ],
    choice: {
      q: 'What does Kolobok say?', key: 'fox',
      options: [
        { label: 'Have tea (two sugars)', set: 'tea', say: [
          { who: 'kolobok', text: 'Tea, please. Two sugars. I am a bun, I can handle it.' },
          { who: 'fox', text: 'Splendid. I have biscuits, too.' },
        ] },
        { label: 'Say thank you and roll home', set: 'home', say: [
          { who: 'kolobok', text: 'That is very kind, but Grandma will be worried. Thank you!' },
          { who: 'fox', text: 'Of course. Mind the puddles.' },
        ] },
      ],
    },
  },
  // 7 bonus
  {
    beats: [
      { who: N, text: (p) => p.fox === 'home'
        ? 'Kolobok rolled all the way back home, just in time for supper.'
        : p.fox === 'tea'
          ? 'After tea, the Fox sent a tin of biscuits home to Grandma, with a note saying sorry about the bun scare.'
          : 'However it ended, everyone agreed that Kolobok was a very good bun.' },
      { who: 'kolobok', text: 'Now, a fashion matter. I tried a scarf, and it slid right off.' },
      { who: 'kolobok', text: 'I tried a tie. Also slid off. Necks are overrated.' },
      { who: 'kolobok', text: 'The hat stayed, though. The hat knows what it is doing.' },
      { who: N, text: 'The end. For now.' },
    ],
  },
];
