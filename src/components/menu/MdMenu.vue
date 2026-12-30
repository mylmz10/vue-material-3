<template>
  <div ref="menuEl" class="md-menu" :class="[{ 'md-menu--open': isOpen, 'md-menu--nested': nested }, menuVariant === 'expressive' && ['md-menu--expressive', `md-menu--${menuColor}`]]">
    <div v-if="hasActivator" ref="activatorEl" class="md-menu__activator">
      <slot name="activator" :onClick="onActivatorClick" :onKeydown="onActivatorKeydown" :open="open" :close="close" :toggle="toggle" :ariaExpanded="`${isOpen}`" :ariaHaspopup="'menu'" />
    </div>
    <div
      v-show="isOpen"
      :id="contentId"
      ref="contentEl"
      :popover="usePopover ? 'manual' : undefined"
      :style="surfaceStyle"
      class="md-menu__content"
      :role="contentRole"
      tabindex="-1"
      @keydown="onMenuKeydown"
    >
      <div class="md-menu__surface"></div>
      <slot />
    </div>
  </div>
</template>

<script setup>
import { isRtl } from '../../composables/isRtl';
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, ref, useSlots, watch } from 'vue';

const props = defineProps({
  contentId: { type: String, default: undefined },
  contentRole: { type: String, default: 'menu' },
  modelValue: {
    type: Boolean,
    default: undefined,
  },
  closeOnOutsideClick: {
    type: Boolean,
    default: true,
  },
  closeOnSelect: {
    type: Boolean,
    default: true,
  },
  closeOnEscape: {
    type: Boolean,
    default: true,
  },
  focusFirstItemOnOpen: {
    type: Boolean,
    default: true,
  },
  restoreFocusOnClose: {
    type: Boolean,
    default: true,
  },
  nested: {
    type: Boolean,
    default: false,
  },
  // The edge of the activator that the menu lines up with.
  align: {
    type: /** @type {import('vue').PropType<'start' | 'end'>} */ (String),
    default: 'start',
    validator: (value) => ['start', 'end'].includes(value),
  },
  // The side of the activator to prefer. The menu flips when it only fits on the other one.
  side: {
    type: /** @type {import('vue').PropType<'bottom' | 'top'>} */ (String),
    default: 'bottom',
    validator: (value) => ['bottom', 'top'].includes(value),
  },
  // Submenus take the variant and color of the menu around them. The defaults are `baseline` and `standard`.
  variant: {
    type: /** @type {import('vue').PropType<'baseline' | 'expressive'>} */ (String),
    default: undefined,
    validator: (value) => ['baseline', 'expressive'].includes(value),
  },
  // For the expressive variant.
  color: {
    type: /** @type {import('vue').PropType<'standard' | 'vibrant'>} */ (String),
    default: undefined,
    validator: (value) => ['standard', 'vibrant'].includes(value),
  },
});

const slots = useSlots();
const menuEl = ref(null);
const modalSurface = ref(false);
const usePopover = ref(false);
const surfaceStyle = ref({});
const activatorEl = ref(null);
const contentEl = ref(null);
const isOpen = ref(!!props.modelValue);
const openSubMenuId = ref(null);
const subMenuRegistry = new Map();
const mdMenuContextKey = 'mdMenuContext';
const mdSubMenuContextKey = 'mdSubMenuContext';
const dialogOpen = inject('mdDialogOpen', null);
const parentMenuContext = inject(mdMenuContextKey, null);
const parentSubMenuContext = inject(mdSubMenuContextKey, null);
const outerMenu = props.nested ? parentMenuContext : null;
const menuVariant = computed(() => props.variant ?? outerMenu?.variant.value ?? 'baseline');
const menuColor = computed(() => props.color ?? outerMenu?.color.value ?? 'standard');
const hasActivator = computed(() => !!slots.activator);
const emit = defineEmits(['update:modelValue', 'open', 'close', 'select']);

onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick);
  modalSurface.value = !!menuEl.value.closest('dialog');
  usePopover.value = typeof contentEl.value?.showPopover === 'function';
  nextTick(() => {
    if (isOpen.value) showSurface();
    if (isOpen.value && props.focusFirstItemOnOpen) focusFirstItem();
  });
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleOutsideClick);
  isOpen.value = false;
  hideSurface();
  closeAllSubMenus();
});

watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue === undefined) {
      return;
    }
    if (newValue === isOpen.value) {
      return;
    }
    setOpen(!!newValue, { emitModelUpdate: false, source: 'model' });
  },
  { immediate: true }
);

