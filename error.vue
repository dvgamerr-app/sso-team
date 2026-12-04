<script setup>
defineOptions({ name: 'SsoErrorPage' })
defineProps({ error: { type: Object, required: true } })
</script>

<template>
  <Ghost :error="error" />
</template>
