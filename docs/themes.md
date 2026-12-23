# Theme directions

Five candidate themes for the site, drawn up for the venue: the International Tennis Hall of
Fame (the old Newport Casino) in Newport, Rhode Island, with a Wimbledon, late-summer-into-fall,
Newport-coastal feel. The site uses **Chambord** (the user's palette, from 2026-12-17). Before that
it used Harbor Regatta, which stays available as a preview.

To switch themes, change the `--color-*` and `--font-*` values at the top of
`src/styles/index.css` and the Google Fonts `<link>` in `index.html`. Every pairing listed below
was checked against WCAG AA (4.5:1 for normal text). While it exists, the `#/theme` page
(`src/pages/ThemePreview.tsx`) shows them side by side.

To try a theme on the real site without changing it for anyone else, open the site with
`?theme=<name>` (`harbor` or `matcha`): for example `/?theme=harbor#/home`. It sets
`<html data-theme="harbor">`, whose token overrides live in `src/styles/index.css`, loads that
theme's fonts if it has its own, and remembers the choice in that browser (`src/theme.ts`). `?theme=default` goes back to the default.

Token roles: `bg` is the page background, `surface` cards and inputs, `text` body copy, `muted`
secondary text, `primary` headings, links and button fills, `secondary` hover and secondary
buttons, `accent` small text, rules and ornaments (not large fills), `border` decorative lines
only (never text). `on-primary` is text on a primary or secondary fill. `ornament` (added with
Chambord) is for purely decorative rules, frames and ornaments: the menu card's frame, corner
diamonds and dots, the menu panel's rule, the rule before the hero's date, the sign-in and RSVP
cards' double rules and corner ornaments, the RSVP thank-you ornament, and the schedule's lit
connector lines and slot rules. Each theme sets it to its accent unless a chosen color only works
as decoration.

## Harbor Regatta (previous default; preview: `?theme=harbor`)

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

### Dark tokens and collage materials

`ink` and the `on-dark` tokens were made for the welcome section's dark band. That band and its
collage have since been replaced by the rose photo band below, but the tokens are still used by
the site's other dark surfaces, all checked on both `ink` and `primary`. `paper` and `grass` were
the collage's materials: nothing on the page uses them now, though the admin theme editor still
sets them.

| Token          | Hex       | Contrast                       |
| -------------- | --------- | ------------------------------ |
| ink            | `#0E1A2E` | dark band background           |
| on-dark        | `#F4F1EA` | 15.44 on ink, 11.91 on primary |
| on-dark-muted  | `#C3CAD6` | 10.56 on ink, 8.15 on primary  |
| accent-on-dark | `#C9A45C` | 7.42 on ink, 5.72 on primary   |
| shadow         | `#04080F` | shadows on the dark band       |
| paper          | `#F2ECE0` | collage stock (unused)         |
| grass          | `#3E5C3A` | collage court (unused)         |

If the theme changes, re-derive `ink` as a darker shade of the new primary and recheck the
`on-dark` tokens.

### Welcome letter band (calla lily photo)

The welcome letter sits on a frosted-glass card over a photo of pink calla lilies
(`public/img/welcome-callas-sepia-*`, from Cloudinary's `debsite/peony`), darkened and warmed toward
sepia in the file, the magenta lily tamed to dark plum and the main one left a dusty rose, under a coarse film grain laid over it in CSS
(overlay at 80%). The hero photo's foot fades into `sepia`, and the band starts with the same shade
under the divider (a `champagne` hairline and diamond) before easing out by 14rem. A soft `sepia`
shade (40%, radial) sits behind the couple's photos. The photo and card look the same in every
theme, so these tokens are not themed. The card's veil is `sepia` at 66% (70% at 56rem and below,
where the lily can sit behind it), over a 16px backdrop blur. Contrast is measured on the veil over
the brightest pixel of the photo behind the card, from screenshots: at 1024 wide letter body 6.02,
sign-off 7.04; at 375 wide body 6.62, sign-off 7.74.

| Token         | Hex       | Contrast / use                                             |
| ------------- | --------- | ---------------------------------------------------------- |
| sepia         | `#2B2018` | espresso: the seam, card veil, photo shade, polaroid film  |
| champagne     | `#F6EAD4` | the divider, the card's hairlines and crest                |
| on-photo      | `#FBF6EC` | sign-off and crest letters; 7.0 or better on the card      |
| on-photo-muted| `#EFE4D0` | letter body; 6.0 or better on the card                     |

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

## Strawberry Matcha (preview: `?theme=matcha`)

The pinks from the user's strawberry-matcha palette card (its Warm Fog now only as muted text on the
dark band), with the forest green, grey sage and cream sampled from two reference wedding sites. Cream
page, white cards. It is a palette preview only: it keeps
Harbor Regatta's fonts. The welcome band under the hero is deep forest instead of navy (first kept
blue to match the photo, then switched at the user's request to try it); the photo's foot fades
into it, and its accent is berry pink.

