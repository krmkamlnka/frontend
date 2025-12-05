<script setup lang="ts">
import {useDefectActStore} from '@/stores/defectActStore';
import {Button} from '@/components/ui/button';
import MaterialItem from './MaterialItem.vue';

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

      <MaterialItem :workIndex="workIndex" :materialIndex="materialIndex" class="w-full" />
      <Button
          variant="destructive" size="sm"
          @click="store.removeMaterial(workIndex, materialIndex)"
          class="self-stretch md:self-end w-full md:w-auto">
        Удалить
      </Button>
    </div>

    <Button variant="outline" size="sm"
            @click="store.addMaterial(workIndex)">
      Добавить материал</Button>
  </div>
</template>
