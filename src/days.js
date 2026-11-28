// ✏️  THE FILE TO EDIT — one entry per door.
//
// type: 'joke'   → setup + punchline (tap to reveal)
//       'riddle' → question + 4 options, `answer` is the index of the right one (0–3)
//       'doodle' → animated pixel scene (`scene` = name in src/doodles.js) + caption
//       'game'   → mini-game (`game` = file name in src/games/)
//       'finale' → the Dec 24 grand finale
// icon: sprite name from src/art/sprites.js, shown on the door once it's been opened.

export const DAYS = [
  { day: 1, type: 'joke', title: 'SNOWMAN SNACKS', icon: 'snowman',
    setup: 'What do snowmen eat for breakfast?', punchline: 'Frosted Flakes!' },

  { day: 2, type: 'game', game: 'snowflake', title: 'SNOWFLAKE CATCHER', icon: 'mitten' },

  { day: 3, type: 'riddle', title: 'RIDDLE #1', icon: 'question',
    question: 'I have a neck but no head, and I wear a cap. What am I?',
    options: ['A snowman', 'A bottle', 'A giraffe', 'A scarf'], answer: 1,
    explain: 'A bottle has a neck and a cap — but no head!' },

  { day: 4, type: 'doodle', scene: 'catLights', title: 'HELPING HAND', icon: 'cat',
    caption: 'Asked the cat to help with the lights. Regrets: none. Help: zero.' },

  { day: 5, type: 'joke', title: 'ELF SCHOOL', icon: 'elf',
    setup: 'What do elves learn in school?', punchline: 'The elf-abet!' },

  { day: 6, type: 'game', game: 'findElf', title: "WHERE'S THE ELF?", icon: 'elf' },

  { day: 7, type: 'game', game: 'snowballFight', title: 'SNOWBALL FIGHT', icon: 'snowball' },

  { day: 8, type: 'joke', title: 'RUDOLPH QUIZ', icon: 'reindeer',
    setup: 'Why does Rudolph always win at trivia?', punchline: 'He nose all the answers!' },

  { day: 9, type: 'riddle', title: 'RIDDLE #2', icon: 'flake',
    question: 'What falls all winter but never gets hurt?',
    options: ['Santa', 'An icicle', 'Snow', 'A sled'], answer: 2,
    explain: 'Snow falls and falls and is totally fine.' },

  { day: 10, type: 'game', game: 'ornamentPop', title: 'ORNAMENT POP', icon: 'ornament' },

  { day: 11, type: 'doodle', scene: 'penguinSkate', title: 'FIRST TIME ON ICE', icon: 'penguin',
    caption: 'Nailed it. (Did not nail it.)' },

  { day: 12, type: 'game', game: 'giftStacker', title: 'GIFT STACKER', icon: 'present' },

  { day: 13, type: 'joke', title: 'COOKIE CHECKUP', icon: 'gingerbread',
    setup: 'Why did the gingerbread man go to the doctor?', punchline: 'He was feeling crummy!' },

  { day: 14, type: 'game', game: 'memory', title: 'MEMORY MATCH', icon: 'stocking' },

  { day: 15, type: 'riddle', title: 'RIDDLE #3', icon: 'piano',
    question: 'I have lots of keys but open no locks. I play carols all December. What am I?',
    options: ['A piano', 'A janitor', 'A keyboard warrior', 'A jingle bell'], answer: 0,
    explain: 'A piano! 88 keys and not one door.' },

  { day: 16, type: 'doodle', scene: 'santaTreadmill', title: 'PRE-SEASON TRAINING', icon: 'santa',
    caption: 'One mince pie = 40 minutes. Santa has eaten 300.' },

  { day: 17, type: 'game', game: 'jingleJam', title: 'JINGLE JAM', icon: 'bell' },

  { day: 18, type: 'game', game: 'deckTree', title: 'DECK THE TREE', icon: 'tree' },

  { day: 19, type: 'joke', title: 'SNOW GAINS', icon: 'snowman',
    setup: 'What do you call a snowman with a six-pack?', punchline: 'An abdominal snowman!' },

  { day: 20, type: 'doodle', scene: 'bearDance', title: 'COZY SEASON', icon: 'bear',
    caption: 'New scarf. New me. Same moves.' },

  { day: 21, type: 'riddle', title: 'RIDDLE #4', icon: 'footprints',
    question: 'The more you take, the more you leave behind. What are they?',
    options: ['Cookies', 'Photos', 'Presents', 'Footsteps in the snow'], answer: 3,
    explain: 'Footsteps! Every step leaves one behind.' },

  { day: 22, type: 'game', game: 'iceMaze', title: 'ICE MAZE', icon: 'fish' },

  { day: 23, type: 'game', game: 'sleighRun', title: 'SLEIGH RUN', icon: 'sleigh' },

  { day: 24, type: 'finale', title: 'GRAND FINALE', icon: 'trophy' },
];

/** Order the doors appear in on the page (scattered, like a real calendar). */
export const DOOR_ORDER = [7, 15, 2, 20, 11, 4, 18, 1, 23, 9, 13, 6, 24, 16, 3, 21, 10, 5, 12, 19, 8, 22, 14, 17];
