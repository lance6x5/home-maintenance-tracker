# Third-party notices

Hearthkeep is © 2026 Silverlight DevTech. All rights reserved. It ships the following third-party files.

## Fonts

The fonts are self-hosted in `public/fonts/` (Latin subset, WOFF2), taken unmodified from the
`@fontsource/petrona` and `@fontsource/hanken-grotesk` packages, version 5.3.1. No font is loaded
from the internet at run time.

| File | Family, weight | SHA-256 | Licence |
|---|---|---|---|
| `public/fonts/petrona-latin-600-normal.woff2` | Petrona 600 | `3a97ae8b0aa6969aae0b3b9e78503ae0fa88b950bdb1ed5cc2329073eecae344` | SIL Open Font License 1.1 |
| `public/fonts/hanken-grotesk-latin-400-normal.woff2` | Hanken Grotesk 400 | `787b3fdd0b7e6d59ae7ce14ce7a41d1a44616584b4c919b527da951972d5d87d` | SIL Open Font License 1.1 |
| `public/fonts/hanken-grotesk-latin-600-normal.woff2` | Hanken Grotesk 600 | `58f23b7ae3e13b21a4dca4c05360be87b3531d60fc1cbff89732cac8fb3019ae` | SIL Open Font License 1.1 |

- **Petrona**: Copyright 2019 The Petrona Project Authors (https://github.com/RingoSeeber/Petrona).
- **Hanken Grotesk**: Copyright 2021 The Hanken Grotesk Project Authors (https://github.com/marcologous/hanken-grotesk).

Both are licensed under the SIL Open Font License, Version 1.1 (https://openfontlicense.org). The
fonts may be used, bundled and redistributed with software, but may not be sold on their own.

## Code dependencies

React and React DOM (MIT) are bundled into the built app. The build and test tools (Vite,
vite-plugin-pwa / Workbox, Vitest) are development dependencies and keep their own licences.
