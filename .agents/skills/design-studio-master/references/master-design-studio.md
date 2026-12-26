---
name: master-design-studio
description: >-
  Unified agency-grade design, spatial UI/UX, social media creative, and broadcast motion graphics skill.
  Combines Awwwards-tier visual direction, Antigravity 3D spatial/glassmorphism web engineering,
  1:1 & 9:16 social media banner/story production, and Apple-style 1080p 60fps motion graphics with
  synchronized parametric audio.
---

# Master Design & Motion Studio

An end-to-end visual engineering system unifying **four core disciplines**:
1. **High-End Visual Direction** — Editorial luxury, Obsidian dark / Studio light modes, Double-Bezel micro-aesthetics, and strict anti-pattern guardrails.
2. **Spatial UI & Web Motion** — Weightless glassmorphism, 3D CSS/isometric transforms, GSAP + ScrollTrigger, and GPU-safe micro-interactions.
3. **Social Media Creative Systems** — Agency-grade `1:1 (1080×1080)` Feed Banners and `9:16 (1080×1920)` Story/Reel assets with strict UI safe zones, industry-specific metaphors, and native Indic/Bengali script rendering.
4. **Broadcast Motion Graphics** — Apple-inspired 1080p 60fps product launch films, physics easing curves, exploded Z-axis UI layers, and 48kHz stereo sound design.

---

## 1. Visual Aesthetics & Anti-Pattern Guardrails

### Vibe & Texture Archetypes (Select 1 per Project)
| Archetype | Best For | Palette & Surface | Typography & Depth |
| :--- | :--- | :--- | :--- |
| **Obsidian Dark** | SaaS, AI, Tech Launch Films | `#040407`–`#08080C`, center-top `#121218` spotlight, Electric Blue (`#2997FF`) | Crisp White (`#F5F5F7`), translucent glass `rgba(255,255,255,0.05)`, specular hairlines |
| **Studio Light** | Hardware, Clean Product UI | `#F5F5F7`–`#EDEDF0` pearlescent gray, `#FFFFFF` spotlight, Deep Blue (`#0071E3`) | Pitch Charcoal (`#1D1D1F`), frosted milk glass `rgba(255,255,255,0.92)`, soft ambient shadows |
| **Editorial Luxury** | Hospitality, Real Estate, Festive | Warm creams (`#FDFBF7`), parchment (`#ECE0D1`), sage, deep crimson/gold | High-contrast Variable Serif (`Playfair Display`) + regional display (`Anek Bangla`), subtle film grain (`opacity: 0.03`) |
| **Soft Structuralism** | Consumer, Health, Portfolios | Pure white / silver-gray, generous negative space (≥40%) | Massive bold Grotesk (`Plus Jakarta Sans`, `Geist`, `Clash Display`), deeply diffused shadows |

### Strict Anti-Patterns ("Absolute Zero" Directive)
* **No Generic Defaults:** Avoid default `Inter`/`Roboto`/`Arial` when editorial or display typography fits; use ultra-light, precise icon strokes (Phosphor Light / Remix Line) or custom SVGs.
* **No Harsh Borders or Shadows:** Never use `1px solid gray` boxes or harsh dark drop shadows (`rgba(0,0,0,0.3)`). Use concentric **Double-Bezel** (*Doppelrand*) enclosures: an outer shell (`p-1.5`, `rounded-[2rem]`, `ring-1 ring-white/10`) wrapping an inner core (`rounded-[calc(2rem-0.375rem)]`, inner highlight `inset 0 1px 1px rgba(255,255,255,0.15)`).
* **No Cluttered Grids or Text Walls:** Double standard padding (`py-24` to `py-40` on web; ≥40% negative space in graphics/video). Use **Button-in-Button** CTAs (pill button with a circular trailing icon wrapper).

---

## 2. Spatial UI, 3D Depth & Web Motion Engineering

* **Preferred Web Stack:** React / Next.js + Tailwind CSS + GSAP (`ScrollTrigger`) + CSS 3D Transforms / React Three Fiber.
* **Weightlessness & Glassmorphism:** `backdrop-filter: blur(12px)` strictly on fixed/sticky elements (navbars, modals, floating islands)—never on scrolling containers.
* **Isometric & Z-Axis Depth:** Tilt showcase grids with `transform: rotateX(60deg) rotateZ(-45deg)` or stack floating cards with subtle `-2deg`/`3deg` rotations (collapse to flat single-column below `768px`).
* **Motion Physics:** Never use `linear` or default `ease-in-out`. Use `cubic-bezier(0.32, 0.72, 0, 1)`, staggered `0.1s` card entrances, and `IntersectionObserver` / `whileInView` (never `window.addEventListener('scroll')`).
* **GPU & Accessibility Guardrails:** Animate exclusively `transform` and `opacity`. Honor `prefers-reduced-motion: reduce` by disabling non-essential motion.

