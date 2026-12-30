export const isRtl = (element) => !!element && getComputedStyle(element).direction === 'rtl';