const getMenuItems = () => {
  if (!contentEl.value) {
    return [];
  }

  return Array.from(contentEl.value.querySelectorAll('[data-md-menu-item="true"]')).filter((itemEl) => {
    if (itemEl.closest('.md-menu__content') !== contentEl.value) {
      return false;
    }
    if (itemEl.getAttribute('aria-disabled') === 'true') {
      return false;
    }
    if (itemEl.hasAttribute('disabled')) {
      return false;
    }
    return true;
  });
};

const getFocusedItemIndex = () => {
  const menuItems = getMenuItems();
  const focusedIndex = menuItems.findIndex((itemEl) => itemEl === document.activeElement);
  return {
    focusedIndex,
    menuItems,
  };
};

const focusItemByIndex = (index) => {
  const menuItems = getMenuItems();
  if (!menuItems.length) {
    return;
  }

  const boundedIndex = Math.max(0, Math.min(index, menuItems.length - 1));
  menuItems[boundedIndex]?.focus();
};

const focusFirstItem = () => {
  focusItemByIndex(0);
};

const focusLastItem = () => {
  const menuItems = getMenuItems();
  if (!menuItems.length) {
    return;
  }
  focusItemByIndex(menuItems.length - 1);
};

const focusActivator = () => {
  const focusTarget = activatorEl.value?.querySelector('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
  (focusTarget || activatorEl.value)?.focus?.();
};

const moveFocus = (offset) => {
  const { focusedIndex, menuItems } = getFocusedItemIndex();
  if (!menuItems.length) {
    return;
  }

  const nextIndex = focusedIndex === -1 ? 0 : (focusedIndex + offset + menuItems.length) % menuItems.length;
  menuItems[nextIndex]?.focus();
};

const closeAllSubMenus = () => {
  openSubMenuId.value = null;
  Array.from(subMenuRegistry.values()).forEach((subMenuApi) => {
    subMenuApi?.close?.({ emitModelUpdate: true, focusTrigger: false });
  });
};

const VIEWPORT_MARGIN = 8;
const ANCHOR_GAP = 4;
const NESTED_OVERLAP = 8;
let surfaceShown = false;
let naturalHeight = 0;

// Popovers escape clipping ancestors. Without popover support, only dialogs need fixed positioning.
const isPositioned = () => usePopover.value || modalSurface.value;
const getAnchor = () => (props.nested ? menuEl.value?.parentElement : activatorEl.value || menuEl.value);

const measureSurface = () => {
  const content = contentEl.value;
  const anchor = getAnchor();
  if (!content || !anchor) return;
  const isListbox = props.contentRole === 'listbox' || !!content.querySelector('[role="listbox"]');
  content.style.width = isListbox ? `${anchor.getBoundingClientRect().width}px` : '';
  // Start from the edge so shrink-to-fit sees the whole viewport.
  content.style.left = '0';
  content.style.right = 'auto';
  content.style.maxHeight = 'none';
  content.style.removeProperty('--md-menu-available-height');
  // Offset dimensions ignore the opening transform.
  naturalHeight = content.offsetHeight;
};

const positionSurface = () => {
  const content = contentEl.value;
  const anchor = getAnchor();
  if (!isPositioned() || !isOpen.value || !content || !anchor) return;

  const rect = anchor.getBoundingClientRect();
  const width = content.offsetWidth;
  const maxLeft = window.innerWidth - width - VIEWPORT_MARGIN;
  const rtl = isRtl(anchor);
  const alignsRight = !props.nested && rtl === (props.align === 'start');
  let left = rect.left;
  let top;
  let bottom = 'auto';
  let maxHeight;

  if (props.nested) {
    const after = rect.right - NESTED_OVERLAP;
    const before = rect.left - width + NESTED_OVERLAP;
    const afterFits = after <= maxLeft;
    const beforeFits = before >= VIEWPORT_MARGIN;
    if (rtl) left = beforeFits || !afterFits ? before : after;
    else left = afterFits || !beforeFits ? after : before;
    maxHeight = window.innerHeight - VIEWPORT_MARGIN * 2;
    top = `${Math.max(VIEWPORT_MARGIN, Math.min(rect.top, window.innerHeight - VIEWPORT_MARGIN - Math.min(naturalHeight, maxHeight)))}px`;
  } else {
    const below = window.innerHeight - rect.bottom - ANCHOR_GAP - VIEWPORT_MARGIN;
    const above = rect.top - ANCHOR_GAP - VIEWPORT_MARGIN;
    const opensAbove = props.side === 'top' ? above >= naturalHeight || above >= below : below < naturalHeight && above > below;
    maxHeight = Math.max(0, opensAbove ? above : below);
    top = opensAbove ? 'auto' : `${rect.bottom + ANCHOR_GAP}px`;
    if (opensAbove) bottom = `${window.innerHeight - rect.top + ANCHOR_GAP}px`;
  }

  // The aligned edge is the fixed one, so it stays in place when the width changes, such as after a font loads.
  const { clientLeft, clientWidth } = document.documentElement;
  const right = clientLeft + clientWidth - rect.right;
  const horizontal = alignsRight
    ? { left: 'auto', right: `${Math.max(VIEWPORT_MARGIN, Math.min(right, clientWidth - width - VIEWPORT_MARGIN))}px` }
    : { left: `${Math.max(VIEWPORT_MARGIN, Math.min(left, maxLeft))}px`, right: 'auto' };

  surfaceStyle.value = {
    ...(content.style.width ? { width: content.style.width } : {}),
    position: 'fixed',
    overflow: 'auto',
    ...horizontal,
    top,
    bottom,
    maxHeight: `${maxHeight}px`,
    '--md-menu-available-height': `${maxHeight}px`,
  };
};

const onViewportResize = () => {
  measureSurface();
  positionSurface();
};
const onViewportScroll = (event) => {
  // Scrolling the menu itself does not move its anchor.
  if (event.target instanceof Node && contentEl.value?.contains(event.target)) return;
  positionSurface();
};

const showSurface = () => {
  if (surfaceShown || !isPositioned() || !isOpen.value || !contentEl.value?.isConnected) return;
  surfaceShown = true;
  // v-show updates after this post-flush watcher, and a hidden surface cannot be measured.
  contentEl.value.style.display = '';
  if (usePopover.value && !contentEl.value.matches(':popover-open')) contentEl.value.showPopover();
  measureSurface();
  positionSurface();
  window.addEventListener('resize', onViewportResize);
  window.addEventListener('scroll', onViewportScroll, true);
};
const hideSurface = () => {
  if (typeof window === 'undefined') return;
  surfaceShown = false;
  window.removeEventListener('resize', onViewportResize);
  window.removeEventListener('scroll', onViewportScroll, true);
  if (usePopover.value && contentEl.value?.matches(':popover-open')) contentEl.value.hidePopover();
};

watch(
  isOpen,
  (opened) => {
    if (opened) showSurface();
  },
  { flush: 'post' }
);

const setOpen = (nextOpen, options = {}) => {
  const { emitModelUpdate = true, source = 'programmatic', restoreFocus = props.restoreFocusOnClose } = options;

  if (nextOpen === isOpen.value) {
    return;
  }

  if (!nextOpen) hideSurface();
  isOpen.value = nextOpen;

  if (emitModelUpdate) {
    emit('update:modelValue', nextOpen);
  }

  if (nextOpen) {
    nextTick(() => {
      if (!isOpen.value) return;
      showSurface();
      if (props.focusFirstItemOnOpen) {
        focusFirstItem();
      }
    });
    emit('open', { source });
    return;
  }

  closeAllSubMenus();
  emit('close', { source });
  if (restoreFocus) {
    nextTick(() => {
      focusActivator();
    });
  }
};

if (dialogOpen) {
  watch(
    dialogOpen,
    (opened) => {
      if (!opened) setOpen(false, { source: 'dialog', restoreFocus: false });
    },
    { immediate: true, flush: 'sync' }
  );
}

const open = (options = {}) => {
  setOpen(true, options);
};

const close = (options = {}) => {
  setOpen(false, options);
};

const toggle = (options = {}) => {
  setOpen(!isOpen.value, options);
};

const onActivatorClick = () => {
  toggle({ source: 'activator-click' });
};

const onActivatorKeydown = (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    open({ source: 'activator-key' });
    nextTick(() => {
      focusFirstItem();
    });
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    open({ source: 'activator-key' });
    nextTick(() => {
      focusLastItem();
    });
    return;
  }

  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    toggle({ source: 'activator-key' });
  }
};

