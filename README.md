# THE SYSTEM — Double Dungeon

> *"The Cartenon temple. Click the herald to play music · scroll to awaken."*

A cinematic, 3D interactive portfolio built in the aesthetic of **Solo Leveling** — inspired by the anime's **System interface**, gate motifs, dungeon architecture, and hunter ranking. Every pixel is an homage to that world.

## ARISE

This portfolio is not a template. It is a hand-sculpted **3D environment** running entirely in the browser. Every column, every statue, every flame, every glowing rune — modelled, textured, and animated from scratch. The "ARISE" loading screen that greets you is the same phrase that awakens the protagonist. The dungeon gates hold real projects. The hunter ranking reflects actual skills. The summon form is your invitation to raid together.

Built with:

- **[Three.js](https://threejs.org)** + **[react-three-fiber](https://docs.pmnd.rs/react-three-fiber)** — procedural Greek architecture, particle systems, shader materials, holographic projections
- **[Next.js 15](https://nextjs.org/)** + **React 19** — modern SSR-ready shell
- **[Framer Motion](https://www.framer.com/motion/)** — scroll-activated reveals and transitions
- **[Postprocessing](https://github.com/pmndrs/react-postprocessing)** — bloom, vignette, atmospheric fog
- **WebAudio API** — original procedural ambient (organ pad + slow breathing LFO), no external audio files

## Screenshots

| Hero / ARISE | Hunter Profile |
|---|---|
| ![](public/screenshots/hero.png) | ![](public/screenshots/profile.png) |

| Cleared Gates | Summon (Contact) |
|---|---|
| ![](public/screenshots/gates.png) | ![](public/screenshots/contact.png) |

## The Scene

The 3D world is a **double dungeon** — an arena ringed by 20 hand-crafted fluted Doric columns, a Greek facade, a copper seal floor with procedurally generated crackle patterns (canvas-drawn fractal branches rendered as emissive textures), and a raised platform hosting a throne flanked by knights and statues.

When you first load the page, an animated **gothic door** swings open between two knight statues while flames kindle on either side. The screen closes to black, then splits open like an eyelid — a direct nod to the **Monarch's eyes** from Solo Leveling. The ground smoke clears. The dungeon is revealed.

Each of the 14 GLB models (angels, stone guardians, knights, the throne) is loaded, normalized, and positioned in a circular formation — a **shadow army** standing vigil around the central arena.

A soundtrack triggers when you click the horn statue (third row, to your right). It's not a streamed file — it's a procedural organ pad built in WebAudio, breathing at 0.07 Hz through an LFO gain envelope.

## Gates (Projects)

Every project card in the "Cleared Gates" section opens from a thin line — clipping-path animation toggled by IntersectionObserver. S-ranked projects glow gold. Each gate links to its repository.

## Credits

**Solo Leveling** (originally *Na Honjaman Level Up*) — created by Chugong, illustrated by Jang Sung-rak (DUBU), published by D&C Webtoon. The anime adaptation by A-1 Pictures ignited the aesthetic direction of this portfolio.

The System interface, the gate motifs, the hunter rank classification (S through C), the "ARISE" incantation, and the dungeon crawl framing are all direct creative influences from the series. This portfolio is a love letter to that world.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

**Alistair Rodrigues** — *Shadow Architect · Rank S*
