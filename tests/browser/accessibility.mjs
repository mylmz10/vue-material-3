import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { launchChrome } from './chrome.mjs';
import { startFixtureServer, stopFixtureServer } from './server.mjs';

const output = path.resolve('test-results/browser');
await mkdir(output, { recursive: true });
const server = await startFixtureServer();
let browser;
try {
  browser = await launchChrome();
  const { command, evaluate: ev, waitFor, key, click } = browser;
  await command('Emulation.setDeviceMetricsOverride', { width: 1000, height: 1000, deviceScaleFactor: 1, mobile: false });
  await command('Page.navigate', { url: `${server.resolvedUrls.local[0]}tests/browser/accessibility.html` });
  await waitFor('!!window.fixture && !!document.querySelector("#date button")');
  // Every state is compared at rest.
  await ev(`(() => { const s = document.createElement('style'); s.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.append(s); })()`);
  await ev('document.fonts.ready.then(() => true)');
  const frame = () => ev('new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  const screenshot = async (name) => {
    const shot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    await writeFile(path.join(output, `${name}.png`), Buffer.from(shot.data, 'base64'));
  };
  const failures = [];
  const check = async (name, test) => {
    try {
      await test();
      console.log(`PASS ${name}`);
    } catch (error) {
      failures.push(name);
      console.log(`FAIL ${name}\n${error.message}`);
    }
  };

  await check('keyboard focus draws a 3:1 ring on every control', async () => {
    for (const dark of [false, true]) {
      await ev(`document.documentElement.classList.toggle('dark', ${dark}); document.activeElement.blur(); window.getSelection().removeAllRanges(); window.scrollTo(0, 0)`);
      await ev(`(() => { const start = document.createElement('button'); start.id = 'start'; document.body.prepend(start); start.focus(); })()`);
      const seen = [];
      for (let i = 0; i < 140; i++) {
        await key('Tab');
        const result = await ev(`(() => {
          const el = document.activeElement;
          if (!el || el === document.body || el.id === 'start' || el.id === 'menu-open' || !el.closest('section')) return null;
          const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
          const luminance = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0); };
          // A thumb's style cannot be computed, so read the rule that Chrome accepted for it.
          if (el.type === 'range') {
            const rules = Array.from(document.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules));
            const rule = rules.find((item) => item.selectorText?.endsWith(':focus-visible::-webkit-slider-thumb') && el.matches(item.selectorText.split('::')[0]));
            return { section: el.closest('section').id, name: 'thumb', style: /outline: 3px solid var\\(--md-focus-ring-color, var\\(--md-sys-color-secondary/.test(rule?.cssText) ? 'solid' : rule?.cssText, width: 3, contrast: 3 };
          }
          const host = ['checkbox', 'radio'].includes(el.type) ? el.parentElement : el;
          const style = getComputedStyle(host);
          const a = luminance(style.outlineColor), b = luminance(getComputedStyle(document.body).backgroundColor);
          return { section: el.closest('section').id, name: el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30) || el.className, field: el.matches('input:not([type=checkbox], [type=radio], [type=range]), [role=combobox]'), style: style.outlineStyle, width: parseFloat(style.outlineWidth), contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
        })()`);
        if (!result) {
          if (seen.length > 5 && (await ev('!document.activeElement.closest("section")'))) break;
          continue;
        }
        seen.push(result);
      }
      await ev(`document.querySelector('#start').remove()`);
      const sections = new Set(seen.map((item) => item.section));
      for (const section of [
        'buttons',
        'button-sizes',
        'split',
        'button-group',
        'icon-buttons',
        'fabs',
        'fab-menu',
        'toolbar',
        'selection',
        'scroll-field',
        'slider',
        'slider-sized',
        'range',
        'chips',
        'tabs',
        'bar',
        'rail',
        'segmented',
        'list',
        'card',
        'date',
        'search',
        'app-bar',
        'select',
      ])
        assert.ok(sections.has(section), `${section} was not reached`);
      // Text fields show focus through their own 3px outline.
      const bad = seen.filter((item) => !item.field && !(item.style === 'solid' && item.width === 3 && item.contrast >= 3));
      assert.deepEqual(bad, []);
    }
    await ev(`document.documentElement.classList.remove('dark')`);
  });

  // Distances from the leading edge and the leading/trailing box edges. They are equal in both directions when a layout mirrors.
  const measure = (selector = '.mirror') =>
    ev(`Array.from(document.querySelectorAll(${JSON.stringify(selector)})).map((section) => {
      const bounds = section.getBoundingClientRect();
      const rtl = document.documentElement.dir === 'rtl';
      return Array.from(section.querySelectorAll('*')).filter((el) => el.getClientRects().length && !el.closest('.md-ripple') && !el.closest('svg')).map((el) => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el), [start, end] = rtl ? ['Right', 'Left'] : ['Left', 'Right'];
        return { name: section.id + ' ' + el.tagName + '.' + el.className, leading: Math.round(rtl ? bounds.right - r.right : r.left - bounds.left), width: Math.round(r.width),
          edges: ['border' + start + 'Width', 'border' + end + 'Width', 'padding' + start, 'padding' + end, 'borderTop' + start + 'Radius', 'borderTop' + end + 'Radius', 'borderBottom' + start + 'Radius', 'borderBottom' + end + 'Radius'].map((key) => s[key]).join(' ') };
      });
    }).flat()`);
  const notMirrored = (ltr, rtl) => ltr.map((item, index) => ({ ltr: item, rtl: rtl[index] })).filter((pair) => Math.abs(pair.ltr.leading - pair.rtl.leading) > 1 || pair.ltr.edges !== pair.rtl.edges);

  await check('right-to-left mirrors every element and its edges', async () => {
    // The keyboard check above has uncovered the swipe actions, which slide back.
    await waitFor("document.querySelector('.md-list-swipe__scroller').scrollLeft === 0");
    const ltr = await measure();
    await ev('document.documentElement.dir = "rtl"');
    await frame();
    const rtl = await measure();
    await screenshot('accessibility-rtl');
    assert.equal(rtl.length, ltr.length);
    assert.ok(ltr.length > 100);
    assert.deepEqual(notMirrored(ltr, rtl), []);
  });

  await check('right-to-left mirrors open pickers, sheets, menus and snackbars', async () => {
    const surfaces = [
      ['dateOpen', '.md-date-picker-dialog__container'],
      ['sheet', 'dialog[open] .md-modal__container'],
      ['bottomSheet', 'dialog[open] .md-modal__container'],
      ['snackbar', '.md-snackbar'],
      ['menu', '#menu .md-menu__content'],
    ];
    const bad = {};
    for (const [name, selector] of surfaces) {
      const sizes = [];
      for (const dir of ['ltr', 'rtl']) {
        await ev(`document.documentElement.dir = '${dir}'`);
        if (name === 'menu') await click('#menu-open');
        else await ev(`window.fixture.state.${name} = true`);
        await waitFor(`document.querySelector('${selector}')?.getBoundingClientRect().width > 0`);
        await frame();
        sizes.push(await measure(selector));
        if (name === 'menu') await key('Escape');
        else await ev(`window.fixture.state.${name} = false`);
        await waitFor(`!(document.querySelector('${selector}')?.getClientRects().length)`);
      }
      assert.ok(sizes[0].length > 1 && sizes[0].length === sizes[1].length, `${name}: ${sizes.map((size) => size.length)}`);
      const different = notMirrored(...sizes);
      if (different.length) bad[name] = different;
    }
    assert.deepEqual(bad, {});
  });

  await check('split button and FAB menus line up with the trailing edge of their button', async () => {
    const cases = [
      ['#split .md-split-button:last-child', '.md-split-button__trailing', '.md-menu__content'],
      ['#fab-menu', '.md-fab', '.md-fab-menu__item:last-child'],
    ];
    for (const [root, button, surface] of cases) {
      for (const dir of ['ltr', 'rtl']) {
        await ev(`document.documentElement.dir = '${dir}'`);
        await click(`${root} ${button}`);
        await waitFor(`document.querySelector('${root} ${surface}').getBoundingClientRect().width > 0`);
        await frame();
        const gap = await ev(
          `(() => { const [a, m] = ['${button}', '${surface}'].map((s) => document.querySelector('${root} ' + s).getBoundingClientRect()); return document.documentElement.dir === 'rtl' ? a.left - m.left : a.right - m.right; })()`
        );
        await key('Escape');
        assert.ok(Math.abs(gap) < 2, `${root} ${dir}: ${gap}`);
      }
    }
  });

  await check('toolbars color and space buttons inside tooltips', async () => {
    const button = '#toolbar .md-toolbar--floating .md-tooltip .md-icon-button';
    assert.deepEqual(await ev(`(() => { const s = getComputedStyle(document.querySelector('${button}')); return [s.marginLeft, s.backgroundColor !== 'rgba(0, 0, 0, 0)']; })()`), ['0px', true]);
  });

  await check('sized sliders leave the same gap on both sides of the handle', async () => {
    for (const dir of ['ltr', 'rtl']) {
      await ev(`document.documentElement.dir = '${dir}'`);
      const gaps = await ev(`(() => {
        const box = (part) => document.querySelector('#slider-sized ' + part).getBoundingClientRect();
        const input = box('input'), active = box('.md-slider__track--active'), rest = box('.md-slider__track--inactive');
        const value = document.querySelector('#slider-sized input').value / 100;
        // The browser places the 4px thumb inside the input.
        const center = 2 + (input.width - 4) * value;
        const rtl = document.documentElement.dir === 'rtl';
        return rtl ? [active.left - input.right + center, input.right - center - rest.right] : [input.left + center - active.right, rest.left - input.left - center];
      })()`);
      for (const gap of gaps) assert.ok(Math.abs(gap - 8) < 0.5, `${dir}: ${gaps}`);
    }
  });

  await check('a vertical slider grows upwards with the pointer and the arrow keys', async () => {
    const slider = '#slider-vertical .md-slider';
    const before = await ev('window.fixture.state.slider');
    for (const dir of ['ltr', 'rtl']) {
      await ev(`document.documentElement.dir = '${dir}'; window.fixture.state.slider = 30; document.querySelector('${slider}').scrollIntoView({ block: 'center' })`);
      await frame();
      const box = await ev(
        `(() => { const r = document.querySelector('${slider} input').getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top, height: r.height, width: r.width }; })()`
      );
      assert.equal(box.height, 200);
      const y = box.top + 2 + (box.height - 4) * 0.25;
      for (const type of ['mousePressed', 'mouseReleased']) await command('Input.dispatchMouseEvent', { type, x: box.x, y, button: 'left', clickCount: 1 });
      await waitFor('window.fixture.state.slider === 75');
      await key('ArrowUp');
      await waitFor('window.fixture.state.slider === 76');
      await key('ArrowDown');
      await key('ArrowDown');
      await waitFor('window.fixture.state.slider === 74');
      const gap = await ev(
        `(() => { const box = (part) => document.querySelector('${slider} ' + part).getBoundingClientRect(); const input = box('input'); const center = input.bottom - 2 - (input.height - 4) * 0.74; return [box('.md-slider__track--active').top - center, center - box('.md-slider__track--inactive').bottom]; })()`
      );
      for (const side of gap) assert.ok(Math.abs(side - 8) < 0.5, `${dir}: ${gap}`);
    }
    await ev(`window.fixture.state.slider = ${before}; document.activeElement.blur()`);
  });

  await check('a slider icon stays in the part of the track that has room', async () => {
    const before = await ev('window.fixture.state.slider');
    const shown = async (value) => {
      await ev(`window.fixture.state.slider = ${value}`);
      await frame();
      return ev(
        `(() => [...document.querySelectorAll('#slider-variants .md-slider__icon')].map((icon) => { const i = icon.getBoundingClientRect(), t = icon.parentElement.getBoundingClientRect(); return i.left >= t.left && i.right <= t.right; }))()`
      );
    };
    // The icon of the inactive track comes first.
    assert.deepEqual(await shown(60), [false, true]);
    assert.deepEqual(await shown(1), [true, false]);
    await ev(`window.fixture.state.slider = ${before}`);
  });

  await check('scroll fields take the value that comes to rest in the center', async () => {
    const field = '#scroll-field .md-scroll-field';
    const centered = () =>
      ev(
        `(() => { const box = document.querySelector('${field}').getBoundingClientRect(); return document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2).find((el) => el.matches('.md-scroll-field__option'))?.textContent.trim(); })()`
      );
    await ev(`document.querySelector('${field}').scrollIntoView({ block: 'center' })`);
    await frame();
    assert.equal(await centered(), '07');

    const box = await ev(`(() => { const r = document.querySelector('${field}').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await command('Input.dispatchMouseEvent', { type: 'mouseWheel', ...box, deltaX: 0, deltaY: -480 });
    await waitFor('window.fixture.state.minutes === 59');
    await frame();
    assert.equal(await centered(), '59');

    await command('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y + 45, button: 'left', clickCount: 1 });
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y + 45, button: 'left', clickCount: 1 });
    await waitFor('window.fixture.state.minutes === 0');

    await ev('window.fixture.state.minutes = 30');
    await new Promise((resolve) => setTimeout(resolve, 1200));
    assert.equal(await centered(), '30');
    assert.equal(await ev('window.fixture.state.minutes'), 30);
    await ev('window.fixture.state.minutes = 7');
  });

  await check('right-to-left slider follows the native thumb, for drawing and for picking a thumb', async () => {
    const track = await ev(
      `(() => { const s = document.querySelector('#range .md-slider').getBoundingClientRect(), a = document.querySelector('#range .md-slider__track--active').getBoundingClientRect(); return { start: (s.right - a.right) / s.width, end: (s.right - a.left) / s.width }; })()`
    );
    assert.ok(Math.abs(track.start - 0.2) < 0.02 && Math.abs(track.end - 0.6) < 0.02, JSON.stringify(track));
    await ev(`document.querySelector('#range').scrollIntoView({ block: 'center' })`);
    const s = await ev(`(() => { const r = document.querySelector('#range input').getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width, y: r.top + r.height / 2 }; })()`);
    const x = s.right - s.width * 0.1;
    await command('Input.dispatchMouseEvent', { type: 'mousePressed', x, y: s.y, button: 'left', clickCount: 1 });
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y: s.y, button: 'left', clickCount: 1 });
    await waitFor('window.fixture.state.range.valueStart < 15');
    assert.equal(await ev('window.fixture.state.range.valueEnd'), 60);
    await ev('window.fixture.state.range = { valueStart: 20, valueEnd: 60 }');
  });

  await check('right-to-left arrow keys move the way they point', async () => {
    await ev(`document.querySelector('#tabs [role=tab]').focus()`);
    await key('ArrowLeft');
    await waitFor('window.fixture.state.tab === 1');
    await ev(`document.querySelector('#date [data-iso="2026-10-15"]').focus()`);
    await key('ArrowLeft');
    await waitFor(`document.activeElement.dataset.iso === '2026-10-16'`);
    await click('#menu-open');
    await waitFor(`document.activeElement.textContent.includes('First')`);
    const anchor = await ev(
      `(() => { const a = document.querySelector('#menu .md-menu__activator').getBoundingClientRect(), m = document.querySelector('#menu .md-menu__content').getBoundingClientRect(); return a.right - m.right; })()`
    );
    assert.ok(Math.abs(anchor) < 2, String(anchor));
    await key('ArrowDown');
    await key('ArrowLeft');
    await waitFor(`document.activeElement.textContent.includes('Nested')`);
    assert.ok(await ev(`document.activeElement.getBoundingClientRect().right < document.querySelector('.md-sub-menu__trigger').getBoundingClientRect().left + 20`));
    await key('ArrowRight');
    await waitFor(`document.activeElement.matches('.md-sub-menu__trigger')`);
    await key('Escape');
    await ev('window.fixture.state.timeOpen = true');
    await waitFor('!!document.querySelector("dialog[open] .md-time-picker__display-row")');
    const hours = await ev(
      `Array.from(document.querySelectorAll('dialog[open] .md-time-picker__time-selector, dialog[open] .md-time-picker__time-field')).map((el) => el.getBoundingClientRect().left)`
    );
    assert.ok(hours[0] < hours[1], 'hours come before minutes');
    await ev('window.fixture.state.timeOpen = false');
    await waitFor('!document.querySelector("dialog[open]")');
    await ev('document.documentElement.dir = "ltr"; window.fixture.state.tab = 0');
  });

  await check('a compact full-screen dialog follows the window and keeps its content and focus', async () => {
    const box = (selector) => ev(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); })()`);
    const size = (width) => command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    await ev('window.fixture.state.fullScreen = true');
    await waitFor("document.activeElement.id === 'event-title'");
    assert.equal(await ev("!!document.querySelector('.md-modal__footer #event-save')"), true);
    await size(400);
    await waitFor("!!document.querySelector('.md-modal__bar #event-save')");
    await frame();
    assert.equal(await ev('document.activeElement.id'), 'event-title');
    assert.deepEqual(await box('.md-modal--full-screen .md-modal__container'), [0, 0, 400, 1000]);
    assert.equal((await box('.md-modal__bar'))[3], 56);
    await ev("document.querySelector('.md-modal--full-screen .md-modal__content').scrollTop = 100");
    await waitFor("!!document.querySelector('.md-modal--scrolled')");
    await screenshot('dialog-full-screen');
    await click('.md-modal__bar button');
    await waitFor('!window.fixture.state.fullScreen');
    await size(1000);
  });

  await check('a modal rail opens from the starting edge and gives the focus back', async () => {
    const panel = '#rail-modal .md-navigation-rail__modal';
    const before = await ev('window.fixture.state.rail');
    for (const dir of ['rtl', 'ltr']) {
      await ev(`document.documentElement.dir = '${dir}'`);
      const place = () => ev(`document.querySelector('#rail-modal > .md-navigation-rail').getBoundingClientRect().width`);
      const width = await place();
      await click('#rail-modal [aria-label="Open rail"]');
      await waitFor(`!!document.querySelector('${panel}')`);
      await frame();
      const rect = await ev(
        `(() => { const r = document.querySelector('${panel}').getBoundingClientRect(); return { left: r.left, right: innerWidth - r.right, width: r.width, height: r.height }; })()`
      );
      assert.equal(dir === 'rtl' ? rect.right : rect.left, 0);
      assert.deepEqual([rect.width, rect.height], [220, 1000]);
      assert.equal(await place(), width);
      if (dir === 'ltr') await key('Escape');
      else await click(`${panel} .md-navigation-rail__destination:nth-child(2)`);
      await waitFor("!window.fixture.state.railOpen && document.activeElement.getAttribute('aria-label') === 'Open rail'");
    }
    assert.equal(await ev('window.fixture.state.rail'), 1);
    await ev(`window.fixture.state.rail = ${before}`);
  });

  const center = (selector) =>
    ev(
      `(() => { const e = document.querySelector(${JSON.stringify(
        selector
      )}); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`
    );
  const mouse = (type, point) => command('Input.dispatchMouseEvent', { type, ...point, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });

  await check('list rows move with the pointer and the keyboard', async () => {
    const order = () => ev('window.fixture.state.stops.join()');
    const handle = (name) => `[aria-label="Move ${name}"]`;
    const from = await center(handle('Lisbon'));
    await mouse('mousePressed', from);
    await mouse('mouseMoved', { x: from.x, y: from.y + 70 });
    await mouse('mouseMoved', { x: from.x, y: from.y + 100 });
    await frame();
    await screenshot('list-reorder');
    assert.equal(await order(), 'Lisbon,Porto,Madrid,Seville');
    assert.equal(await ev("[...document.querySelectorAll('#stops > li')].map((row) => Math.round(new DOMMatrix(getComputedStyle(row).transform).f)).join()"), '100,-56,-56,0');
    await mouse('mouseReleased', { x: from.x, y: from.y + 100 });
    await waitFor("window.fixture.state.stops.join() === 'Porto,Madrid,Lisbon,Seville'");
    assert.equal(await ev("document.querySelectorAll('#stops > li[style*=transform], [data-md-dragging]').length"), 0);

    await mouse('mousePressed', from);
    await mouse('mouseMoved', { x: from.x, y: from.y + 100 });
    await key('Escape');
    await mouse('mouseReleased', { x: from.x, y: from.y + 100 });
    assert.equal(await order(), 'Porto,Madrid,Lisbon,Seville');

    await ev(`document.querySelector('${handle('Lisbon')}').focus()`);
    await key('ArrowUp');
    await key('ArrowUp');
    await key('ArrowUp');
    await waitFor("window.fixture.state.stops.join() === 'Lisbon,Porto,Madrid,Seville'");
    assert.equal(await ev('document.activeElement.getAttribute("aria-label")'), 'Move Lisbon');
    assert.equal(await ev(`[...document.querySelectorAll('body > [role=status]')].at(-1).textContent`), 'Moved to position 1 of 4');
  });

  await check('list actions appear for a drag and for the keyboard, in both directions', async () => {
    const shown = () =>
      ev(
        `(() => { const a = document.querySelector('[aria-label=Archive]').getBoundingClientRect(), l = document.querySelector('#list-behaviors .md-list-swipe').getBoundingClientRect(); return a.left >= l.left && a.right <= l.right; })()`
      );
    const settled = () => new Promise((resolve) => setTimeout(resolve, 500));
    for (const dir of ['rtl', 'ltr']) {
      const way = dir === 'rtl' ? 1 : -1;
      await ev(`document.documentElement.dir = '${dir}'`);
      assert.equal(await shown(), false);
      const from = await center('#list-behaviors .md-list-swipe');
      await mouse('mousePressed', from);
      for (const distance of [10, 25, 50]) await mouse('mouseMoved', { x: from.x + way * distance, y: from.y });
      await mouse('mouseReleased', { x: from.x + way * 50, y: from.y });
      await waitFor('window.fixture.state.revealed');
      await settled();
      assert.equal(await shown(), true);
      if (dir === 'ltr') await screenshot('list-behaviors');
      await click('#list-behaviors .md-list-swipe .md-list-item__body');
      await waitFor('!window.fixture.state.revealed');
      await settled();
      assert.equal(await shown(), false);
      await ev("document.querySelector('#list-behaviors .md-list-swipe .md-list-item').focus()");
      await key('Tab');
      await waitFor("window.fixture.state.revealed && document.activeElement.getAttribute('aria-label') === 'Archive'");
      await settled();
      assert.equal(await shown(), true);
      await key('Enter');
      await key('Tab');
      await waitFor('!window.fixture.state.revealed');
      await settled();
    }
    assert.equal(await ev('window.fixture.state.archived'), 2);
  });

  await check('a closed list group takes no room and leaves the tab order', async () => {
    const items = '#list-behaviors .md-list-group__panel';
    const header = '#list-behaviors .md-list-group > .md-list-item';
    const corners = () => ev(`(() => { const s = getComputedStyle(document.querySelector('${header}')); return [s.borderStartStartRadius, s.borderEndStartRadius].join(); })()`);
    await ev(`document.querySelector('${header}').focus()`);
    await key('Tab');
    assert.equal(await ev("document.activeElement.closest('.md-list-group__items') !== null"), true);
    await ev(`document.querySelector('${header}').focus()`);
    await key('Enter');
    await waitFor(`document.querySelector('${items}').getBoundingClientRect().height === 0`);
    assert.equal(await ev(`document.querySelector('${header}').getAttribute('aria-expanded')`), 'false');
    assert.equal((await corners()).split(',')[0], '16px');
    await key('Tab');
    assert.equal(await ev("document.activeElement.closest('.md-list-group') === null"), true);
    await ev('window.fixture.state.group = true');
  });

  await check('a search view docks to its bar or fills a compact window', async () => {
    const box = (selector) => ev(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [r.x, r.y, r.right, r.bottom].map(Math.round); })()`);
    const size = (width) => command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    const focused = (text) => waitFor(`document.activeElement.textContent.includes('${text}')`);
    const input = '#search-view .search-input';
    await ev(`document.querySelector('${input}').focus()`);
    await frame();
    assert.equal(await ev('window.fixture.state.searchOpen'), false);
    await click(input);
    await waitFor("window.fixture.state.searchOpen && document.querySelector('.md-search-view__docked').matches(':popover-open')");
    await frame();
    const bar = await box('#search-view .search-container');
    const panel = await box('.md-search-view__docked');
    assert.deepEqual([panel[0], panel[1], panel[2]], [bar[0], bar[3] + 2, bar[2]]);
    await key('ArrowDown');
    await focused('Lisbon');
    await key('ArrowUp');
    await waitFor(`document.activeElement === document.querySelector('${input}')`);
    await key('Escape');
    await waitFor('!window.fixture.state.searchOpen');
    await key('ArrowDown');
    await waitFor('window.fixture.state.searchOpen');
    await ev("document.querySelector('#card [tabindex], #card button').focus()");
    await waitFor('!window.fixture.state.searchOpen');

    // Mounted open.
    await ev('window.fixture.state.searchShown = false');
    await waitFor(`!document.querySelector('${input}')`);
    await ev('window.fixture.state.searchOpen = window.fixture.state.searchShown = true');
    await waitFor("document.querySelector('.md-search-view__docked')?.matches(':popover-open')");
    await frame();
    const movedBar = await box('#search-view .search-container');
    const reopened = await box('.md-search-view__docked');
    assert.deepEqual(reopened.slice(0, 3), [movedBar[0], movedBar[3] + 2, movedBar[2]]);
    assert.equal(reopened[3] - reopened[1], panel[3] - panel[1]);
    await click(input);
    await key('Escape');
    await waitFor("!window.fixture.state.searchOpen && !document.querySelector('.md-search-view__docked').matches(':popover-open')");

    await size(400);
    await ev(`document.querySelector('${input}').focus()`);
    await command('Input.insertText', { text: 'L' });
    await waitFor("window.fixture.state.searchOpen && !!document.activeElement.closest('.md-search-view__full-screen')");
    assert.equal(await ev('document.activeElement.selectionStart'), 1);
    assert.deepEqual(await box('.md-search-view__full-screen'), [0, 0, 400, 1000]);
    await key('ArrowDown');
    await key('ArrowDown');
    await focused('Tokyo');
    await key('Enter');
    await waitFor("!window.fixture.state.searchOpen && window.fixture.state.searchText === 'Tokyo'");
    await waitFor(`document.activeElement === document.querySelector('${input}')`);
    await size(1000);
  });

  await check('dialogs use their container color without a tint', async () => {
    await ev('window.fixture.state.dialog = true');
    await waitFor('!!document.querySelector("dialog[open]")');
    assert.equal(
      await ev(
        `(() => { const p = document.createElement('i'); p.style.color = 'var(--md-sys-color-surface-container-high)'; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c === getComputedStyle(document.querySelector('dialog[open] .md-modal__container')).backgroundColor && !document.querySelector('.md-elevation-overlay'); })()`
      ),
      true
    );
    await key('Escape');
    await waitFor('!document.querySelector("dialog[open]")');
  });

  await check('selects follow the density of text fields and filled labels stay clear of the text', async () => {
    const rows = await ev(`(async () => {
      const rows = [];
      for (const scale of [0, -1, -2, -3]) {
        document.documentElement.style.setProperty('--md-sys-density-scale', scale);
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const height = (selector) => document.querySelector(selector + ' .md-field__container').getBoundingClientRect().height;
        const distance = (selector, text) => {
          const center = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
          const host = document.querySelector(selector);
          return Math.round(center(host.querySelector(text)) - center(host.querySelector('.md-field__label')));
        };
        rows.push({
          heights: ['.md-filled-text-field', '.md-outlined-text-field', '.md-filled-select', '.md-outlined-select'].map(height),
          distances: [distance('.md-filled-text-field', 'input'), distance('.md-filled-select', '.md-filled-select__value')],
        });
      }
      document.documentElement.style.removeProperty('--md-sys-density-scale');
      return rows;
    })()`);
    assert.deepEqual(
      rows,
      [56, 52, 48, 44].map((height) => ({ heights: [height, height, height, height], distances: [19, 19] }))
    );
  });

  await check('a card that becomes disabled keeps focus and fades without its footer', async () => {
    await ev(`document.querySelector('#card .md-card').focus(); window.fixture.state.cardDisabled = true`);
    await frame();
    const card = await ev(
      `(() => { const el = document.querySelector('#card .md-card'); return { focused: document.activeElement === el, disabled: el.getAttribute('aria-disabled'), cursor: getComputedStyle(el).cursor, opacity: getComputedStyle(el).opacity, content: getComputedStyle(el.querySelector('.md-card__content')).opacity }; })()`
    );
    assert.deepEqual(card, { focused: true, disabled: 'true', cursor: 'default', opacity: '1', content: '0.38' });
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
    await frame();
    assert.equal(await ev(`getComputedStyle(document.querySelector('#card .md-card__content')).opacity`), '1');
    await command('Emulation.setEmulatedMedia', { features: [] });
    await ev('window.fixture.state.cardDisabled = false; document.activeElement.blur()');
    await frame();
  });

  await check('a collapsing app bar shrinks with the scroll position and never moves it', async () => {
    const result = await ev(`(async () => {
      const panel = document.querySelector('#app-bar-collapse'), bar = panel.querySelector('header'), content = panel.querySelector('p');
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      const wrong = [];
      for (const top of [0, 10, 40, 87, 100, 300, 60, 0]) {
        panel.scrollTop = top;
        for (let i = 0; i < 6; i++) {
          await frame();
          const gap = content.getBoundingClientRect().top - panel.getBoundingClientRect().top + top;
          const state = [panel.scrollTop, bar.offsetHeight, Math.round(gap)].join();
          if (i && state !== [top, 152 - Math.min(top, 88), 168].join()) wrong.push(top + ': ' + state);
        }
      }
      return wrong;
    })()`);
    assert.deepEqual(result, []);
  });

  await check('high contrast keeps selection and boundaries visible', async () => {
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
    await frame();
    await screenshot('accessibility-forced-colors');
    const result = await ev(`(() => {
      const probe = document.createElement('i'); probe.style.cssText = 'forced-color-adjust:none;background:Highlight;color:HighlightText'; document.body.append(probe);
      const highlight = getComputedStyle(probe).backgroundColor, text = getComputedStyle(probe).color; probe.remove();
      const background = (selector, pseudo) => { const el = document.querySelector(selector); return el ? getComputedStyle(el, pseudo).backgroundColor : 'missing'; };
      const selected = ['.md-button--selected .md-button__background', '.md-navigation-tab--selected .md-navigation-tab__active-indicator', '.md-navigation-rail__destination--selected .md-navigation-rail__indicator', '.md-primary-tab--selected .md-primary-tab__indicator', '.md-secondary-tab--selected .md-secondary-tab__indicator', '.md-segmented-button--selected', '.md-list-item--selected', '.md-chip--selected .md-chip__background', '.md-checkbox--checked .md-checkbox__background', '.md-radio--checked .md-radio__inner-circle', '.md-switch--checked .md-switch__track', '.md-slider__track--active', '.md-linear-progress-indicator__indicator', '.md-loading-indicator__shape', '.md-date-picker-date-table__date-item--selected'];
      const labels = ['.md-button--selected .md-button__label', '.md-segmented-button--selected .md-segmented-button__label', '.md-list-item--selected .md-list-item__label-text', '.md-chip--selected .md-chip__text', '.md-navigation-tab--selected .md-icon'];
      const bounded = ['.md-filled-button .md-button__background', '.md-icon-button--filled', '.md-fab', '.md-fab--extended', '.md-toolbar__container', '.md-scroll-field', '.md-date-picker'];
      return {
        selected: selected.filter((s) => background(s) !== highlight),
        labels: labels.filter((s) => getComputedStyle(document.querySelector(s) || document.body).color !== text),
        bounded: bounded.filter((s) => parseFloat(getComputedStyle(document.querySelector(s) || document.body).borderTopWidth) < 1),
        plain: ['.md-button--toggle:not(.md-button--selected) .md-button__background', '.md-segmented-button:not(.md-segmented-button--selected)', '.md-list-item:not(.md-list-item--selected)'].filter((s) => background(s) === highlight),
      };
    })()`);
    assert.deepEqual(result, { selected: [], labels: [], bounded: [], plain: [] });
  });

  if (failures.length) {
    process.exitCode = 1;
    console.log(`${failures.length} accessibility check(s) failed`);
  }
} finally {
  await browser?.close();
  await stopFixtureServer(server);
}