---

## 3. Social Media Creative System (1:1 & 9:16)

### Canvas & Safe Zone Architecture
| Metric | `1:1` Square Feed (`1080 × 1080 px`) | `9:16` Vertical Story / Reel (`1080 × 1920 px`) | `16:6` / `8:3` Social Cover (`1640 × 624 px` / `1024 × 384 px`) |
| :--- | :--- | :--- | :--- |
| **Color Profile** | `sRGB IEC61966-2.1` | `sRGB IEC61966-2.1` | `sRGB IEC61966-2.1` |
| **Safe Margins** | `70–80 px` perimeter padding | `60 px` left/right; **Top `0–250 px` & Bottom `1620–1920 px` completely clear** | **Center `1200 px` safe zone** (`Y: 0–624`); outer 220px on left/right cropped on mobile apps |
| **Active Canvas** | `920 × 920 px` | `960 × 1370 px` (`Y: 250–1620`) | `1200 × 624 px` (Center-weighted layout) |
| **Copy Rule** | **One-Liner Only:** Headline + single value line | **One-Liner Only:** Headline + single line + bottom CTA | **High-Density Billboard:** 3D Brand + Vernacular Hook + 3-Tier Pill Stack + Curriculum Line (No fake clickable buttons) |

*Generate pixel-accurate guide overlays anytime using [`scripts/generate_safe_zone_guides.py`](scripts/generate_safe_zone_guides.py).*