Source colors: Warm Fog `#DDD3C9`, Berry Good `#ECC4C3`, Usu Koubai Blossom `#B97D7B` (palette
card); forest `#455441` (RSVP block, sampled; the cabana stripes `#43523F`), grey-sage panel
`#606B57` (sampled through its translucency; lighter sage behind it `#969981`), cream `#FEF8EF`
(sampled). The card's olives (Meadow Mauve `#928E5E`, Soldier Green `#575527`) are not used.

| Token          | Hex       | From                                   | Contrast                                  |
| -------------- | --------- | -------------------------------------- | ----------------------------------------- |
| bg             | `#FEF8EF` | reference cream, exact                 |                                           |
| surface        | `#FFFFFF` | white                                  |                                           |
| text           | `#232C21` | forest, darkened                       | 13.68 bg, 14.45 surface, 10.61 stripe       |
| muted          | `#464C3F` | sage, darkened                         | 8.41 bg, 8.88 surface, 6.52 stripe        |
| primary        | `#3D4B3A` | forest `#455441`, deepened             | 8.78 bg, 9.27 surface, 6.81 stripe        |
| secondary      | `#6B3937` | Blossom `#B97D7B`, deepened            | 8.78 bg, 9.27 surface, 6.81 stripe        |
| accent         | `#6E3A3F` | Blossom, deepened, a touch cooler      | 8.50 bg, 8.97 surface, 6.59 stripe        |
| border         | `#D3A19F` | between Berry Good and Blossom         | decorative                                |
| on-primary     | `#FEF8EF` | cream                                  | 8.78 on primary, 8.78 on secondary        |
| court          | `#1E3A30` | cool bottle green, at `--court-tint` 14% | stripe band `#DFDDD4`, tint only        |
| ink            | `#1C2519` | deep forest                            | the welcome band                          |
| ink-glow       | `#33402F` | lighter forest                         | the pool behind the collage               |
| on-dark        | `#FEF8EF` | cream                                  | 14.98 on ink, 10.38 on ink-glow           |
| on-dark-muted  | `#DDD3C9` | Warm Fog                               | 10.72 on ink, 7.43 on ink-glow            |
| accent-on-dark | `#ECC4C3` | Berry Good, exact                      | 9.98 on ink, 6.92 on ink-glow             |
| shadow         | `#060805` | near-black green                       | shadows on the band                       |
| paper          | `#F8F1E7` | warm cream                             | collage stock (art); primary 8.26 on it   |
| grass          | `#606B57` | grey-sage panel, exact                 | collage stripes (art)                     |
| silver | | unchanged from Harbor Regatta | |
| painting-sky | `#ABC7DD` | sampled from the sign-in watercolor | its top edge (every theme) |
| painting-grass | `#96A16A` | sampled from the sign-in watercolor | its bottom edge (every theme) |

Why the shades moved: Warm Fog was the page background at first, but as a mid-tone it laid a
muted pink film over the whole site, so the page is now the references' cream with white cards,
and Warm Fog stays as the dark band's muted text. The pinks come through the rose secondary and
accent, the dusty-rose borders and the berry details on the dark band. Raw Blossom `#B97D7B` and
raw sage `#606B57` are too light to carry text, so they are deepened for text roles. The Schedule's
stripes are deeper than Harbor's (14% instead of 7%); a first try used 20% of a grass green
(`#2E5A30`), which read yellow-olive, so they use a cool bottle green that stays grey-green.

What clashes or needs a decision:

- **Hero haze.** The page top is warm cream and the hero photo's sky is a cool grey-white; the shift
  is slight now that the background is light.
- **Sign-in.** The watercolor's sky is blue. The `painting-*` tokens are sampled from the painting,
  so they stay unchanged; the card itself turns cream, rose and forest. It reads fine, but it is
  the one blue-led view.
- **Welcome band.** Now deep forest. The hero photo's dark navy clothing sits right above it, so
  this is the pairing to judge; Harbor's navy band matched the photo more closely. Inside it, the
  ticket and grass-court scrap pick up rose and sage.
- **Fonts.** The references use a thin, high-contrast serif in caps for titles plus a flowing
  script (for example Bodoni Moda or Italiana in caps with Pinyon Script). Not applied.

## Chambord (current)

The user's palette (2026-12-17), drawn up in the Admin Themes tab: hunter green on Harbor Regatta's
sailcloth and white, a dusty rose and an olive border. It replaced the
first Chambord (Debbie's brief: Chambord red, raspberry pink, chartreuse, Bodoni Moda / Italiana /
Great Vibes), whose fonts are kept as `FIRST_CHAMBORD_FONTS` in `src/themes/fonts.ts`.

Fonts: Harbor Regatta's **Playfair Display**, **Cormorant SC** and **Pinyon Script**, with **EB
Garamond** (400/600, italic 400) as the body since 2026-12-22 (it was Source Sans 3). Section titles
use **Italiana** (`--font-title`, shared by every theme).

```
https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Cormorant+SC:wght@500&family=Pinyon+Script&family=Italiana&display=swap
```

