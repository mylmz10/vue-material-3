import { h } from 'vue';
import { resolveLink } from './link';

// A link when it has a destination, a button otherwise. Attributes fall through to that element.
const ActionElement = (props, { slots }) => {
  const link = resolveLink(props);
  if (!link) return h('button', { type: 'button', disabled: props.disabled }, slots.default?.());
  return h(link.is, link.attrs, typeof link.is === 'string' ? slots.default?.() : { default: () => slots.default?.() });
};
ActionElement.props = { to: { type: [String, Object], default: undefined }, href: String, target: String, disabled: Boolean };

export default ActionElement;
