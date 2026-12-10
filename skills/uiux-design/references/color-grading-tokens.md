# OKLCH Color Grading, Vibrancy & Adaptive Tokens

Perceptually uniform color tokens across Light, Dark, and Increased Contrast appearances, aligned with Apple HIG semantic color and vibrancy hierarchy.

## 1. Why OKLCH Replaces HEX and HSL
In HSL, equal lightness values look wildly uneven across hues. **OKLCH** (`oklch(L C H)`) models human vision directly:
- **`L` (Lightness `0`–`1`)**: Equal `L` = equal perceived brightness across every hue.
- **`C` (Chroma `0`–`0.37`)**: Vividness (keep chrome/neutrals calm at `C: 0.004–0.02` so content & Liquid Glass tinting lead).
- **`H` (Hue `0`–`360`)**: Perceptual color wheel angle.

## 2. Semantic Tokens: Light, Dark & Increased Contrast
Define **Vibrancy label tiers** (`primary`, `secondary`, `tertiary`) and supply explicit **Light**, **Dark**, and **Increased Contrast** variants (on Apple native platforms, prefer system semantic colors like `Color.primary`, `.secondary`, `Color(.systemBackground)`, `Color(.secondarySystemGroupedBackground)`):
```css
:root {
  color-scheme: light; /* Syncs native browser scrollbars, inputs & datepickers */
  /* Light — Restrained neutral chrome */
  --bg-page: oklch(0.985 0.004 250);
  --bg-card: oklch(1 0 0);
  --bg-subtle: oklch(0.955 0.008 250);
  --border-subtle: oklch(0.89 0.01 250);

  /* Vibrancy / Label Hierarchy */
  --label-primary: oklch(0.18 0.012 250);
  --label-secondary: oklch(0.44 0.014 250);
  --label-tertiary: oklch(0.56 0.012 250);

  --accent: oklch(0.56 0.21 258);
  --accent-hover: oklch(from var(--accent) calc(l - 0.07) c h);
  --accent-soft: oklch(from var(--accent) 0.94 calc(c * 0.22) h);
  --status-success: oklch(0.60 0.17 152);
  --status-warning: oklch(0.73 0.16 75);
  --status-error: oklch(0.56 0.22 25);
}

[data-theme="dark"] {
  color-scheme: dark; /* Styles native browser chrome; pair with semantic dark tokens */
  /* Dark — Elevated surface lightness steps */
  --bg-page: oklch(0.15 0.014 255);
  --bg-card: oklch(0.20 0.016 255);
  --bg-subtle: oklch(0.25 0.018 255);
  --border-subtle: oklch(0.33 0.02 255);

  --label-primary: oklch(0.96 0.006 250);
  --label-secondary: oklch(0.76 0.012 250);
  --label-tertiary: oklch(0.62 0.012 250);

  --accent: oklch(0.70 0.18 258);
  --accent-hover: oklch(from var(--accent) calc(l + 0.06) c h);
  --accent-soft: oklch(from var(--accent) 0.28 calc(c * 0.45) h);
}

@media (prefers-contrast: more) {
  :root { --border-subtle: oklch(0.45 0.01 250); --label-secondary: oklch(0.28 0.01 250); }
  [data-theme="dark"] { --border-subtle: oklch(0.72 0.01 250); --label-secondary: oklch(0.88 0.01 250); }
}
```

## 3. Platform-Aware Appearance & Contrast Rules
1. **Restrained Chrome**: Keep toolbars, nav bars, and sidebars neutral so accents stay meaningful and translucent glass naturally samples underlying content.
2. **Dark Surfaces (Platform-Aware)**: On **Web**, tinted darks (`L: 0.13–0.17`) reduce white-on-black halation; on **Apple OLED / iOS Dark Mode**, respect system `systemBackground` (`#000000` base) paired with elevated grouped surfaces (`secondarySystemBackground`) for native parity.
3. **Elevation Through Lightness**: In dark mode, step surface `L` upward (`page → card → popover`) plus 1px hairline borders rather than relying on heavy drop shadows.
4. **Luminous Gradients**: Interpolate gradients in OKLCH (`linear-gradient(in oklch, ...)`) to avoid muddy gray midpoints.
5. **Contrast & Colorblind Safety**: Body text ≥ **4.5:1** (aim ≥ **7:1** under Increased Contrast), large text & UI borders/icons ≥ **3:1**. Never convey status by color alone—always pair with an icon or text label.
