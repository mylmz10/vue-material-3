# Chat

A messaging app with a conversation list, message history, and a member panel that docks beside the conversation or opens over it.

<script setup>
import ExampleFrame from '../.vitepress/theme/ExampleFrame.vue';
</script>

<ExampleFrame src="/examples/chat-preview" title="Chat example" />

## Layout

| Window width     | Navigation      | Panes                         | Members           |
| ---------------- | --------------- | ----------------------------- | ----------------- |
| Below 600px      | Navigation bar  | List or conversation          | Modal side sheet  |
| 600px to 839px   | Navigation rail | List or conversation          | Modal side sheet  |
| 840px to 1199px  | Navigation rail | List and conversation         | Modal side sheet  |
| 1200px and wider | Navigation rail | List and conversation         | Docked side sheet |

On a phone, the navigation bar hides while a conversation is open. Below 840px, focus moves to the conversation when it opens and returns to its row when you go back.

## Components used

[Navigation Rail](/components/navigation-rail), [Navigation](/components/navigation), [Search](/components/search), [List](/components/list), [Avatar](/components/avatar), [Badge](/components/badge), [Icon Button](/components/icon-button), [Text Field](/components/text-field), and [Side Sheet](/components/side-sheet).

The library has no multi-line text field yet, so the message box is a single line.

## Source

Load the [package styles and fonts](/guide/installation) once in your application, then add these files. Colors come from `chatTheme.css`, which sets only Material color roles for light and dark. Set `body { margin: 0 }` so the layout fills the window.

::: code-group

<<< ./Chat.vue

<<< ./chatConversations.js

<<< ./chatTheme.css

:::
