<script setup lang="ts">
import {cn} from '@/lib/utils.ts';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {useUserStore} from "@/stores/userStore.ts";
import {useRouter} from "vue-router";
import {onMounted, ref} from "vue";
import type {DefectiveActListItem, DefectiveActListShort} from "@/types/types.ts"
import coreAPI from "@/api/coreAPI.ts";
import {Button} from "@/components/ui/button";
import ActDialogApproveItem from './ActDialogApproveItem.vue';
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import {Spinner} from "@/components/ui/spinner";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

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
  if (!userStore.user?.external_id) {
    errorMessage.value = "Нет данных пользователя для утверждения.";
    handleDialogClose();
    return;
  }
  const approver = userStore.user.external_id;
  const response = await coreAPI.getDefectiveActsByExternalId(approver);
  if (response?.data && response.status === 200) {
    defectiveActShort.value = response.data;
  } else {
    errorMessage.value = response?.data?.message || "Не удалось загрузить список дефектных актов.";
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
  if (!userStore.user?.external_id) {
    errorMessage.value = "Нет данных пользователя для утверждения.";
    handleDialogClose();
    return;
  }
  const approver = userStore.user.external_id;

  try {
    const response = await coreAPI.approveDefectiveActById({requestId, approver} );

    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = "Акт успешно утверждён";
      await loadActsShort()
    } else {
      errorMessage.value = response?.data?.message || "Ошибка утверждения акта.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Не удалось утвердить акт из за сетевой ошибки.";
  }
  handleDialogClose();
}

async function rejectAct(requestId: number) {
  successMessage.value = null;
  errorMessage.value = null;

  if (!userStore.user?.external_id) {
    errorMessage.value = "Нет данных пользователя для отклонения акта.";
    handleDialogClose();
    return;
  }
  const approver = userStore.user.external_id;

  try {
    const response = await coreAPI.rejectDefectiveActById({requestId, approver} );

    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = "Акт успешно отклонен";
      handleDialogClose();
      await loadActsShort();
    } else {
      errorMessage.value = response?.data?.message || "Ошибка отклонения акта.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Hе удалось отклонить акт из за сетевой ошибки.";
  }
  handleDialogClose();
}

const handleDialogClose = () => {
  isDialogOpen.value = false;
  defectiveActListItem.value = null;
};

const handleAlertClose = () =>{
  errorMessage.value = null;
  successMessage.value = null;
}
</script>

<template>
  <div
      @click="handleAlertClose"
      :class="cn('flex flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto', props.class)">
    <Card>
      <CardHeader>
        <CardTitle>Список Дефектных актов</CardTitle>
        <CardDescription>
          Список дефектных актов и их состояний
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading && defectiveActShort.length === 0" class="text-center p-4">
          Загрузка списка дефектных актов...
        </div>
        <div v-else-if="!loading && defectiveActShort.length === 0 && !errorMessage" class="text-center p-4">
          Дефектные акты не найдены.
        </div>
        <div v-else class="space-y-4">
          <Card v-for="actShort in defectiveActShort"
                :key="actShort.id"
                class="p-4 shadow-sm">
            <div class="space-y-3">
              <!-- Основная информация -->
              <div class="font-bold text-lg"> Номер Дефектного акта: {{ actShort.defectActNumber }}</div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                <div><strong>Пользователь создавший акт: </strong> {{ actShort.createdBy }}</div>
                <div><strong>Помещение где предстоит ремонт: </strong> {{ actShort.spaceTitle }}</div>
                <div><strong>Статус заявки: </strong> {{ actShort.status}}</div>
              </div>
              <div class="pt-3 border-t">
                <div class="flex flex-col sm:flex-row gap-2">

                  <div class="flex gap-2 w-full sm:w-auto">
                    <div class="flex flex-col-reverse md:flex-row justify-between items-center gap-4">

                      <Button
                          class="w-full md:w-auto"
                          @click.prevent="loadActsItem(actShort.id)"
                      >
                        <Spinner v-if="loadingItem"/>
                        Проверить и утвердить
                      </Button>

                    </div>

                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </CardContent>
    </Card>

    <ActDialogApproveItem
        :item="defectiveActListItem"
        :isOpen="isDialogOpen"
        @approve="approveAct"
        @reject="rejectAct"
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
</template>