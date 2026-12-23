---
name: dakauri-creative-3d
description: Design and verify DAKAURI public web scenes, graphic hierarchy and interactive 3D program cards. Use REA to compare a requested PeachWeb interaction with the local prototype or build. Exclude CMS operations and unrelated backend work.
---

# DAKAURI public creative direction

Start at the repository root. Read AGENTS.md and documents/templates/AGENT-GUIDE.md. Use documents/architecture/02-design-system-motion-3d.md, dakauri-colors.html and dakauri-3d.html together. The SVG is a historical composition study.

## Reconstruct a reference interaction

- For a design or clone request, use the installed reverse-engineer-anything skill and REA on the public https://peachweb.io/ experience. Compare composition, perspective and behavior. Build DAKAURI assets and copy from the SRS and authorized project material.
- Use an isolated browser profile. Select the exact page using REA list-browser-targets and its origin filter. Capture with capture-web-screenshot. For file previews, scope access to the exact file. Use the installed REA CLI if the connector is unavailable.
- Move, scroll or tap through normal browser controls between captures. Record viewport, input, scroll position, settled state, evidence ID and limitations. Sample an intermediate frame and a reverse scroll. Compare the local implementation at the same size and equivalent content position.
- Distinguish a measured interaction from a creative addition. A staggered arrangement alone does not establish pointer tilt. Use earlier observations with their dates if a new capture fails. Do not infer private systems or import external bundles, logos, models or site text.

## Build and check

- Use frontend-design and visual-hierarchy for screen composition. Use graphic-designer for an editable graphic when applicable. Keep one dominant object, legible Indonesian copy and a distinct focal object for each eligible program. Review both full size and 360 px.
- For Blender studies, keep editable geometry. Check silhouette, lighting, reflection and angle continuity. Record which views use pre-rendered images. Keep the no-motion path navigable.
- Retain the user's current scope. A design prototype belongs in documents. Production uses the existing Next.js client boundary, one progressive scene and server-selected content. Follow Architecture 02 and the release register.
- Exercise pointer tilt and reset, touch scroll and tap, keyboard activation, Escape and focus return, pause, reduced motion, no script, missing media and responsive widths. Report untested conditions separately.
