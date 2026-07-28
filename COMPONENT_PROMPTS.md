# Component Prompts Catalogue

Below are all the component prompts given during the Solo Portfolio build, exactly as prompted, separated by component.

---

## 1. ProfileCard

**Prompt:**
> A premium interactive ID card / profile card component from React Bits. Shows avatar, name, title, status, and a CTA button. Should support tilt effect on hover, gradient backgrounds, and glow behind the card.

**Component:** Hero-section profile card with tilt, glow, and summon CTA.

---

## 2. CircularGallery

**Prompt:**
> An OGL-based 3D circular gallery that scrolls through images arranged in a ring. Each image has a text overlay. Should support bend, scroll speed, easing, and borderRadius props.

**Component:** 3D rotating gallery in the Personal Journey section, showing personal photos in a circular carousel.

---

## 3. Cubes

**Prompt:**
> A GSAP-powered interactive 3D cube grid. Each cube flips/rotates on hover and ripples outward on click. Configurable grid size, colors, timing, and auto-animate.

**Component:** Interactive cube grid in the Dimensional Rift section.

---

## 4. GradualBlur

**Prompt:**
> A backdrop blur gradient component that applies progressive blur segments from one edge of the container. Configurable position (top/bottom), height, strength, number of blur divs, curve type, opacity, and z-index.

**Component:** Blur gradient at bottom of hero section.

---

## 5. Vortex

**Prompt:**
> A 3D energy-portal model component using Three.js / R3F with a glowing vortex effect.

**Component:** (Created as .d.ts only — sketch / placeholder)

---

## 6. LogoLoop

**Prompt:**
> A horizontal auto-scrolling marquee of tech logos / icons. Logos are provided as an array of `{ node, title, href }` objects. Supports configurable speed, direction, gap, fade edges, scale on hover, and aria-label.

**Component:** Tech icon marquee in the Tech Arsenal section.

---

## 7. ElectricBorder

**Prompt:**
> A canvas-based animated electric / glitch border that wraps a child element. The border flickers and shifts like unstable energy. Configurable color, speed, chaos level, and borderRadius. Style prop for outer wrapper dimensions.

**Component:** Glitchy electric border wrapping the Summon / contact form panel.

---

## 8. DecryptedText

**Prompt:**
> A text decryption animation component. Text appears scrambled and then decrypts into the final message. Supports animateOn ("view" or "hover"), revealDirection ("start", "end", "center"), speed, maxIterations, sequential reveal, and encrypted text styling.

**Component:** Animated section titles, gate CTAs ("VIEW RAID ▸"), and mana signature text.

---

## 9. EvilEye

**Prompt:**
> An OGL shader-based stylized eye that follows the cursor / pupil movement. Configurable eyeColor, intensity, pupilSize, irisWidth, glowIntensity, scale, noiseScale, pupilFollow, flameSpeed, and backgroundColor.

**Component:** Floating shader eye above the Cleared Gates grid in the Dungeon Log section.

---

## 10. Lightning

**Prompt:**
> A WebGL / shader lightning / energy background effect. Configurable hue, xOffset, speed, intensity, and size. Renders as a full-coverage animated canvas layer.

**Component:** Lightning / energy background behind the CircularGallery in the Personal Journey section.

---

## 11. PixelCard

**Prompt:**
> A pixel-grid hover overlay card. On hover, a grid of pixels floods in from the edges. Supports variant ("blue" / "purple"), className, and noFocus prop to prevent auto-focus on mount.

**Component:** Pixel-grid hover wrapper around the Hunter Profile section content.

---

## 12. ElasticSlider

**Prompt:**
> A spring-elastic volume slider. Has a springy handle that overshoots on drag and snaps back. Supports defaultValue, startingValue, maxValue, isStepped, stepSize, leftIcon, rightIcon. Includes a percentage value indicator and region tracking (left/middle/right of track).

**Component:** Volume slider in the hero section, replacing the old mute button.

---

## 13. Lanyard

**Prompt:**
> A @react-three/rapier physics-based hanging ID card. Suspended by a lanyard chain, sways with physics. Configurable position, gravity (vec3), fov, transparent background, frontImage, backImage, imageFit, lanyardImage, and lanyardWidth.

**Component:** Hanging ID card in the Contact section, next to the summon form.

---

## 14. MagicRings

**Prompt:**
> A Three.js animated ring effect with multiple concentric rings that pulse, rotate, and react to mouse movement. Configurable color, colorTwo, ringCount, speed, attenuation, lineThickness, baseRadius, radiusStep, scaleRate, opacity, noiseAmount, rotation, ringGap, fadeIn, fadeOut, followMouse, and mouseInfluence.

