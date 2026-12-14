# LayerFathom — Brand Guidelines
Version 1.1 · Repository edition · 14 December 2026

## Foundation

- **Name:** LayerFathom (one word, capital L and F).
- **Official YouTube channel:** [@layerfathom](https://www.youtube.com/@layerfathom).
- **Tagline:** Understand technology at depth.
- **Mission:** Make complex engineering and information technology understandable through visual storytelling.
- **Audience:** Software engineers, students, IT professionals, technology enthusiasts, and curious learners.
- **Promise:** Explain what a technology does, how it works, why it exists and where it matters.
- **Voice:** Clear, curious, direct, technically accurate, conversational and globally accessible.

### Content scope
Software engineering, computer science, operating systems, system design, distributed systems, databases, networking, cybersecurity, cloud computing, infrastructure, DevOps, hardware, AI and machine learning, data engineering, and general information technology.

### Long channel description
LayerFathom makes complex technology understandable through visual storytelling.

Explore software engineering, computer science, system design, databases, networking, cybersecurity, cloud computing, artificial intelligence, computer hardware and the wider world of information technology. We go beyond definitions to explain how systems work, why they are designed that way, and the trade-offs behind real technology.

Understand technology at depth.

### Short social bio
Engineering, computing and IT explained visually. Understand technology at depth.

## Visual identity

The mark is an abstract cross-section of three white strata, connected by a descending cyan path. It represents following an idea through successive layers of technical depth. Use the same logo everywhere; no arbitrary rotation, recoloring, stretching, beveling, or glowing effects. Preserve generous clear space around the mark.

### Core colors
| Role | Hex |
| --- | --- |
| Deep Navy (background) | #080F1D |
| Electric Cyan (brand accent) | #38BDF8 |
| Ice White (foreground) | #F4F8FF |
| Slate (secondary text) | #94A3B8 |

### Diagram colors
| Role | Hex |
| --- | --- |
| Green (success, healthy flow) | #34D399 |
| Amber (attention, pending, caution) | #FBBF24 |
| Red (failure, error) | #F87171 |

Use labels or shapes as well as color when representing diagram states. Avoid conveying essential meaning through color alone.

### Typeface
- Space Grotesk: titles and thumbnails.
- Inter: body text, educational tables, website (videos carry no burned-in captions).
- JetBrains Mono: code, command lines, technical identifiers.

Use real weights (600–700 for headlines, 400–500 for body), legible sizes and restrained hierarchy. The original image-generated lettering has been traced into Bézier outlines for font-independent use. The vector master is a faithful reconstruction rather than an exact original font file.

## Social and video assets

- [Profile image](profile-logo.png): square navy logo; keep the symbol within the circular crop.
- [Horizontal logo](horizontal-wordmark.png): use on dark backgrounds; this version contains a navy background.
- [YouTube watermark](youtube-watermark.png): 150 × 150 px navy-backed mark for channel branding. See the transparent alternative below; do not burn either version into lesson renders by default.
- [Channel banner](youtube-banner.jpg): keep key content within mobile-safe center; preview crop in YouTube Studio before accepting.
- Thumbnails: navy base; one bold diagram or recognizable focal visual; 2–5 words of large title text where helpful; cyan highlights; avoid decorative clutter.
- Video intro: prioritize the lesson hook; do not insert a branded intro by default.
- Video outro: branding is reserved for an approved closing remark; avoid unnecessary animation. The studio's outro card is `studio/library/brand/Outro.tsx` (`"outro": true` in `video.json`).
- Platforms: YouTube, Facebook and TikTok; one portrait render serves all three.
- Standard delivery: 1080×1920 portrait by default; 1920×1080 landscape only on request, with its own layout.

## Vector masters and transparent exports

The SVGs are editable geometry, with no embedded raster images or font dependencies. Use them as the working master assets for new designs. The original navy-backed assets remain available unchanged.

| Asset | Vector master | Raster export |
| --- | --- | --- |
| Full-color mark (dark backgrounds) | [SVG](logo-master.svg) | [Transparent PNG, 1254 × 1254](logo-transparent.png) |
| Horizontal wordmark (dark backgrounds) | [SVG](horizontal-wordmark-master.svg) | [Transparent PNG, 2172 × 724](horizontal-wordmark-transparent.png) |
| White monochrome (dark backgrounds) | [SVG](logo-white.svg) | [Transparent PNG, 1024 × 1024](logo-white.png) |
| Black monochrome (light backgrounds) | [SVG](logo-black.svg) | [Transparent PNG, 1024 × 1024](logo-black.png) |
| YouTube channel watermark | Same full-color mark | [Transparent PNG, 150 × 150](youtube-watermark-transparent.png) |
| Website favicon (navy-backed) | [SVG](favicon.svg) | [Multi-size ICO, 16–256 px](favicon.ico) |

Do not use the full-color ice-white/cyan mark over a light background; choose the black monochrome variant for contrast. The vector artwork standardizes the brand palette and redraws the emblem with sharp edges; the horizontal wordmark uses the same emblem geometry and traced original lettering. The transparent exports are rendered directly from the masters, not background-removal edits.

## Production integration

The [production guide](../../PRODUCTION-GUIDE.md) takes precedence over this brand kit for lesson renders. Preserve the approved Remotion house style, library tokens, narration and review gates. Do not add a persistent channel brand line, burned-in watermark or captions, or a `brand` field to `video.json` by default. Use the brand assets for channel customization, thumbnails and other publishing materials; use branding in an approved outro only.

The recommended publishing palette is midnight navy, cyan and neutral white; it does not replace the existing lesson visual tokens or authorize a new production theme.

## Asset status

The original navy-backed logo, banner and wordmark are retained as raster artwork generated using the image generation tool. The original watermark is a resized export of the profile logo. Version 1.1 adds rebuilt vector masters, genuine alpha-channel exports, monochrome variants and favicons. The banner remains a raster JPEG. Check image dimensions, transparency and upload limits before publishing. The channel link is supplied by the owner; this repository kit does not itself change YouTube channel settings. Social/domain registration, legal clearance and final artwork approval remain separate from the visual identity.
