<template lang="pug">
.admin-header
  Breadcrumb(v-if="items && items.length" :home="home" :model="items" class="admin-header__crumbs")
    template(#item="{ item, props: itemProps }")
      RouterLink(v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom)
        a(:href="href" @click="navigate" v-bind="itemProps.action") {{ item.label }}
      span(v-else v-bind="itemProps.action") {{ item.label }}

  .admin-header__title-row
    h1.admin-header__title {{ title }}
    p.admin-header__subtitle(v-if="subtitle" v-html="subtitle")
</template>

<script setup>
import Breadcrumb from 'primevue/breadcrumb'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  items: { type: Array, default: () => [] },
})

const home = { icon: 'pi pi-home', route: '/' }
</script>

<style scoped lang="scss">
.admin-header {
  margin-bottom: 24px;
}

.admin-header__crumbs {
  background: transparent;
  border: none;
  padding: 0 0 12px;

  :deep(.p-breadcrumb-list) { gap: 4px; }
  :deep(a), :deep(span) {
    font-size: 13px;
    color: var(--mute);
    font-weight: 500;
  }
  :deep(.p-breadcrumb-separator) { color: var(--mute); opacity: 0.5; }
  :deep(li:last-child a), :deep(li:last-child span) {
    color: var(--text);
    font-weight: 600;
  }
}

.admin-header__title-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.admin-header__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.4rem;
  color: var(--text);
  letter-spacing: -0.01em;
}

.admin-header__subtitle {
  margin: 0;
  font-size: var(--fs-md);
  color: var(--mute);
}

@media (max-width: 768px) {
  .admin-header__title { font-size: 1.15rem; }
}
</style>
