<script setup lang="ts">
/** Learning copy of the Log In button at the top right of rea-insight.com, built from a Nuxt UI button. Not REA's code. */
import UButton from '@nuxt/ui/components/Button.vue';

withDefaults(defineProps<{ label?: string }>(), { label: 'Log In' });
</script>

<template>
  <UButton
    :label="label"
    color="primary"
    variant="solid"
    class="min-h-0 min-w-(--login-button-min-width) border-0 px-(--login-button-padding) py-(--space-6) rounded-(--radius-panel) shadow-(--shadow-button) bg-(--color-login-button-fill) hover:bg-(--color-login-button-fill-hover) active:bg-(--color-login-button-fill-hover) text-(--color-text-on-inverse) text-(length:--typography-button-small-font-size)/(--typography-button-small-line-height) font-(--typography-button-small-font-weight) outline-(--color-login-button-fill)"
  />
</template>
