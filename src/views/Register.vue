<script lang="ts">

import {defineComponent} from "vue";
import RegisterForm from "@/components/authChildComponents/RegisterForm.vue";

export default defineComponent({
  components: {RegisterForm}
})
</script>

<template>
  <div class="flex h-screen w-full items-center justify-center px-4">
    <RegisterForm class="w-full max-w-2xl" />
  </div>
</template>
