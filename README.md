# Ivan Only

Your own game website for TikTok LIVE. It has a sidebar of games, and every game has a Play button.

## Open it
* On your PC: double click `index.html` (Chrome works best).
* Online: your GitHub Pages link (see below).

## Folders
* `index.html` the Ivan Only website (the launcher)
* `games.js` the list of games. Add new games here.
* `games/` one folder per game. Each has an `index.html` and a `cover.jpg`.
* `version.json` the version number. The push script changes it.
* `push-update.bat` pushes your changes online in one click.

## Add a new game
1. Make a folder in `games`, like `games/my-new-game`.
2. Put the game's `index.html` and a `cover.jpg` in it.
3. Open `games.js` in Notepad, copy the Lawn Rush block, paste it at the end, and change the words.
   (The "Add a game" page on the website shows the same steps.)
4. Double click `push-update.bat`.

## Hook games to TikFinity
Games connect to TikFinity by themselves at `ws://localhost:21213/`.
The sidebar shows "TikFinity is running" when it can see it.
If Chrome asks to see devices on your local network, click Allow.
For OBS or TikTok LIVE Studio: open a game, click "Copy link for OBS", and add it as a browser source,
or use a window capture of Chrome.

## Put it online (one time)
1. Make a free account on github.com and a Public repo called `ivan-only`.
2. In this folder run:
   ```
   git remote add origin https://github.com/YOUR_NAME/ivan-only.git
   git push -u origin main
   ```
3. On GitHub go to Settings > Pages, pick branch `main`, folder `/ (root)`, Save.
4. Your site is at `https://YOUR_NAME.github.io/ivan-only/`

## Push updates
Double click `push-update.bat`, type a version number and a note. The site updates in about 1 minute,
and the website shows an "Update ready" button.
