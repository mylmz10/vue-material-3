// Public types. The build turns these comments into dist/types/types.d.ts.

/** @typedef {string | number | boolean | Record<string, any>} ItemValue */

/**
 * @typedef {object} NavigationItem
 * @property {string} label
 * @property {string} [icon]
 * @property {string} [activeIcon] Shown while the item is selected.
 * @property {ItemValue} [value] Becomes the model value. The index is used without it.
 * @property {boolean} [disabled]
 * @property {string | number | boolean} [badge] `true` shows a dot.
 * @property {string} [badgeLabel] Read after the label by screen readers.
 * @property {string | Record<string, any>} [to] Vue Router location.
 * @property {string} [href]
 * @property {string} [target]
 */

/**
 * @typedef {object} SegmentedButtonItem
 * @property {string} label
 * @property {ItemValue} [value] Becomes the model value. The index is used without it.
 * @property {boolean} [disabled]
 */

/**
 * @typedef {object} ButtonGroupItem
 * @property {string} [label]
 * @property {string} [icon]
 * @property {string} [ariaLabel] Names a button that shows only an icon.
 * @property {ItemValue} [value] Becomes the model value. The index is used without it.
 * @property {boolean} [disabled]
 */

/**
 * @typedef {object} FabMenuItem
 * @property {string} label
 * @property {string} [icon]
 * @property {ItemValue} [value] Reported by `select`. The label is used without it.
 * @property {boolean} [disabled]
 */

/**
 * @typedef {object} CarouselItem
 * @property {string | number} [id]
 * @property {string} [label]
 * @property {string} [image]
 * @property {string} [alt]
 */

/**
 * @typedef {object} TopAppBarAction
 * @property {string} label
 * @property {string} icon
 * @property {boolean} [disabled]
 */

/** @typedef {{ start: string | null, end: string | null }} DateRange */
/** @typedef {{ valueStart: number, valueEnd: number }} SliderRange */
/** @typedef {typeof import('./components/datepicker/datePickerLabels').DATE_PICKER_LABELS} DatePickerLabels */
/** @typedef {typeof import('./components/timepicker/timePickerLabels').TIME_PICKER_LABELS} TimePickerLabels */

export {};
