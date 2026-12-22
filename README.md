# Trading Intelligence HQ — Virtual Office V1

A local, browser-based prototype for a top-down 2D pixel-art AI office.

## What's included

- Top-down pixel-art office rendered with HTML Canvas.
- Tuan Penasihat character with idle animation.
- Click the character to open the chat dialog.
- Click an open floor tile to walk the character there.
- Use WASD or arrow keys to move the character.
- Staff directory, profile panel and local activity log.
- Responsive layout for desktop and smaller screens.

## Important: prototype limitations

This is a **frontend-only demo**. Chat replies are simulated locally. It is not connected to an AI model, market-data provider, web research, Telegram, or a backend. It does not provide live trading bias or financial recommendations.

## Run on Windows

### Option 1 — simplest

1. Download and extract `trading-intelligence-hq.zip`.
2. Open the extracted folder.
3. Open `frontend`.
4. Double-click `index.html`.
5. It should open in your default browser.

### Option 2 — run with a local server (recommended)

If you have Python installed:

1. Open the extracted project folder in File Explorer.
2. Open the `frontend` folder.
3. Click the address bar, type `cmd`, and press Enter.
4. Run:

```bash
python -m http.server 8000
```

5. Open this URL in your browser:

```text
http://localhost:8000
```

To stop the server, return to Command Prompt and press `Ctrl + C`.

## Controls

- Click Tuan Penasihat to open chat.
- Click an open floor area to send the character walking there.
- Use `W`, `A`, `S`, `D` or arrow keys to move the character.
- Press `Esc` or click outside the dialog to close chat.

## Project structure

```text
trading-intelligence-hq/
├── README.md
└── frontend/
    ├── index.html
    └── src/
        ├── styles.css
        ├── office.js
        └── app.js
```

## Next development milestones

1. Replace procedural canvas character art with a proper pixel sprite sheet.
2. Add multiple AI staff characters and workstation interactions.
3. Build a Python/FastAPI backend.
4. Connect Tuan Penasihat to an AI API and web research tools.
5. Drive office status from real agent task events.

## Deploy ke Vercel

Dalam folder ini (yang ada `vercel.json`), jalankan `npx vercel --prod`.
