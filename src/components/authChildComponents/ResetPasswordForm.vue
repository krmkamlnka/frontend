<script setup lang="ts">
import {cn} from '@/lib/utils.ts';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {ref} from "vue";
import {useRoute, useRouter} from "vue-router";
import registration from "@/api/registration.ts";

const props = defineProps({
  class: { type: null, required: false },
});

const router = useRouter();
const route = useRoute();

const email = ref<string>(route.query.email?.toString() || "");
const password = ref<string>("");
const confirmPassword = ref<string>("");
const code = ref<string>("");
const loading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function resetPassword() {
  errorMessage.value = "";
  if (password.value !== confirmPassword.value) {
    errorMessage.value = "Пароли не совпадают. Пожалуйста, проверьте ввод.";
    return;
  }
  loading.value = true;
  successMessage.value = "";

  try {
    const response = await registration.passwordRecovery(email.value, password.value, code.value);

    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = "Пароль удачно сброшен!";
      setTimeout(() => {
        router.push("/login");
      }, 1000);
    } else {
      errorMessage.value = response?.data?.error || "Ошибка сброса пароля.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Не удалось сбросить пароль.";
  } finally {
    loading.value = false;
  }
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
        <CardTitle>Сброс пароля</CardTitle>
        <CardDescription>
          Введите пароль и код подтверждения отправленный на {{email}}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="resetPassword">
          <div class="flex flex-col gap-6">
            <div class="grid gap-3">
              <div class="flex items-center">
                <Label for="password">Пароль</Label>
              </div>
              <Input id="password"
                     type="password"
                     required
                     placeholder="strongPassword"
                     v-model="password"
              />
            </div>
            <div class="grid gap-2">
              <Label for="confirm-password">Повторите пароль</Label>
              <Input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  required
                  v-model="confirmPassword"
              />
            </div>
            <div class="grid gap-3">
              <div class="flex items-center">
                <Label for="password">Код подтверждения</Label>
                <a
                    href="#"
                    @click.prevent="goToResetPassword"
                    class="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  Изменить email для получения кода.
                </a>
              </div>
              <Input id="code" placeholder="1234" required v-model="code" />
            </div>
            <div class="flex flex-col gap-3">
              <p v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</p>
              <p v-if="successMessage" class="text-green-500 text-sm">{{ successMessage }}</p>
              <Button type="submit" class="w-full">
                <span v-if="!loading">Reset Password</span>
                <span v-else>Reset...</span>
              </Button>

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
