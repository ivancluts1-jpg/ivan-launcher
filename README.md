# Ivan Only

A 3D grass cutting game for TikTok LIVE that works with TikFinity.

Controls: click the game to grab the mouse, WASD to walk, mouse to turn, C to change camera, B shop, Esc menu, T test gifts.
If it runs slow, open Settings and set Graphics to Low.

## Play it
Open `index.html` in Chrome, or open your GitHub Pages link (see below).

## Hook it to TikFinity
1. Open TikFinity on your PC and go live (or connect to your live).
2. The game connects by itself to `ws://localhost:21213/` (TikFinity's WebSocket).
   The dot top left turns green when it works.
3. If Chrome asks to let the site see devices on your local network, click Allow.
4. Want to use TikFinity "Actions" instead? Make an action that presses a key:
   1 robot mower, 2 blast, 3 tornado, 4 nuke, 5 grow back, 6 cash rain.
   (Keys only work when the game window is the one in front.)
5. In TikTok LIVE Studio or OBS, add a Window Capture of the Chrome window.

## Put it online and push updates (GitHub Pages)
One time:
1. Make a free account on github.com.
2. Make a new repo called `ivan-only` (Public).
3. In this folder run:
   ```
   git remote add origin https://github.com/YOUR_NAME/ivan-only.git
   git push -u origin main
   ```
4. On GitHub go to Settings > Pages, pick branch `main`, folder `/ (root)`, Save.
5. Your site is at `https://YOUR_NAME.github.io/ivan-only/`

Every time you change something:
* Double click `push-update.bat` (Windows). It asks for a version number and a note,
  updates the version, and pushes. GitHub updates the site in about 1 minute.
* The game checks for updates every 2 minutes and shows an "Update ready" button.
* Add `?autoupdate` to the end of the link and it reloads by itself when an update is out.

## Files
* `index.html` the whole game
* `version.json` the newest version number (the push script changes this)
* `push-update.bat` push an update in one click
