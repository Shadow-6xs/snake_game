# 🐍 Snake Game

A modern, stylish take on the classic Snake game — built with vanilla JavaScript and styled with Tailwind CSS.

---

## 🎮 Features

- **Hexagonal snake segments** with gradient shading and an animated face on the head
- **Pulsing food** with a glowing red effect
- **3 difficulty levels** — Easy, Medium, and Hard
- **5 snake color options** — Classic Green, Ocean Blue, Danger Red, Royal Purple, and Fire Orange
- **Dark / Light theme toggle**
- **Mobile support** — on-screen directional buttons appear automatically on touch devices
- **Subtle grid background** with a retro terminal aesthetic

---

## 🕹️ Controls

| Action       | Keyboard Keys            | Mobile          |
|--------------|--------------------------|-----------------|
| Move Up      | `W` or `Arrow Up`        | ↑ button        |
| Move Down    | `S` or `Arrow Down`      | ↓ button        |
| Move Left    | `A` or `Arrow Left`      | ← button        |
| Move Right   | `D` or `Arrow Right`     | → button        |

---

## ⚙️ Difficulty Levels

| Level  | Speed       |
|--------|-------------|
| 🐌 Easy   | 200ms/tick  |
| 🚀 Medium | 150ms/tick  |
| ⚡ Hard   | 80ms/tick   |

---

## 🚀 Getting Started

No build tools or dependencies required. Just open the file in a browser.

```bash
# Clone or download the project
open index.html
```

Or simply drag `index.html` into any modern web browser.

---

## 🗂️ Project Structure

```
snake-game/
└── index.html       # All game logic, styling, and markup in one file
```

The entire game lives in a single HTML file using:
- **HTML5 Canvas** for rendering
- **Vanilla JavaScript** for game logic
- **Tailwind CSS** (via CDN) for layout and UI
- **Google Fonts** — Share Tech Mono for the retro terminal look

---

## 🎨 Customisation

To add a new snake color, add an entry to the `colors` object in the script and a matching `<option>` in the `#snakeColor` select:

```js
const colors = {
  green: '#00ff41',
  // add your color here
  cyan: '#00ffff',
};
```

To change the canvas size or grid density, adjust these constants:

```js
const gridSize = 21;   // pixel size of each grid cell
// Canvas dimensions are set in HTML: width="420" height="420"
```

---

## 📋 Rules

- The snake grows by one segment each time it eats food
- The game ends if the snake hits a wall or its own body
- Each food item eaten adds **1 point** to your score
- You cannot reverse direction (e.g. going right → immediately left)

---

## 🛠️ Browser Support

Works in all modern browsers that support HTML5 Canvas and ES6+:

- Chrome / Edge 80+
- Firefox 75+
- Safari 13+
- Mobile browsers (iOS Safari, Chrome for Android)

---

## 📄 License

MIT — free to use, modify, and distribute.
