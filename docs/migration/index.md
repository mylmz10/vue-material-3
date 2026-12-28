# Migration Notes

Use this checklist when upgrading the package. The project is pre-1.0, so review the release's changelog before updating. These are current compatibility requirements, not a version-specific breaking-change history.

## Runtime and assets

- Use Vue `^3.5.0`; components use Vue 3.5 APIs.
- Import `vue-material-3/style.css` once. Component imports do not load CSS.
- The package now ships ES modules per component. `dayjs` is a regular dependency and is no longer copied into the ES build. The UMD file path is unchanged.
- TypeScript declarations are included. A project that declared `vue-material-3` as an untyped module can remove that declaration.
- Load Roboto and Material Symbols Outlined, or self-host equivalent fonts. FABs no longer use the legacy Material Icons font.

See [Installation](/guide/installation) for setup examples.

## Models and forms

Use `v-model` for reactive parent-owned state. Text fields and selects retain legacy `value` support with different semantics: text-field `value` remains reactive when no model is supplied, while select `value` supplies the initial selection and reset baseline.

For range sliders, the model is `{ valueStart, valueEnd }`. Standalone date/time picker visibility is a separate `v-model:open`. Navigation drawers accept `v-model`; `:opened` with `@change` still works.

Navigation bars, navigation rails, segmented button sets, and tabs now select by `value` when an item has one. Items without `value` still use their index. If your items already carried a `value` for your own use, the model now holds that value instead of the index.

`MdIconButton` now defaults to `type="button"`, like the other buttons. Set `type="submit"` on icon buttons that submit a form.

`MdList` no longer stops at 280px. Set `max-height` on lists that relied on that limit to scroll.

`MdCard` no longer adds an 8px margin on its left and right. Use `gap` on the parent to space cards, and remove any `margin: 0` you added to cancel it.

Selects now follow `--md-sys-density-scale` like text fields. They stayed 56px tall before.

Components now use version 34 of the Material tokens. Text and icons on primary, secondary, tertiary, and error containers are lighter in the light theme, for example `--md-sys-color-on-primary-container` is `#4f378b` instead of `#21005d`. Focused and pressed state layers are slightly fainter, and focused outlined fields draw a 3px outline instead of 2px. Set the same custom properties to keep the old colors.

`MdNavigationBar` is now a `<nav>` landmark named “Primary navigation”. Set `aria-label` to translate it, and remove a `<nav>` that you placed around it.

Dialogs, FABs, date pickers, and navigation bars no longer add a primary tint over their container color. Every control now shows the same [focus ring](/guide/accessibility#focus-ring) during keyboard use.

Check the relevant component's API before changing existing bindings. Preserve accessible names and form labels when updating templates.

## Verify the upgrade

Exercise the states your application uses: disabled and readonly fields, validation, keyboard navigation, modal dismissal, and both color schemes. For changes to this repository, follow [Browser and Package Checks](/testing/browser).

## Related documentation

- [Components](/components/)
- [API Reference](/api/)
- [Theming](/guide/theming)
- [Storybook](https://mylmz10.github.io/vue-material-3/storybook/)
