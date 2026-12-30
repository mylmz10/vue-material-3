<script setup>
import { ref } from 'vue';
const selected = ref(false);
const sizes = ['xsmall', 'small', 'medium', 'large'];
const widths = ['narrow', 'default', 'wide'];
</script>

# Icon Button

Icon buttons expose common icon-only actions and toggle actions.

## Example

<div class="md-doc-preview">
  <MdIconButton type="button" icon="star" aria-label="Add to favorites" />
  <MdIconButton type="button" icon="favorite" aria-label="Like" filled />
  <MdIconButton type="button" icon="bookmark" aria-label="Save" tonal />
  <MdIconButton type="button" icon="settings" aria-label="Open settings" outlined />
  <MdIconButton type="button" v-model:selected="selected" toggle aria-label="Toggle visibility" icon="visibility" selected-icon="visibility_off" />
</div>

## Import

```js
import { MdIconButton } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdIconButton } from 'vue-material-3';
const selected = ref(false);
</script>

<template>
  <MdIconButton type="button" icon="star" aria-label="Add to favorites" />
  <MdIconButton type="button" v-model:selected="selected" toggle aria-label="Toggle visibility" icon="visibility" selected-icon="visibility_off" />
</template>
```

### Sizes, shapes, and widths

Set `size` for the five Material sizes, `shape="square"` for square corners, and `width` for a narrow or wide button. Such buttons change shape while they are pressed, and toggle buttons switch between round and square when selected. Without `size`, `shape`, or `width`, icon buttons keep their 40px look.

<div class="md-doc-preview">
  <MdIconButton v-for="size in sizes" :key="size" filled :size="size" icon="edit" :aria-label="`Edit, ${size}`" />
  <MdIconButton v-for="size in sizes" :key="size" tonal shape="square" :size="size" icon="edit" :aria-label="`Edit, ${size} square`" />
  <MdIconButton v-for="width in widths" :key="width" outlined size="medium" :width="width" icon="edit" :aria-label="`Edit, ${width}`" />
  <MdIconButton v-for="shape in ['round', 'square']" :key="shape" filled toggle selected size="medium" :shape="shape" icon="star" :aria-label="`Favorite, ${shape}`" />
</div>

```vue
<template>
  <MdIconButton filled size="medium" width="wide" icon="edit" aria-label="Edit" />
  <MdIconButton tonal toggle size="large" shape="square" icon="star" aria-label="Favorite" />
</template>
```

Icon buttons in a [button group](/components/button-group) take the size and shape of the group.

## API

### Props

| Prop                        | Default     | Description                                                        |
| --------------------------- | ----------- | ------------------------------------------------------------------ |
| `icon / selectedIcon`       | `undefined` | Default and selected Material Symbols names.                       |
| `toggle / selected`         | `false`     | Enable toggle behavior and bind selection with `v-model:selected`. |
| `filled / tonal / outlined` | `false`     | Visual variant flags.                                              |
| `size`                      | `undefined` | `xsmall`, `small`, `medium`, `large`, or `xlarge`.                 |
| `shape`                     | `undefined` | `round` or `square`.                                               |
| `width`                     | `undefined` | `narrow`, `default`, or `wide`.                                    |
| `disabled / softDisabled`   | `false`     | Block activation.                                                  |
| `type`                      | `'button'`  | Native button type; set `submit` to submit the surrounding form.   |

### Events

`update:selected`, `input`, and `change` report toggle selection. Use native `@click` for activation.

### Slots

`default` supplies icon content when `icon` is omitted; `selected` overrides selected-state content.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-icon-button--icon-button).
