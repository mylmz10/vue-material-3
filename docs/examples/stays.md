# Stays

A place to browse and reserve holiday homes, with category tabs, a card grid, filters, and a booking sheet.

<script setup>
import ExampleFrame from '../.vitepress/theme/ExampleFrame.vue';
</script>

<ExampleFrame src="/examples/stays-preview" title="Stays example" />

## Layout

| Window width    | Navigation             | Results                      | Filters and details |
| --------------- | ---------------------- | ---------------------------- | ------------------- |
| Below 600px     | Navigation bar         | One column                   | Bottom sheet        |
| 600px to 839px  | Buttons in the header  | As many columns as fit       | Side sheet          |
| 840px and wider | Name and header buttons | As many columns as fit      | Side sheet          |

Each card has one main button that covers it, with the wishlist button beside it, so no control is nested inside another. Prices follow the dates you choose. Without dates, totals are for five nights.

## Components used

[Search](/components/search), [Tabs](/components/tabs), [Card](/components/card), [Carousel](/components/carousel), [Date Picker](/components/date-picker), [Select](/components/select), [Slider](/components/slider), [Checkbox](/components/checkbox), [Switch](/components/switch), [Bottom Sheet](/components/bottom-sheet), [Side Sheet](/components/side-sheet), [Button](/components/button), [Icon Button](/components/icon-button), [List](/components/list), [Divider](/components/divider), [Navigation](/components/navigation), and [Snackbar](/components/snackbar).

## Source

Load the [package styles and fonts](/guide/installation) once in your application, then add these files. Colors come from `staysTheme.css`, which sets only Material color roles for light and dark. Set `body { margin: 0 }` so the layout fills the window. The pictures are drawn in `staysListings.js`; replace them with your own photo URLs.

::: code-group

<<< ./Stays.vue

<<< ./staysListings.js

<<< ./staysTheme.css

:::
