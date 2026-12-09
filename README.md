# EMPOWER GAMES

Your own game website for TikTok LIVE. It has a sidebar of games, and every game has a Play button.

## Install the app (one time)
1. Extract `EMPOWER-GAMES.zip` and put the folder somewhere it can stay, like Documents.
2. Double click `Install EMPOWER GAMES.bat`.
3. Press Enter (or paste your GitHub Pages link so pushed updates show up by themselves).
4. It downloads the app engine (about 110 MB, one time only) and makes the app.
5. EMPOWER GAMES opens in its own window. Its icon is on your desktop and in the Start menu.
6. To pin it: right click the desktop icon, pick "Show more options", then "Pin to taskbar".
To remove the app, run `app/Uninstall EMPOWER GAMES.bat`. Your games and saves stay in the folder.

## Folders
* `index.html` the EMPOWER GAMES website (the launcher)
* `games.js` the list of games. Add new games here.
* `games/` one folder per game. Each has an `index.html` and a `cover.jpg`.
* `version.json` the version number. The push script changes it.
* `push-update.bat` pushes your changes online in one click.
* `Install EMPOWER GAMES.bat` makes the desktop app and icons.
* `app/` the app icon, the app shell and installer files.

## Add a new game
1. Make a folder in `games`, like `games/my-new-game`.
2. Put the game's `index.html` and a `cover.jpg` in it.
3. Open `games.js` in Notepad, copy the Lawn Rush block, paste it at the end, and change the words.
   (The "Add a game" page on the website shows the same steps.)
4. Double click `push-update.bat`.

## How every game should look
Every EMPOWER GAMES game is made realistic like Bomb Dash: 3D with real sunlight and shadows, a sky with clouds,
smooth rounded shapes, glow effects, a lively crowd or world, fireworks and confetti for big moments,
a smooth camera, and the SAVE?! popup for RESET and SAVE. Bomb Dash (games/bomb-dash) is the example to copy from.

## RESET and SAVE in every game
Every game uses `shared/save-reset.js`. A RESET gift starts a 60 second SAVE?! countdown with the SAVE gift's picture.
A SAVE gift stops it. Viewers can go back and forth as much as they want.

## Hook games to TikFinity
1. Open the TikFinity desktop app and connect it to your TikTok account.
2. Open EMPOWER GAMES. The bottom of the sidebar turns green and says "TikFinity connected".
3. Games connect to TikFinity by themselves at `ws://localhost:21213/`.
4. If Chrome asks to let the site see devices on your local network, click Allow.

## Gifts and events
Open a game in EMPOWER GAMES to see its Gifts and events list. Pick what each gift does, change the number,
or press Add to add more. Every gift that comes in on your live through TikFinity gets learned with its
real picture and price, so it shows up when you press Add > A gift.
Press Play first, then the little play button on a row tests it in the game.
For OBS or TikTok LIVE Studio: open a game, click "Copy link for OBS", and add it as a browser source,
or use a window capture of Chrome.

## Put it online (one time)
1. Make a free account on github.com and a Public repo called `empower-games`.
2. In this folder run:
   ```
   git remote add origin https://github.com/YOUR_NAME/empower-games.git
   git push -u origin main
   ```
3. On GitHub go to Settings > Pages, pick branch `main`, folder `/ (root)`, Save.
4. Your site is at `https://YOUR_NAME.github.io/empower-games/`

## Updates inside the app
1. Put this folder on GitHub (see "Put it online" above).
2. In EMPOWER GAMES open Settings and type your repo, like `ivancluts1-jpg/ivan-launcher` (already filled in).
3. Every time a new version is pushed, a green "Update and restart" button shows up.
   Click it and the app downloads the new files and restarts by itself.

## Push updates
Double click `push-update.bat`, type a version number and a note. The app shows the update in about 10 minutes
(or right away if you press "Check for updates" in Settings).
