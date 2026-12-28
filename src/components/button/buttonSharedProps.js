export const BUTTON_SIZES = ['xsmall', 'small', 'medium', 'large', 'xlarge'];

export const buttonSharedProps = {
  disabled: {
    type: Boolean,
    default: false,
  },
  softDisabled: {
    type: Boolean,
    default: false,
  },
  href: {
    type: String,
    default: '',
  },
  download: {
    type: String,
    default: '',
  },
  target: {
    type: String,
    default: '',
  },
  type: {
    type: /** @type {import('vue').PropType<'button' | 'submit' | 'reset'>} */ (String),
    default: 'button',
  },
  // Without a size, shape or toggle the button keeps its fixed 40px look and does not change shape.
  size: {
    type: /** @type {import('vue').PropType<'xsmall' | 'small' | 'medium' | 'large' | 'xlarge'>} */ (String),
    default: undefined,
    validator: (value) => BUTTON_SIZES.includes(value),
  },
  shape: {
    type: /** @type {import('vue').PropType<'round' | 'square'>} */ (String),
    default: undefined,
    validator: (value) => ['round', 'square'].includes(value),
  },
};

// Text buttons have no selected style, so only the other variants take this, together with v-model:selected.
export const buttonToggleProps = {
  toggle: {
    type: Boolean,
    default: false,
  },
};

const baseKeys = Object.keys({ ...buttonSharedProps, ...buttonToggleProps });

// The props of a variant that MdButtonBase handles.
export const pickBaseProps = (props) => Object.fromEntries(baseKeys.filter((key) => key in props).map((key) => [key, props[key]]));
