<script setup  lang="ts">
import {ref} from "vue";
import {useRouter} from "vue-router";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";

import registration from "@/api/registration.ts";

const router = useRouter();

const fullName = ref("");
const phone = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const loading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function registerUser() {
  errorMessage.value = "";
  if (password.value !== confirmPassword.value) {
    errorMessage.value = "Пароли не совпадают. Пожалуйста, проверьте ввод.";
    return;
  }
  loading.value = true;
  successMessage.value = "";

  try {
    const response = await registration.register({
      full_name: fullName.value,
      phone: phone.value,
      email: email.value,
      password: password.value,
    });

    if (response?.status && response?.status > 199 && response?.status < 300) {
      successMessage.value = "Регистрация прошла успешно!";
      setTimeout(() => {
        router.push({
          path: "/verify_email",
          query: { email: email.value }
        });
      }, 1000);
    } else {
      errorMessage.value = response?.data?.error || "Ошибка регистрации.";
    }
  } catch (error) {
    console.error(error);
    errorMessage.value = "Не удалось зарегистрировать пользователя.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Card class="mx-auto max-w-sm">
    <CardHeader>
      <CardTitle class="text-xl">Зарегистрироваться</CardTitle>
      <CardDescription>Введите ваши данные, чтобы создать учетную запись</CardDescription>
    </CardHeader>
    <CardContent>
      <form class="grid gap-4" @submit.prevent="registerUser">
          <div class="grid gap-2">
            <Label for="full-name">Полное имя</Label>
            <Input id="full-name" placeholder="Johann Sebastian Bach" required v-model="fullName" />
          </div>
          <div class="grid gap-2">
            <Label for="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" required v-model="email" />
          </div>

        <div class="grid gap-2">
          <Label for="phone">Телефон</Label>
          <Input id="phone" placeholder="+7 777 333 66 77" required v-model="phone" />
        </div>

        <div class="grid gap-2">
          <Label for="password">Пароль</Label>
          <Input id="password" type="password" placeholder="••••••••" required v-model="password" />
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

        <p v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</p>
        <p v-if="successMessage" class="text-green-500 text-sm">{{ successMessage }}</p>

        <Button type="submit" class="w-full" :disabled="loading">
          <span v-if="!loading">Завести аккаунт</span>
          <span v-else>Создание...</span>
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
