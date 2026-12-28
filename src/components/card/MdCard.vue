<template>
  <div
    class="md-card"
    :class="{
      'md-card--elevated': type === 'elevated',
      'md-card--filled': type === 'filled',
      'md-card--outlined': type === 'outlined',
      'md-card--interactive': interactive,
      'md-card--disabled': disabled,
      'md-card--with-footer': actionButtonText || cancelButtonText,
    }"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? (disabled ? -1 : 0) : undefined"
    :aria-disabled="interactive && disabled ? 'true' : undefined"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <div class="md-card__state-layer"></div>

    <div v-if="avatar || avatarInitials || headerTitle || headerSubTitle" class="md-card__header">
      <MdAvatar v-if="avatar || avatarInitials" :image="avatar" :initials="avatarInitials"></MdAvatar>
      <div class="md-card__title-container">
        <div v-if="headerTitle" class="md-card__header-title">{{ headerTitle }}</div>
        <div v-if="headerSubTitle" class="md-card__header-sub-title">{{ headerSubTitle }}</div>
      </div>
    </div>

    <div v-if="image" class="md-card__image-container">
      <img :src="image" alt="" class="md-card__image" />
    </div>

    <div class="md-card__content">
      <slot />
    </div>

    <div v-if="actionButtonText || cancelButtonText" class="md-card__footer">
      <div class="md-card__action">
        <MdOutlinedButton v-if="cancelButtonText" :disabled="disabled" :label="cancelButtonText" @click.prevent.stop="$emit('cancel', $event)" />
        <MdFilledButton v-if="actionButtonText" :disabled="disabled" :label="actionButtonText" @click.stop.prevent="$emit('action', $event)" />
      </div>
    </div>

    <MdRipple v-if="interactive" :accepts-press="isCardEvent" />
  </div>
</template>

<script setup>
import MdFilledButton from '../button/MdFilledButton.vue';
import MdOutlinedButton from '../button/MdOutlinedButton.vue';
import MdAvatar from '../avatar/MdAvatar.vue';
import MdRipple from '../ripple/MdRipple.vue';

const props = defineProps({
  type: {
    type: /** @type {import('vue').PropType<'elevated' | 'filled' | 'outlined'>} */ (String),
    default: 'elevated',
  },
  headerTitle: {
    type: String,
  },
  headerSubTitle: {
    type: String,
  },
  image: {
    type: String,
  },
  actionButtonText: {
    type: String,
  },
  cancelButtonText: {
    type: String,
  },
  avatar: {
    type: String,
  },
  avatarInitials: {
    type: String,
  },
  interactive: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['action', 'cancel', 'click']);

// Controls inside the card keep their own behavior.
const isCardEvent = (event) => {
  const control = event.target.closest('a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"],[contenteditable=""],[role="button"],[role="link"]');
  return !control || control === event.currentTarget;
};

const handleClick = (event) => {
  if (props.disabled || (props.interactive && (event.defaultPrevented || !isCardEvent(event)))) return;
  emit('click', event);
};

const handleKeydown = (event) => {
  if (!props.interactive || props.disabled || event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) {
    return;
  }

  event.preventDefault();
  event.currentTarget.click();
};
</script>

<style lang="scss">
@use 'sass:map';
@use '../elevation/elevation';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../../styles/focus/focus-ring' as focus;

.md-card {
  cursor: default;

  $this: &;

  box-sizing: border-box;
  flex: 1 1 0%;
  position: relative;
  overflow: hidden;
  z-index: 0;
  border-radius: inherit;
  color: #{theme.value('on-surface')};

  &:before {
    border-radius: inherit;
    content: '';
    display: flex;
    height: 100%;
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    z-index: -1;
  }

  &__header {
    padding: 16px;
    display: flex;

    .md-avatar {
      margin-inline-end: 8px;
    }

    #{$this}__title-container {
      #{$this}__header-title {
        font-size: 16px;
        line-height: 24px;
        font-weight: 500;
      }

      #{$this}__header-sub-title {
        font-size: 14px;
        line-height: 20px;
        letter-spacing: 0.25px;
      }
    }
  }

  #{$this}__image-container {
    #{$this}__image {
      display: block;
      width: 100%;
      height: auto;
    }
  }

  #{$this}__content {
    padding: 16px;
  }

  &#{$this}--with-footer {
    #{$this}__content {
      padding-bottom: 0;
    }
  }

  &__footer {
    padding: 16px;

    #{$this}__action {
      display: flex;
      gap: 8px;
      width: 100%;
      justify-content: flex-end;
    }
  }

  &__state-layer {
    border-radius: inherit;
    height: 100%;
    position: absolute;
    width: 100%;
    left: 0;
    top: 0;
    visibility: hidden;
    z-index: -1;
  }

  &--interactive {
    cursor: pointer;

    &:focus-visible {
      @include focus.ring;
    }

    // The state layer above already draws hover.
    > .md-ripple {
      --md-ripple-hover-state-layer-opacity: 0;
      --md-ripple-focus-state-layer-opacity: 0;
      --md-ripple-pressed-state-layer-color: #{theme.value('on-surface')};
      --md-ripple-pressed-state-layer-opacity: #{map.get(tokens.md-comp-elevated-card-values(), pressed-state-layer-opacity)};
    }
  }

  // The container and the content fade separately. Footer buttons have their own disabled colors.
  &--disabled {
    cursor: default;

    &:before,
    > #{$this}__header,
    > #{$this}__image-container,
    > #{$this}__content {
      opacity: 0.38;
    }
  }

  &--elevated {
    $theme: tokens.md-comp-elevated-card-values();
    border-radius: map.get($theme, container-shape);
    box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($theme, container-shadow-color));

    &:before {
      background: #{theme.value('surface-container-low')};
    }

    &#{$this}--disabled:before {
      background: #{theme.value('surface')};
    }

    &#{$this}--interactive:not(#{$this}--disabled):hover {
      box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));

      #{$this}__state-layer {
        visibility: visible;
        background-color: #{theme.value('on-surface')};
        opacity: map.get($theme, hover-state-layer-opacity);
      }
    }
  }
  &--filled {
    $theme: tokens.md-comp-filled-card-values();
    border-radius: map.get($theme, container-shape);

    &:before {
      background: #{theme.value('surface-container-highest')};
    }

    &#{$this}--disabled:before {
      background: #{theme.value('surface-variant')};
    }

    &#{$this}--interactive:not(#{$this}--disabled):hover {
      box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));

      #{$this}__state-layer {
        visibility: visible;
        background-color: #{theme.value('on-surface')};
        opacity: map.get($theme, hover-state-layer-opacity);
      }
    }
  }
  &--outlined {
    $theme: tokens.md-comp-outlined-card-values();
    border-radius: map.get($theme, container-shape);

    border-style: solid;
    border-width: map.get($theme, outline-width);
    border-color: #{theme.value('outline-variant')};
    &:before {
      background: #{theme.value('surface')};
    }

    &#{$this}--disabled {
      border-color: color-mix(in srgb, #{theme.value('outline')} 12%, transparent);
    }

    &#{$this}--interactive:not(#{$this}--disabled):hover {
      box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));

      border-color: #{theme.value('outline-variant')};

      #{$this}__state-layer {
        visibility: visible;
        background-color: #{theme.value('on-surface')};
        opacity: map.get($theme, hover-state-layer-opacity);
      }
    }
  }
}
</style>
