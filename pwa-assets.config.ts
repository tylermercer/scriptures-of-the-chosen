import {
  defineConfig,
  minimal2023Preset as preset,
} from '@vite-pwa/assets-generator/config';

// Matches the logo's tile color so padded icons blend into it.
const background = '#000000';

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
    maskable: {
      ...preset.maskable,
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
