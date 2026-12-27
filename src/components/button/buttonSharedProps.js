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
};
