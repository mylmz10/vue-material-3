# Inbox

A mail client that shows one pane at a time on small screens and the list beside the message on larger ones.

<script setup>
import ExampleFrame from '../.vitepress/theme/ExampleFrame.vue';
</script>

<ExampleFrame src="/examples/inbox-preview" title="Inbox example" />

## Layout

| Window width    | Navigation                           | Panes                                                      |
| --------------- | ------------------------------------ | ---------------------------------------------------------- |
| Below 600px     | Navigation bar with a floating FAB   | List or message, with a back button                        |
| 600px to 839px  | Navigation rail with the FAB on top  | List or message, with a back button                        |
| 840px and wider | Navigation rail, expanded from 1200px | List and message side by side                              |

The rail can be expanded or collapsed at any width that shows it. Below 840px, focus moves to the message when it opens and returns to its row when you go back.

## Components used

[Navigation Rail](/components/navigation-rail), [Navigation](/components/navigation), [FAB](/components/fab), [Search](/components/search), [List](/components/list), [Avatar](/components/avatar), [Badge](/components/badge), [Icon Button](/components/icon-button), [Dialog](/components/dialog), [Text Field](/components/text-field), and [Snackbar](/components/snackbar).

## Source

Load the [package styles and fonts](/guide/installation) once in your application, then add these files. Colors come from `inboxTheme.css`, which sets only Material color roles for light and dark. Set `body { margin: 0 }` so the layout fills the window.

::: code-group

<<< ./Inbox.vue

<<< ./inboxMessages.js

<<< ./inboxTheme.css

:::
