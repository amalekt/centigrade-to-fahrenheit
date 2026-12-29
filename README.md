# Centigrade to Fahrenheit

A clean, zero-dependency web application for converting temperatures from **Centigrade (°C)** to **Fahrenheit (°F)** (and back), featuring a live formula breakdown, interactive thermal scale, Kelvin readout, reference landmarks, and saved conversion history.

## Formula

$$
°F = \left(°C \times \frac{9}{5}\right) + 32
$$

$$
°C = \left(°F - 32\right) \times \frac{5}{9}
$$

## Features

- **Instant live conversion** as you type in Centigrade (°C) or Fahrenheit (°F), with ±1° step controls and direction swap
- **Interactive thermal scale** spanning −50 °C to 150 °C with adaptive thermal indicators and Kelvin (`K`) equivalent
- **Physics awareness** warning when values drop below absolute zero (−273.15 °C / −459.67 °F)
- **Live formula breakdown** showing the exact equation for your current value
- **Reference landmarks** (Absolute Zero, −40° Crossover, Freezing, Room Temp, Human Body, Boiling, Moderate Oven)
- **Configurable precision** (0, 1, or 2 decimal places), one-click copy, saved history (`localStorage`), and light/dark theme support

## Running Locally

Because the app uses native ES modules (`converter.js` and `app.js`), serve the directory over HTTP:

```bash
npm start
# or
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Running Tests

Unit tests use Node's built-in test runner (`node:test`, Node.js 18+):

```bash
npm test
```

## Project Structure

```text
.
├── index.html              # Semantic, accessible HTML5 layout
├── styles.css              # Vanilla CSS design system (light & dark themes)
├── converter.js            # Pure conversion, validation, and formatting module
├── app.js                  # Interactive DOM controller
├── tests/
│   └── converter.test.mjs  # Unit tests for conversion math and edge cases
└── .github/workflows/
    └── ci.yml              # GitHub Actions CI running unit tests
```

## License

MIT
