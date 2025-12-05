<script setup lang="ts">
import {cn} from '@/lib/utils.ts';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {ref} from "vue";
import {useRouter} from "vue-router";
import registration from "@/api/registration.ts";

const props = defineProps({
  class: { type: null, required: false },
});

const router = useRouter();

const email = ref("");
const loading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function sendCode() {
  loading.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const response = await registration.sendCode(email.value);
    console.log("resend confirm: "+response);

    if (response && response?.status > 199 && response?.status <= 300) {
      successMessage.value = "Код отправлен. Проверьте почту";
      setTimeout(() => {
        router.push({
          path: "/reset_password",
          query: { email: email.value }
        });
      }, 1000);
    } else {
      errorMessage.value = response?.data?.error || "Не удалось отправить код.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Ошибка отправки кода на email.";
  } finally {
    loading.value = false;
  }
}

function goToRegister() {
  router.push("/register");
}

function goToLogin() {
  router.push("/login");
}
</script>

<template>
  <div :class="cn('flex flex-col gap-6', props.class)">
    <Card>
      <CardHeader>
        <CardTitle>Сброс пароля</CardTitle>
        <CardDescription>
          Введите свой адрес электронной почты ниже, чтобы получить код для сброса пароля.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="sendCode">
          <div class="flex flex-col gap-6">
            <div class="grid gap-3">
              <div class="flex items-center">
                <Label for="email">Email</Label>
                <a
                    href="#"
                    @click.prevent="goToLogin"
                    class="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  Войти
                </a>
              </div>
              <Input id="email"
                     type="email"
                     placeholder="my@email.com"
                     required
                     v-model="email"
              />
            </div>
            <div class="flex flex-col gap-3">
              <p v-if="successMessage" class="text-green-500 text-sm">{{ successMessage }}</p>
              <p v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</p>
              <Button type="submit" class="w-full">
                <span v-if="!loading">Sent code</span>
                <span v-else>Sending...</span>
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
