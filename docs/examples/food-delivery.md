# Food Delivery

A restaurant finder with delivery and pickup, a filter panel that docks on large screens, and a cart.

<script setup>
import ExampleFrame from '../.vitepress/theme/ExampleFrame.vue';
</script>

<ExampleFrame src="/examples/food-delivery-preview" title="Food delivery example" />

## Layout

| Window width    | Filters                   | Stores                 | Menu and cart |
| --------------- | ------------------------- | ---------------------- | ------------- |
| Below 600px     | Bottom sheet              | One column             | Bottom sheet  |
| 600px to 839px  | Side sheet                | As many columns as fit | Side sheet    |
| 840px and wider | Panel beside the results  | As many columns as fit | Side sheet    |

The filter controls are written once and move between the page and the sheet. A cart holds dishes from one store; adding a dish from another store starts a new cart, and the menu offers an undo. Choosing pickup removes the delivery fee.

## Components used

[Segmented Button](/components/segmented-button), [Button](/components/button), [Menu](/components/menu), [Search](/components/search), [Card](/components/card), [Radio](/components/radio), [Chips](/components/chips), [Switch](/components/switch), [Bottom Sheet](/components/bottom-sheet), [Side Sheet](/components/side-sheet), [List](/components/list), [Icon Button](/components/icon-button), [Divider](/components/divider), and [Snackbar](/components/snackbar).

The round category buttons are the example's own HTML, because the library has no image chip.

## Source

Load the [package styles and fonts](/guide/installation) once in your application, then add these files. Colors come from `foodDeliveryTheme.css`, which sets only Material color roles for light and dark. Set `body { margin: 0 }` so the layout fills the window. The pictures are drawn in `foodStores.js`; replace them with your own photo URLs.

::: code-group

<<< ./FoodDelivery.vue

<<< ./FoodQuantity.vue

<<< ./foodStores.js

<<< ./foodDeliveryTheme.css

:::
