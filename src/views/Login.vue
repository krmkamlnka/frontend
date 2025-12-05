<script lang="ts">

import {defineComponent} from "vue";
import LoginForm from "@/components/authChildComponents/LoginForm.vue";

export default defineComponent({
  components: {LoginForm}
})
</script>

<template>
  <div class="flex h-screen w-full items-center justify-center px-4">
    <LoginForm class="w-full max-w-2xl" />
  </div>
</template>
