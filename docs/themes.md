# Theme directions

Three candidate themes for the site, drawn up for the venue: the International Tennis Hall of
Fame (the old Newport Casino) in Newport, Rhode Island, with a Wimbledon, late-summer-into-fall,
Newport-coastal feel. The site currently uses **Harbor Regatta**.

To switch themes, change the `--color-*` and `--font-*` values at the top of
`src/styles/index.css` and the Google Fonts `<link>` in `index.html`. Every pairing listed below
was checked against WCAG AA (4.5:1 for normal text). While it exists, the `#/theme` page
(`src/pages/ThemePreview.tsx`) shows all three side by side.

Token roles: `bg` is the page background, `surface` cards and inputs, `text` body copy, `muted`
secondary text, `primary` headings, links and button fills, `secondary` hover and secondary
buttons, `accent` small text, rules and ornaments (not large fills), `border` decorative lines
only (never text). `on-primary` is text on a primary or secondary fill.

## Harbor Regatta (current)

Harbor navy on sailcloth, hydrangea blue, a brass cleat.

| Token      | Hex       | Contrast              |
| ---------- | --------- | --------------------- |
| bg         | `#F4F1EA` |                       |
| surface    | `#FFFFFF` |                       |
| text       | `#15223B` | 14.06 on bg           |
| muted      | `#4E5A6E` | 6.18 on bg            |
| primary    | `#1B2F4E` | 11.91 on bg           |
| secondary  | `#46698E` | 5.07 on bg            |
| accent     | `#84622A` | 4.95 on bg            |
| border     | `#D6D0C2` | decorative            |
| on-primary | `#FFFFFF` | 13.43 on primary, 5.72 on secondary |
| court      | `#3D6A40` | tint only: the Schedule's 7% stripes |

`court` is grass-court green, used only as a faint tint (the Schedule section's mown stripes,
7% over `bg`), never for text. On that tint the text colors stay AA: muted 5.64, secondary 4.63,
accent 4.52 (text and primary stay above 10). Any stronger and accent drops below 4.5.

Fonts: **Playfair Display** (display, 500/600, italic 500), **Source Sans 3** (body, 400/600,
italic 400), **Cormorant SC** (small-caps accent, 500), **Pinyon Script**
(`--font-script`, the sign-in invitation's cursive).

```
https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Source+Sans+3:ital,wght@0,400;0,600;1,400&family=Cormorant+SC:wght@500&family=Pinyon+Script&display=swap
```

### Dark band and collage materials

The welcome section under the hero is a dark band (`--color-ink`, with a pool of `--color-primary`
behind its collage). Its text uses its own tokens, all checked on both `ink` and `primary`. The
material tokens color the collage's drawn objects only, never text or page backgrounds.

| Token          | Hex       | Contrast                       |
| -------------- | --------- | ------------------------------ |
| ink            | `#0E1A2E` | dark band background           |
| on-dark        | `#F4F1EA` | 15.44 on ink, 11.91 on primary |
| on-dark-muted  | `#C3CAD6` | 10.56 on ink, 8.15 on primary  |
| accent-on-dark | `#C9A45C` | 7.42 on ink, 5.72 on primary   |
| shadow         | `#04080F` | shadows on the dark band       |
| paper          | `#F2ECE0` | letterpress stock (art)        |
| silver         | `#B9BEC6` | behind the photo while loading |
| grass          | `#3E5C3A` | grass-court stripes (art)      |

On the collage's paper, `primary` text is 11.41:1 and `accent` 4.74:1. If the theme changes,
re-derive `ink` as a darker shade of the new primary and recheck the `on-dark` tokens.

## Center Court

Clubhouse green and ivory (the Casino's trim), a touch of tennis purple, brass for early fall.

| Token      | Hex       | Contrast              |
| ---------- | --------- | --------------------- |
| bg         | `#F7F3E8` |                       |
| surface    | `#FFFDF7` |                       |
| text       | `#1E2B22` | 13.30 on bg           |
| muted      | `#56604F` | 5.95 on bg            |
| primary    | `#1F4D36` | 8.72 on bg            |
| secondary  | `#4B2A5C` | 10.61 on bg           |
| accent     | `#8A6324` | 4.87 on bg            |
| border     | `#DCD3BE` | decorative            |
| on-primary | `#FFFDF7` | 9.50 on primary, 11.57 on secondary |

Fonts: **Cormorant Garamond** (display, 500/600, italic 500), **Lato** (body, 400/700, italic
400), **Pinyon Script** (script accent).

```
https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Lato:ital,wght@0,400;0,700;1,400&family=Pinyon+Script&display=swap
```

## Shingle & Rust

Weathered shingle, clubhouse green, rust and wheat as the leaves turn.

| Token      | Hex       | Contrast              |
| ---------- | --------- | --------------------- |
| bg         | `#F3ECDF` |                       |
| surface    | `#FBF7EF` |                       |
| text       | `#2A231C` | 13.19 on bg           |
| muted      | `#675B4E` | 5.62 on bg            |
| primary    | `#2E4A3A` | 8.29 on bg            |
| secondary  | `#9A4426` | 5.54 on bg            |
| accent     | `#82652A` | 4.65 on bg            |
| border     | `#D8CBB4` | decorative            |
| on-primary | `#FBF7EF` | 9.11 on primary, 6.09 on secondary |

Fonts: **Fraunces** (display, 500/600, italic 500), **Crimson Pro** (body, 400/600, italic 400),
**Italianno** (script accent).

```
https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Crimson+Pro:ital,wght@0,400;0,600;1,400&family=Italianno&display=swap
```
