<template>
  <span class="label-tag">{{ text }}</span>
</template>

<script setup lang="ts">
interface Props { text: string }
const props = defineProps<Props>()
</script>

<style scoped>
.label-tag {
  display: inline-block;
  background: var(--label-bg);
  color: var(--label-text);
  padding: 0.15em 0.5em;
  border-radius: 6px;
  font-weight: 700;
  letter-spacing: 0.05em;
}
</style>
