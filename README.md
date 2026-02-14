# The Valentine Psychological Experiment

A mobile-first, interactive Valentine invitation presented as a short “psychological experiment” with a minimalist, mysterious tone.

## Project structure

```
valentinesproject/
├── index.html          # Entry point; semantic markup only
├── css/
│   └── main.css        # All styles (variables, layout, components, animations)
├── js/
│   └── main.js        # Application logic (screens, questions, reveal, celebration)
└── README.md
```

## How to run

- **Local file:** Open `index.html` in a browser (double-click or File → Open).
- **Local server (recommended for mobile testing):**
  ```bash
  npx serve .
  ```
  Then open the URL shown (e.g. `http://localhost:3000`) on your phone or desktop.

No build step or dependencies are required.

## Flow

1. **Welcome** — Consent copy and “Begin Experiment”.
2. **Phase 1** — Five either/or questions, one at a time; progress “Question 1 of 5” etc.
3. **Analysis** — “Analyzing your responses…” with scan/dots; then “Interesting. Based on your responses…” and “See Result”.
4. **Reveal** — “High Chemistry Detected” and “…Me.” with Yes / No; No button moves when the cursor or finger gets close.

## Tech

- Vanilla HTML, CSS, and JavaScript (no frameworks).
- Mobile-first layout and touch-friendly controls.
- CSS custom properties for theming; DM Sans and JetBrains Mono via Google Fonts.

## License

Use and modify as you like.
