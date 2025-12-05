<script setup lang="ts">
import {cn} from '@/lib/utils.ts';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Label} from '@/components/ui/label';
import {useUserStore} from "@/stores/userStore.ts";
import {onMounted, ref} from "vue";
import {useRouter} from "vue-router";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const loading = ref(true);
const error = ref<string|null>(null);

onMounted(async () => {
  loading.value = true;
  try {
    await userStore.checkAuth();

    if (!userStore.isAuthenticated) {
      error.value = "Пожалуйста, войдите в систему";
      await router.push({ path: "/login" });
    }

  } catch (err) {
    console.error(err);
    error.value = "Произошла ошибка при запросе данных пользователя";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
});

</script>

<template>
  <div :class="cn('flex justify-center px-4 py-8', props.class)">
    <Card class="w-full max-w-lg">
      <CardHeader>
        <CardTitle>{{ userStore.user?.full_name }}</CardTitle>
        <CardDescription>
          Информация о вашем аккаунте
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="text-center py-4">Загрузка...</div>
        <div v-else-if="error" class="text-red-500 text-center py-4">{{ error }}</div>
        <div v-else-if="userStore.user" class="grid gap-4">
          <div class="grid grid-cols-2 gap-4">
            <Label>Телефон:</Label><span>{{ userStore.user.phone }}</span>
            <Label>Email:</Label><span>{{ userStore.user.email }}</span>
            <Label>Должность:</Label><span>{{ userStore.user.role?.[0]?.description }}</span>
            <Label>Внешний ID:</Label><span>{{ userStore.user.external_id }}</span>
            <Label>Создан:</Label><span>{{ userStore.user.created_at }}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
