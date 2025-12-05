<script lang="ts">

import {defineComponent} from "vue";
import VerifyEmailForm from "@/components/authChildComponents/VerifyEmailForm.vue";

export default defineComponent({
  components: {VerifyEmailForm}
})
</script>

<template>
  <div class="flex h-screen w-full items-center justify-center px-4">
    <VerifyEmailForm class="w-full max-w-2xl" />
  </div>
</template>
