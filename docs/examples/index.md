# Examples

Full-page layouts built with Vue Material 3. Open one, resize it, and copy its source as a starting point for your own screen.

<script setup>
import ExampleFrame from '../.vitepress/theme/ExampleFrame.vue';
</script>

<div class="docs-examples">
  <div class="docs-example-card">
    <ExampleFrame src="/examples/inbox-preview" title="Inbox example" thumbnail />
    <h2><a href="./inbox">Inbox</a></h2>
    <p>A mail client with a list-detail layout, expandable navigation rail, search, and compose dialog.</p>
  </div>
  <div class="docs-example-card">
    <ExampleFrame src="/examples/chat-preview" title="Chat example" thumbnail />
    <h2><a href="./chat">Chat</a></h2>
    <p>A messaging app with conversations, message history, and a member side sheet that docks or opens over the page.</p>
  </div>
  <div class="docs-example-card">
    <ExampleFrame src="/examples/stays-preview" title="Stays example" thumbnail />
    <h2><a href="./stays">Stays</a></h2>
    <p>A booking site with category tabs, listing cards, filters, a photo carousel, and date selection.</p>
  </div>
  <div class="docs-example-card">
    <ExampleFrame src="/examples/food-delivery-preview" title="Food delivery example" thumbnail />
    <h2><a href="./food-delivery">Food Delivery</a></h2>
    <p>A restaurant finder with a docked filter panel, menus, and a cart sheet.</p>
  </div>
</div>

## How the examples are built

- Components keep their own look. The examples set props, theme tokens, and documented CSS variables, and never target a component's internal classes.
- Each example has its own color theme: one CSS file that sets the `--md-sys-color-*` roles for light and dark. The palette picker in the header does not change it.
- The CSS in each example places panes on the page and styles the example's own content.
- Layouts change at 600px and 840px, the Material window size classes for medium and expanded screens.
