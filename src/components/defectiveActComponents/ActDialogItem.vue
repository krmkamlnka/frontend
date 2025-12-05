<script setup lang="ts">
import {defineEmits, defineProps, ref, watch} from 'vue';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

import {Button} from "@/components/ui/button";
import type {DefectiveActListItem} from "@/types/types.ts"
import formateDateModule from "@/scriprs/formateDate.ts"


const props = defineProps<{
  item: DefectiveActListItem | null;
  isOpen: boolean;
}>();

const emit = defineEmits([ 'close']);

const formatedDateCreation = ref<string | null>(null);
const formatedDateModified = ref<string | null>(null);

const updateFormattedDates = (currentItem: DefectiveActListItem | null) => {
  if (currentItem) {

    const dateStringCreation = currentItem?.createdAt || '2012-12-12T12:12:12.502584';
    formatedDateCreation.value = formateDateModule.formateDate(new Date(dateStringCreation));

    const dateStringModified = currentItem?.updatedAt || '2012-12-12T12:12:12.502584';
    formatedDateModified.value = formateDateModule.formateDate(new Date(dateStringModified));

  } else {
    formatedDateCreation.value = null;
    formatedDateModified.value = null;
  }
};

watch(() => props.item, (newItem) => {
  updateFormattedDates(newItem);
}, { immediate: true });

const handleClose = () => {
  emit('close');
};
</script>

<template>

  <Dialog :open="props.isOpen" @update:open="handleClose">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Утверждение дефектного акта</DialogTitle>
        <DialogDescription>
          Проверьте список работ и материалов перед утверждением.
        </DialogDescription>
      </DialogHeader>

      <div v-if="!props.item" class="p-4 text-center">
        Загрузка данных акта...
      </div>
      <div v-else class="max-h-60 overflow-y-auto space-y-4 p-2">
        <div><strong>Пользователь создавший акт: </strong>{{ props.item.createdBy }}</div>
        <div><strong>Утверждающий: </strong>{{ props.item.approver }}</div>
        <div><strong>Диспетчер: </strong>{{ props.item.dispatcher }}</div>
        <div><strong>Дата создания: </strong>{{ formatedDateCreation }}</div>
        <div><strong>Дата изменения: </strong>{{ formatedDateModified }}</div>
        <div><strong>Помещение: </strong>{{ props.item.space }}</div>

        <div v-for="(work, workIndex) in props.item.works"
             :key="workIndex"
             class="border-b pb-4">
          <h4 class="font-semibold mb-2">
            Работа #{{ workIndex + 1 }}: {{ work?.description || 'Нет описания' }}</h4>

          <ul class="list-disc list-inside ml-4 space-y-1 text-sm text-gray-600">
            <li v-for="(material, materialIndex) in work.materials" :key="materialIndex">
              Материал: {{material.code}}: {{ material.name }}
              - Кол-во: {{ material.quantity }} {{material.type}}
            </li>
          </ul>
        </div>
      </div>

      <DialogFooter class="sm:justify-start flex-col sm:flex-row gap-2">
        <Button @click="handleClose" class="w-full md:w-auto" variant="outline">
          Закрыть
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
