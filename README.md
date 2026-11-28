# ⚡ Group Name Loading — The Gang Website (React Bits & Three.js WOW Edition)

A high-performance, mobile-responsive friendship website for **Group Name Loading** upgraded with dark neon visuals, glassmorphism, **React Bits (reactbits.dev)** component effects, and **Three.js** interactive 3D elements.

---

## 🌟 Visual Upgrades & React Bits Components

Every section has been enhanced with hardware-accelerated animations, staying smooth at 60fps with full support for mobile devices and `prefers-reduced-motion`:

| React Bits / 3D Component | Section | Description |
| :--- | :--- | :--- |
| **BlobCursor** | Global (Desktop) | Fluid neon cursor with smooth spring trailing physics following mouse movement. |
| **ClickSpark** | Global | Interactive canvas spark explosion blasting colorful neon particles on every click. |
| **Noise (Film Grain)** | Global | Cinematic, low-opacity organic noise overlay for a tactile, ultra-premium dark texture. |
| **Lenis Smooth Scroll** | Global | Inertial 60fps butter-smooth scrolling across the entire page. |
| **DecryptedText & Progress Counter** | Global (Intro Loader) | Cyberpunk text decryption scramble with real-time percentage counter (`0%` → `100%`) before smooth veil reveal. |
| **PillNav / Dock** | Navigation | Floating glassmorphism dock with glowing active pill indicator and responsive mobile **StaggeredMenu** slide drawer. |
| **Aurora / Galaxy Canvas** | Hero Background | Flowing WebGL / canvas plasma ribbons undulate with neon purple, cyan, and magenta gradients. |
| **SplitText + ShinyText** | Hero Title | Shimmering neon gradient animation sweeping across the gang name heading. |
| **RotatingText** | Hero Tagline | 3D flip animation cycling through *"Friends"*, *"Chaos"*, *"Memories"*, *"Forever"*. |
| **Three.js 3D Glowing Orb** | Hero (3D Element) | Procedural 3D glowing wireframe icosahedron with iridescent inner core and dynamic cursor parallax. |
| **Magnet** | Buttons & CTAs | Magnetic attraction pulling buttons towards the cursor on hover. |
| **StarBorder** | Cards & Buttons | Conic-gradient rotating neon light beams circling buttons and cards. |
| **BlurText / ScrollReveal** | About Section | Paragraphs unblur and fade smoothly into focus as they enter viewport. |
| **TrueFocus** | About Section | Neon highlights and micro-interactions on friendship focus keywords. |
| **SpotlightCard / GlareHover** | About Stats Strip | Mouse-tracking dynamic radial light beam following the cursor inside cards. |
| **CountUp** | About Stats Strip | Viewport-triggered animated number counters (`0` → `8`, `0` → `1000+`). |
| **LogoLoop / Infinite Marquee** | Divider | Seamless infinite marquee ticker of friendship words (*"Laughs • Trips • Memories • Chaos • Loyalty • Inside Jokes • Forever"*). |
| **TextType** | Quotes Section | Typewriter and blur transition between friendship quotes with celebration spark bursts. |
| **TiltedCard** | Meet the Gang | 3D perspective tilt on cursor hover with specular glare reflection overlay. |
| **DomeGallery / Circular 3D Ring** | Gang Showcase | Cylindrical 3D photo carousel with mouse drag and touch swipe momentum rotation! |
| **Three.js 3D Floating Cake** | Birthdays Page | Interactive 3D multi-tiered birthday cake with flickering candles and floating balloons. |
| **Particles** | Birthdays Page | Ambient festive particle constellation background. |
| **Confetti Blast** | Birthdays Page | Dynamic confetti explosion on celebrations and when posting wishes. |
| **Counter (Flip Digits)** | Next Birthday | Real-time countdown timer tracking days, hours, minutes, and seconds to the next celebration. |
| **MagicBento** | Birthday Calendar | Glassmorphism bento cards with days-remaining countdowns and month filters. |
| **Antigravity (Zero Gravity)** | The Wish Wall | Interactive physics bubbles that float continuously and repel the cursor in zero gravity! |
| **Founders & Crew Showcase** | Founders Page (`members.html`) | Dedicated view separating the **8 Original Founders** (#1 to #8) and **The Extended Crew**, with filter tabs and dynamic "+ Add Extra Member" modal. |
| **TextPressure** | Footer | Interactive elastic gang name with ambient glow ribbons. |

---

## 🛠️ How to Run Locally

You can run this project locally in seconds with **zero build step**:

### Option 1: Direct in Browser
Double-click `index.html` (or `birthdays.html`) to open directly in any modern browser.

### Option 2: Local HTTP Server (Recommended)
Using Python (already installed on most systems):
```bash
python -m http.server 3000
```
Or using Node.js:
```bash
npx serve .
```
Then open `http://localhost:3000` in your browser.

---

## 🚀 How to Deploy

### Deploy to Netlify
1. Go to **[app.netlify.com](https://app.netlify.com)**.
2. Drag and drop this folder directly into the **Manual Deploy** drop zone.
3. No build command or publish directory required! It deploys in under 5 seconds.

### Deploy to Vercel
1. Go to **[vercel.com/new](https://vercel.com/new)**.
2. Import this repository (or run `vercel --prod` in this folder).
3. Framework Preset: **Other**
4. Root Directory: `./`
5. Click **Deploy**.

---

## 📁 Personalize & Data Integrity

- The data file [`data.js`](./data.js) (and [`src/data/data.js`](./src/data/data.js)) contains all gang members, photo paths, descriptions, birthdays, and quotes.
- Photos can be dropped into [`images/`](./images) with filenames matching `data.js` (e.g. `images/gilbert.jpg`). Until photos are added, high-contrast colorful initials avatars are displayed automatically!
- Wishes on the Wish Wall are saved **100% privately in the user's browser `localStorage`** (`gang-wishes`).

---

## 📱 Mobile Responsiveness & Performance

- **Tested on mobile viewports**: 360px, 375px, 390px, 412px, 430px up to 4K ultra-wide screens.
- **Hardware accelerated**: Uses CSS 3D transforms (`transform-style: preserve-3d`), WebGL, and Canvas for consistent 60fps.
- **Reduced motion support**: Heavy canvas animations and transitions are automatically disabled when `prefers-reduced-motion` is active.
