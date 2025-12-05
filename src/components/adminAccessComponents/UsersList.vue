<script setup lang="ts">
import {cn} from '@/lib/utils.ts';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {useUserStore} from "@/stores/userStore.ts";
import {useRouter} from "vue-router";
import {markRaw, onMounted, ref} from "vue";
import usersAPI from '@/api/usersAPI.ts';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {Button} from "@/components/ui/button";
import type {Role, User} from "@/types/types.ts"
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import {Spinner} from "@/components/ui/spinner";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const loading = ref(true);
const savingRole = ref(false);
const error = ref<string|null>(null);
const successMessage = ref<string|null>(null);
const errorMessage = ref<string|null>(null);

const users = ref<User[]>([]);
const roles = ref<Role[]>([]);
const selectedRoles = ref<Record<number, string>>({});


onMounted(async () => {
  loading.value = true;
  error.value=null;
  try {
    await userStore.checkAuth();

    if (!userStore.isAuthenticated) {
      error.value = "Пожалуйста, войдите в систему";
      await router.push({ path: "/login" });
      return;
    }

    await loadUsers();
    await loadRoles();

  } catch (err) {
    console.error(err);
    error.value = "Произошла ошибка при запросе данных пользователей или списка ролей";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
});

async function loadUsers() {

  const response = await usersAPI.getUsers();
  if (response && response.data) {
    users.value = markRaw(response.data);
    users.value.forEach(user => {
      selectedRoles.value[user.id] = user.role?.[0]?.authority ?? "";
    });
  } else {
    error.value = "Не удалось загрузить данные пользователей.";
  }
}

async function loadRoles() {
  const responseRoles = await usersAPI.getRoles();
  if (responseRoles && responseRoles.data) {
    roles.value = markRaw(responseRoles.data);
  } else {
    error.value = "Не удалось загрузить роли пользователей.";
  }
}

async function addRole(id: number) {
  const role = selectedRoles.value[id];

  if (!role || role === "") {
    errorMessage.value = "Пожалуйста, выберите роль перед сохранением.";
    return;
  }
  savingRole.value = true;
  successMessage.value = null;
  errorMessage.value = null;

  try {
    const response = await usersAPI.addRoleUser(id, role);

    if (response?.status && response?.status > 199 && response?.status < 300) {
      await loadUsers()
      successMessage.value = `Роль ${role} для пользователя присвоена успешно`;
    } else {
      errorMessage.value = response?.data?.error || "Ошибка присвоения роли.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Hе удалось присвоить роль из-за сетевой ошибки.";
  } finally {
    savingRole.value = false;
  }
}

async function deleteRole(id: number) {
  savingRole.value = true;
  successMessage.value = null;
  errorMessage.value = null;

  try {
    const response = await usersAPI.deleteRoleUser(id);

    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = `Роль для пользователя ${id} удалена успешно`;
      await loadUsers()
    } else {
      errorMessage.value = response?.data?.error || "Ошибка удаления роли.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Не удалось удалить роль из-за сетевой ошибки.";
  } finally {
    savingRole.value = false;
  }
}

async function deactivate(id: number) {

  successMessage.value = null;
  errorMessage.value = null;
  loading.value = true;

  try {
    await userStore.checkAuth();

    if (!userStore.isAuthenticated) {
      errorMessage.value = "Пожалуйста, войдите в систему";
      await router.push({ path: "/login" });
      return;
    }

    const response = await usersAPI.deactivateUser(id);
    console.log(response);
    if (response?.status && response?.status > 199 && response?.status < 300) {

      successMessage.value = "Пользователь удачно деактивирован";
      await loadUsers();
    } else {
      errorMessage.value =  response?.data?.message || "Не удалось деактивировать пользователя.";
    }
  } catch (err) {
    console.error(err);
    errorMessage.value = "Произошла ошибка при запросе деактивации пользователей";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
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
        <CardTitle>Список пользователей</CardTitle>
        <CardDescription>
          Список пользователей зарегистрированных в системе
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
              <div class="font-bold text-lg">{{ user.full_name }}</div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                <div><strong>Email (Login):</strong> {{ user.email }}</div>
                <div><strong>Номер телефона:</strong> {{ user.phone }}</div>
                <div><strong>ID в системе:</strong> {{ user.external_id }}</div>
                <div><strong>Дата регистрации:</strong> {{ user.created_at }}</div>
              </div>

              <!-- Управление ролями -->
              <div
                  v-if="user.role?.[0]?.authority !== 'ROLE_ADMIN'"
                  class="pt-3 border-t">
                <label class="block text-sm font-medium text-gray-700 mb-2">Роли</label>
                <div class="flex flex-col sm:flex-row gap-2">
                  <Select v-model="selectedRoles[user.id]">
                    <SelectTrigger class="w-full sm:w-auto">
                      <SelectValue :placeholder="user.role?.[0]?.description || 'Выберите роль'" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Роли: </SelectLabel>
                        <SelectItem v-for="role in roles"
                                    :key="role.id"
                                    :value="role.authority">
                          {{ role.description }}
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <div class="flex gap-2 w-full sm:w-auto">
                    <Button @click.prevent="addRole(user.id)"
                            type="submit"
                            size="sm"
                            :disabled="savingRole"
                            class="flex-1"
                    >
                      <span v-if="!savingRole">Сохранить</span>
                      <span v-else>Сохранение...</span>
                    </Button>
                    <Button @click.prevent="deleteRole(user.id)"
                            type="submit"
                            size="sm"
                            variant="destructive"
                            :disabled="savingRole"
                            class="flex-1"
                    >
                      <span v-if="!savingRole">Удалить роль</span>
                      <span v-else>Удаление...</span>
                    </Button>
                  </div>
                </div>
                <div
                    v-if="user.role?.[0]?.authority !== 'ROLE_ADMIN'"
                    class="pt-3 border-t">
                  <div class="flex flex-col sm:flex-row gap-2">
                    <div class="flex gap-2 w-full sm:w-auto">
                      <Button @click.prevent="deactivate(user.id)"
                              type="submit"
                              size="sm"
                              :disabled="savingRole"
                              class="flex-1"
                      >
                        <span v-if="!loading">Деактивировать пользователя</span>
                        <span v-else><Spinner></Spinner>Деактивация...</span>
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