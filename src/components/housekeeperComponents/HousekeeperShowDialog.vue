<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';
import {
  Dialog,
  DialogHeader,
  DialogFooter,
  DialogContent,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";

import {Button} from "@/components/ui/button";
import type {DefectiveActListItem} from "@/types/types.ts"


const props = defineProps<{
  item: DefectiveActListItem | null;
  isOpen: boolean;
}>();

const emit = defineEmits([ 'close']);

const handleClose = () => {
  emit('close');
};
</script>

<template>

  <Dialog :open="props.isOpen" @update:open="handleClose">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Просмотр заявки на техническое обслуживание</DialogTitle>
        <DialogDescription>
          Детали заявки
        </DialogDescription>
      </DialogHeader>

      <div v-if="!props.item" class="p-4 text-center">
        Загрузка данных заявки...
      </div>
      <div v-else class="max-h-60 overflow-y-auto space-y-4 p-2">
        <div><strong>Создано пользователем: </strong>{{ props.item.createdBy }}</div>
        <div><strong>Утверждающий: </strong>{{ props.item.approver }}</div>
        <div><strong>Диспетчер: </strong>{{ props.item.dispatcher }}</div>
        <div><strong>Дата создания: </strong>{{ props.item.createdAt }}</div>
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
