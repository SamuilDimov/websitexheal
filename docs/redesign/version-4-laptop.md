# Version 4 professional hero laptop

Imported the matched model, screen and transparent poster from
`SamuilDimov/websitexheal@f11d06bd95e6dbde28671e3d94b17f99d462d32d`.

## Assets

- `public/models/laptop.glb`: 3,777,320 bytes, 39,510 triangles, 42 primitives,
  40 materials and 17 embedded images. No required glTF extensions.
- `public/images/professionals/screen-*.webp`: the four screens the hero cycles
  through (Analytics, Appointments, Client record, Patient dashboard), each
  2560 × 1655 to match the panel ratio (1.547). Capture them from Provider
  Workspace at a 1728 × 1117 viewport with a device scale factor of 2, which is
  the panel's native 3456 × 2234, then downscale.
- `public/images/professionals/laptop-poster.webp`: 1608 × 1239, transparent
  poster showing the Analytics screen. Blender and the source mesh were not
  available for the October 2026 refresh, so it was captured from the live
  canvas instead: the cycle paused on Analytics, every other element hidden and
  the page background made transparent, at a device scale factor of 3. The
  frame is the whole 1.3:1 canvas box, so it lines up with the model.
- Responsive variants and `src/data/responsive-images.json` are regenerated with
  `npm run images:generate`; everything in `public/images/professionals/` is
  picked up automatically.
- Responsive variants and `src/data/responsive-images.json` are regenerated with
  `npm run images:generate` whenever the source images change.

The model preserves the `Lid` node and `Display` material expected by
`DeviceModel.tsx`. Body maps use the first UV layer; the display uses a separate
planar TEXCOORD_0 so the runtime screenshot is correctly oriented.

## Rebuilding

The source mesh is `macbook pro M3 16 inch 2024` by jackbaeten (CC-BY-4.0).
Keep the attribution under Website asset credits in
`src/app/[locale]/terms-conditions/page.tsx`. The source file must be available
locally; it is not embedded in the export script.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background \
  --python scripts/hero-laptop-mac.blend.py -- \
  --source ~/Downloads/macbook_pro_m3_16_inch_2024.glb \
  --keep-source-materials --tri-cap 1500 --bare-screen \
  --export-glb public/models/laptop.glb
```

For a new screen, render a matching still using the same source-materials flag
and the script's resting pose (pitch 7°, yaw −4°, lid 5°, aspect 1.3, fill 0.79).
Convert the still to transparent WebP, then regenerate responsive variants.
Use AUTO texture export: the upstream pipeline documents a Blender 4.2 failure
when exporting WEBP textures to extensionless temporary files.

## Runtime

Version 4 retains its existing DeviceCanvas loading and fallback behavior:
desktop enhancement, static mobile/reduced-motion/Save-Data poster, preparation
timeout and WebGL failure fallback. The model's increased download and material
count make these fallbacks important. The hero screen is an overview; ProStack
provides the separate larger workspace screenshot for inspection.

Validation on the production export: desktop model reaches its settled pose;
mobile, reduced-motion and JavaScript-disabled views load responsive posters;
an aborted model request falls back to the poster. No page errors in these
Chromium checks. Production build and TypeScript completed successfully.
