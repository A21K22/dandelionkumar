// ─────────────────────────────────────────────────────────────
//  THE DECK. Edit this file to fill in your project.
//
//  Each card is one "logical bit". Replace every [bracketed]
//  line in `body` with your own work, and fill in `pages`.
//
//  body:   a list of paragraphs. Each string is one paragraph.
//          Start a string with "• " to show it as a bullet.
//  image:  optional. Drop a picture in /public (e.g. map.jpg)
//          and set image: "/map.jpg". Good for the map and blueprint.
//  fortune: the witch's one-line fortune printed on the card.
//  glyph:  a text symbol, or 'svg:pin' / 'svg:ballot' / 'svg:shoe' for a drawn icon (see icons.js).
//
//  The card itself shows only the numeral, name, icon and fortune.
//  title/body/pages are for the Explore page.
// ─────────────────────────────────────────────────────────────

export const cards = [
  {
    numeral: 'I',
    name: 'The Cartographer',
    suit: 'Map',
    glyph: 'svg:pin',
    title: 'A Map of Green Town',
    fortune: 'You will find your way, even through the ravine.',
    body: [
      '[Introduce the map: what it shows and how you built it only from facts in the book.]',
      '• [The ravine: where it sits and why it divides the town]',
      '• [Grandma and Grandpa’s houses, and the boarding house]',
      '• [Main street: Mr. Sanderson’s shoe store, the drugstore, the arcade]',
      '• [The trolley line out to the park]',
      '• [Colonel Freeleigh’s and Mrs. Bentley’s houses]',
      '[Note what you had to estimate, and what you based each estimate on.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'II',
    name: 'The House',
    suit: 'Engineering',
    glyph: '⌂',
    title: 'Blueprint of Grandma’s House',
    fortune: 'Every room holds a boarder, and every boarder a story.',
    body: [
      '[Describe the floor plan: kitchen, front porch, cupola where Douglas sleeps, bedrooms.]',
      '[Count the boarders named in the book and assign each one a room. Show the count.]',
      '[What clues in the text told you where each room is?]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'III',
    name: 'The Census',
    suit: 'Math',
    glyph: 'svg:ballot',
    title: 'How Many People Live in Green Town?',
    fortune: 'You are one among thousands, and still you are counted.',
    body: [
      '[Step 1: count every named character.]',
      '[Step 2: use clues (kids on the street, boarders, trolley riders) to scale up.]',
      '[Step 3: your estimate, with the math shown.]',
      '[Step 4: compare to the real 1930 U.S. Census population of Waukegan, Illinois, Bradbury’s hometown. Cite your source.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'IV',
    name: 'The Machine',
    suit: 'Engineering',
    glyph: '⚙',
    title: 'Why the Happiness Machine Failed',
    fortune: 'The finest machine you will ever own sits at your dinner table.',
    body: [
      '[What was Leo Auffmann’s machine designed to do?]',
      '[Engineering failure analysis: what went wrong, and why did it end in fire?]',
      '[Leo’s conclusion about the real happiness machine, and why it is logical.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'V',
    name: 'The Witch',
    suit: 'Science',
    glyph: '☾',
    title: 'How the Tarot Witch Really Works',
    fortune: 'Look behind the glass. There is always a gear.',
    body: [
      '[What happens in the novel with the Tarot Witch and Douglas?]',
      '[How a real 1920s coin-operated fortune-telling automaton worked: coin, gears, cams, card dispenser.]',
      '[So is she magic? Your logical verdict.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'VI',
    name: 'The Time Machine',
    suit: 'Math',
    glyph: '⧗',
    title: 'Colonel Freeleigh’s Age',
    fortune: 'An old voice will carry you farther than any train.',
    body: [
      '[Why do the boys call Colonel Freeleigh a time machine? Explain it logically.]',
      '[Math: the Civil War was 1861–1865 and the novel is set in summer 1928. How old must he be? How old was he during the war?]',
      '[Bonus: estimate what a long-distance call to Mexico City cost in the 1920s. Cite your source.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'VII',
    name: 'The Current',
    suit: 'Electricity',
    glyph: 'ϟ',
    title: 'Electricity in 1928: the Green Machine & the Trolley',
    fortune: 'What runs on a wire must one day run without it.',
    body: [
      '[The Green Machine: real electric cars of the era (e.g. the Detroit Electric). Top speed, range, how they were charged.]',
      '[Physics: how hard could it have hit Mr. Quartermain?]',
      '[The trolley: how overhead-wire streetcars worked, and why towns replaced them with buses.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'VIII',
    name: 'The Sun',
    suit: 'Weather',
    glyph: '☉',
    title: 'The Heat Wave',
    fortune: 'The air itself will weigh upon you. It is only water.',
    body: [
      '[How does the novel describe the heat? Give a short example.]',
      '[The science of humidity and the heat index: why muggy Midwest heat feels worse than dry heat.]',
      '[A sample heat-index calculation for a summer day in Illinois.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'IX',
    name: 'The Fever',
    suit: 'Science',
    glyph: '✚',
    title: 'Mr. Jonas’s Bottled Air',
    fortune: 'A cure in a bottle is half bottle and half belief.',
    body: [
      '[What happens to Douglas, and what does Mr. Jonas give him?]',
      '[The science: how fevers break, how cool air lowers body temperature.]',
      '[The power of belief: why trusting a cure can help you feel better.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'X',
    name: 'The Runner',
    suit: 'Science',
    glyph: 'svg:shoe',
    title: 'Do the Tennis Shoes Make Douglas Faster?',
    fortune: 'Your feet will believe before your legs do.',
    body: [
      '[What Douglas believes the new shoes will do for him.]',
      '[Physics of a 1928 rubber sole: grip (friction), bounce, cushioning, fatigue.]',
      '[Math: a 12-year-old’s realistic sprint speed, and how much better shoes could actually add.]',
      '[Why feeling faster can make you faster.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'XI',
    name: 'The Vintner',
    suit: 'Science',
    glyph: '❀',
    title: 'The Chemistry of Dandelion Wine',
    fortune: 'Bottle the summer, and winter cannot take it.',
    body: [
      '[Fermentation: yeast + sugar → alcohol + carbon dioxide. Explain it simply.]',
      '[Math: how many bottles did Grandpa fill over the summer? How many gallons? Show your reasoning.]',
      '[Why each bottle gets a date on it.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'XII',
    name: 'The Ages',
    suit: 'Math',
    glyph: '∞',
    title: 'Helen Loomis, Bill Forrester & Mrs. Bentley',
    fortune: 'Every old woman was once a girl. Do the arithmetic.',
    body: [
      '[Helen Loomis is 95 and Bill Forrester is 31 in 1928. Calculate both birth years and the 64-year gap.]',
      '[A timeline of what each of them lived through.]',
      '[Mrs. Bentley: use her keepsakes to prove, with dates, that she was once young.]',
    ],
    pages: 'pp. __',
    image: null,
  },
  {
    numeral: 'XIII',
    name: 'The Lonely One',
    suit: 'Logic',
    glyph: '☠',
    title: 'The Case File: Is the Lonely One Real?',
    fortune: 'The thing you fear in the dark is part man and part story.',
    body: [
      '[The evidence: the victims, where they were found (the ravine), and the timing.]',
      '[What happens when Lavinia Nebbs walks home through the ravine.]',
      '[The boys’ argument afterward that the dead man wasn’t really the Lonely One.]',
      '[Probability: using your census number, how likely was any one person to be a victim? Compare that to how afraid the town acts.]',
      '[Your verdict: real, imagined, or both? Defend it.]',
    ],
    pages: 'pp. __',
    image: null,
  },
];
