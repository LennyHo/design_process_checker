<script setup lang="ts">
/** How much a price moved, e.g. "-0.1%". The text carries the sign, so colour is never the only cue. */
import UBadge from '@nuxt/ui/components/Badge.vue';

withDefaults(defineProps<{
  /** Shown exactly as given, e.g. "-0.1%". */
  text: string;
  /** up: green with an arrow. down: red with an arrow. none: grey, no arrow. */
  direction?: 'up' | 'down' | 'none';
}>(), { direction: 'none' });

const looks = {
  up: 'bg-(--color-trend-up) pl-(--change-badge-padding-icon)',
  down: 'bg-(--color-trend-down) pl-(--change-badge-padding-icon)',
  none: 'bg-(--color-trend-none)',
};
</script>

<template>
  <UBadge
    :label="text"
    :icon="direction === 'none' ? undefined : `i-ds:arrow-${direction}`"
    :class="['h-(--size-badge-xs) min-h-0 gap-(--change-badge-gap) px-(--change-badge-padding) py-0 rounded-(--radius-xs) whitespace-nowrap text-(--color-text-on-inverse) text-(length:--typography-tag-small-font-size)/(--typography-tag-small-line-height) font-(--typography-tag-small-font-weight)', looks[direction]]"
    :ui="{ leadingIcon: 'size-(--size-icon-xs)' }"
  />
</template>
