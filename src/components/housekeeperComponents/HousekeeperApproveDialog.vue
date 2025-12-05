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
  isLoading?: boolean;
}>();

const emit = defineEmits(['approve', 'reject', 'close']);

const handleApprove = () => {
  if (props.item) {
    emit('approve', props.item.id);
  }
};

const handleReject = () => {
  if (props.item) {
    emit('reject', props.item.id);
  }
};

const handleClose = () => {
  emit('close');
};
</script>

<template>

  <Dialog :open="isOpen" @update:open="handleClose">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Утверждение дефектного акта</DialogTitle>
        <DialogDescription>
          Проверьте список работ и материалов перед утверждением.
        </DialogDescription>
      </DialogHeader>

      <div v-if="!item" class="p-4 text-center">
        Загрузка данных акта...
      </div>
      <div v-else class="max-h-60 overflow-y-auto space-y-4 p-2">
        <div><strong>Пользователь создавший акт: </strong>{{ item.createdBy }}</div>
        <div><strong>Утверждающий: </strong>{{ item.approver }}</div>
        <div><strong>Диспетчер: </strong>{{ item.dispatcher }}</div>
        <div><strong>Дата создания: </strong>{{ item.createdAt }}</div>
        <div><strong>Помещение: </strong>{{ item.space }}</div>

        <div v-for="(work, workIndex) in item.works"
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
        <Button @click="handleApprove" :disabled="isLoading" class="w-full md:w-auto">
          {{ isLoading ? 'Обработка...' : 'Утвердить' }}
        </Button>

        <Button @click="handleReject" :disabled="isLoading" variant="destructive" class="text-sm w-full md:w-auto">
          {{ isLoading ? 'Обработка...' : 'Отклонить' }}
        </Button>

        <Button @click="handleClose" :disabled="isLoading" class="w-full md:w-auto" variant="outline">
          Закрыть
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
