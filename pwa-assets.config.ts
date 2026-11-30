import {
  defineConfig,
  minimal2023Preset as preset,
} from '@vite-pwa/assets-generator/config';

// The dark theme's page background (--gray-950), which is also the logo's tile color, so padded
// icons blend into it.
const background = '#1a1a1a';

export default defineConfig({
  headLinkOptions: {
    preset: '2023',
  },
  preset: {
    ...preset,
    // The logo is already a full tile, so don't shrink it.
    transparent: {
      ...preset.transparent,
      padding: 0,
    },
    // Android launchers show only the middle two thirds of a maskable icon (72 of its 108dp) before
    // masking it, so pad the letters to about 60% of that visible area's width.
    maskable: {
      ...preset.maskable,
      padding: 0.55,
      resizeOptions: {
        ...preset.maskable.resizeOptions,
        background,
      },
    },
    apple: {
      ...preset.apple,
      resizeOptions: {
        ...preset.apple.resizeOptions,
        background,
      },
    },
  },
  images: ['public/logo.svg'],
});
