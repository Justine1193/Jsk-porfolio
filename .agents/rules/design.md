# Design Direction, Visual Rules — "Field Notebook"

## 1. Creative Direction & Spirit
The portfolio is a **developer's field notebook**: paper pages, the owner's own photos taped in, handwritten notes, and pencil sketches that draw themselves.
- **Inspired, never copied:** Earlier versions borrowed too literally from *Shopify Editions Winter '26*. Keep only its *principles*: chaptered storytelling, confident editorial type, scroll as narrative, and craft mixed with tech. Never reuse its visual devices: golden-ratio frames, expanding title frames, Roman-numeral indexes, torn-paper transitions, Renaissance art, serif drop caps.
- **Personal over polished-generic:** Every page should feel hand-made by Justine: real photos, handwriting, doodles, tape, stamps.
- **Storytelling:** The site reads like flipping through a notebook: cover → contents → hello → work spreads → process → contact.

---

## 2. Colour System (paper + ballpoint)
Defined as CSS variables on `.nb` in `Frontend/src/notebook.css`:

| Role | Hex | Variable |
| :--- | :--- | :--- |
| Paper | `#F4F0E6` | `--nb-paper` |
| Desk (behind pages) | `#E4DDCF` | `--nb-desk` |
| Graph grid | `#D7E0EA` | `--nb-grid` |
| Margin rule | `#E7A9A2` | `--nb-margin` |
| Graphite text | `#2A2A2A` | `--nb-graphite` |
| Pencil grey | `#8A8780` | `--nb-pencil` |
| Ballpoint blue (handwriting, links) | `#2643A6` | `--nb-ink` |
| Highlighter (accent only, low opacity) | `#F3DF63` | `--nb-hl` |
| Masking tape (translucent) | `#E8DCC2` | `--nb-tape` |
| Notebook cover | `#262626` | `--nb-cover` |

- Index tabs use soft tints of the highlighter, ballpoint, margin and tape colours (`--nb-tab-1…4`).
- No neon or generic AI gradients. Gradients are only for physical shading (cover, gutter, shadows).

---

## 3. Typography
- **Handwriting:** `Caveat` for notes, labels and captions; `Caveat Brush` for big hand-lettered titles. Handwriting is ballpoint blue unless it is a title (graphite).
- **Body:** `IBM Plex Sans`, 16px, line-height ~1.65, paragraphs capped around 34em.
- **Labels, page numbers, specs:** `IBM Plex Mono`, 11px, uppercase, 0.12em tracking, pencil grey.

---

## 4. Signature Elements & Motion
- **Cover:** a closed notebook that swings open in 3D on scroll (band slips off first). Pen-trail cursor on the cover.
- **Pages:** each section is a sticky sheet that slides over the previous one like a new page on the desk.
- **Reveals:** handwriting writes itself on (clip wipe), SVG ink and pencil strokes draw on, photos drop in, the tape sticks, and the photo develops from washed-out to full colour. The highlighter swipes stack words.
- **Navigation:** coloured index tabs on the right edge (a bottom tab bar on mobile).
- Motion should feel physical and calm. No bouncy cartoon easing. All animation follows `animation.md` (gsap.context, one ticker, reduced-motion fallbacks).

---

## 5. Content & Photos
- All copy lives in `Frontend/src/content/notebook.js`. Add projects as entries in `PROJECTS`.
- Photos go in `Frontend/src/assets/photos/` using the slot names in `PHOTO_SLOTS`. Missing photos show labelled placeholders.
- **Authentic content only:** never invent clients, logos, awards or testimonials.
- **Honesty about AI:** Justine is an AI engineer who also builds with AI tools. The site says so plainly (hello intro, process page, footer). Never present AI-assisted work as hand-coded.
- **Sample projects stay labelled:** anything with `sample: true` in `PROJECTS` shows a "sample project" stamp and a status of "sample project", with no client names or years. The Work tab reads "Samples" until a real project is added (`sample: false`).
- Keep navigation minimal; give pages room to breathe.
