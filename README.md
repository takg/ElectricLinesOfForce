# Electric Lines of Force

An interactive physics simulator that visualises electric field lines for point charges placed on a 2D canvas.

![stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![stack](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript) ![stack](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)

---

## Features

- Click anywhere on the canvas to place a positive or negative charge
- Field lines are computed and redrawn in real time after every change
- Charge sign (+/−) and magnitude (1–5) are configurable before placement
- Lines emitted per charge scale with magnitude (8 lines per unit)
- Arrow heads show the direction of the field along each line
- Sidebar lists all placed charges with coordinates and a remove button
- Fully responsive — canvas fills the available viewport

## Physics

Electric field lines are traced using **Coulomb's law** and a **4th-order Runge-Kutta (RK4)** integrator.

- The net field vector at any point is the superposition of contributions from all charges: `E = k·q/r²`
- Lines originate radially from each charge at a small start radius
- Integration follows the normalised field direction with a fixed step size of 4 px
- A line terminates when it exits the canvas, reaches within 10 px of an opposite-sign charge, or stalls

## Project Structure

```
src/
├── App.tsx                   Root layout and charge state
├── types.ts                  Charge interface
├── index.css                 Global reset
├── main.tsx                  Entry point
├── physics/
│   ├── electricField.ts      Coulomb's law – field vector at (x, y)
│   └── fieldLines.ts         RK4 tracer – getAllFieldLines()
└── components/
    ├── FieldCanvas.tsx        Canvas rendering and click-to-place
    └── ControlPanel.tsx       Sidebar: sign, magnitude, charge list
```

## Getting Started

```bash
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

## Build

```bash
npm run build   # type-check + production bundle
npm run preview # serve the built output locally
```
