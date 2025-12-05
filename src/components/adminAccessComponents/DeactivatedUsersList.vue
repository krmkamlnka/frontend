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
import {markRaw, onMounted, ref} from "vue";
import usersAPI from '@/api/usersAPI.ts';
import {Button} from "@/components/ui/button";
import type {User} from "@/types/types.ts"
import {Spinner} from "@/components/ui/spinner";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const loading = ref(true);
const activation = ref(false);
const successMessage = ref<string|null>(null);
const errorMessage = ref<string|null>(null);

const users = ref<User[]>([]);

onMounted(async () => {
 await loadUsers();
});

async function loadUsers() {
  loading.value = true;
  errorMessage.value=null;

  try {
    await userStore.checkAuth();
    if (!userStore.isAuthenticated) {
      errorMessage.value = "Пожалуйста, войдите в систему";
      await router.push({ path: "/login" });
      return;
    }

    const response = await usersAPI.getDeactivatedUsers();
    if (response && response.data && response?.status && response?.status > 199 && response?.status < 300) {
      users.value = markRaw(response.data);
    } else {
      errorMessage.value = response?.data?.message || "Не удалось загрузить данные пользователей.";
    }

  } catch (err) {
    console.error(err);
    errorMessage.value = "Произошла ошибка при запросе данных пользователей";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
}

async function activate(id: number) {

  successMessage.value = null;
  errorMessage.value = null;
  activation.value = true;

  try {
    await userStore.checkAuth();

    if (!userStore.isAuthenticated) {
      errorMessage.value = "Пожалуйста, войдите в систему";
      await router.push({ path: "/login" });
      return;
    }

    const response = await usersAPI.activateUser(id);
    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = "Пользователь удачно активирован";
      await loadUsers();
    } else {
      errorMessage.value =  response?.data?.message || "Не удалось активировать пользователя.";
    }

  } catch (err) {
    console.error(err);
    errorMessage.value = "Произошла ошибка при запросе активации пользователей";
    await router.push({ path: "/login" });
  } finally {
    activation.value = false;
  }
}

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
        <CardTitle>Список деактивированных пользователей</CardTitle>
        <CardDescription>
          Список деактивированных пользователей зарегистрированных в системе
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading && users.length === 0" class="text-center p-4">
          Загрузка списка пользователей...
        </div>
        <div v-else-if="!loading && users.length === 0 && !errorMessage" class="text-center p-4">
          Пользователи не найдены.
        </div>
        <div v-else class="space-y-4">
          <Card v-for="user in users" :key="user.id" class="p-4 shadow-sm">
            <div class="space-y-3">
              <!-- Основная информация -->
              <div class="font-bold text-lg">
                <div>{{ user.full_name }}</div>
                <div>Деактивирован</div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                <div><strong>Email (Login):</strong> {{ user.email }}</div>
                <div><strong>Номер телефона:</strong> {{ user.phone }}</div>
                <div><strong>ID в системе:</strong> {{ user.external_id }}</div>
                <div><strong>Дата регистрации:</strong> {{ user.created_at }}</div>
              </div>

              <!-- Управление ролями -->
              <div class="pt-3 border-t">
                <label class="block text-sm font-medium text-gray-700 mb-2">Роли</label>
                <div class="flex flex-col sm:flex-row gap-2">
                  <div><strong>Роль:</strong> {{ user.role?.[0]?.description || 'Не определена'}}</div>
                  <div class="flex gap-2 w-full sm:w-auto">
                    <Button @click.prevent="activate(user.id)"
                            type="submit"
                            size="sm"
                            class="flex-1"
                    >
                      <span v-if="!activation">Активировать</span>
                      <span v-else><Spinner></Spinner>Активация...</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </CardContent>
    </Card>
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