/* =========================================================
   EMPOWER GAMES  -  your list of games
   To add a new game:
   1. Make a new folder in "games", like games/my-new-game
   2. Put the game's index.html in it, plus a cover.jpg picture
   3. Copy one of the blocks below, paste it at the end of the list,
      and change the words. Every block needs a different id.
   The "actions" are the things your game can do for gifts.
   The "rules" are what each gift or event does at the start.
   You change rules on the website, you do not need to edit them here.
   Every game should have 'reset' and 'save' actions and use shared/save-reset.js,
   so viewers get the SAVE?! popup with a 60 second timer.
   ========================================================= */
window.GAMES = [
  {
    id: 'lawn-rush',
    name: 'Lawn Rush',
    genre: 'Arcade',
    tags: ['3D', 'TikFinity', 'Gifts'],
    status: 'Ready',            // Ready, Beta or Coming soon
    added: '2026-12-07',
    path: 'games/lawn-rush/index.html',
    cover: 'games/lawn-rush/cover.jpg',
    saveKey: 'ivanonly.save.v1',
    startOverText: 'Start the field over from level 1. You keep your cash and upgrades.',
    about: 'Cut a giant 3D lawn with your trimmer. Viewers send robot mowers, tornados and nukes to help, or grow the grass back to fight you.',
    controls: [
      ['Click', 'Grab the mouse'],
      ['W A S D', 'Walk'],
      ['Mouse', 'Turn and look'],
      ['C', 'Change camera'],
      ['B', 'Shop'],
      ['Esc', 'Menu'],
      ['T', 'Settings and test gifts']
    ],
    actions: {
      helper:  { label: 'ROBOT MOWER', desc: 'Robot mowers with the viewer\'s name drop in and cut grass for you. The number is how many robots.' },
      blast:   { label: 'GRASS BLAST', desc: 'Blows up a patch of grass near you. The number is how many blasts.' },
      tornado: { label: 'TORNADO',     desc: 'A tornado spins around the lawn cutting grass. The number is how many tornados (up to 6).' },
      nuke:    { label: 'LAWN NUKE',   desc: 'Wipes out a giant circle of grass. The number is how many nukes (up to 3).' },
      grow:    { label: 'GROW GRASS',  desc: 'Grass grows back near you so viewers can fight you. The number is how many patches.' },
      reset:   { label: 'RESET FIELD', desc: 'Starts a countdown, then grows the WHOLE field back. Viewers can send a SAVE gift to stop it. The number is how many seconds the countdown lasts.' },
      save:    { label: 'SAVE',        desc: 'Stops a reset that is counting down. Viewers can go back and forth: reset, save, reset, save. The number does nothing.' },
      speed:   { label: 'SPEED BOOST', desc: 'You run super fast. The number is how many seconds.' },
      giant:   { label: 'GIANT TRIMMER', desc: 'Your trimmer gets huge and cuts a giant circle. The number is how many seconds.' },
      freeze:  { label: 'FREEZE',      desc: 'Your trimmer stops and you walk slow, so viewers can fight you. The number is how many seconds.' },
      cash:    { label: 'CASH',        desc: 'Gives you money to spend in the shop. The number is how many dollars.' },
      auto:    { label: 'AUTO BY COINS', desc: 'Picks for you: cheap gifts send robots, bigger gifts blast, tornado, nuke, then cash.' },
      none:    { label: 'NOTHING',     desc: 'This does nothing.' }
    },
    rules: [
      { type: 'follow', action: 'helper', amount: 1 },
      { type: 'subscribe', action: 'tornado', amount: 1 },
      { type: 'share', action: 'cash', amount: 25 },
      { type: 'like', every: 100, action: 'grow', amount: 1 },
      { type: 'chat', command: '!cut', action: 'blast', amount: 1 },
      { type: 'gift', name: 'Rose', coins: 1, action: 'helper', amount: 1 },
      { type: 'gift', name: 'Finger Heart', coins: 5, action: 'blast', amount: 1 },
      { type: 'gift', name: 'Heart', coins: 10, action: 'speed', amount: 10 },
      { type: 'gift', name: 'Doughnut', coins: 30, action: 'tornado', amount: 1 },
      { type: 'gift', name: 'Paper Crane', coins: 99, action: 'grow', amount: 3 },
      { type: 'gift', name: 'Cap', coins: 99, action: 'freeze', amount: 8 },
      { type: 'gift', name: 'Hand Heart', coins: 100, action: 'nuke', amount: 1 },
      { type: 'gift', name: 'Corgi', coins: 299, action: 'giant', amount: 15 },
      { type: 'gift', name: 'Galaxy', coins: 1000, action: 'reset', amount: 60 },
      { type: 'gift', name: 'Watermelon Love', coins: 1000, action: 'save', amount: 30 },
      { type: 'othergift', action: 'auto', amount: 1 }
    ]
  },
  {
    id: 'bomb-dash',
    name: 'Bomb Dash',
    genre: 'Obstacle course',
    tags: ['3D', 'First person', 'TikFinity', 'Gifts'],
    status: 'Ready',
    added: '2026-12-07',
    path: 'games/bomb-dash/index.html',
    cover: 'games/bomb-dash/cover.jpg',
    saveKey: 'ivanonly.bombdash.v1',
    startOverText: 'Go back to level 1. Your best level stays.',
    about: 'DON\'T DROP IT! Run 50 levels of crazy obstacles over the water in first person while holding a bomb. It blows up after 20 seconds and every checkpoint resets it. Get hit and you drop it. Viewers add time, take time, knock it out of your hands, and level you up or down.',
    controls: [
      ['Click', 'Grab the mouse'],
      ['W A S D', 'Run'],
      ['Space', 'Jump'],
      ['Shift', 'Slide under things'],
      ['Mouse', 'Look around'],
      ['Esc', 'Menu'],
      ['T', 'Settings and test gifts']
    ],
    actions: {
      addtime:    { label: 'ADD TIME',    desc: 'Adds seconds to the bomb timer. The number is how many seconds.' },
      removetime: { label: 'TAKE TIME',   desc: 'Takes seconds off the bomb timer. The number is how many seconds.' },
      levelup:    { label: 'LEVEL UP',    desc: 'Jumps you ahead to the next checkpoint and resets the bomb. The number is how many levels.' },
      leveldown:  { label: 'LEVEL DOWN',  desc: 'Sends you back a checkpoint. The bomb keeps ticking. The number is how many levels.' },
      smack:      { label: 'SMACK',       desc: 'A giant boxing glove flies in and SMACKS you sideways, and you drop the bomb. The number is how hard (1 to 3).' },
      drop:       { label: 'DROP IT',     desc: 'Knocks the bomb out of your hands. You have to run and grab it before time runs out.' },
      explode:    { label: 'BLOW UP',     desc: 'The bomb blows up right away and you go back to your checkpoint.' },
      speed:      { label: 'SPEED BOOST', desc: 'You run super fast. The number is how many seconds.' },
      moon:       { label: 'MOON JUMP',   desc: 'Super high floaty jumps. The number is how many seconds.' },
      freeze:     { label: 'FREEZE',      desc: 'You can not move. The number is how many seconds.' },
      reset:      { label: 'RESET',       desc: 'Starts a SAVE?! countdown, then sends you back to level 1. The number is how many seconds the countdown lasts.' },
      save:       { label: 'SAVE',        desc: 'Stops a reset that is counting down. Viewers can go back and forth: reset, save, reset, save.' },
      auto:       { label: 'AUTO BY COINS', desc: 'Picks for you: cheap gifts add time, bigger ones take time, then level down, then level up.' },
      none:       { label: 'NOTHING',     desc: 'This does nothing.' }
    },
    rules: [
      { type: 'follow', action: 'addtime', amount: 3 },
      { type: 'subscribe', action: 'levelup', amount: 1 },
      { type: 'share', action: 'addtime', amount: 5 },
      { type: 'like', every: 100, action: 'removetime', amount: 2 },
      { type: 'gift', name: 'Rose', coins: 1, action: 'addtime', amount: 2 },
      { type: 'gift', name: 'Finger Heart', coins: 5, action: 'removetime', amount: 3 },
      { type: 'gift', name: 'Heart', coins: 10, action: 'speed', amount: 8 },
      { type: 'gift', name: 'Rosa', coins: 10, action: 'smack', amount: 1 },
      { type: 'gift', name: 'Perfume', coins: 20, action: 'drop', amount: 1 },
      { type: 'gift', name: 'Sunglasses', coins: 199, action: 'smack', amount: 3 },
      { type: 'gift', name: 'Doughnut', coins: 30, action: 'moon', amount: 10 },
      { type: 'gift', name: 'Cap', coins: 99, action: 'freeze', amount: 5 },
      { type: 'gift', name: 'Paper Crane', coins: 99, action: 'leveldown', amount: 1 },
      { type: 'gift', name: 'Hand Heart', coins: 100, action: 'levelup', amount: 1 },
      { type: 'gift', name: 'Corgi', coins: 299, action: 'explode', amount: 1 },
      { type: 'gift', name: 'Galaxy', coins: 1000, action: 'reset', amount: 60 },
      { type: 'gift', name: 'Watermelon Love', coins: 1000, action: 'save', amount: 1 },
      { type: 'othergift', action: 'auto', amount: 1 }
    ]
  }

  // Next game goes here. Put a comma after the } above first.
];
