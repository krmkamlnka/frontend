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

const searchName = ref("");
const searchCode = ref("");

const sortBy = ref<"ID" | "NAME" | "CODE" | "CREATED_AT">("ID");

const number = ref(0);
const size = ref(20);
const totalPages = ref(0);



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

    await loadAllFilteredMaterials();

  } catch (err) {
    console.error(err);
    errorMessage.value = "Ошибка аутентификации или сети. Пожалуйста, войдите снова.";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
});


async function loadAllFilteredMaterials() {
  const response = await wareHouseAPI.getAllFilteredMaterials({
    name: searchName.value || undefined,
    code: searchCode.value || undefined,
    number: number.value + 1,
    size: size.value,
    sortBy: sortBy.value,
  });

  if (response?.data) {
    materialShort.value = response.data.content;
    totalPages.value = response.data.totalPages;
  }
}

function setSort(value: "ID" | "NAME" | "CODE" | "CREATED_AT") {
  sortBy.value = value;
  loadAllFilteredMaterials();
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
  <div :class="cn('flex flex-col gap-6 p-4 md:p-6 w-full max-w-full', props.class)">
    <div class="flex items-center justify-between mt-4">

      <!-- ВЫБОР КОЛ-ВА ЭЛЕМЕНТОВ -->
      <div class="flex items-center gap-2">
        <span>Показывать:</span>
        <select
            v-model.number="size"
            @change="number = 0; loadAllFilteredMaterials()"
            class="border p-2 rounded"
        >
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
          <option :value="100">100</option>
        </select>
      </div>

      <!-- ПАГИНАЦИЯ -->
      <div class="flex items-center gap-4">
        <Button :disabled="number === 0" @click="number--; loadAllFilteredMaterials()">
          Назад
        </Button>

        <span>Страница {{ number + 1 }} из {{ totalPages }}</span>

        <Button :disabled="number + 1 >= totalPages" @click="number++; loadAllFilteredMaterials()">
          Далее
        </Button>

      </div>

    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input
          v-model="searchName"
          @input="number = 0; loadAllFilteredMaterials()"
          class="border p-2 rounded w-full"
          placeholder="Поиск по названию..."
      >

      <input
          v-model="searchCode"
          @input="number = 0; loadAllFilteredMaterials()"
          class="border p-2 rounded w-full"
          placeholder="Поиск по коду..."
      >
    </div>



    <Card class="w-full">
      <CardHeader>
        <CardTitle>Склад</CardTitle>
        <CardDescription>
          Материалы:
        </CardDescription>
      </CardHeader>
      <CardContent class="w-full">
        <div v-if="loading && materialShort.length === 0" class="text-center p-4">
          Загрузка списка материалов...
        </div>
        <div v-else-if="!loading && materialShort.length === 0 && !errorMessage" class="text-center p-4">
          Материалы не найдены.
        </div>
        <div v-else class="space-y-4">
          <table class="min-w-full border rounded-lg overflow-hidden text-sm">
            <thead class="bg-gray-100">
            <tr>
              <th class="p-2 cursor-pointer" @click="setSort('ID')">ID</th>
              <th class="p-2 cursor-pointer" @click="setSort('NAME')">Название</th>
              <th class="p-2 cursor-pointer" @click="setSort('CODE')">Код</th>
              <th class="p-2">Доступно</th>
              <th class="p-2">В резерве</th>
              <th class="p-2">Ед.</th>
              <th class="p-2"></th>
            </tr>
            </thead>

            <tbody>
            <tr v-for="mat in materialShort" :key="mat.id" class="border-b hover:bg-gray-50">
              <td class="p-2">{{ mat.id }}</td>
              <td class="p-2">{{ mat.name }}</td>
              <td class="p-2 text-center">{{ mat.code }}</td>
              <td class="p-2 text-center">{{ mat.availableQty }}</td>
              <td class="p-2 text-center">{{ mat.reservedQty }}</td>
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

  <div class="flex items-center justify-center gap-4 mt-4">
    <Button :disabled="number === 0" @click="number--; loadAllFilteredMaterials()">
      Назад
    </Button>

    <span>Страница {{ number + 1 }} из {{ totalPages }}</span>

    <Button :disabled="number + 1 >= totalPages" @click="number++; loadAllFilteredMaterials()">
      Далее
    </Button>

  </div>

</template>