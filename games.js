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
      helper:  { label: 'SEND ROBOT MOWERS', tip: 'Robots drop in and cut grass for you', num: 'robots', desc: 'Robot mowers with the viewer\'s name drop in and cut grass for you. The number is how many robots.' },
      remove:  { label: 'REMOVE GRASS', tip: 'Cuts away grass so you have less to mow', num: '% of the field', desc: 'Grass in front of you disappears. The number is how much, as a percent of the whole field (1 to 100).' },
      add:     { label: 'ADD GRASS', tip: 'Grass grows back so you have more to mow', num: '% of the field', desc: 'Grass grows back near you. The number is how much, as a percent of the whole field (1 to 100).' },
      reset:   { label: 'RESET THE FIELD', tip: 'Countdown, then ALL the grass grows back', num: 'seconds to save', desc: 'Starts a SAVE?! countdown, then grows the WHOLE field back. The number is how many seconds the countdown lasts.' },
      save:    { label: 'SAVE', tip: 'Stops a reset countdown', num: '', desc: 'Stops a reset that is counting down. Viewers can go back and forth: reset, save, reset, save.' },
      speed:   { label: 'RUN FAST', tip: 'You move super fast', num: 'seconds', desc: 'You run super fast. The number is how many seconds.' },
      giant:   { label: 'BIG TRIMMER', tip: 'Your trimmer cuts a giant circle', num: 'seconds', desc: 'Your trimmer gets huge and cuts a giant circle. The number is how many seconds.' },
      freeze:  { label: 'FREEZE', tip: 'Your trimmer stops for a bit', num: 'seconds', desc: 'Your trimmer stops and you walk slow. The number is how many seconds.' },
      cash:    { label: 'GIVE MONEY', tip: 'Money to spend in the shop', num: 'dollars', desc: 'Gives you money to spend in the shop. The number is how many dollars.' },
      auto:    { label: 'AUTO PICK', tip: 'Picks for you based on the gift price', num: '', desc: 'Picks for you: cheap gifts send robots, bigger gifts remove grass, huge gifts give cash.' },
      none:    { label: 'DO NOTHING', tip: 'This gift does nothing', num: '', desc: 'This does nothing.' }
    },
    rules: [
      { type: 'gift', name: 'Rose', coins: 1, action: 'remove', amount: 2 },
      { type: 'gift', name: 'Paper Crane', coins: 99, action: 'add', amount: 5 },
      { type: 'gift', name: 'Galaxy', coins: 1000, action: 'reset', amount: 60 },
      { type: 'gift', name: 'Watermelon Love', coins: 1000, action: 'save', amount: 1 }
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
    about: 'DON\'T DROP IT! Run 50 levels of crazy obstacles over the water in first person while holding a bomb. It blows up after 20 seconds and every checkpoint resets it. Get hit and you drop it. Fall in the water and you have to swim for it and climb back out. Viewers add time, take time, knock it out of your hands, and level you up or down.',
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
      addtime:    { label: 'ADD TIME', tip: 'More seconds on the bomb', num: 'seconds', desc: 'Adds seconds to the bomb timer. The number is how many seconds.' },
      removetime: { label: 'TAKE AWAY TIME', tip: 'Fewer seconds on the bomb', num: 'seconds', desc: 'Takes seconds off the bomb timer. The number is how many seconds.' },
      levelup:    { label: 'SKIP AHEAD', tip: 'Jump forward to a later level', num: 'levels', desc: 'Jumps you ahead to the next checkpoint and resets the bomb. The number is how many levels.' },
      leveldown:  { label: 'GO BACK', tip: 'Go back to an earlier level', num: 'levels', desc: 'Sends you back a checkpoint. The bomb keeps ticking. The number is how many levels.' },
      smack:      { label: 'GLOVE SMACK', tip: 'A giant glove hits you and you drop the bomb', num: 'power (1 to 3)', desc: 'A giant boxing glove flies in and SMACKS you sideways, and you drop the bomb. The number is how hard (1 to 3).' },
      drop:       { label: 'DROP THE BOMB', tip: 'The bomb falls out of your hands', num: '', desc: 'Knocks the bomb out of your hands. You have to run and grab it before time runs out.' },
      explode:    { label: 'BLOW UP NOW', tip: 'The bomb explodes right away', num: '', desc: 'The bomb blows up right away and you go back to your checkpoint.' },
      speed:      { label: 'RUN FAST', tip: 'You move super fast', num: 'seconds', desc: 'You run super fast. The number is how many seconds.' },
      moon:       { label: 'BIG JUMPS', tip: 'Super high floaty jumps', num: 'seconds', desc: 'Super high floaty jumps. The number is how many seconds.' },
      freeze:     { label: 'FREEZE', tip: 'You can not move', num: 'seconds', desc: 'You can not move. The number is how many seconds.' },
      reset:      { label: 'RESET TO LEVEL 1', tip: 'Countdown, then back to level 1', num: 'seconds to save', desc: 'Starts a SAVE?! countdown, then sends you back to level 1. The number is how many seconds the countdown lasts.' },
      save:       { label: 'SAVE', tip: 'Stops a reset countdown', num: '', desc: 'Stops a reset that is counting down. Viewers can go back and forth: reset, save, reset, save.' },
      auto:       { label: 'AUTO PICK', tip: 'Picks for you based on the gift price', num: '', desc: 'Picks for you: cheap gifts add time, bigger ones take time, then level down, then level up.' },
      none:       { label: 'DO NOTHING', tip: 'This gift does nothing', num: '', desc: 'This does nothing.' }
    },
    rules: [
      { type: 'gift', name: 'Hand Heart', coins: 100, action: 'levelup', amount: 1 },
      { type: 'gift', name: 'Paper Crane', coins: 99, action: 'leveldown', amount: 1 },
      { type: 'gift', name: 'Galaxy', coins: 1000, action: 'reset', amount: 60 },
      { type: 'gift', name: 'Watermelon Love', coins: 1000, action: 'save', amount: 1 }
    ]
  },
  {
    id: 'sky-spire',
    name: 'Sky Spire',
    genre: 'Tower climb',
    tags: ['3D', 'First person', 'TikFinity', 'Gifts'],
    status: 'Ready',
    added: '2026-12-09',
    path: 'games/sky-spire/index.html',
    cover: 'games/sky-spire/cover.jpg',
    saveKey: 'empower.skyspire.v1',
    startOverText: 'Go back to the bottom of the tower. Your wins stay.',
    about: 'Climb 1,000 floating platforms around a giant tower in the sky while the flood rises behind you. Every 25 levels is a checkpoint. Fall in the water and you go back to your checkpoint. Viewers can fly you up the tower, drop you down, spin the LEVEL WHEEL, or SLAP you right off your platform.',
    controls: [
      ['Click', 'Grab the mouse'],
      ['W A S D', 'Run'],
      ['Space', 'Jump'],
      ['Mouse', 'Look around'],
      ['Esc', 'Menu'],
      ['T', 'Settings and test gifts']
    ],
    actions: {
      levelup:   { label: 'LEVEL UP', tip: 'Fly up the tower', num: 'levels', start: 10, desc: 'Flies you up the tower. Big jumps show your climber flying up. The number is how many levels.' },
      leveldown: { label: 'LEVEL DOWN', tip: 'Drop down the tower', num: 'levels', start: 10, desc: 'Drops you down the tower. The number is how many levels.' },
      wheel:     { label: 'LEVEL WHEEL', tip: 'Spin a wheel of ups and downs', num: 'spins', desc: 'Spins the LEVEL WHEEL on screen. It can send you up or down, from 5 to 250 levels, or back a checkpoint. The number is how many spins.' },
      slap:      { label: 'SLAP', tip: 'A giant hand slaps you off your platform', num: 'power (1 to 3)', desc: 'A giant hand flies in and SLAPS you off your platform. The number is how hard (1 to 3).' },
      cpback:    { label: 'BACK A CHECKPOINT', tip: 'Lose your last checkpoint', num: 'checkpoints', desc: 'Sends you back to the checkpoint before your last one. The number is how many checkpoints.' },
      speed:     { label: 'RUN FAST', tip: 'You move super fast', num: 'seconds', desc: 'You run super fast. The number is how many seconds.' },
      moon:      { label: 'BIG JUMPS', tip: 'Super high floaty jumps', num: 'seconds', desc: 'Super high floaty jumps. The number is how many seconds.' },
      gust:      { label: 'WIND GUST', tip: 'Wind pushes you off the tower', num: 'seconds', desc: 'Strong wind pushes you toward the edge. The number is how many seconds.' },
      ice:       { label: 'ICE TIME', tip: 'Every platform gets slippery', num: 'seconds', desc: 'Every platform turns slippery like ice. The number is how many seconds.' },
      freeze:    { label: 'FREEZE', tip: 'You can not move', num: 'seconds', desc: 'You can not move. The number is how many seconds.' },
      reset:     { label: 'RESET TO THE BOTTOM', tip: 'Countdown, then back to the bottom', num: 'seconds to save', desc: 'Starts a SAVE?! countdown, then sends you all the way down. The number is how many seconds the countdown lasts.' },
      save:      { label: 'SAVE', tip: 'Stops a reset countdown', num: '', desc: 'Stops a reset that is counting down. Viewers can go back and forth: reset, save, reset, save.' },
      auto:      { label: 'AUTO PICK', tip: 'Picks for you based on the gift price', num: '', desc: 'Picks for you: cheap gifts level you up a little, bigger ones level you down, slap you, spin the wheel, or fly you up 100.' },
      none:      { label: 'DO NOTHING', tip: 'This gift does nothing', num: '', desc: 'This does nothing.' }
    },
    rules: [
      { type: 'gift', name: 'Hand Heart', coins: 100, action: 'levelup', amount: 10 },
      { type: 'gift', name: 'Paper Crane', coins: 99, action: 'leveldown', amount: 10 },
      { type: 'gift', name: 'Galaxy', coins: 1000, action: 'reset', amount: 60 },
      { type: 'gift', name: 'Watermelon Love', coins: 1000, action: 'save', amount: 1 }
    ]
  },
  {
    id: 'mc-parkour',
    type: 'minecraft',
    name: 'Parkour Climb (Minecraft)',
    genre: 'Minecraft map',
    tags: ['Minecraft', '100 levels', 'TikFinity'],
    status: 'Ready',
    added: '2026-12-11',
    cover: 'minecraft/empower-parkour/cover.jpg',
    installer: 'empower-parkour',
    about: 'A Minecraft parkour map: climb 10 towers, 10 levels each, through 10 biomes from Forest to The End. Fall and you have to climb back up yourself. Viewers can level you up or down, hit you with arrow punches (spam them and the walls open and you go flying), and start a RESET countdown. The item in your last slot takes you back to your checkpoint.',
    controls: [['Minecraft', 'Java 26.2 with Fabric (installed for you)'], ['Space', 'Jump'], ['Ctrl', 'Sprint'], ['Fall', 'Climb back up yourself'], ['Last slot', 'Back to your checkpoint']],
    actions: {
      levelup:   { label: 'LEVEL UP', tip: 'Skip ahead in the towers', num: 'levels', start: 1, desc: 'Sends you up. The number is how many levels.' },
      leveldown: { label: 'LEVEL DOWN', tip: 'Send you back down', num: 'levels', start: 1, desc: 'Sends you down. The number is how many levels.' },
      punch:     { label: 'ARROW PUNCH', tip: 'An arrow knocks you off', num: 'punches', start: 1, desc: 'An enchanted arrow knocks you off. Spam lots of punches fast and you start flying and the walls open! The number is how many punches (up to 5).' },
      punches:   { label: 'PUNCHES ON', tip: 'Punches keep coming for a while', num: 'seconds', start: 20, desc: 'PUNCHES ON: you get punched every few seconds. The number is how many seconds.' },
      reset:     { label: 'RESET TO LEVEL 1', tip: 'Countdown, then back to level 1', num: 'seconds to save', start: 60, desc: 'Starts a SAVE countdown, then sends you back to level 1. The number is how many seconds.' },
      save:      { label: 'SAVE', tip: 'Stops a reset countdown', num: '', desc: 'Stops a reset that is counting down.' },
      none:      { label: 'DO NOTHING', tip: 'This gift does nothing', num: '', desc: 'This does nothing.' }
    },
    rules: [
      { type: 'gift', name: 'Hand Heart', coins: 100, action: 'levelup', amount: 1 },
      { type: 'gift', name: 'Paper Crane', coins: 99, action: 'leveldown', amount: 1 },
      { type: 'gift', name: 'Galaxy', coins: 1000, action: 'reset', amount: 60 },
      { type: 'gift', name: 'Watermelon Love', coins: 1000, action: 'save', amount: 1 }
    ]
  }

  // Next game goes here. Put a comma after the } above first.
];
