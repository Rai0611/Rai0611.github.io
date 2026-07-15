# For My Baby — Love Letter Website

A romantic, phone + desktop website with:

1. **Secret code** (`0611`)
2. **Falling hearts** transition (+ optional soft music)
3. **4×4 photo puzzle** of the two of you
4. **Scrollable love letter** sections
5. **Final surprise** question

## Quick start

1. Put **your couple photo** here (square works best):

   `images/us.jpg`

2. (Optional) Add memory photos:

   - `images/memory1.jpg`
   - `images/memory2.jpg`
   - `images/memory3.jpg`

3. (Optional) Add soft background music:

   `music/soft.mp3`

4. Open `index.html` in a browser  
   — or right-click → Open with Live Server if you use VS Code / Cursor.

## Customize the letter

Edit the text inside `index.html` in these sections:

- **The Day We Met**
- **Things I Love About You**
- **Our Memories** (captions under the photos)
- **A Letter To You**
- Names / signature (“Your boy”, “For my baby”)

## Share it with her

Easiest options:

- Upload the whole folder to [Netlify Drop](https://app.netlify.com/drop) and send her the link
- Or host on GitHub Pages

She can open it on her phone or PC.

## Passcode

Default passcode is **0611**. Change it in `script.js`:

```js
const PASSCODE = "0611";
```
