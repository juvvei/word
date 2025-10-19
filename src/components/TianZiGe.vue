<template>
  <div class="tianzige" :style="{ fontFamily: fontFamily }" aria-label="田字格">
    <div class="hanzi">{{ char }}</div>
  </div>
</template>

<script lang="ts" setup>
import { defineProps } from 'vue';

const props = defineProps<{ char: string; fontFamily?: string }>();
const fontFamily = props.fontFamily || 'inherit';
</script>
