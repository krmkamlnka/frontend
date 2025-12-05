<script setup lang="ts">
import {computed} from "vue";
import {useDefectActStore} from "@/stores/defectActStore";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import type {MaterialItem} from "@/types/types.ts";

const store = useDefectActStore();

const props = defineProps<{
  workIndex: number;
  materialIndex: number;
}>();

const materialItem = computed<MaterialItem>( {
  get(){
    const work = store.form.works[props.workIndex];
    return work?.materials[props.materialIndex] ?? {materialExternalId: "", quantity: 0 };
  },
  set(newValue: MaterialItem) {
    const work = store.form.works[props.workIndex];
    if (work) {
      work.materials[props.materialIndex] = newValue;
    }
  }
});

const selectedMaterialUnit = computed(() => {
  const material = store.availableMaterials.find(
      (m) => m.itemExternalId === materialItem.value.materialExternalId
  );
  return material?.unit ?? "";
});

const selectedMaterialAvailableQty = computed(() => {
  const material = store.availableMaterials.find(
      (m) => m.itemExternalId === materialItem.value.materialExternalId
  );
  return material?.quantity ?? "";
});

</script>

<template>
    <div class="flex flex-col gap-3 md:flex-row md:items-end md:gap-3 flex-grow">
 <div class="flex-grow">
      <Label class="block text-xs font-medium text-gray-700">Материал</Label>
      <Select v-model="materialItem.materialExternalId">
        <SelectTrigger>
          <SelectValue placeholder="Выберите материал" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
              v-for="item in store.availableMaterials"
              :key="item.id"
              :value="item.itemExternalId"
          >
            {{ item.code }}: {{ item.name }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div class="w-full md:w-24">
      <Label class="block text-xs font-medium text-gray-700">Ед. изм.</Label>
      <Input :model-value="selectedMaterialUnit" disabled />
    </div>
    <div class="w-full md:w-32">
      <Label class="block text-xs font-medium text-gray-700">Количество</Label>
      <Input v-model.number="materialItem.quantity" type="number" min="1" :max="selectedMaterialAvailableQty" />
    </div>
  </div>
</template>