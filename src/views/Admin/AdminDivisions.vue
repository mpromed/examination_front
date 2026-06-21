<template lang="pug">
.admin-page(v-if="!globalStore.isMobile")
  AdminPageHeader(title="Подразделения" subtitle="Выберите подразделение, чтобы посмотреть результаты")

  .admin-page__list
    RouterLink.admin-list-item(
      v-for="division in globalStore.companyDivisions"
      :key="division.id"
      :to="{ name: 'DivisionResults', params: { division_id: division.id, group_id: route.params.group_id }, query: { division_name: division.name }}"
    )
      .admin-list-item__icon
        i.pi.pi-sitemap
      span.admin-list-item__title Подразделение {{ division.name }}
      i.pi.pi-chevron-right.admin-list-item__chevron
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { useGlobalStore } from '@/stores/globalStore'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'

const globalStore = useGlobalStore()
const router = useRouter()
const route = useRoute()

onBeforeMount(() => {
  if (globalStore.companyDivisions.length === 1) {
    const division = globalStore.companyDivisions[0]
    router.push({
      name: 'DivisionResults',
      params: { division_id: division.id, group_id: route.params.group_id },
      query: { division_name: division.name }
    })
  }
})
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.admin-list-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: box-shadow var(--motion-fast), border-color var(--motion-fast);

  &:hover {
    box-shadow: var(--shadow-sm);
    border-color: var(--primary-light);
  }
}

.admin-list-item__icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--color-primary-50);
  color: var(--primary);
  font-size: 15px;
}

.admin-list-item__title {
  flex: 1;
  font-size: var(--fs-md);
  font-weight: 500;
  color: var(--text);
}

.admin-list-item__chevron {
  color: var(--mute);
  font-size: 13px;
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>