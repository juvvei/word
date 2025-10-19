<template>
  <div class="tianzige" :style="boxStyle">
    <div class="cross"></div>
    <div class="char" :style="charStyle">{{ char }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  char: string
  cardSize: number
}
const props = defineProps<Props>()

const boxStyle = computed(() => ({
  width: `${props.cardSize * 0.55}px`,
  height: `${props.cardSize * 0.55}px`,
}))

const charStyle = computed(() => ({
  fontFamily: 'var(--font-family-active)',
  fontSize: `${props.cardSize * 0.37}px`,
  lineHeight: 1,
}))
</script>

<style scoped>
.tianzige {
  position: relative;
  border: 4px solid var(--border-color);
  background: #fff;
  box-sizing: border-box;
}
.cross::before,
.cross::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(var(--border-color), var(--border-color)) center/2px 100% no-repeat,
    linear-gradient(var(--border-color), var(--border-color)) center/100% 2px no-repeat;
}
.char {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}
</style>
