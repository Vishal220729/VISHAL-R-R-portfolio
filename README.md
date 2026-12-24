# Vishal R R: 3D Driving Portfolio

Drive a Toyota Fortuner 2021 through a golden-afternoon city and visit six gated apartment complexes: About, Projects, Skills, Experience, Achievements and Contact. Built with React, Vite, React Three Fiber, drei, Rapier and GSAP.

Controls: WASD or arrow keys to drive, Space to brake, Shift to boost, E or Enter to open a section, R to reset, H for the horn (after turning sound on). Touch controls appear on phones.

## Installation & Commands

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Project Structure

```text
src/
  components/
    AboutPanel.jsx
    AchievementsPanel.jsx
    Building.jsx
    CameraController.jsx
    Car.jsx
    City.jsx
    ContactPanel.jsx
    ExperiencePanel.jsx
    Hero.jsx
    LoadingScreen.jsx
    MobileControls.jsx
    Navbar.jsx
    ProjectPanel.jsx
    ProjectVisual.jsx
    SkillsPanel.jsx
    World.jsx
  data/
    portfolio.js
    projects.js
    skills.js
  hooks/
    useIsMobile.js
    useKeyboard.js
  styles/
    global.css
    hero.css
    panels.css
  utils/
    textures.js
  App.jsx
  main.jsx
```
