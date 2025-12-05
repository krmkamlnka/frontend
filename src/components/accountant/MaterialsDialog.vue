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
import type { MaterialFull} from "@/types/types.ts"


const props = defineProps<{
  item: MaterialFull | null;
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
        <DialogTitle>Детальная Информация</DialogTitle>
        <DialogDescription>
          Информация о материале
        </DialogDescription>
      </DialogHeader>

      <div v-if="!props.item" class="p-4 text-center">
        Загрузка данных материала...
      </div>
      <div v-else class="max-h-60 overflow-y-auto space-y-4 p-2">
        <div><strong>Внешний айди: </strong>{{ props.item.itemExternalId }}</div>
        <div><strong>Инвентарный номер (код): </strong>{{ props.item.code }}</div>
        <div><strong>Счёт учёта: </strong>{{ props.item.accountType }}</div>
        <div><strong>Учетная цена: </strong>{{ props.item.accountingPrice }} тг.</div>
        <div><strong>Доступное количество: </strong>{{ props.item.availableQty }} {{props.item.type}}</div>
        <div><strong>В брони: </strong>{{ props.item.reservedQty }} {{props.item.type}}</div>
      </div>

      <DialogFooter class="sm:justify-start flex-col sm:flex-row gap-2">
        <Button @click="handleClose" class="w-full md:w-auto" variant="outline">
          Закрыть
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
