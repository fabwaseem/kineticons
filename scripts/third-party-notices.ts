/**
 * Writes the third-party licence notices. Most outline shapes come from Lucide (scripts/source/shapes.json, ISC licence),
 * and some of those came to Lucide from Feather (MIT licence). Both notices must travel with every copy, so this script:
 *
 *   - appends them to LICENSE at the root, in every package and in the VS Code extension
 *   - writes THIRD_PARTY_NOTICES.md (the notices plus which Kineticons icons come from which Lucide icon) at the root and
 *     into every package
 *
 *   pnpm notices      run it again after importing icons
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const shapes = JSON.parse(readFileSync(join(ROOT, "scripts", "source", "shapes.json"), "utf8")) as Record<string, unknown>;

const KINETICONS_MIT = `MIT License

Copyright (c) 2026 Waseem Anjum and Kineticons contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

/** Lucide's LICENSE, verbatim (https://github.com/lucide-icons/lucide/blob/main/LICENSE). */
const LUCIDE_LICENSE = `ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

const LICENSE_TEXT = `${KINETICONS_MIT}
================================================================================
Third-party notices
================================================================================

Many Kineticons icons are adapted from Lucide (https://lucide.dev,
https://github.com/lucide-icons/lucide). Some of those Lucide icons are in turn
derived from Feather (https://github.com/feathericons/feather). Those icons
remain under the licences below. THIRD_PARTY_NOTICES.md lists which Kineticons
icons are adapted from which Lucide icon.

--------------------------------------------------------------------------------
Lucide
--------------------------------------------------------------------------------

${LUCIDE_LICENSE}`;

/** Every [source, ours, ...] entry in the import lists whose source is a Lucide shape. */
function lucideIcons(): [ours: string, source: string][] {
  const files = [
    join(ROOT, "scripts", "import-icons.ts"),
    ...readdirSync(join(ROOT, "scripts", "motions")).map((f) => join(ROOT, "scripts", "motions", f)),
  ];
  const found = new Map<string, string>();
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(/^\s*\["([A-Za-z0-9]+)",\s*"([a-z0-9-]+)",\s*"[^"]+"/gm)) {
      if (shapes[m[1]]) found.set(m[2], m[1]);
    }
  }
  return [...found].sort(([a], [b]) => a.localeCompare(b));
}

const kebab = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])([0-9])/g, "$1-$2")
    .toLowerCase();

const icons = lucideIcons();
const notices = `# Third-party notices

Kineticons is MIT licensed (see [LICENSE](LICENSE)). It also contains work from these projects, which stays under their own
licences:

- **Lucide** (ISC licence), https://lucide.dev. ${icons.length} Kineticons icons are adapted from Lucide icons: their shapes
  were redrawn into Kineticons' outline, duotone and filled styles and given motion. They are listed below.
- **Feather** (MIT licence), https://github.com/feathericons/feather. Some of those Lucide icons are derived from Feather;
  Lucide's licence below lists them.

The full licence texts are below and at the end of [LICENSE](LICENSE). Keep them with any copy of these icons.

## Lucide licence

\`\`\`text
${LUCIDE_LICENSE}\`\`\`

## Icons adapted from Lucide

| Kineticons icon | Lucide icon |
| --- | --- |
${icons.map(([ours, source]) => `| \`${ours}\` | \`${kebab(source)}\` |`).join("\n")}
`;

const PACKAGES = readdirSync(join(ROOT, "packages")).map((p) => join(ROOT, "packages", p));
for (const dir of [ROOT, ...PACKAGES, join(ROOT, "extensions", "vscode")]) {
  writeFileSync(join(dir, "LICENSE"), LICENSE_TEXT);
}
for (const dir of [ROOT, ...PACKAGES]) {
  writeFileSync(join(dir, "THIRD_PARTY_NOTICES.md"), notices);
}
console.log(`notices: ${icons.length} icons adapted from Lucide; LICENSE and THIRD_PARTY_NOTICES.md written`);
