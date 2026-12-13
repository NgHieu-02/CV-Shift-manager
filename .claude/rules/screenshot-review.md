# Screenshot review after big changes (project rule 1 — must follow)

After any large change (new page or section, layout or style change, responsive work, new role view):

1. Run `npm run screenshot`.
2. Open the images in `screenshots/`, both `*-desktop.png` (1600px) and `*-mobile.png` (390px).
3. Compare them with the reference design **`webtest2.jpeg`**: layout, colors, spacing, typography,
   shift-block style.
4. Fix the differences before you call the work done.
5. Tell the user what you compared and what you fixed.

`webtest1.jpeg` was the first design. It is no longer the target.

## How the screenshot tool works

- `tools/screenshot.sh` builds the app, starts `vite preview` on port 4179 and shoots with headless
  Google Chrome. Override the browser with `CHROME=...` and the port with `PORT=...`.
- It signs in through `tools/shot-login.html`, copied to `dist/__login.html` (never into `src/`), as a
  demo account: `a1` 管理者, `a2` マネージャー, `a3` スタッフ, `none` logged out.
- It shoots the login page, every admin page and the スタッフ views, plus dark-theme shots (`dark-*`)
  and English and Vietnamese shots (`en-*`, `vi-*`). Each SHOTS entry is
  `name|account|route|lang|theme`: `lang` defaults to `ja`, `theme` to `light`. **Add every new page
  or role view to the `SHOTS` list** in the script.
- Headless Chrome cannot make a window narrower than about 500px, so phones are emulated with a 390px
  same-origin iframe: `tools/mobile-frame.html`, copied to `dist/__mobile.html`. Do not point it at a
  `file://` parent page: headless Chrome freezes a cross-origin iframe and the shot comes out blank.
- Sections below the fold are hidden until scrolled (scroll reveal). An empty area at the bottom of a
  shot is expected, not a bug.
