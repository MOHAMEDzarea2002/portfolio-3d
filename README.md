# Mohamed Zarea — Portfolio (3D)

Personal portfolio for Mohamed Zarea, full-stack developer. A single page with a WebGL scene: a bronze monogram, a
gallery of the four projects, and a contact section.

## Stack

- React 19 + TypeScript
- Vite
- three.js with React Three Fiber and drei
- Tailwind CSS 4

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

The 3D scene is a fixed canvas behind the page content. Scroll position drives the camera; the page itself is ordinary
semantic HTML so the content stays readable and reachable without WebGL.
