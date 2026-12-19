import type { DefineComponent } from 'vue';

declare const component: DefineComponent<{ state: 'loading' | 'error' }, {}, {}, {}, {}, {}, {}, { retry: () => void }>;
export default component;
