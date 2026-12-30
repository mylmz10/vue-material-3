import { resolveDynamicComponent } from 'vue';

export const linkProps = {
  // A Vue Router location. Needs a registered RouterLink; a string falls back to a plain link.
  to: { type: [String, Object], default: undefined },
  href: { type: String, default: undefined },
  target: { type: String, default: undefined },
};

/**
 * Call while rendering. Returns the element and attributes for a destination, or null when it is not a link.
 * @param {{ to?: string | Record<string, any>, href?: string, target?: string, disabled?: boolean }} destination
 * @returns {{ is: any, attrs: Record<string, any> } | null}
 */
export const resolveLink = ({ to, href, target, disabled }) => {
  if (disabled || (to === undefined && !href)) return null;
  if (to === undefined) return { is: 'a', attrs: { href, target } };
  const routerLink = resolveDynamicComponent('RouterLink');
  if (typeof routerLink !== 'string') return { is: routerLink, attrs: { to, target } };
  return { is: 'a', attrs: { href: typeof to === 'string' ? to : undefined, target } };
};

const SAME_TAB = ['', '_self', '_top', '_parent'];

// These clicks open the link somewhere else and leave the current page as it is.
export const opensElsewhere = (event) => {
  const link = event?.currentTarget?.closest?.('a');
  return !!link && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !SAME_TAB.includes(link.target.toLowerCase()));
};
