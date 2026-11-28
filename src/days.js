// ✏️  THE FILE TO EDIT — one entry per door.
//
// type: 'joke'   → setup + punchline (tap to reveal)
//       'riddle' → question + 4 options, `answer` is the index of the right one (0–3)
//       'doodle' → animated pixel scene (`scene` = name in src/doodles.js) + caption
//       'game'   → mini-game (`game` = file name in src/games/)
//       'finale' → the Dec 24 grand finale
// icon: sprite name from src/art/sprites.js, shown on the door once it's been opened.

export const DAYS = [
  { day: 1, type: 'game', game: 'cocoa', title: 'COCOA POUR', icon: 'mug' },
  { day: 2, type: 'game', game: 'snowflake', title: 'SNOWFLAKE CATCHER', icon: 'mitten' },
  { day: 3, type: 'game', game: 'icicleDodge', title: 'ICICLE DODGE', icon: 'icicle' },
  { day: 4, type: 'game', game: 'lightSequence', title: 'LIGHT SEQUENCE', icon: 'bulb' },
  { day: 5, type: 'game', game: 'workshopSort', title: 'WORKSHOP SORT', icon: 'coal' },
  { day: 6, type: 'game', game: 'findElf', title: "WHERE'S THE ELF?", icon: 'elf' },
  { day: 7, type: 'game', game: 'snowballFight', title: 'SNOWBALL FIGHT', icon: 'snowball' },
  { day: 8, type: 'game', game: 'reindeerDash', title: 'REINDEER DASH', icon: 'reindeer' },
  { day: 9, type: 'game', game: 'snowballToss', title: 'SNOWBALL TOSS', icon: 'bucket' },
  { day: 10, type: 'game', game: 'ornamentPop', title: 'ORNAMENT POP', icon: 'ornament' },
  { day: 11, type: 'game', game: 'penguinFlap', title: 'PENGUIN FLAP', icon: 'penguin' },
  { day: 12, type: 'game', game: 'giftStacker', title: 'GIFT STACKER', icon: 'present' },
  { day: 13, type: 'game', game: 'gingerJump', title: 'GINGER JUMP', icon: 'gingerbread' },
  { day: 14, type: 'game', game: 'memory', title: 'MEMORY MATCH', icon: 'stocking' },
  { day: 15, type: 'game', game: 'pianoTiles', title: 'PIANO RUSH', icon: 'piano' },
  { day: 16, type: 'game', game: 'chimneyDrop', title: 'CHIMNEY DROP', icon: 'santa' },
  { day: 17, type: 'game', game: 'jingleJam', title: 'JINGLE JAM', icon: 'bell' },
  { day: 18, type: 'game', game: 'deckTree', title: 'DECK THE TREE', icon: 'tree' },
  { day: 19, type: 'game', game: 'snowSnake', title: 'SNOWBALL SNAKE', icon: 'snowman' },
  { day: 20, type: 'game', game: 'iceFishing', title: 'ICE FISHING', icon: 'bear' },
  { day: 21, type: 'game', game: 'frozenPath', title: 'SAFE ICE', icon: 'footprints' },
  { day: 22, type: 'game', game: 'iceMaze', title: 'ICE MAZE', icon: 'fish' },
  { day: 23, type: 'game', game: 'sleighRun', title: 'SLEIGH RUN', icon: 'sleigh' },
  { day: 24, type: 'finale', title: 'GRAND FINALE', icon: 'trophy' },
];

/** Order the doors appear in on the page (scattered, like a real calendar). */
export const DOOR_ORDER = [7, 15, 2, 20, 11, 4, 18, 1, 23, 9, 13, 6, 24, 16, 3, 21, 10, 5, 12, 19, 8, 22, 14, 17];