const onMenuKeydown = (event) => {
  if (event.defaultPrevented) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveFocus(1);
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    moveFocus(-1);
    return;
  }

  if (event.key === 'Home') {
    event.preventDefault();
    focusFirstItem();
    return;
  }

  if (event.key === 'End') {
    event.preventDefault();
    focusLastItem();
    return;
  }

  if (event.key === (isRtl(contentEl.value) ? 'ArrowRight' : 'ArrowLeft') && parentSubMenuContext?.closeAndFocusTrigger) {
    event.preventDefault();
    parentSubMenuContext.closeAndFocusTrigger();
    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    if (parentSubMenuContext?.closeAndFocusTrigger) {
      parentSubMenuContext.closeAndFocusTrigger();
      return;
    }
    if (props.closeOnEscape) {
      close({ source: 'escape' });
    }
    return;
  }

  if (event.key === 'Tab') {
    if (parentSubMenuContext?.closeAndFocusTrigger) {
      parentSubMenuContext.closeAndFocusTrigger();
      return;
    }
    close({ source: 'tab', restoreFocus: false });
  }
};

const handleOutsideClick = (event) => {
  if (!props.closeOnOutsideClick || !isOpen.value) {
    return;
  }

  const eventPath = typeof event.composedPath === 'function' ? event.composedPath() : [];
  const clickInContent = contentEl.value && (eventPath.includes(contentEl.value) || contentEl.value.contains(event.target));
  const clickInActivator = activatorEl.value && (eventPath.includes(activatorEl.value) || activatorEl.value.contains(event.target));

  if (!clickInContent && !clickInActivator) {
    close({ source: 'outside-click', restoreFocus: false });
  }
};

