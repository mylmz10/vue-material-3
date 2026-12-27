<script setup>
import { ref } from 'vue';
const filledDate = ref('2026-03-14');
const outlinedDate = ref('2026-03-14');
const dockedDate = ref('2026-03-14');
const pickerOpen = ref(false);
const pickerValue = ref('2026-03-14');
</script>

# Date Picker

Date pickers let users enter or select dates.

## Docked Date Picker

Click the calendar icon to open the picker below the field, or type a date directly.

<div class="md-doc-preview">
  <MdOutlinedDatePickerField v-model="dockedDate" class="md-doc-preview__field" label="Appointment date" picker-variant="docked" />
</div>

```vue
<MdOutlinedDatePickerField v-model="date" label="Appointment date" picker-variant="docked" />
```

## Modal Date Picker

<div class="md-doc-preview">
  <MdFilledDatePickerField v-model="filledDate" class="md-doc-preview__field" label="Filled date" picker-variant="modal" />
  <MdOutlinedDatePickerField v-model="outlinedDate" class="md-doc-preview__field" label="Outlined date" picker-variant="modal" />
</div>

<div class="md-doc-preview">
  <MdFilledButton label="Open standalone picker" @click="pickerOpen = true" />
  <MdDatePicker v-model="pickerValue" v-model:open="pickerOpen" />
  <p role="status">Selected value: {{ pickerValue }}</p>
</div>

## Import

```js
import { MdFilledDatePickerField, MdOutlinedDatePickerField, MdDatePicker } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdFilledDatePickerField, MdOutlinedDatePickerField, MdDatePicker } from 'vue-material-3';
const date = ref('2026-03-14');
</script>

<template>
  <MdOutlinedDatePickerField v-model="date" label="Date" picker-variant="modal" />
</template>
```

For a standalone picker, control visibility separately from the selected value:

```vue
<script setup>
import { ref } from 'vue';
import { MdDatePicker, MdFilledButton } from 'vue-material-3';
const open = ref(false);
const value = ref('2026-03-14');
</script>

<template>
  <MdFilledButton label="Open picker" @click="open = true" />
  <MdDatePicker v-model="value" v-model:open="open" />
</template>
```

## API

### Props

| Prop                       | Default           | Description                                                                 |
| -------------------------- | ----------------- | --------------------------------------------------------------------------- |
| `modelValue`               | `null`            | ISO date string; `{ start, end }` for a range.                              |
| `open`                     | `false`           | Standalone picker visibility; bind with `v-model:open`.                     |
| `selectionMode`            | `'single'`        | Standalone picker: `single` or `range`.                                     |
| `variant`                  | `'modal'`         | Standalone picker: `modal` or `docked`.                                     |
| `pickerVariant`            | `'docked'`        | Field wrapper picker presentation.                                          |
| `min / max`                | `''`              | ISO date bounds.                                                            |
| `isDateDisabled`           | `null`            | Function that receives an ISO date string and returns `true` to exclude it. |
| `locale`                   | `'en-US'`         | Locale of month, weekday, and date names.                                   |
| `labels`                   | `{}`              | Replaces fixed texts; see [Translate the texts](#translate-the-texts).      |
| `cancelText / confirmText` | `'Cancel' / 'OK'` | Dialog buttons.                                                             |

Use `min` and `max` to limit month and year navigation. Within those bounds, you can browse months and years that contain only disabled dates. The `isDateDisabled` callback still prevents selecting those dates.

### Translate the texts

`locale` translates names of months and days. The remaining texts are in `labels`. Pass only the keys you want to replace.

```vue
<MdOutlinedDatePickerField
  v-model="date"
  locale="tr-TR"
  label="Tarih"
  display-format="DD.MM.YYYY"
  cancel-text="Vazgeç"
  confirm-text="Tamam"
  :labels="{ selectDate: 'Tarih seçin', openPicker: 'Tarih seçiciyi aç', today: 'Bugün' }"
/>
```

| Key                | Default                  |
| ------------------ | ------------------------ |
| `selectDate`       | Select date              |
| `selectDates`      | Select dates             |
| `noDateSelected`   | No date selected         |
| `enterDates`       | Enter dates              |
| `date`             | Date                     |
| `dates`            | Dates                    |
| `dateRange`        | Date range               |
| `invalidDate`      | Enter a valid date       |
| `invalidDateRange` | Enter a valid date range |
| `openPicker`       | Open date picker         |
| `openRangePicker`  | Open date range picker   |
| `switchToInput`    | Switch to text input     |
| `switchToCalendar` | Switch to calendar view  |
| `previousMonth`    | Previous month           |
| `nextMonth`        | Next month               |
| `previousYear`     | Previous year            |
| `nextYear`         | Next year                |
| `months`           | Months                   |
| `years`            | Years                    |
| `calendar`         | Calendar                 |
| `today`            | Today                    |
| `selected`         | Selected                 |
| `startDate`        | Start date               |
| `endDate`          | End date                 |
| `startAndEndDate`  | Start and end date       |
| `inRange`          | In selected range        |
| `unavailable`      | Unavailable              |
| `outsideMonth`     | Outside current month    |

The first day of the week and typed month names use [Day.js](https://day.js.org/docs/en/i18n/i18n) locale data. English and Turkish are included. Import others once in your application, for example `import 'dayjs/locale/de'`.

### Events

The standalone picker emits `update:modelValue`, `update:open`, `confirm`, `cancel`, `invalid-input`, `month-change`, `year-change`, and `view-change`. Fields emit `update:modelValue` and `invalid-input`.

### Slots

No public slots.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-datepicker--outlined-field-playground).
