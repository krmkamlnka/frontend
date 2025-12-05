<script setup lang="ts">
import {cn} from '@/lib/utils.ts';
import {Alert, AlertDescription, AlertTitle,} from '@/components/ui/alert'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {useUserStore} from "@/stores/userStore.ts";
import {useRouter} from "vue-router";
import {onMounted, ref} from "vue";
import type {DefectiveActListItem, DefectiveActListShort} from "@/types/types.ts"
import coreAPI from "@/api/coreAPI.ts";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const loading = ref(true);
const error = ref<string|null>(null);
const successMessage = ref<string|null>(null);
const errorMessage = ref<string|null>(null);
const formattedDate = ref<string|null>(null);

const defectiveActShort = ref<DefectiveActListShort[]>([]);
const defectiveActListItem = ref<DefectiveActListItem| null>(null);

onMounted(async () => {
  loading.value = true;
  errorMessage.value=null;
  try {
    await userStore.checkAuth();

    if (!userStore.isAuthenticated) {
      error.value = "Пожалуйста, войдите в систему";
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
  const response = await coreAPI.getDispatchersRequests();

  if (response?.data && response?.status === 200) {
    defectiveActShort.value = response.data;
  } else {
    errorMessage.value = response?.data?.message;
    defectiveActShort.value = []
  }
}

const handleAlertClose = () =>{
  errorMessage.value = null;
  successMessage.value = null;
}

async function loadActsItem(id: number) {
  defectiveActListItem.value = null;

  const response = await coreAPI.getDefectiveActsById(id);

  if (response?.data) {
    defectiveActListItem.value = response.data; // Убрали markRaw

    const date = new Date(defectiveActListItem.value?.createdAt ?? "RequestForSign 91 error ");
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')

    formattedDate.value = `${day}.${month}.${year} ${hours}:${minutes}:${seconds} `;
  } else {
    errorMessage.value = "Не удалось загрузить детали выбранного акта.";
  }
}

async function approveAct() {
  successMessage.value = null;
  errorMessage.value = null;

  const requestId = defectiveActListItem.value?.id;
  const approver = userStore?.user?.external_id;

  if (!requestId) {
    errorMessage.value = "Не удалось определить ID акта.";
    return;
  }

  if (!approver) {
    errorMessage.value = "Не удалось определить пользователя.";
    return;
  }

  try {
    let response = await coreAPI.approveDefectiveActById({
      requestId: requestId,
      approver: approver
    });

    if (response?.status && response?.status >= 200 && response?.status < 300) {
      successMessage.value = "Акт успешно утверждён";
      await loadActsItem(requestId)
    } else {
      errorMessage.value = response?.data?.error || "Ошибка утверждения акта.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Не удалось утвердить акт из за сетевой ошибки.";
  }
}

async function rejectAct() {
  successMessage.value = null;
  errorMessage.value = null;

  const requestId = defectiveActListItem.value?.id;
  const approver = userStore?.user?.external_id;

  if (!requestId) {
    errorMessage.value = "Не удалось определить ID акта.";
    return;
  }

  if (!approver) {
    errorMessage.value = "Не удалось определить пользователя.";
    return;
  }

  try {
    const response = await coreAPI.rejectDefectiveActById({
      requestId: requestId,
      approver: approver
    } );

    if (response?.status && response?.status >= 200 && response?.status < 300) {
      await loadActsItem(requestId)
    } else {
      errorMessage.value = response?.data?.error || "Ошибка утверждения акта.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Hе удалось утвердить акт из за сетевой ошибки.";
  }
}
</script>

<template>
  <div :class="cn('flex flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto', props.class)">
    <Card v-if="defectiveActShort.length > 0">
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

                      <Dialog>
                        <DialogTrigger as-child>
                          <Button
                              class="w-full md:w-auto"
                              @click.stop="loadActsItem(actShort.id)"
                          >
                            Проверить и утвердить
                          </Button>
                        </DialogTrigger>
                        <DialogContent class="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle>Утверждение дефектного акта</DialogTitle>
                            <DialogDescription>
                              Проверьте список работ и материалов перед утверждением.
                            </DialogDescription>
                          </DialogHeader>
                          <div class="max-h-60 overflow-y-auto space-y-4 p-2">
                            <div><strong>Пользователь создавший акт: </strong> {{ defectiveActListItem?.createdBy }}</div>
                            <div><strong>Утверждающий: </strong> {{ defectiveActListItem?.approver }}</div>
                            <div><strong>Диспетчер: </strong> {{ defectiveActListItem?.dispatcher }}</div>
                            <div><strong>Дата создания: </strong> {{ formattedDate }}</div>

                            <div><strong>Диспетчер: </strong> {{ defectiveActListItem?.dispatcher }}</div>
                            <div v-for="(work, workIndex) in defectiveActListItem?.works" :key="workIndex" class="border-b pb-4">
                              <h4 class="font-semibold mb-2">Работа #{{ workIndex + 1 }}: {{ work?.description || 'Нет описания' }}</h4>

                              <ul class="list-disc list-inside ml-4 space-y-1 text-sm text-gray-600">
                                <li v-for="(material, materialIndex) in work.materials" :key="materialIndex">
                                  Материал: {{ material.name }} - Кол-во: {{ material.quantity }}
                                </li>
                              </ul>
                            </div>
                          </div>
                          <DialogFooter class="sm:justify-start flex-col sm:flex-row gap-2">
                            <DialogClose as-child>
                              <Button
                                  @click="approveAct"
                                  class="w-full md:w-auto"
                              >
                                Утвердить
                              </Button>
                            </DialogClose>

                            <DialogClose as-child>
                              <Button
                                  @click="rejectAct"
                                  variant="destructive"
                                  class="text-sm w-full md:w-auto"
                              >
                                Отвергнуть
                              </Button>
                            </DialogClose>

                            <DialogClose as-child>
                              <Button
                                  class="w-full md:w-auto"
                                  variant="outline"
                              >
                                Закрыть диалог
                              </Button>
                            </DialogClose>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                    </div>

                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </CardContent>
    </Card>
    <div class="flex justify-center align-middle fixed top-70" v-if="defectiveActShort.length == 0">
      <span class="text-2xl">Заявок нет</span>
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
  </div>
</template>