<script setup lang="ts">
defineProps<{ state: "loading" | "error" }>();
const emit = defineEmits<{ (event: "retry"): void }>();
</script>

<template>
  <section class="launch-section" aria-label="Recently Launched">
    <header class="section-header">
      <h2>Recently Launched</h2>
      <div class="header-controls" aria-hidden="true">
        <span class="filter">Condo <span>⌄</span></span
        ><span class="view-more">View More ↗</span>
      </div>
    </header>
    <div v-if="state === 'loading'" class="state loading" role="status">
      <span class="spinner" aria-hidden="true"></span>
      <span>Loading...</span>
    </div>
    <div v-else class="state error" role="alert">
      <svg
        class="offline"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path
          d="M2 2l20 20M4 9a15 15 0 0 1 15 0M7 12a10 10 0 0 1 7-2M10 16a5 5 0 0 1 3-.5M12 20h.01"
        />
      </svg>
      <strong>Couldn't load the data</strong>
      <span>Check your connection, then try again.</span>
      <button type="button" @click="emit('retry')">
        <span aria-hidden="true">⟳</span> Try Again
      </button>
    </div>
  </section>
</template>

<style scoped>
.launch-section {
  position: relative;
  box-sizing: border-box;
  min-height: 400px;
  padding-bottom: 16px;
  border-bottom: 1px solid #d0d5dd;
  background: #ebebeb;
  color: var(--color-launch-card-title, #111827);
  font-family: inherit;
}
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
}
h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.header-controls {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
}
.filter {
  display: flex;
  justify-content: space-between;
  gap: 36px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  padding: 6px 10px;
  color: #475569;
}
.view-more {
  color: #172554;
  font-weight: 600;
}
.state {
  min-height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.loading {
  color: #667085;
  font-size: 14px;
  line-height: 20px;
}
.spinner {
  margin: 20px;
  width: 24px;
  height: 24px;
  box-sizing: border-box;
  border: 2px solid #fed7aa;
  border-top-color: #ea580c;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
}
.error {
  gap: 8px;
  font-size: 14px;
}
.offline {
  width: 32px;
  height: 32px;
  margin-bottom: 4px;
  color: #ef4444;
}
.error strong {
  font-size: 16px;
}
.error > span {
  color: #64748b;
}
.error button {
  margin-top: 8px;
  border: 0;
  background: transparent;
  color: #172554;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.error button:focus-visible {
  outline: 2px solid #172554;
  outline-offset: 3px;
}
</style>
