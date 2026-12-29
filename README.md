# @kwamkid/ui

Shared React UI components for kwamkid projects. Published to **GitHub Packages**.

Currently ships:

- **`<ImageCropper>`** — Instagram-style image cropper. Fixed-shape frame; the
  image drags + zooms inside it. Aspect presets (full / 1:1 / 4:5 / 9:16 / 16:9
  / 1.91:1), smartcrop auto-seeds the salient region, re-edit from the original.
- **`<CroppedImage>`** — displays a cropped result with hover edit/remove icons.

Both are token-agnostic: they default to common CSS vars with literal fallbacks,
and accept a `theme` prop to override colors/radius per instance.

## Install (consumer projects)

GitHub Packages needs a one-time auth setup. In the consuming project add an
`.npmrc`:

```
@kwamkid:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

`GITHUB_TOKEN` = a GitHub Personal Access Token (classic) with `read:packages`
scope, exported in your shell / CI env. Then:

```sh
pnpm add @kwamkid/ui react-easy-crop smartcrop lucide-react
```

(react / react-dom / react-easy-crop / smartcrop / lucide-react are **peer
deps** — install them in the consuming app.)

## Usage

```tsx
import { ImageCropper, CroppedImage } from "@kwamkid/ui";

<ImageCropper
  src={objectUrl}
  onConfirm={(blob, cropState) => { /* upload blob; keep cropState for re-edit */ }}
  onCancel={() => {}}
  // optional: match your app's brand
  theme={{ accent: "#E2542F", inverse: "#211E18" }}
/>
```

## Develop / publish (this repo)

```sh
pnpm install
pnpm typecheck
pnpm build          # → dist/index.js + dist/index.d.ts

# bump version, then:
pnpm publish        # needs ~/.npmrc with a GitHub PAT that has write:packages
```

Publishing requires `~/.npmrc` (or env) with a GitHub PAT that has
`write:packages`. Bump `version` in package.json before each publish.

---

## Motion layer — `@kwamkid/ui/motion` (0.2.0)

One motion system for every kwamkid/aoo app: calm, app-like, reduced-motion aware.
Rules and when-to-use-what: `aoo-techstack/ui/MOTION.md`.

```tsx
// root layout, once
import "@kwamkid/ui/motion.css";
<body className="m-app">            {/* native-feeling taps everywhere */}
```

| Import | Needs (optional peer) | Gives |
|---|---|---|
| `@kwamkid/ui/motion` | — | press: `Pressable` / `PRESSABLE_CLASS` · controls: `Switch`, `SwitchRow`, `Checkbox`, `RadioGroup`, `SegmentedControl`, `AccordionItem`, `Progress`, `Spinner`, `CountBadge` · feedback: `CountUp`, `ProgressRing`, `SwipeConfirm`, `SuccessCheck`, `successCheck()`, `confetti()`, `useShake`, `useReplay` (+ `.m-bell` `.m-pulse` `.m-pop-in`) · layout: `Reveal`, `Collapse`, `FadeSwap`, `Skeleton`, `PageTransition`, `navigateWithTransition`, `TabIndicator` · utils: `haptic`, `usePrefersReducedMotion`, `setMotionPreference`, `motionMs/Ease/Distance`, `NAV_FORWARD/NAV_BACK` |
| `@kwamkid/ui/motion/overlay` | `@base-ui/react` | `Popover`, `Menu`, `Tooltip` + `TooltipProvider`, `SideDrawer` |
| `@kwamkid/ui/motion/sheet` | `@base-ui/react` | `Sheet` — bottom sheet on phones (swipe down, keyboard + safe-area aware), centred dialog from 640px |
| `@kwamkid/ui/motion/list` | `motion` | `MotionProvider`, `AnimatedList` — rows enter / collapse out / reflow |
| `@kwamkid/ui/motion/toast` | `sonner` | `Toaster`, `toast` |
| `@kwamkid/ui/motion/number` | `@number-flow/react` | `NumberTicker`, `MoneyTicker` (th-TH) |

Theme: override the `--m-*` variables (colours, durations) in the app's globals — never per page.
Demo: `pnpm demo`, then serve `demo/` (e.g. `python3 -m http.server 4799 -d demo`) and open `/index.html`.
