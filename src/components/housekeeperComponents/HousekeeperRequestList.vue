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
  DefectiveActListItem,
  DefectiveActListShort
} from "@/types/types.ts"
import coreAPI from "@/api/coreAPI.ts";
import {Button} from "@/components/ui/button";
import {Spinner} from "@/components/ui/spinner";
import HousekeeperApproveDialog from "@/components/housekeeperComponents/HousekeeperApproveDialog.vue";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const pdfUrl = ref<string | null>(null);
const loading = ref(true);
const loadingItem = ref(false);
const successMessage = ref<string|null>(null);
const errorMessage = ref<string|null>(null);

const defectiveActShort = ref<DefectiveActListShort[]>([]);
const defectiveActListItem = ref<DefectiveActListItem| null>(null);
const isDialogOpen = ref(false);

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

    await loadActsShort();

  } catch (err) {
    console.error(err);
    errorMessage.value = "Ошибка аутентификации или сети. Пожалуйста, войдите снова.";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
});

async function loadActsShort() {
  const response = await coreAPI.getDefectiveActs();
  if (response?.data && response.status === 200) {
    defectiveActShort.value = response.data;
  } else {
    errorMessage.value = response?.data?.message || "Не удалось загрузить список заявок на установку.";
  }
}

async function loadActsItem(id: number) {
  loadingItem.value=true;
  defectiveActListItem.value = null;
  errorMessage.value = null;

  const response = await coreAPI.getDefectiveActsById(id);
  if (response?.data) {
    defectiveActListItem.value = response.data;
    isDialogOpen.value = true;
  } else {
    errorMessage.value = response?.data?.message || "Не удалось загрузить детали выбранного акта.";
  }
  loadingItem.value=false;
}

async function approveAct(requestId: number) {
  successMessage.value = null;
  errorMessage.value = null;
  loadingItem.value = true;

  if (!userStore.user?.external_id) {
    errorMessage.value = "Нет данных пользователя для утверждения.";
    loadingItem.value = false;
    return;
  }

  try {
    const response = await coreAPI.approveByStoreKeeper({
      requestId,
      approver: userStore.user.external_id
    });

    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = "Акт успешно утверждён";

      // 🔥 Сохраняем PDF URL
      if (response?.data?.url) {
        pdfUrl.value = response.data.url;
      } else if (typeof response.data === "string") {
        pdfUrl.value = response.data; // просто строка
      }

      isDialogOpen.value = false;
      await loadActsShort();
    } else {
      console.error("Approve error response:", response?.data);
      errorMessage.value = response?.data?.message || "Ошибка утверждения акта.";
    }
  } catch (error) {
    console.error("Approve error:", error);
    errorMessage.value = "Не удалось утвердить акт из за сетевой ошибки.";
  } finally {
    loadingItem.value = false;
  }
}

async function rejectAct(requestId: number) {
  successMessage.value = null;
  errorMessage.value = null;
  loadingItem.value = true;

  if (!userStore.user?.external_id) {
    errorMessage.value = "Нет данных пользователя для утверждения.";
    loadingItem.value = false;
    return;
  }

  try { const response = await coreAPI.rejectDefectiveActById({requestId, approver: userStore.user?.external_id} );
    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = "Акт успешно отклонён";
      isDialogOpen.value = false; await loadActsShort();
    } else {
      errorMessage.value = response?.data?.error || "Ошибка отклонения акта.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Не удалось отклонить акт из за сетевой ошибки.";
  } finally {
    loadingItem.value = false;
  }
}

const handleDialogClose = () => {
  isDialogOpen.value = false;
  defectiveActListItem.value = null;
};

const handleDialogApprove = (id: number) => {
  approveAct(id);
};

const handleDialogReject = (id: number) => {
  rejectAct(id);
};
const handleAlertClose = () =>{
  errorMessage.value = null;
  successMessage.value = null;
}


</script>

<template>
  <div :class="cn('flex flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto', props.class)">
    <!-- Success Message -->
    <div v-if="successMessage" class="p-4 bg-green-100 text-green-800 rounded-lg shadow-sm flex justify-between items-center">
      <span>{{ successMessage }}</span>
      <button @click="handleAlertClose" class="text-xl">×</button>
    </div>

    <!-- Error Message -->
    <div v-if="errorMessage" class="p-4 bg-red-100 text-red-800 rounded-lg shadow-sm flex justify-between items-center">
      <span>{{ errorMessage }}</span>
      <button @click="handleAlertClose" class="text-xl">×</button>
    </div>

    <!-- PDF ссылка -->
    <div v-if="pdfUrl" class="p-4 bg-blue-50 text-blue-700 rounded-lg shadow-sm">
      <a :href="pdfUrl" target="_blank" class="underline font-semibold">
        📄 Скачать расходную накладную
      </a>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Список заявок на установку</CardTitle>
        <CardDescription>
          Просмотр и управление заявками на установку, требующими проверки
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading && defectiveActShort.length === 0" class="flex justify-center items-center p-8">
          <Spinner class="w-8 h-8" />
        </div>
        <div v-else-if="!loading && defectiveActShort.length === 0 && !errorMessage" class="text-center p-4 text-gray-500">
          Заявки не найдены.
        </div>
        <div v-else class="space-y-4">
          <Card v-for="actShort in defectiveActShort"
                :key="actShort.id"
                class="p-4 shadow-sm hover:shadow-md transition-shadow">
            <div class="space-y-3">
              <!-- Основная информация -->
              <div class="font-bold text-lg text-blue-600">Номер заявки: {{ actShort.defectActNumber }}</div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                <div><strong>Создано пользователем: </strong> {{ actShort.createdBy }}</div>
                <div><strong>Помещение: </strong> {{ actShort.spaceTitle }}</div>
                <div><strong>Статус: </strong> 
                  <span :class="{
                    'text-yellow-600 font-semibold': actShort.status === 'APPROVED_FOR_WRITE_OFF',
                    'text-green-600 font-semibold': actShort.status === 'WRITEN_OFF',
                    'text-red-600 font-semibold': actShort.status === 'REJECTED',
                  }">
                    {{ actShort.status }}
                  </span>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="pt-3 border-t flex flex-col sm:flex-row gap-2">
                <Button
                    v-if="actShort.status === 'APPROVED_FOR_WRITE_OFF'"
                    @click.stop="loadActsItem(actShort.id)"
                    class="w-full sm:w-auto"
                >
                  Проверить и утвердить
                </Button>
                <span v-else class="text-sm text-gray-500 italic">
                  {{ actShort.status === 'APPROVED_FOR_WRITE_OFF' ? 'Утверждено' : 'Отклонено' }}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </CardContent>
    </Card>

    <!-- Approve/Reject Dialog -->
    <HousekeeperApproveDialog
        :item="defectiveActListItem"
        :isOpen="isDialogOpen"
        :isLoading="loadingItem"
        @approve="handleDialogApprove"
        @reject="handleDialogReject"
        @close="handleDialogClose"
    />
  </div>
</template>
