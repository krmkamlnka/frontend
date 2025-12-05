<script setup lang="ts">
import {useDefectActStore} from '@/stores/defectActStore';
import {Input} from "@/components/ui/input";
import {Card} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import MaterialsList from "@/components/defectiveActComponents/MaterialsList.vue";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useUserStore} from "@/stores/userStore.ts";
import {computed, onMounted, ref, watch} from "vue";
import usersAPI from "@/api/usersAPI.ts";
import type {User} from "@/types/types.ts";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import MaterialsListReview from "@/components/defectiveActComponents/MaterialsListReview.vue";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";

const coreStore = useDefectActStore();
const userStore = useUserStore();

const loading = ref(true);
const errorMessage = ref<string|null>(null);
const successMessage = ref<string|null>(null);

const usersList = ref<User[]>([]);
const dispatchers = ref<User[]>([]);
const approvers = ref<User[]>([]);

onMounted(async () => {
  coreStore.form.createdBy = userStore.user?.external_id || "";

  loading.value = true;
  errorMessage.value=null;
  successMessage.value=null;
  try {
    const response = await usersAPI.getUsers();
    if (response && response.data && response.data.length > 0) {
      usersList.value = response.data;
      dispatchers.value = usersList.value.filter(user =>
          user.role?.[0]?.authority === "ROLE_DISPATCHER"
      );

      const userRole = userStore.user?.role?.[0]?.authority;

      if (userRole === "ROLE_ENGINEER" || userRole === "ROLE_CHIEF_ENGINEER"){
        approvers.value = usersList.value.filter(user =>
            user.role?.[0]?.authority === "ROLE_MANAGER"
        );
      }else {
        approvers.value = usersList.value.filter(user =>
            user.role?.[0]?.authority === "ROLE_CHIEF_ENGINEER" ||
            user.role?.[0]?.authority === "ROLE_ENGINEER"
        );
      }

    } else {
      errorMessage.value = response?.data?.message || "Не удалось загрузить пользователей.";
    }

  } catch (err) {
    console.error(err);
    errorMessage.value = "Произошла ошибка при запросе данных пользователей";
  } finally {
    loading.value = false;
  }
});

function clearForm(){
  coreStore.clearLocalStorage();
  coreStore.form.createdBy = userStore.user?.external_id || "";
}

async function createForm(){
  loading.value = true;
  errorMessage.value=null;
  successMessage.value=null;
  if(!validateForm()){
    return;
  }
  const response = await coreStore.submitForm();
  if (response?.status === 200) {
    clearForm();
    successMessage.value="Форма удачно создана";
  }else {
    console.log(response)
    errorMessage.value = response?.data?.message || "Ошибка создания формы";
  }
  loading.value = false;
}

watch(() => coreStore.selectedBuildingId, (_) => {
  coreStore.form.spaceId = 0;
});

const selectedApproverName = computed(() => {
  const foundUser = approvers.value.filter(
      user => user.external_id === coreStore.form.approver
  )?.[0];
  return foundUser?.full_name ?? "Утверждающий не определен ";
});

const selectedDispatcherName = computed(() => {
  const foundUser = dispatchers.value.filter(
      user => user.external_id === coreStore.form.dispatcher
  )?.[0];
  return foundUser?.full_name ?? "Диспетчер не определен ";
});

const selectedSpace = computed(() => {
  const foundSpace = coreStore.availableSpaces.filter(
      space => space.id === coreStore.form.spaceId
  )?.[0];
  return foundSpace?.title ?? "Диспетчер не определен ";
});

const handleAlertClose = () =>{
  errorMessage.value = null;
  successMessage.value = null;
}


function validateForm(): boolean {

  let check: boolean = true
  if (!coreStore.form.spaceId || coreStore.form.spaceId === 0) {
    errorMessage.value = 'Пожалуйста, выберите помещение.';
    check = false;
  }
  if (!coreStore.form.createdBy?.trim()) {
    errorMessage.value = 'Не указан исполнитель (МОЛ).';
    check = false;
  }
  if (!coreStore.form.dispatcher?.trim()) {
    errorMessage.value = 'Пожалуйста, выберите диспетчера.';
    check = false;
  }
  if (!coreStore.form.approver?.trim()) {
    errorMessage.value = 'Пожалуйста, выберите утверждающего.';
    check = false;
  }
  if (coreStore.form.works.length === 0) {
    errorMessage.value = 'Необходимо добавить хотя бы одну работу.';
    check = false;
  }
  for (const [workIndex, work] of coreStore.form.works.entries()) {
    if (!work.description.trim()) {
      errorMessage.value = `Пожалуйста, заполните описание работы #${workIndex + 1}.`;
      check = false;
    }
    if (work.materials.length === 0) {
      errorMessage.value = `Добавьте материалы для работы #${workIndex + 1}.`;
      check = false;
    }
    for (const [matIndex, material] of work.materials.entries()) {
      if (!material.materialExternalId.trim()) {
        errorMessage.value = `Выберите материал для работы #${workIndex + 1}, материал #${matIndex + 1}.`;
        check = false;
      }
      if (material.quantity <= 0) {
        errorMessage.value = `Количество материала должно быть больше нуля (Работа #${workIndex + 1}, материал #${matIndex + 1}).`;
        check = false;
      }
    }
  }
  return check;
}
</script>

