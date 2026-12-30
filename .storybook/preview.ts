import type { Preview } from '@storybook/vue3-vite';
import '../src/styles/typography/md-typescale-styles.scss';
import '../src/styles/theme/md-sys-color-theme.scss';
import '../src/styles/forced-colors/forced-colors.scss';

const preview: Preview = {
  parameters: {
    options: {
      storySort: (a, b) => {
        const titleCompare = a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
        if (titleCompare !== 0) {
          return titleCompare;
        }

        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      },
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
};

export default preview;