### Industry Concept Archetypes (Wish & Brand Posts)
1. **IT / B2B Tech (Metaphorical Object Swap):** Bridge the occasion to engineering craft (e.g., PCB circuit traces on a Diwali Diya, computer mouse as Rama's bow, typographic cutouts). Keep branding as a clean corner pill.
2. **Hospitality / Resorts (Cultural Immersion & Flat-Lay):** Evoke sensory warmth and heritage—e.g., top-down *Kansa* brass thali flat-lay with authentic regional calligraphy, burning earthen *pradip* glow, real property vistas, and a single minimal footer strip (phone/WhatsApp, location, URL, social handle).
3. **Retail / FMCG (Utility Inversion):** Form iconic silhouettes out of core products (e.g., clothes hangers forming Ganesha's crown, rising tea steam forming a deity).
4. **Financial Education & Trading Academies (Vernacular Performance Banners):**
   * **5 Canonical High-Converting Archetypes:**
     * *The Luminous Gateway:* Mountain stone staircase with carved milestone steps ("DISCIPLINE", "STRATEGY", "RISK MANAGEMENT", "CONSISTENCY", "SUCCESS") leading to a towering golden portal opening into a sunrise skyscraper trading city.
     * *Mentorship & Live Trading Floor:* Real-time Bloomberg-style terminal with ascending green candles, captivated students, authoritative approachable mentor in blazer, live stream metrics (`LIVE 11.2K`).
     * *Family Prosperity & Domestic Pride:* Traditional mother & children at laptop, connecting trading to household security and generational wealth; sunrise cityscape outside balcony window.
     * *4 Major Markets 3D Matrix:* Symmetrical neon glassmorphic cards (Indian Equity with BSE/Chrome Bull, Commodity with Gold/Oil/Wheat, Crypto with 3D BTC/ETH, Forex with FX world map).
     * *Institutional Technical Curriculum:* 6 glowing neon cards showcasing Smart Money edge (`ICT`, `SMC`, `Price Action`, `Order Block`, `Liquidity Hunt`, `Fair Value Gap / FVG`).
   * **Regional Typography Rules:** 3D extruded metallic gold Telugu lettering (`Noto Sans Telugu` 800/900) with ascending breakout arrows pierced through action verbs (e.g., `ఎలా↗`, `ఎదగండి↗`).
   * **Landscape Social Cover Formula (Facebook/LinkedIn):** 
     1. Midnight Sapphire/Navy gradient base (`#030B1E` to `#0A1C3D`), NOT muddy green.
     2. Seamless mentor cutout on right 40% (never box mentor in photo frame/arch).
     3. 3D metallic gold embossed brand header (`AMMA ALOCHANA`) with gold growth bar chart icon.
     4. Dual-tone Telugu headline: Thick white `స్టాక్ మార్కెట్ నేర్చుకోండి...` + Radiant gold `సంపూర్ణ తెలుగులో!`.
     5. 3-Tier Pill Stack: Solid Amber Offer Pill (`FREE LIVE DEMO CLASS`) + Crisp White Schedule Pill (`🕒 ప్రతిరోజూ సాయంత్రం 6:00 – 7:00 PM IST`) + Translucent Navy Features Capsule (`100% TELUGU | LIVE ON ZOOM | JOIN ANY DAY`).
     6. No faux interactive web buttons (`Reserve Free Seat ➔`); use space for curriculum authority (`Charts • Price Action • Risk Management`) and SEBI compliance.
   * **Pricing Guardrail:** STRICTLY NO `(₹0)` or `Free (₹0)` on buttons/badges; use authoritative `Reserve Free Seat ➔` or `Book Free Seat ➔`.
   * **Cadence & Compliance:** Enforce `Everyday (ప్రతిరోజూ) · 6:00 PM IST` scheduling + mandatory SEBI risk disclosure footnote.
   * *See complete architectural guide:* [`references/FINANCIAL_ACADEMY_BANNER_SYSTEM.md`](references/FINANCIAL_ACADEMY_BANNER_SYSTEM.md).

### Complex Script Rendering Engine (Windows / Cross-Platform)
Python `Pillow` without `libraqm` breaks Indic vowel reordering and Bengali conjuncts (*যুক্তাক্ষর*). For flawless Indic/Bengali/multi-script social banners:
* Author layouts in **HTML5 + CSS + SVG + Google Fonts** (e.g., `Anek Bangla`, `Playfair Display`, `Plus Jakarta Sans`).
* Render exact `1080×1080` or `1080×1920` PNGs via **Headless Edge/Chromium**:
  ```powershell
  msedge --headless=new --disable-gpu --screenshot="output.png" --window-size=1080,1080 --hide-scrollbars "file:///path/to/design.html"
  ```

---

## 4. Broadcast Motion Graphics & Product Films (1080p 60fps)

### Physics Easing Curves
* **Standard Deceleration (Ease-Out Cubic):** $f(t) = 1 - (1 - t)^3$
* **High-Momentum Settle (Ease-Out Quint):** $f(t) = 1 - (1 - t)^5$
* **Cinematic Camera Drift (Ease-In-Out Quad):** $2t^2$ for $t < 0.5$, else $1 - \frac{(-2t + 2)^2}{2}$

### Spatial Choreography
1. **Continuous Camera Motion:** Slow push-in (`scale: 0.95 → 1.04`) or pullback (`1.04 → 0.98`) + gentle 3D orbit (yaw `-8° → +6°`, pitch `+3° → -2°`).
2. **Exploded 4-Tier UI Separation:** Separate interfaces along the Z-axis into Base Canvas, Navigation Tier, Content Modules, and Interactive Layer.
3. **Interactive Causality:** Button depresses (`translateZ: -6px`) with blue rim glow $\rightarrow$ luminous tracer line animates $\rightarrow$ traveling energy pulse triggers target state change.

### Rendering & Audio Pipeline
* **Audio Synthesis:** Use [`scripts/generate_audio.py`](scripts/generate_audio.py) (per [`references/AUDIO_SPEC.md`](references/AUDIO_SPEC.md)) to generate 48kHz stereo PCM soundscapes (sub-bass impacts, air whooshes, crystalline UI clicks).
* **Video Rendering:**
  * **macOS:** Compile native CoreGraphics + AppKit Objective-C renderer piping raw BGRA frames directly to `ffmpeg` (800+ fps). See [`references/DESIGN_SYSTEM.md`](references/DESIGN_SYSTEM.md).
  * **Windows / Linux:** Render deterministic 60fps frames via **HTML5 Canvas / Headless Edge** or **Pillow/Cairo**, pipe/encode via `ffmpeg` (`-c:v libx264 -pix_fmt yuv420p -r 60`), and mux with the synthesized WAV audio track.

---

## 5. Master Pre-Output QA Checklist

- [ ] **Vibe & Typography:** Intentional archetype selected; zero banned default fonts or harsh shadows; Indic/Bengali text verified for proper conjunct shaping.
- [ ] **Hierarchy & Restraint:** ≥40% negative space; social graphics strictly follow the **One-Liner Rule** (no paragraph or bullet clutter).
- [ ] **Safe Zones:** `9:16` assets keep top `250px` and bottom `300px` free of vital text/buttons; `1:1` assets keep `70–80px` perimeter margins.
- [ ] **Motion & Performance:** Custom `cubic-bezier` / physics easing only; GPU-safe (`transform`/`opacity`); `prefers-reduced-motion` honored; `sRGB` color profile.
