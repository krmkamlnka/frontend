<script setup lang="ts">
import {ref} from "vue";
import {useRoute, useRouter} from "vue-router";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import registration from "@/api/registration.ts";

const router = useRouter();
const route = useRoute();

const email = route.query.email as string || "";
const code = ref("");
const loading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function verifyEmail(event: Event) {
  event.preventDefault();
  loading.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const response = await registration.confirmEmail(
      email,
      code.value
    );
    console.log("send confirm: "+response);

    if (response && response?.status > 199 && response?.status <= 300) {
      successMessage.value = "Email подтвержден! Можете войти.";
      setTimeout(() => router.push("/login"), 1000);
    } else {
      errorMessage.value = response?.data?.error || "Неверный код.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Ошибка подтверждения email.";
  } finally {
    loading.value = false;
  }
}

async function resendCode() {
  loading.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const response = await registration.resendCode(email);
    console.log("resend confirm: "+response);

    if (response && response?.status > 199 && response?.status <= 300) {
      successMessage.value = "Код отправлен. Проверьте почту";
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
</script>

<template>
  <Card class="mx-auto max-w-sm">
    <CardHeader>
      <CardTitle>Проверка электронной почты</CardTitle>
      <CardDescription>
        Введите код из письма, отправленного на {{ email }}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <form class="grid gap-4" @submit.prevent="verifyEmail">
        <div class="grid gap-2">
          <div class="flex items-center justify-between">
            <div>
              <Label for="code">Проверочный код</Label>
            </div>
            <div class="text-sm">
              Не пришел код?
              <a href="#" @click.prevent="resendCode" class="underline">
                Отправить код еще раз.
              </a>
            </div>
          </div>
          <Input id="code" placeholder="123456" required v-model="code" />
        </div>
        <p v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</p>
        <p v-if="successMessage" class="text-green-500 text-sm">{{ successMessage }}</p>
        <Button type="submit" class="w-full" :disabled="loading">
          <span v-if="!loading">Подтвердить Email</span>
          <span v-else>Проверка...</span>
        </Button>
      </form>

      <div class="mt-4 text-center text-sm">
        Уже есть аккаунт?
        <a href="#" @click.prevent="router.push('/login')" class="underline">
          Войти
        </a>
      </div>
    </CardContent>
  </Card>
</template>
