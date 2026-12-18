/**
 * How Nuxt UI's badge, button and card use the design system's tokens.
 * Every size and colour is a token, as in the React components. Nuxt UI options the
 * design system has no version of (the xs and xl sizes, for example) keep Nuxt UI's sizes.
 */
export const designSystem = {
  badge: {
    slots: { base: 'rounded-(--radius-pill) font-(--typography-caption-strong-font-weight)' },
    variants: {
      size: {
        sm: { base: 'min-h-(--space-20) px-(--space-6) py-0 rounded-(--radius-pill) text-(length:--typography-caption-strong-font-size)/(--typography-caption-strong-line-height)' },
        md: { base: 'min-h-(--space-24) px-(--space-8) py-(--space-2) rounded-(--radius-pill) text-(length:--typography-caption-strong-font-size)/(--typography-caption-strong-line-height)' },
      },
    },
    compoundVariants: [
      { color: 'neutral', variant: 'soft', class: 'bg-(--color-surface-muted) text-(--color-text-secondary)' },
      { color: 'info', variant: 'soft', class: 'bg-(--color-feedback-accent-subtle) text-(--color-feedback-accent)' },
      { color: 'success', variant: 'soft', class: 'bg-(--color-feedback-positive-subtle) text-(--color-feedback-positive)' },
      { color: 'warning', variant: 'soft', class: 'bg-(--color-feedback-warning-subtle) text-(--color-feedback-warning)' },
      { color: 'error', variant: 'soft', class: 'bg-(--color-feedback-negative-subtle) text-(--color-feedback-negative)' },
    ],
    defaultVariants: { color: 'neutral', variant: 'soft', size: 'md' },
  },
  button: {
    slots: { base: 'cursor-pointer justify-center rounded-(--radius-pill) border border-transparent font-(--typography-label-font-weight)' },
    variants: {
      size: {
        sm: { base: 'min-h-(--space-32) px-(--space-12) py-(--space-4) gap-(--space-sm) text-(length:--typography-caption-strong-font-size)/(--typography-caption-strong-line-height)' },
        md: { base: 'min-h-(--space-40) px-(--space-16) py-(--space-8) gap-(--space-sm) text-(length:--typography-label-font-size)/(--typography-label-line-height)' },
        lg: { base: 'min-h-(--size-tap-target) px-(--space-md) py-0 gap-(--space-sm) text-(length:--typography-label-font-size)/(--typography-label-line-height)' },
      },
    },
    compoundVariants: [
      { color: 'primary', variant: 'solid', class: 'text-(--color-brand-on-primary) hover:bg-(--color-brand-primary-pressed) active:bg-(--color-brand-primary-pressed)' },
      { color: 'neutral', variant: 'outline', class: 'ring-0 border-(--color-border-default) hover:bg-(--color-surface-page) active:bg-(--color-surface-page)' },
      { color: 'primary', variant: 'ghost', class: 'text-(--color-feedback-accent) hover:bg-(--color-feedback-accent-subtle) active:bg-(--color-feedback-accent-subtle)' },
      { color: 'error', variant: 'solid', class: 'text-(--color-brand-on-primary) hover:bg-(--color-feedback-negative) active:bg-(--color-feedback-negative)' },
      // Focus ring and disabled: one look for every button.
      { class: 'focus-visible:outline-(length:--border-width-strong) focus-visible:outline-offset-(--border-width-strong) outline-(--color-feedback-accent) disabled:bg-(--color-surface-muted) disabled:text-(--color-text-secondary) disabled:border-transparent disabled:opacity-100' },
    ],
  },
  card: {
    slots: {
      root: 'rounded-(--radius-md) border border-transparent',
      header: 'p-(--space-16) sm:px-(--space-16) not-last:pb-0',
      title: 'text-(length:--typography-title-font-size)/(--typography-title-line-height) font-(--typography-title-font-weight)',
      description: 'mt-(--space-4) text-(length:--typography-caption-font-size)/(--typography-caption-line-height)',
      body: 'p-(--space-16) sm:p-(--space-16) not-first:pt-(--space-12) not-last:pb-0 text-(length:--typography-caption-font-size)/(--typography-caption-line-height)',
      footer: 'px-(--space-16) pt-(--space-12) pb-(--space-16) sm:px-(--space-16)',
    },
    variants: {
      variant: {
        outline: { root: 'ring-0 divide-y-0 border-(--color-border-default)' },
        soft: { root: 'divide-y-0 bg-(--color-surface-page)' },
      },
    },
  },
};
