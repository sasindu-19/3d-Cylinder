# Aurelia Bistro — 3D Cylinder Showcase (React + Vite + Three.js)

A restaurant demo website featuring an interactive **3D WebGL Cylinder Carousel** inspired by editorial 3D showcase layouts. Built with **React**, **Vite**, and **Three.js** for smooth 60fps interaction and easy customization.

## Quick Start

```bash
npm install
npm run dev
```

## Customization Guide

- **Dishes, Prices & Images**: Edit `src/data/restaurantItems.js` and replace images in `public/images/`.
- **3D Cylinder Dimensions & Speed**: Adjust `radius`, `cardWidth`, `cardHeight`, and rotation lerp/speed inside `src/components/CylinderGallery.jsx`.
- **Brand Name & Navigation**: Update `src/components/Navbar.jsx` and the background typography in `src/components/CylinderGallery.jsx` (`Flavors` / `from Aurelia`).
- **Color Themes**: Switch or edit the `bistro`, `sky`, and `midnight` CSS variables in `src/index.css`.
