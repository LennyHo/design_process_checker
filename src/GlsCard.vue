<script setup lang="ts">
/** Learning copy of the "Upcoming GLS" card on rea-insight.com, built from Nuxt UI parts. Not REA's code. */
import UCard from '@nuxt/ui/components/Card.vue';
import PhotoTag from './PhotoTag.vue';

defineProps<{
  href: string;
  /** Picture of the map. Leave out when there is none: a grey box says "Not available". */
  map?: string;
  /** White tags on the map: status, launch date, land use. */
  tags: string[];
  name: string;
  location: string;
  siteArea: string;
  plotRatio: string;
}>();
</script>

<template>
  <UCard
    as="a"
    :href="href"
    :ui="{
      root: 'group relative flex flex-col w-full rounded-(--radius-sm) border-(--color-launch-card-border) text-(--color-launch-card-title) hover:shadow-(--shadow-card-hover) focus-visible:outline-(length:--border-width-strong) focus-visible:outline-offset-(--space-2) focus-visible:outline-(--color-brand-primary)',
      header: 'p-0 sm:px-0 not-last:pb-0',
      body: 'grow p-(--space-sm) sm:p-(--space-sm) not-first:pt-(--space-sm)',
    }"
  >
    <template #header>
      <img v-if="map" :src="map" alt="" class="block w-full h-(--size-card-photo) object-cover">
      <div v-else class="flex items-center justify-center h-(--size-card-photo) bg-(--color-gls-card-map-empty)">
        <p class="type-body text-(--color-launch-card-label)">Not available</p>
      </div>
      <div class="absolute inset-x-(--space-12) top-(--space-12) flex flex-wrap gap-(--space-xs) opacity-50 group-hover:opacity-100">
        <PhotoTag v-for="tag in tags" :key="tag" :label="tag" />
      </div>
    </template>

    <p class="type-label-small line-clamp-1">{{ name }}</p>
    <p class="type-caption-small line-clamp-2 text-(--color-launch-card-label)">{{ location }}</p>

    <dl class="flex flex-col gap-(--space-xs) mt-(--space-sm)">
      <div v-for="[label, value] in [['Est. Site Area', siteArea], ['Gross Plot Ratio', plotRatio]]" :key="label" class="flex items-start gap-(--space-md)">
        <dt class="shrink-0 w-2/5 max-w-(--size-card-label-max) type-caption-small text-(--color-launch-card-label)">{{ label }}</dt>
        <dd class="grow type-caption-small-strong">{{ value }}</dd>
      </div>
    </dl>
  </UCard>
</template>
