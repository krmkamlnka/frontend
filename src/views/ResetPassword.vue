<script lang="ts">

import {defineComponent} from "vue";
import ResetPasswordForm from "@/components/authChildComponents/ResetPasswordForm.vue";

export default defineComponent({
  components: {RecoveryPasswordForm: ResetPasswordForm }
})
</script>

<template>
  <div class="flex h-screen w-full items-center justify-center px-4">
    <RecoveryPasswordForm class="w-full max-w-2xl" />
  </div>
</template>
