# Element Explorers

A colorful periodic table game for elementary school kids, covering all 118 elements.

## What's inside

- **Table**: the full periodic table. Tap any element to open its fact card, with a pet, its family, a fun fact and a read-aloud button. Tap a family in the legend to highlight it.
- **Uses**: what every element is used for, with a picture to help kids remember, for example Oxygen for the air we breathe and Chlorine for cleaning swimming pools. Kids can search ("salt", "balloon", "Fe") or filter by family or Everyday elements.
- **Flash Cards**: flip cards to practice. The front can show the symbol, the name, or what the element is used for. "I knew it!" counts the card as learned, and "Still learning" brings it back a few cards later. Keyboard: Space flips, left arrow means still learning, right arrow means I knew it.
- **Clue Quiz**: guess the mystery element from up to 3 clues. You win 3 stars if you get it on the first clue, 2 on the second and 1 on the third.
- **Fill the Letters**: fill in the missing letters of an element's name, or find its symbol from its name. It has Easy, Medium and Hard levels, and you can type on a keyboard or tap the letter buttons.
- **Sticker Book**: every element you answer correctly becomes a collectible pet sticker.
- **Color switch**: changes between rainbow family colors and a standard classroom chart look.
- **Levels**: Starter (elements 1–20), Everyday, Explorer (21–56), Expert (57–118), All 118, or a single family.

Progress (stars and stickers) is saved in the browser on that device.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | All the styles, including rainbow and standard colors |
| `elements.js` | All 118 elements: symbol, name, family, table position, kid-friendly fact and what each one is used for (`USES`) |
| `game.js` | Game logic, element pets, sounds and saved progress |

There's no build step and nothing to install.

## Run it on your computer

Open a terminal in this folder and run:

```bash
python3 -m http.server 8642
```

Then visit http://localhost:8642.

## Put it on GitHub Pages

1. Create a new repository on GitHub, for example `element-explorers`.
2. Push this folder to it:

```bash
git init
git add .
git commit -m "Element Explorers first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/element-explorers.git
git push -u origin main
```

3. On GitHub, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`, and click **Save**.
4. After a minute or two, the game is live at `https://YOUR-USERNAME.github.io/element-explorers/`.

## Ideas for next versions

Build-an-atom, Recipe mixer (H + H + O = water), Symbol rain, two-player mode, a daily challenge and a printable certificate.