provide(mdMenuContextKey, {
  variant: menuVariant,
  color: menuColor,
  onItemSelect(payload) {
    emit('select', payload);
    parentMenuContext?.onDescendantItemSelect?.(payload);
    if (props.closeOnSelect) {
      close({ source: 'item-select', restoreFocus: !props.nested });
    }
  },
  onDescendantItemSelect(payload) {
    emit('select', payload);
    parentMenuContext?.onDescendantItemSelect?.(payload);
    if (props.closeOnSelect) {
      close({ source: 'descendant-item-select', restoreFocus: !props.nested });
    }
  },
  registerSubMenu(id, subMenuApi) {
    subMenuRegistry.set(id, subMenuApi);
  },
  unregisterSubMenu(id) {
    subMenuRegistry.delete(id);
    if (openSubMenuId.value === id) {
      openSubMenuId.value = null;
    }
  },
  requestOpenSubMenu(id) {
    if (openSubMenuId.value && openSubMenuId.value !== id) {
      subMenuRegistry.get(openSubMenuId.value)?.close?.({ emitModelUpdate: true, focusTrigger: false });
    }
    openSubMenuId.value = id;
  },
  notifySubMenuClosed(id) {
    if (openSubMenuId.value === id) {
      openSubMenuId.value = null;
    }
  },
  closeMenu(options = {}) {
    close(options);
  },
  focusFirstItem,
  focusLastItem,
});

defineExpose({
  open,
  close,
  toggle,
  focusFirstItem,
  focusLastItem,
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../elevation/surface';
@use '../elevation/elevation';
@use './menu-expressive' as expressive;

$theme: tokens.md-comp-menu-values();

.md-menu {
  --md-menu-container-color: #{theme.value('surface-container')};
  border-radius: map.get($theme, container-shape);
  position: relative;
  user-select: none;
  z-index: 2;

  &--open {
    z-index: 20;
  }

  $this: &;

  &__activator {
    display: inline-block;
  }

  &__content {
    // Browsers give popovers a border and padding, which would skew the first measurement.
    margin: 0;
    border: 0;
    padding: 0;
    position: absolute;
    top: calc(100% + 4px);
    inset-inline-start: 0;
    box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($theme, container-shadow-color));
    border-radius: inherit;
    background-color: var(--md-menu-container-color);
    color: inherit;
    transform-origin: top;
    transition: transform 0.25s ease-in-out;
    overflow: visible;
    min-width: 180px;
    pointer-events: auto;

    .md-menu__surface {
      position: absolute;
      inset: 0;
      background-color: transparent;
      opacity: 0.11;
      pointer-events: none;
    }

    // Zero added specificity keeps a list's own height rule in charge.
    :where(.md-list) {
      max-height: 280px;
    }

    .md-list {
      background-color: transparent;
      border-radius: inherit;

      .md-list-item:hover {
        cursor: pointer;
      }
    }
  }

  &:not(&--open) {
    #{$this}__content {
      transform: scaleY(0);
      pointer-events: none;
    }
  }

  &--nested {
    position: static;
    z-index: auto;

    #{$this}__content {
      top: 0;
      inset-inline-start: calc(100% - 8px);
      transform-origin: left top;

      &:dir(rtl) {
        transform-origin: right top;
      }
      z-index: 1;
    }
  }
}

@include expressive.styles;
</style>