| Role           | Chosen    | On the site | Contrast on the site                                  |
| -------------- | --------- | ----------- | ----------------------------------------------------- |
| bg             | `#F4F1EA` | same        |                                                       |
| surface        | `#FFFFFF` | same        |                                                       |
| text           | `#1E3324` | same        | 11.98 on bg, 13.51 on surface, 9.22 on a stripe       |
| muted          | `#4F5B53` | same        | 6.30 on bg, 7.11 on surface, 4.85 on a stripe         |
| primary        | `#355E3B` | same        | 6.61 on bg; white on it 7.46                          |
| secondary      | `#BB8587` | `#874651`   | 6.15 on bg, 6.94 on surface; white on it 6.94         |
| accent         | `#BB8587` | `#874651`   | 6.15 on bg, 6.94 on surface, 4.73 on a stripe         |
| ornament       | `#BB8587` | same        | decorative only (2.73 on bg, 3.08 on surface)         |
| border         | `#A4A27F` | same        | decorative only (2.31 on bg)                          |
| court / tint   | `#365E3B` | at 18%      | stripes `#D2D7CB`                                     |
| ink / glow     | `#203B26` | / `#355E3B` | the dark band                                         |
| on-dark        |           | `#FFFFFF`   | 12.24 on ink                                          |
| on-dark-muted  |           | `#D2D8D4`   | 8.46 on ink, 5.15 on glow                             |
| band accent    | `#F4F1EA` | same        | 10.86 on ink, 6.61 on glow                            |

**Where the chosen rose fails, and the fix.** `#BB8587` is 2.73:1 on the background, 3.08:1 on white
and 2.10:1 on a stripe, below AA's 4.5:1 for small text. White text on it is 3.08:1 and the dark
text color on it 4.39:1, so it can't be a button fill behind text either. So:

- **Small accent text** (eyebrows, times, labels, "The wedding day", links' underlines, the RSVP
  form's lines and focus rings): `--color-accent` is `#874651`, the same rose darkened, keeping its
  pink (6.15:1 on the background, 4.73:1 on a stripe, its hardest ground).
- **Secondary text and fills** (hovers, outline buttons, the button hover fill behind white text):
  `--color-secondary` is the same `#874651` (white on it 6.94:1).
- **Ornaments** keep the chosen `#BB8587` through `--color-ornament` (list above).

The first pass used `#765455`, which also passed but lost half the rose's saturation and read
grey-brown next to the green: the site felt flat. On 2026-12-17 the user compared that with three
layered variants drawn from their inspiration board (Olive Petal `#A3A380`, Golden Clover `#D7CE93`,
Arctic Daisy `#EFEBCE`, Rose Blush `#D8A48F`, Peach Blossom `#BB8588`) and kept the plain richer rose.
Rejected, for the record: a daisy-cream background (`#F3EFE0`, read as a yellow film), Golden Clover
ornaments (`#A8994F`) and border (`#C9BD7E`), sage stripes (`#8A9A7A` at 35%), olive stripes
(`#A3A380` at 35-50%), blush cards (`#FCF4EF`) and a deeper page (`#F0EDE5`) to lift the cards.

## Comparing themes on the Admin page

The Admin page has a **Themes** tab (`#/admin?tab=themes`) that draws Chambord (the site's
theme), Harbor Regatta and a **Custom** palette side by side on desktop (stacked on phones), each as a small
sample of the site (menu, hero, the dark band, the Schedule's stripes, buttons) in its own colors and
fonts, with swatches, the font names and contrast checks. Nothing there changes the site for guests.

- **Custom colors:** each color square is a color picker.
- **Custom fonts:** a dropdown per role (headings, body, small capitals, script). Each option is drawn
  in its own face with a sample line, and hovering or arrowing onto one shows it on the Custom sample
  before it's picked. The offered fonts are `FONT_OPTIONS` in `src/themes/fonts.ts`; the Worker only
  accepts those.
- **Save selection** stores colors and fonts (`settings.theme_custom`, JSON) so every admin, Debbie
  included, sees the same Custom card. It never applies it to the site. Palettes saved before fonts
  existed keep Center Court's fonts.
- **See it on the site** (Harbor Regatta and Custom) opens the whole site in that theme in a new tab,
  only in that browser: `?theme=harbor`, or `?theme=custom&palette=…` with the current, even unsaved,
  colors and fonts in the URL (`encodePalette`). Nothing is written to the database; the browser
  remembers the preview until the banner's "Back to Chambord" link (`?theme=default`). Anyone with
  such a link sees the same preview in their own browser only.

Custom starts from **Center Court** (above, plus stripes `#3D6A40` at 5% and a deep green band
`#12301F`; fonts Cormorant Garamond, Lato, Cormorant SC, Pinyon Script). Strawberry Matcha was
dropped from the tab at the user's request; it is still previewable with `?theme=matcha`. The presets
live in `src/themes/shared.ts`: keep them in step with the tokens in `src/styles/index.css`.
