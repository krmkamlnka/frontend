<script lang="ts">

import {defineComponent} from "vue";
import ForgotPasswordForm from "@/components/authChildComponents/ForgotPasswordForm.vue";

export default defineComponent({
  components: {ForgotPasswordForm}

})
</script>

<template>
  <div class="flex h-screen w-full items-center justify-center px-4">
    <ForgotPasswordForm class="w-full max-w-2xl" />
  </div>
</template>