<template>
  <div @click="handleAlertClose"
      class="space-y-6 p-4 max-w-4xl mx-auto">
    <h1 class="text-2xl font-bold">Дефектный акт </h1>
    <!-- Сообщение о загрузке -->
    <div v-if="loading" class="text-center p-4">
      Загрузка данных...
    </div>
    <Card class="p-6 space-y-4">
      <h2>
        Исполнитель (Материально ответственное лицо): {{userStore?.user?.role?.[0]?.description}} - {{userStore?.user?.full_name}}
      </h2>
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Утверждающий</label>
          <Select
              v-model="coreStore.form.approver"
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите утверждающего" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="approver in approvers" :key="approver.id" :value="approver.external_id">
                {{ approver?.role?.[0]?.description }} - {{ approver.full_name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Диспетчер</label>
          <Select
              v-model="coreStore.form.dispatcher"
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите диспетчера" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="dispatcher in dispatchers" :key="dispatcher.id" :value="dispatcher.external_id">
                {{ dispatcher?.role?.[0]?.description }} - {{ dispatcher.full_name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

        <!-- Выбор Здания -->
        <div class="space-y-1">
          <label class="block text-sm font-medium text-gray-700">Здание</label>
          <Select
              v-model="coreStore.selectedBuildingId"
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите здание" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="building in coreStore.availableBuildings" :key="building.id" :value="building.id">
                {{ building.title }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <!-- Выбор Помещения -->
        <div class="space-y-1">
          <label class="block text-sm font-medium text-gray-700">Помещение</label>
          <Select v-model="coreStore.form.spaceId">
            <SelectTrigger>
              <SelectValue :placeholder="coreStore.selectedBuildingId ? 'Выберите помещение' : 'Сначала выберите здание'" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="space in coreStore.availableSpaces" :key="space.id" :value="space.id">
                {{ space.title }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

    </Card>

    <Card class="p-6">
      <h2 class="text-xl font-semibold mb-4">Список необходимых работ и материалов</h2>
      <div v-for="(work, workIndex) in coreStore.form.works"
           :key="workIndex" class="mb-6 p-4 border rounded-lg shadow-sm">
        <div class="flex justify-between items-center mb-3">
          <h3 class="font-medium">Работа #{{ workIndex + 1 }}</h3>
          <Button
              variant="destructive" size="sm"
              @click="coreStore.removeWork(workIndex)"
          >Удалить работу</Button>
        </div>

        <label class="block text-sm font-medium text-gray-700 mb-2">Описание работы (заполняется вручную)</label>
        <Input v-model="work.description" placeholder="Описание работы" class="mb-4" />

        <MaterialsList :workIndex="workIndex" />
      </div>

      <Button @click="coreStore.addWork" class="w-full md:w-auto">Добавить работу</Button>
    </Card>

    <div class="flex flex-col-reverse md:flex-row justify-between items-center gap-4">
      <Dialog>
        <DialogTrigger as-child>
          <Button class="w-full md:w-auto">
            Подтвердить и сохранить
          </Button>
        </DialogTrigger>
        <DialogContent class="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Подтверждение дефектного акта</DialogTitle>
            <DialogDescription>
              Проверьте список работ и материалов перед сохранением.
            </DialogDescription>
          </DialogHeader>
          <div class="max-h-100 overflow-y-auto space-y-4 p-2">
            <div><strong> Утверждающий: </strong> {{selectedApproverName}}</div>
            <div><strong> Диспетчер: </strong>{{selectedDispatcherName}}</div>
            <div><strong> Помещение: </strong>{{selectedSpace}}</div>
            <h2 class="text-xl font-semibold mb-4">Список необходимых работ и материалов</h2>
            <div v-for="(work, workIndex) in coreStore.form.works"
                 :key="workIndex" class="mb-6 p-4 border rounded-lg shadow-sm">
              <div><strong>Описание работы: </strong> {{work.description}}</div>

              <MaterialsListReview :workIndex="workIndex" />
            </div>
          </div>
          <DialogFooter class="sm:justify-start flex-col sm:flex-row gap-2">
            <DialogClose as-child>
              <Button
                  @click="createForm"
                  class="w-full md:w-auto"
              >
                Сохранить
              </Button>
            </DialogClose>

            <DialogClose as-child>

              <Button variant="outline" class="w-full md:w-auto">
                Отмена
              </Button>
            </DialogClose>

          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Button
          @click="clearForm"
          variant="destructive"
          class="text-sm w-full md:w-auto"
      >
        Очистить Дефектный акт
      </Button>
    </div>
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
