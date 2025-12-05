<script setup  lang="ts">
import {cn} from '@/lib/utils.ts';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {useUserStore} from "@/stores/userStore.ts";
import {ref} from "vue";
import {useRouter} from "vue-router";

const props = defineProps({
  class: { type: null, required: false },
});

const userStore = useUserStore();
const router = useRouter();

const email = ref("");
const password = ref("");
const loading = ref(false);
const errorMessage = ref("");

async function onSubmit() {
  loading.value = true;
  errorMessage.value = "";

  const response = await userStore.loginUser(email.value, password.value);

  if (response?.status === 200) {
    console.log("Login successful!");
    await router.push("/");
  } else {
    errorMessage.value =
        response?.data?.error || "Ошибка авторизации. Проверьте данные.";
  }
  loading.value = false;
}

function goToRegister() {
  router.push("/register");
}

function goToResetPassword() {
  router.push("/forgot_password");
}
</script>

<template>
  <div :class="cn('flex flex-col gap-6', props.class)">
    <Card>
      <CardHeader>
        <CardTitle>Войдите в свою учетную запись</CardTitle>
        <CardDescription>
          Введите свой адрес электронной почты ниже, чтобы войти в свою учетную запись.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="onSubmit">
          <div class="flex flex-col gap-6">
            <div class="grid gap-3">
              <Label for="email">Email</Label>
              <Input id="email"
                    type="email"
                    placeholder="my@email.com"
                    required
                    v-model="email"
              />
            </div>
            <div class="grid gap-3">
              <div class="flex items-center">
                <Label for="password">Пароль</Label>
                <a
                  href="#"
                  @click.prevent="goToResetPassword"
                  class="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  Забыли пароль?
                </a>
              </div>
              <Input id="password"
                     type="password"
                     required
                     placeholder="strongPassword"
                     v-model="password"
              />
            </div>
            <div class="flex flex-col gap-3">
              <p v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</p>
              <Button type="submit" class="w-full"> Login </Button>

            </div>
          </div>
          <div class="mt-4 text-center text-sm">
            У меня нет учетной записи?
            <a href="#"
               @click.prevent="goToRegister"
               class="underline underline-offset-4"> Зарегистрироваться </a>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
