# Inspiration: mattbond.com.au

Captured 2026-12-01 from https://www.mattbond.com.au/. Screenshots: `mattbond/desktop-full.png` (1440px wide), `mattbond/mobile-fold.png` (390px).

This is a reference for *how it feels*, not something to copy. Its strength is restraint: a single-page résumé that reads like a well-set document.

## What it is
- One page, no nav, no project images. Sections: avatar + name, **Today**, **Experience**, **Writing**, **Patents**.
- Every entry links out (company site, article, patent). There are no case study pages.

## Layout
- Single centered column about **704px** wide (x ≈ 368–1072 at 1440px). Everything left-aligned.
- Lots of top padding (~96px) and roomy section gaps (~80–120px). Entries within a section are ~32–40px apart.
- A short hairline (≈48px wide, very light gray) separates the header from the content, rather than a full-width rule.
- On mobile, the same column with a side gutter and nothing else changes.

## Header
- 56px circular headshot, then name (18px, semibold) and title "Software Designer" (16px, mid-gray) stacked underneath.

## Entry pattern (the signature detail)
Each experience, writing or patent entry is three lines:
1. **Company / title**: 16px, semibold, near-black.
2. **Role or source ······· dates**: role on the left in gray, dates on the right in a mono face, joined by a **dotted leader line** that fills the gap. It's like a table of contents.
3. Optional one or two sentence description in gray (14–15px).

The whole entry is a single link. There's no visible hover chrome beyond the link itself.

## Typography
- System rounded stack: `"SF Pro Rounded", ui-rounded, -apple-system, system-ui, sans-serif`. Headings 18px/28px weight 600, letter-spacing 0.09px. Body 16px/24px.
- Dates in a mono face (Berkeley Mono is loaded).
- Only two text colors: near-black for names and headings, ~48% gray (`lab(48.5 0 0)`, about `#737373`) for everything else.
- **Emphasis by weight**: in the "Today" sentence the employer ("**Notion**") is set bold and black inside an otherwise gray sentence. This is the same move as our current site's muted-text-with-one-emphasized-phrase pattern, just done with weight instead of color.

## Color
- Pure white background, black and gray text, no accent color, no gradients.

## Takeaways for patrickmckowen.com
- **Dotted-leader rows** (role ······· dates) would suit an experience list or a compact index of case studies (name ······· year).
- **Bold-the-key-word emphasis** fits with our existing muted/strong text pattern and could replace color-only emphasis.
- **A narrow ~700px reading column** with generous vertical rhythm for text-heavy pages (About, résumé).
- **Mono dates and metadata** match our existing Geist Mono labels.
- Where it doesn't fit: Patrick's site is work-led with case studies and device mockups, so this is a model for the text and index parts of the site, not the whole homepage.
