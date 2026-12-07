/* =========================================================
   IVAN ONLY  -  your list of games
   To add a new game:
   1. Make a new folder in "games", like games/my-new-game
   2. Put the game's index.html in it, plus a cover.jpg picture
   3. Copy one of the blocks below, paste it at the end of the list,
      and change the words. Every block needs a different id.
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
    color: '#9be15d',
    about: 'Cut a giant 3D lawn with your trimmer. Viewers send robot mowers, tornados and nukes to help, or spam likes to make the grass grow back.',
    controls: [
      ['Click', 'Grab the mouse'],
      ['W A S D', 'Walk'],
      ['Mouse', 'Turn and look'],
      ['C', 'Change camera'],
      ['B', 'Shop'],
      ['Esc', 'Menu'],
      ['T', 'Settings and test gifts']
    ],
    live: [
      ['1 coin gift', 'Robot mower with their name'],
      ['5 coin gift', 'Grass blast'],
      ['30 coin gift', 'Tornado'],
      ['100 coin gift', 'Lawn nuke'],
      ['1000 coin gift', 'Cash rain'],
      ['100 likes', 'Grass grows back'],
      ['Follow', 'Robot mower'],
      ['Share', 'Cash'],
      ['Chat !cut', 'Cuts a spot']
    ]
  }

  // Next game goes here. Put a comma after the } above first.
];
