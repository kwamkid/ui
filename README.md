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