**Component:** Animated concentric rings in the background of the Contact section.

---

## 15. ModelViewer

**Prompt:**
> A simple 3D model viewer component. Shows a single glTF/GLB model with orbit controls. Configurable model URL, scale, position, rotation, autoRotate, and background color.

**Component:** (Not built — requires a specific model URL to display)

---

## 16. 3D Temple Navigation System

**Prompt:**
> [Full cinematic camera system]

> This portfolio should not feel like a traditional website. It should feel like exploring an ancient mystical temple where every statue represents a different aspect of me. The homepage is not a landing page — it is a 3D interactive hub. The camera should behave like it exists inside a real environment rather than simply switching pages. Every interaction should feel cinematic, premium, intentional, and immersive.

> Think: God of War, Elden Ring, Unreal Engine showcase, Apple-quality animations, AAA game menus. Never make the website feel like separate pages. It is always one continuous world.

> **Homepage (Hub):** The homepage consists of a large circular hall. In the centre sits a massive throne. Around the throne are several statues. Each statue represents a section (Music, Projects, Work / Experience, Resume, Contact). The user begins standing in the exact centre of the room. The camera faces the throne. All statues are visible around the circumference. The environment should have volumetric fog, floating dust particles, subtle ambient movement, glowing blue flames, soft reflections, and dynamic lighting. Nothing should feel static.

> **Camera Behaviour:** The camera is the most important part. The website must NEVER instantly switch pages. Instead, the camera physically travels through the world. Every navigation is a cinematic camera movement. The camera should feel heavy — like a real cinematic camera. No sudden cuts. No teleportation.

> **User Clicks a Statue:**
> Step 1: The clicked statue emits a brighter blue glow. Nearby statues dim slightly.
> Step 2: The environment pauses for around 150ms — this gives anticipation.
> Step 3: The camera begins moving toward that statue. It should not move in a straight line. Instead: slight curved path, smooth easing, slight orbit, very subtle rotation.

> **Zoom Journey:** As the camera moves, the selected statue grows larger, other statues disappear into darkness, the throne fades into the distance, the room becomes quieter, ambient particles become more noticeable, the blue flame beside the statue becomes brighter. The camera keeps travelling.

> **Destination:** The camera does NOT stop directly in front of the statue. Instead, the camera travels slightly past the statue. The statue now sits behind the camera. The destination is the architectural space between two giant pillars behind that statue. Those pillars act as a natural frame. Imagine walking through a museum exhibit.

> **Final Camera Position:** Two massive pillars are visible — one on the far left, one on the far right. The user is standing between them. The pillars create the feeling of entering another chamber. The camera is perfectly centred. Everything is symmetrical.

> **Content Reveal:** Only after the camera completely stops does the webpage appear. Sequence: Heading fades in → Subtitle appears → Navigation fades → Cards appear one after another → Buttons animate in → Background particles continue moving.

> **Navigation Between Sections:** Click another statue → fade current content out → camera slightly pulls backward → rotates around the hall → travels toward the new statue → moves behind it → arrives between its pillars → new content fades in.

> **Return Home:** Content fades away → camera slowly reverses → leaves the pillar area → travels back around the hall → returns to the centre → all statues become visible → idle ambient animation resumes.

> **Transition Timing:** Glow animation 150–250ms. Camera anticipation 150ms. Camera travel 1.8–2.5 seconds. Content reveal 600–900ms. Entire experience approximately 3 seconds.

> **Animation Principles:** Use easeInOutCubic, easeInOutQuart, cinematic acceleration, subtle camera inertia, slight overshoot. Avoid linear movement, instant fades, abrupt transitions, teleportation.

> **Visual Style:** Cinematic, mysterious, premium, elegant, ancient, futuristic, minimal, immersive, AAA game quality. Never look like a dashboard, SaaS website, or normal portfolio.

---

## 17. Floating Statue Labels / Icon Badges

**Prompt:**
> I want them to have like a sign of what they do on top of their head, hovering and clear enough to view.

**Follow-up:**
> It is not zooming in into the pillars to show the whole page in any of the characters. Also the hovering is not above the head i want it above the head by like at least visible to the eyes and instead of names you can have icons of names you can have icons.

**Component:** Billboarded icon sprites (canvas-drawn circular badges with unicode symbols) floating above each 3D statue. Each badge has a translucent dark background, cyan border, and a centered symbol (♫ MUSIC, ★ PROJECTS, ⚙ WORK, ☼ JOURNEY, ⚡ EXPERIENCE, ⛨ SKILLS, etc.).
