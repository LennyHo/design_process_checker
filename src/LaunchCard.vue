<script setup lang="ts">
/** Learning copy of the "Recently Launched" card on rea-insight.com, built from Nuxt UI parts. Not REA's code.
 * The link goes around the card, as on the live site, so its focus outline has square corners. */
import UCard from '@nuxt/ui/components/Card.vue';
import UIcon from '@nuxt/ui/components/Icon.vue';
import ChangeBadge from './ChangeBadge.vue';
import PhotoTag from './PhotoTag.vue';

type Change = { text: string; direction: 'up' | 'down' | 'none' };

defineProps<{
  href: string;
  photo: string;
  /** Shows the orange "New" tag first. */
  isNew?: boolean;
  /** White tags on the photo: tenure, status, launch date, completion. */
  tags: string[];
  name: string;
  address: string;
  saleValue: string;
  saleChange: Change;
  rentValue: string;
  rentChange: Change;
  /** Leave out when there is no sales data: the bar and its text disappear. */
  sales?: { sold: number; available: number };
  transactions: number;
  averageTransacted: string;
}>();

const share = (s: { sold: number; available: number }) => (s.sold / (s.sold + s.available)) * 100;
const label = 'flex items-center gap-(--space-xs) type-caption-small text-(--color-launch-card-label)';
const grid = 'grid grid-cols-2 gap-x-(--space-md) gap-y-(--space-xs) mt-(--space-sm)';
const help = 'shrink-0 size-(--size-icon-xs)';
</script>

<template>
  <a :href="href" class="group block w-full h-full outline-none focus-visible:outline-solid focus-visible:outline-(length:--border-width-strong) focus-visible:outline-offset-(--focus-offset) focus-visible:outline-(--color-border-focus)">
    <UCard
      :ui="{
        root: 'relative flex flex-col w-full h-full rounded-(--radius-sm) border-(--color-launch-card-border) text-(--color-launch-card-title) group-hover:shadow-(--shadow-card-hover)',
        header: 'p-0 sm:px-0 not-last:pb-0',
        body: 'grow p-(--space-sm) sm:p-(--space-sm) not-first:pt-(--space-sm)',
      }"
    >
      <template #header>
        <img :src="photo" alt="" class="block w-full h-(--size-card-photo) object-cover bg-(--color-surface-card)">
        <div class="absolute inset-x-(--space-12) top-(--space-12) flex flex-wrap gap-(--space-xs) opacity-50 group-hover:opacity-100">
          <PhotoTag v-if="isNew" label="New" variant="new" />
          <PhotoTag v-for="tag in tags" :key="tag" :label="tag" />
        </div>
      </template>

      <p class="type-label-small line-clamp-1">{{ name }}</p>
      <p class="type-caption-small line-clamp-2 text-(--color-launch-card-label)">{{ address }}</p>

      <div :class="grid">
        <div v-for="[title, value, change] in ([['Sale RealValue', saleValue, saleChange], ['Rent RealValue', rentValue, rentChange]] as const)" :key="title">
          <p :class="label">{{ title }}<span role="img" aria-label="As of Today" title="As of Today" class="flex"><UIcon name="i-ds:help" :class="help" /></span></p>
          <p class="type-body-strong">{{ value }} <span class="inline-flex"><ChangeBadge v-bind="change" title="M-o-M Change" /></span></p>
        </div>
      </div>

      <div v-if="sales" class="mt-(--space-sm)">
        <div class="flex h-(--size-progress) overflow-hidden rounded-(--radius-full) bg-(--color-sales-track)">
          <div class="bg-(--color-sales-sold)" :style="{ width: `${share(sales)}%` }" />
          <div class="flex-1 bg-(--color-sales-available)" />
        </div>
        <div class="flex items-start justify-between gap-(--space-md)">
          <p class="type-caption-small-strong text-(--color-sales-sold)">{{ Math.round(share(sales)) }}% Sold <span class="type-micro-strong">({{ sales.sold.toLocaleString('en-SG') }} units sold)</span></p>
          <p class="type-micro-strong text-right text-(--color-sales-available)">{{ sales.available.toLocaleString('en-SG') }} units available</p>
        </div>
      </div>

      <div :class="[grid, 'p-(--space-sm) border border-(--color-launch-card-border) rounded-(--radius-panel) bg-(--color-launch-card-panel)']">
        <div>
          <p :class="label"># of Transactions<span role="img" aria-label="Last 30 days" title="Last 30 days" class="flex"><UIcon name="i-ds:help" :class="help" /></span></p>
          <p class="type-body-strong">{{ transactions }}</p>
        </div>
        <div>
          <p :class="label">Avg. Transacted</p>
          <p class="type-body-strong">{{ averageTransacted }}</p>
        </div>
      </div>
    </UCard>
  </a>
</template>
