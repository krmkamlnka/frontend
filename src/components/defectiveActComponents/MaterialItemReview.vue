<script setup lang="ts">
import {computed} from "vue";
import {useDefectActStore} from "@/stores/defectActStore";
import type {MaterialItem} from "@/types/types.ts";

const store = useDefectActStore();

const props = defineProps<{
  workIndex: number;
  materialIndex: number;
}>();

const materialItem = computed<MaterialItem>( ()=>{
    const work = store.form.works[props.workIndex];
    return work?.materials[props.materialIndex] ?? {materialExternalId: "", quantity: 0 };
});

const selectedMaterialName = computed(() => {
  const material = store.availableMaterials.find(
      (m) => m.itemExternalId === materialItem.value.materialExternalId
  );
  return material?.name ?? "";
});

const selectedMaterialUnit = computed(() => {
  const material = store.availableMaterials.find(
      (m) => m.itemExternalId === materialItem.value.materialExternalId
  );
  return material?.unit ?? "";
});
</script>

<template>
    <div class="flex flex-col gap-3 md:flex-row md:items-end md:gap-3 flex-grow">
 <div class="flex-grow">
   <div><strong> Материал: </strong>
     {{selectedMaterialName}} {{materialItem.quantity}} {{selectedMaterialUnit}}.</div>
       </div>
  </div>
</template>