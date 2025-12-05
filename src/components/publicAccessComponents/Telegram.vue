<script setup lang="ts">
import {Bell} from "lucide-vue-next"
import {cn} from "@/lib/utils.ts"
import {Button} from "@/components/ui/button"
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,} from "@/components/ui/card"
import usersAPI from "@/api/usersAPI.ts";
import {ref} from "vue";
import {useUserStore} from "@/stores/userStore.ts";
import {useRouter} from "vue-router";
import {Spinner} from "@/components/ui/spinner";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const loading = ref(false);
const error = ref<string|null>(null);
const code = ref<string|null>(null);

async function createTelegramCode() {
  loading.value = true;
  code.value = null;
  error.value = null;
  try {
    await userStore.checkAuth();

    if (!userStore.isAuthenticated) {
      error.value = "Пожалуйста, войдите в систему";
      await router.push({ path: "/login" });
    }

    const response = await usersAPI.createTelegramCode();
    console.log(response);
    if (response && response.status === 200) {
      console.log("Ok");
      code.value = response.data;
    } else {
      error.value = "Не удалось получить код обратитесь к администратору.";
    }

  } catch (err) {
    console.error(err);
    error.value = "Произошла ошибка при запросе данных пользователя";
    await router.push({ path: "/login" });
  } finally {
    loading.value = false;
  }
}

</script>

<template>
  <div :class="cn('flex justify-center px-4 py-8', props.class)">
    <Card class="w-full max-w-lg">
    <CardHeader>
      <CardTitle>Телеграм оповещения</CardTitle>
      <CardDescription>Подписатся на оповещения через телеграмм</CardDescription>
    </CardHeader>
    <CardContent class="grid gap-4">
      <div v-if="error"
          class=" flex items-center space-x-4 rounded-md border p-4">
        <Bell />
        <div class="flex-1 space-y-1">
          <p class="text-sm text-red-500 font-medium leading-none">
            {{error}}
          </p>
        </div>
      </div>
      <div v-if="code"
           class=" flex items-center space-x-4 rounded-md border p-4">
        <Bell />
        <div class="flex-1 space-y-1">
          <p class="text-sm font-medium leading-none">
            {{code}}
          </p>
          <p class="text-sm text-muted-foreground">
            Вставьте этот код в телеграм боте
          </p>
        </div>
      </div>

    </CardContent>
    <CardFooter>
      <Button @click.prevent="createTelegramCode" class="w-full">
        <Spinner
            v-if="loading"
            class="mr-2 h-4 w-4" />
        Подписаться
      </Button>
    </CardFooter>
  </Card>
  </div>
</template>