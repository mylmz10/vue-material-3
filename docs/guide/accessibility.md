# Accessibility

The components use native elements and ARIA patterns where they apply. Your application still supplies accessible names, form labels, and a sensible focus order.

## Focus ring

Every control shows a 3px ring during keyboard use. Its color is the theme's `secondary` color. Set `--md-focus-ring-color` on any ancestor to change it:

```css
.checkout {
  --md-focus-ring-color: #b3261e;
}
```

Keep at least 3:1 contrast between the ring and the surface behind it. The search field shows its text cursor instead of a ring.

## Right-to-left languages

Set the direction on the document or on any ancestor. No option is needed on the components.

```html
<html dir="rtl" lang="ar"></html>
```

Layout, icons that point in a direction, and arrow keys then follow the reading direction. Times keep their hour-then-minute order.

## High contrast

In Windows contrast themes (`forced-colors: active`), selected, checked, and disabled states use system colors and borders instead of background tints. The rules are part of `vue-material-3/style.css`.

## Translate built-in texts

Built-in names are props. Examples are `clear-label` on autocomplete, `close-label` on snackbar, `search-label` and `trailing-label` on search, and `aria-label` on navigation. Date and time pickers take a [`labels` object](/components/date-picker#translate-the-texts).

## Related documentation

- [Theming](/guide/theming)
- [Browser and Package Checks](/testing/browser)
