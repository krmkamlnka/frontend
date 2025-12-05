<script setup lang="ts">
import { cn } from '@/lib/utils.ts';
import {AlertCircleIcon}  from "lucide-vue-next";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert'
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
  BalanceOfRequestForItem,
  RequestFullItem
} from "@/types/types.ts"
import coreAPI from "@/api/coreAPI.ts";
import {
  Dialog, DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter, DialogHeader,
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

const writeoffActResults = ref<BalanceOfRequestForItem[]>([]);
const writeoffActFullItems = ref<RequestFullItem[]>([]);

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

    await loadActsList();

  } catch (err) {
    console.error(err);
    errorMessage.value = "Ошибка аутентификации или сети. Пожалуйста, войдите снова.";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
});

async function loadActsList() {
  const response = await coreAPI.getInstalledRequests();

  if (response?.data && response?.status === 200) {
    writeoffActFullItems.value = response.data;
    console.log(response)
  } else {
    errorMessage.value = response?.data?.message;
    writeoffActFullItems.value = []
  }
}

async function loadActResults(id: number) {
  writeoffActResults.value = [];
  const response = await coreAPI.getBalancesOfRequest(id);
  if (response?.data) {
    writeoffActResults.value = response.data;

  } else {
    errorMessage.value = "Не удалось загрузить детали выбранного акта.";
  }
}

</script>

<template>
  <Alert v-if="successMessage">
    <AlertTitle>Успех!</AlertTitle>
    <AlertDescription>
      {{successMessage}}
    </AlertDescription>
  </Alert>

  <Alert v-if="errorMessage" variant="destructive">
    <AlertCircleIcon />
    <AlertTitle>Внимание!</AlertTitle>
    <AlertDescription>
      {{errorMessage}}
    </AlertDescription>
  </Alert>

  <div :class="cn('flex flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto', props.class)">

    <Card v-if="writeoffActFullItems.length > 0">
      <CardHeader>
        <CardTitle>На списание</CardTitle>
        <CardDescription>
          Список материалов на СПИСАНИЕ по заявкам
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading && writeoffActFullItems.length === 0" class="text-center p-4">
          Загрузка списка на СПИСАНИЕ ...
        </div>
        <div v-else-if="!loading && writeoffActFullItems.length === 0 && !errorMessage" class="text-center p-4">
          Акты на СПИСАНИЕ  не найдены.
        </div>
        <div v-else class="space-y-4">

          <div
              v-for="actShort in writeoffActFullItems"
              :key="actShort.id"
              class="border p-4 rounded-lg shadow-sm bg-white w-full"
          >
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">

              <!-- Левая часть: информация -->
              <div class="flex flex-col gap-1 text-sm text-gray-700">
                <div class="font-bold text-lg">
                  Номер Дефектного акта: {{ actShort.defectActNumber }}
                </div>

                <div><strong>Списание с:</strong> {{ actShort.createdBy }}</div>
              </div>

              <!-- Правая часть: кнопка -->
              <div>
                <Dialog>
                  <DialogTrigger as-child>
                    <Button
                        class="w-full md:w-auto"
                        @click.stop="loadActResults(actShort.id)"
                    >
                      материалы
                    </Button>
                  </DialogTrigger>

                  <!-- модалка -->
                  <DialogContent class="sm:max-w-4xl w-full max-h-[90vh] flex flex-col">
                    <DialogHeader>
                      <DialogTitle>Детали</DialogTitle>
                      <DialogDescription>Материалы на списание</DialogDescription>
                    </DialogHeader>

                    <div class="flex-1 overflow-y-auto space-y-4 p-2">

                      <div
                          v-for="(material, itemIndex) in writeoffActResults"
                          :key="itemIndex"
                          class="border-b pb-4"
                      >
                        <h4 class="font-semibold mb-2">
                          №{{ itemIndex + 1 }} Материал: {{ material?.name }}
                        </h4>
                        <div><strong>Код:</strong> {{ material.code }}</div>
                        <div><strong>Количество:</strong> {{ material.used }} {{material.type}}</div>
                      </div>
                    </div>

                    <DialogFooter class="flex justify-end items-center gap-2 py-2">
                      <DialogClose as-child>
                        <Button class="w-full md:w-auto">Закрыть</Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

        </div>

      </CardContent>
    </Card>
  </div>
</template>