<script setup lang="ts">
import {useDefectActStore} from '@/stores/defectActStore';
import MaterialItemReview from "@/components/defectiveActComponents/MaterialItemReview.vue";

const store = useDefectActStore();

defineProps<{
  workIndex: number;
}>();
</script>

<template>
  <div class="space-y-3 p-3 bg-gray-50 rounded-md">
    <h4 class="text-md font-medium">Материалы для данной работы</h4>

    <div v-for="(_, materialIndex) in store.form.works[workIndex]!.materials"
         :key="materialIndex"
         class="flex flex-col md:flex-row items-start md:items-end gap-3">

      <MaterialItemReview :workIndex="workIndex" :materialIndex="materialIndex" class="w-full" />
    </div>
  </div>
</template>
