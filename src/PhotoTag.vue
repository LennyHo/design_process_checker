<script setup lang="ts">
/** A short fact on top of a photo, e.g. "Leasehold 99 Years". Not interactive. */
import UBadge from '@nuxt/ui/components/Badge.vue';

withDefaults(defineProps<{
  label: string;
  /** default: white with an edge. new: orange, for "New" only. */
  variant?: 'default' | 'new';
}>(), { variant: 'default' });

const looks = {
  default: 'bg-(--color-surface-card) ring ring-inset ring-(--color-launch-card-border) text-(--color-launch-card-tag-text)',
  new: 'bg-(--color-launch-card-tag-new) text-(--color-text-on-inverse)',
};
</script>

<template>
  <UBadge
    :label="label"
    :class="['min-h-0 px-(--space-6) py-(--space-2) rounded-(--radius-xs) whitespace-nowrap text-(length:--typography-tag-font-size)/(--typography-tag-line-height) font-(--typography-tag-font-weight)', looks[variant]]"
  />
</template>
