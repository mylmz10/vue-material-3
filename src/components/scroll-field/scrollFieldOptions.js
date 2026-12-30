const decimals = (number) => (String(number).split('.')[1] || '').length;

const range = (min, max, step) => {
  if (!(step > 0) || max < min) return [];
  const precision = Math.max(decimals(min), decimals(step));
  // Adding a small part of a step keeps the last value despite rounding, as in 0 to 0.3 by 0.1.
  return Array.from({ length: Math.floor((max - min) / step + 1e-6) + 1 }, (_, index) => Number((min + index * step).toFixed(precision)));
};

// The sign stays in front of the zeros.
const pad = (number, digits) => (number < 0 ? '-' : '') + String(Math.abs(number)).padStart(digits, '0');

// Options as `{ value, label }`, from a list or from a number range.
export const createOptions = ({ items, min, max, step, digits }) =>
  (items || range(min, max, step)).map((item) => {
    const { value, label } = item !== null && typeof item === 'object' ? item : { value: item };
    return { value: value ?? label, label: String(label ?? (typeof value === 'number' ? pad(value, digits) : value)) };
  });

const normalize = (text) => String(text).trim().toLocaleLowerCase();

// The option that typed text stands for: the same label, or the same number, such as 7 for 07.
export const findTyped = (options, text) => {
  const typed = normalize(text);
  if (!typed) return -1;
  const exact = options.findIndex((option) => normalize(option.label) === typed);
  if (exact !== -1) return exact;
  const number = Number(typed.replace(',', '.'));
  return Number.isNaN(number) ? -1 : options.findIndex((option) => typeof option.value === 'number' && option.value === number);
};

export const findCompletion = (options, text) => {
  const typed = normalize(text);
  return typed ? options.find((option) => normalize(option.label).startsWith(typed)) : undefined;
};
