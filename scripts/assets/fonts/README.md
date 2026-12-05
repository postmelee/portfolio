# Social card font

Noto Sans KR variable font, SIL Open Font License 1.1 (see OFL.txt).

- Source: https://github.com/google/fonts/tree/4662aa00aa3cbe69de11428b65ead922c2ab9683/ofl/notosanskr
- File: `NotoSansKR[wght].ttf`, stored locally as `NotoSansKR.ttf`
- SHA-256: `194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252`

The existing main SVG declares Noto Sans KR. Pinning this font and outlining it
before rasterization preserves that declared family without host font fallback.
The font stays in the build sources; Vite does not ship it to the website.
There are no network requests for fonts during a build.
