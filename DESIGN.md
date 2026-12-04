# Design

How the site looks, and why. Coding agents read this before changing the design (see AGENTS.md), so keep it current. The tokens it names are in `src/styles/theme.css` and `src/styles/colorSchemes.scss`.

## Character

A quiet reading companion for scripture. The look is dark first, with a teal accent and classical uppercase serif headings over a plain sans-serif body, so the passages themselves carry the page. It should feel calm and reverent rather than busy or app-like.

## Color

- **Themes:** the palette in `theme.css` is the dark theme. `colorSchemes.scss` defines the light theme by flipping the gray ramp under the same names, so `--gray-950` is always the page background and `--gray-50` always the body text. The system setting picks the theme unless the nav's toggle sets `data-theme` on `<html>`.
- **Neutrals:** `--gray-950` for the page and header, `--gray-850` for cards (darkening to `--gray-800` on hover), `--gray-500` for quiet labels (`u-slub`). `--text-strong` is for text that's white in the dark theme but sits on a gray surface.
- **Accent:** the teal `--primary-*` scale. Links are `--primary-400` (`--primary-500` on hover), headings `--primary-500`, and buttons fill with `--primary-700` (`--primary-800` on hover) under white text. Teals at 600 and up are the same in both themes; the lighter ones are darkened in the light theme so they read as text.
- Never hard-code a color that doesn't come from these scales. `u-error` is the one exception, for error messages.

## Type

- **Headings:** `h1` and `h2` are EB Garamond (`--heading`), uppercase, weight 400. `h1` uses `fitHeading` (`src/utils`) so long book names shrink to fit narrow screens. `h3` and smaller are Inter at weight 500.
- **Body and UI:** Inter (`--body`, and `--accent` for buttons and the nav).
- **Quotations:** blockquotes use the Georgia stack (`--quote`) with a 2px `--primary-800` rule on the leading edge.
- **Sizes:** the fluid Utopia scale (`--step--2` to `--step-5`), each with a matching line height (`--lh-*`).

## Space and layout

- **Space:** the fluid Utopia space scale (`--space-3xs` to `--space-4xl`) and its pairs (`--space-s-m` and so on).
- **Columns:** `u-guttered` centers content in a 60ch column with `--space-m` padding; `u-guttered-lg` is 90ch, for wider pages.
- **Layout classes** start with `l-` (`l-switcher`, `l-sidebar`; `l-stack` overlays its children in one grid cell) and utilities with `u-`. Reuse them before writing new CSS.

## Components

- **Buttons** are square, filled teal labels with white text. Cards (such as `BookCard`) have softly rounded corners (`0.4em`) and change background on hover; dialogs and floating panels use a soft drop shadow (`--shadow-color`).
- **Passages** (`Passage`, `DynamicPassage`) are blockquotes with a small attribution line in `--step--1`. The translation switcher swaps their text in place.
- **Navigation:** a header bar in the page color, with the theme toggle; `NextAndPrevLinks` at the bottom of season and episode pages; a `Footer` on every page.
- **Open Graph images** (`src/pages/og-images/_og-utils/OgImage.astro`): 1200×630, in the dark theme (`--gray-950` background), since an image can't follow the reader's theme and dark is the site's own. Other pages show the SC wordmark above a hairline at the top, and the page's title (uppercase EB Garamond in `--primary-400`, smaller the longer it is) and description (Inter, `--gray-100`, at most two lines) at the bottom. The home page's shows the large SC monogram beside the site's name and tagline instead. *The Chosen* is set in italics.
