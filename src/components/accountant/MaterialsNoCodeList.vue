<script setup lang="ts">
import { cn } from '@/lib/utils.ts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {useUserStore} from "@/stores/userStore.ts";
import {useRouter} from "vue-router";
import {onMounted, ref} from "vue";
import type {
  MaterialFull,
  MaterialShort
} from "@/types/types.ts"
import {Button} from "@/components/ui/button";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import MaterialsDialog from "@/components/accountant/MaterialsDialog.vue";
import wareHouseAPI from "@/api/wareHouseAPI.ts";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const loading = ref(true);
const loadingItem = ref(false);
const successMessage = ref<string|null>(null);
const errorMessage = ref<string|null>(null);

const materialShort = ref<MaterialShort[]>([]);
const materialFull = ref<MaterialFull| null>(null);
const isDialogOpen = ref(false);

const assignDialogOpen = ref(false);
const assignItemId = ref<number|null>(null);
const newCode = ref("");

onMounted(async () => {
  loading.value = true;
  errorMessage.value=null;
  try {
    await userStore.checkAuth();

    if (!userStore.isAuthenticated) {
      errorMessage.value = "Пожалуйста, войдите в систему";
      await router.push({ path: "/login" });
      return;
    }

    await loadAllMaterialsNoCode();

  } catch (err) {
    console.error(err);
    errorMessage.value = "Ошибка аутентификации или сети. Пожалуйста, войдите снова.";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
});

function openAssignDialog(id: number) {
  assignItemId.value = id;
  newCode.value = "";
  assignDialogOpen.value = true;
}

function extractMessage(resp: any) {
  if (!resp) return null;
  return resp?.data?.message
      || resp?.data?.error
      || (typeof resp?.data === 'string' ? resp.data : null)
      || resp?.statusText
      || null;
}

async function submitAssignCode() {
  if (!assignItemId.value) return;

  successMessage.value = null;
  errorMessage.value = null;

  try {
    const response = await wareHouseAPI.assignCodeForItem(assignItemId.value, newCode.value);

    if (response && response.status >= 200 && response.status < 300) {
      assignDialogOpen.value = false;
      successMessage.value = "Код присвоен!";
      await loadAllMaterialsNoCode();
      return;
    }

    const serverMsg = extractMessage(response) || `Ошибка: ${response?.status || 'unknown'}`;
    errorMessage.value = serverMsg;

  } catch (err: any) {
    const serverMsg = extractMessage(err?.response) || err?.message || "Не удалось присвоить код";
    errorMessage.value = serverMsg;
  }
}

async function loadAllMaterialsNoCode() {
  const response = await wareHouseAPI.getAllMaterialsNoCodes();

  if (response?.data && response.status === 200) {

    const materials = Array.isArray(response.data) ? response.data : [];

    materialShort.value = materials;

  } else {
    errorMessage.value =
        response?.data?.message || "Не удалось загрузить список материалов.";
  }
}




async function loadFullItem(id: number) {
  loadingItem.value=true;
  materialFull.value = null;
  errorMessage.value = null;

  const response = await wareHouseAPI.getMaterialById(id);
  if (response?.data) {
    materialFull.value = response.data;
    isDialogOpen.value = true;
  } else {
    errorMessage.value = response?.data?.message || "Не удалось загрузить детали выбранного акта.";
  }
  loadingItem.value=false;
}

const handleDialogClose = () => {
  isDialogOpen.value = false;
  materialFull.value = null;
};

const handleAlertClose = () =>{
  errorMessage.value = null;
  successMessage.value = null;
}

</script>

<template>
  <div @click="handleAlertClose" :class="cn('flex flex-col gap-6 p-4 md:p-6 h-full w-full max-w-full', props.class)">
    <div class="flex items-center justify-between mt-4">

    </div>
    <Card class="w-full">
      <CardHeader>
        <CardTitle>Склад</CardTitle>
        <CardDescription>
          Материалы без кода:
        </CardDescription>
      </CardHeader>
      <CardContent class="w-full">
        <div v-if="loading && materialShort.length === 0" class="text-center p-4">
          Загрузка списка материалов без кода...
        </div>
        <div v-else-if="!loading && materialShort.length === 0 && !errorMessage" class="text-center p-4">
          Материалы без кода не найдены.
        </div>
        <div v-else class="space-y-4">
          <table class="min-w-full table-fixed border rounded-lg overflow-hidden text-sm">
            <thead class="bg-gray-100">
            <tr>
              <th class="p-2 w-16 text-start">ID</th>
              <th class="p-2 w-64 text-start">Название</th>
              <th class="p-2 w-22 text-center">Код</th>
              <th class="p-2 w-24 text-center">Доступно</th>
              <th class="p-2 w-20 text-center">Ед.</th>
              <th class="p-2 w-24"></th>
            </tr>
            </thead>

            <tbody>
            <tr v-for="mat in materialShort" :key="mat.id" class="border-b hover:bg-gray-50">
              <td class="p-2">{{ mat.id }}</td>
              <td class="p-2">{{ mat.name }}</td>
              <td class="p-2 text-right flex items-center justify-center">
                <Button @click="openAssignDialog(mat.id)">Присвоить код</Button>
              </td>
              <td class="p-2 text-center">{{ mat.availableQty }}</td>
              <td class="p-2 text-center">{{ mat.unit }}</td>


              <td class="p-2 text-right">
                <Button @click="loadFullItem(mat.id)">Детали</Button>
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <MaterialsDialog
        :item="materialFull"
        :isOpen="isDialogOpen"
        @close="handleDialogClose"
    />

  </div>
  <div
      @click="handleAlertClose"
      class="fixed top-15 left-0 right-0 z-50 flex justify-center">
    <div class="w-full max-w-sm flex flex-col gap-3 px-4">
      <Alert v-if="successMessage" variant="default" class="bg-green-100 border-green-400 text-green-800 shadow-lg">
        <AlertTitle>Успех!</AlertTitle>
        <AlertDescription>
          {{ successMessage }}
        </AlertDescription>
      </Alert>
      <Alert v-if="errorMessage" variant="destructive" class="shadow-lg">
        <AlertTitle>Ошибка!</AlertTitle>
        <AlertDescription>
          {{ errorMessage }}
        </AlertDescription>
      </Alert>
    </div>
  </div>

  <div class="">
    <Dialog :open="assignDialogOpen" @update:open="assignDialogOpen = false">

      <!-- ЗАТЕМНЕНИЕ ФОНА -->
      <div class="fixed inset-0 bg-black/50 z-40"></div>

      <!-- МОДАЛКА -->
      <DialogContent
          class="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
             sm:max-w-2xl w-full bg-white dark:bg-neutral-900
             rounded-xl shadow-2xl p-6 space-y-4"
      >
        <DialogHeader class="space-y-2">
          <DialogTitle class="text-xl font-semibold">Присвоение кода</DialogTitle>
          <br>
          <DialogDescription class="text-base opacity-80">
            Введите новый инвентарный номер для выбранного материала.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-3">
          <input
              v-model="newCode"
              class="border p-3 rounded w-full text-base"
              placeholder="Введите код..."
          />
        </div>

        <DialogFooter class="flex justify-end gap-3 pt-4">
          <Button variant="outline" @click="assignDialogOpen = false">Отмена</Button>
          <Button @click="submitAssignCode">Сохранить</Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>




  </div>

  <div
      @click="handleAlertClose"
      class="fixed top-15 left-0 right-0 z-50 flex justify-center">
    <div class="w-full max-w-sm flex flex-col gap-3 px-4">
      <Alert v-if="successMessage" variant="default" class="bg-green-100 border-green-400 text-green-800 shadow-lg">
        <AlertTitle>Успех!</AlertTitle>
        <AlertDescription>
          {{ successMessage }}
        </AlertDescription>
      </Alert>
      <Alert v-if="errorMessage" variant="destructive" class="shadow-lg">
        <AlertTitle>Ошибка!</AlertTitle>
        <AlertDescription>
          {{ errorMessage }}
        </AlertDescription>
      </Alert>
    </div>
  </div>



</template>