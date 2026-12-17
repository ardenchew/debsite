# Theme directions

Five candidate themes for the site, drawn up for the venue: the International Tennis Hall of
Fame (the old Newport Casino) in Newport, Rhode Island, with a Wimbledon, late-summer-into-fall,
Newport-coastal feel. The site uses **Harbor Regatta**. Chambord (Debbie's brief) was the default
briefly on 2026-12-12 before the user set Harbor Regatta back.

To switch themes, change the `--color-*` and `--font-*` values at the top of
`src/styles/index.css` and the Google Fonts `<link>` in `index.html`. Every pairing listed below
was checked against WCAG AA (4.5:1 for normal text). While it exists, the `#/theme` page
(`src/pages/ThemePreview.tsx`) shows them side by side.

To try a theme on the real site without changing it for anyone else, open the site with
`?theme=<name>` (`chambord` or `matcha`): for example `/debsite/?theme=chambord#/home`. It sets
`<html data-theme="chambord">`, whose token overrides live in `src/styles/index.css`, loads that
theme's fonts, and remembers the choice in that browser (`src/theme.ts`). `?theme=default` goes back to the default.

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

### Welcome letter band (rose photo)

The welcome letter sits on a frosted-glass card over a photo of roses (`public/img/welcome-roses-*`,
toned champagne in the file). Between the hero and the band is a thin near-black strip that the
divider (hairline and diamond) sits on: the hero photo's foot fades down into `band-black`, and the
band starts solid `band-black` for 1rem before easing out over the roses by 14rem. The page mutes
the roses (`saturate(0.35)`), lifts them with a `band-tone` veil at 30%, then gives them its hue
with `mix-blend-mode: color` at 75%, so the band reads as the sage `#A3A380`. The photo and card
look the same in every theme, so these tokens are not themed. The card's veil is `band-deep` at
58% (62% at 56rem and below, where the rose can sit behind it), over a 16px backdrop blur.
Contrast is measured on the veil over the brightest pixel of the photo behind the card, from
screenshots: at 1024 wide letter body 4.86, sign-off 5.68; at 375 wide body 5.11, sign-off 5.97.

| Token         | Hex       | Contrast / use                                             |
| ------------- | --------- | ---------------------------------------------------------- |
| band-tone     | `#A3A380` | sage, the tone over the rose photo; never text             |
| band-deep     | `#25261A` | deep olive: the band's base and the card veil              |
| band-black    | `#0B0C0A` | the near-black strip the divider sits on                   |
| sepia         | `#2B2018` | the polaroids' film only                                   |
| champagne     | `#F6EAD4` | hairlines, crest, diamond; the photos' film warmth        |
| on-photo      | `#FBF6EC` | sign-off and crest letters; 5.6 or better on the card      |
| on-photo-muted| `#EFE4D0` | letter body; 4.8 or better on the card                     |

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
| silver, painting-sky, painting-grass | | unchanged from Harbor Regatta | |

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

## Chambord (preview: `?theme=chambord`)

Debbie's brief: "hunter green and white stripes, chartreuse, chambord red and pink", and a slightly
more girly vibe than Strawberry Matcha. At the user's request the page and cards now use Harbor
Regatta's sailcloth `#F4F1EA` and white `#FFFFFF` (it started with a white page and blush cards); the pink lives in blush cards, pink borders and a raspberry accent; Chambord red is the
secondary (headings' ampersand, outline buttons, event rules); chartreuse shows on the dark band (the
sign-off) and the collage's grass-court scrap, never as text on a light ground (it fails there). It
fonts load only while it's on (`THEME_FONTS` in `src/themes/fonts.ts`).

| Role           | Hex       | Notes                                   | Contrast                                  |
| -------------- | --------- | --------------------------------------- | ----------------------------------------- |
| bg             | `#F4F1EA` | sailcloth, as Harbor Regatta            |                                           |
| surface        | `#FFFFFF` | white cards, as Harbor Regatta          |                                           |
| text           | `#1E3324` | deep hunter                             | 11.98 on bg, 13.51 on surface, 9.22 stripe |
| muted          | `#4F5B53` | green-grey                              | 6.30 on bg, 4.85 on stripe                |
| primary        | `#355E3B` | hunter green                            | 6.61 on bg; white on it 7.46              |
| secondary      | `#7A1F3D` | Chambord red                            | 8.90 on bg, 6.85 on stripe                |
| accent         | `#9E3560` | raspberry pink (small text, rules)      | 5.94 on bg, 4.57 on stripe                |
| border         | `#F2BFCD` | pink, decorative only                   |                                           |
| court / tint   | `#355E3B` at 18% | stripes `#D2D7CB` over sailcloth (22% failed accent: 4.29) |              |
| ink / ink-glow | `#1F3B26` / `#355E3B` | the welcome band            |                                           |
| on-dark        | `#FFFFFF` |                                         | 12.27 on ink, 7.46 on glow                |
| on-dark-muted  | `#F4C2D0` | pink                                    | 7.87 on ink, 4.79 on glow                 |
| accent-on-dark | `#C8D64F` | chartreuse                              | 7.70 on ink, 4.68 on glow                 |
| grass (art)    | `#C8D64F` | chartreuse court scrap in the collage   |                                           |

Fonts: **Bodoni Moda** (display: a high-contrast Didone, more fashion-invitation than Playfair),
**Source Sans 3** (body, unchanged), **Italiana** (accent: airy thin capitals) and **Great Vibes**
(script: rounder and looser than Pinyon Script).
`https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..500&family=Italiana&family=Great+Vibes&display=swap`

Clashes to judge: the hunter band under the photo replaces navy (as in Matcha); hunter tints over a
pink page turned grey in testing.

## Comparing themes on the Admin page

The Admin page has a **Themes** tab (`#/admin?tab=themes`) that draws Harbor Regatta (the site's
theme), Chambord and a **Custom** palette side by side on desktop (stacked on phones), each as a small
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
- **See it on the site** (Chambord and Custom) opens the whole site in that theme in a new tab,
  only in that browser: `?theme=chambord`, or `?theme=custom&palette=…` with the current, even unsaved,
  colors and fonts in the URL (`encodePalette`). Nothing is written to the database; the browser
  remembers the preview until the banner's "Back to Harbor Regatta" link (`?theme=default`). Anyone with
  such a link sees the same preview in their own browser only.

Custom starts from **Center Court** (above, plus stripes `#3D6A40` at 5% and a deep green band
`#12301F`; fonts Cormorant Garamond, Lato, Cormorant SC, Pinyon Script). Strawberry Matcha was
dropped from the tab at the user's request; it is still previewable with `?theme=matcha`. The presets
live in `src/themes/shared.ts`: keep them in step with the tokens in `src/styles/index.css`.
