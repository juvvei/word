<template>
  <div class="app-container">
    <header class="header">
      <div class="header-inner">
        <textarea
          class="input"
          v-model="input"
          placeholder="输入内容，多个字卡用 & 分隔；字段用 | 分隔。\n顺序：汉字|拼音|部首|结构|字义|组词|造句\n示例：\n学|xué|子|左右|学习、钻研的意思|学生/学问/学习|他喜欢学习&文|wén|文|独体|文字、文化|文化/作文/文具|这篇作文很精彩"
        />
        <div class="controls-row">
          <select v-model.number="cardSize" aria-label="卡片尺寸">
            <option :value="400">400×400</option>
            <option :value="600">600×600</option>
            <option :value="800">800×800</option>
          </select>

          <select v-model="font" aria-label="字体切换">
            <option value="lishu">隶书</option>
            <option value="kaiti">楷体</option>
            <option value="heiti">黑体</option>
            <option value="songti">宋体</option>
          </select>

          <button class="primary" @click="generate" aria-label="生成字卡">生成字卡</button>
          <button @click="onExportPng" :disabled="cards.length === 0" aria-label="导出PNG" class="export-hide">导出 PNG 长图</button>
          <button @click="onExportPdf" :disabled="cards.length === 0" aria-label="导出PDF" class="export-hide">导出 PDF</button>
        </div>
        <p v-if="error" style="color:#b91c1c;white-space:pre-wrap">{{ error }}</p>
      </div>
    </header>

    <main class="content">
      <div class="cards-container" ref="cardsContainer" :style="{ ['--card-size']: cardSize + 'px' }">
        <div v-if="cards.length === 0" class="empty-state">请输入内容并点击“生成字卡”。</div>
        <HanziCard
          v-for="(c, idx) in cards"
          :key="idx"
          :data="c"
          :cardSize="cardSize"
          :ref="el => (cardRefs[idx] = el as any)"
        />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import HanziCard from './components/HanziCard.vue'
import { parseInput, type HanziCardData } from './utils/parseInput'
import { exportCardsAsLongPng, exportCardsAsPDF } from './utils/exporters'

const input = ref('学|xué|子|左右|学习、钻研的意思|学生/学问/学习|他喜欢学习&文|wén|文|独体|文字、文化|文化/作文/文具|这篇作文很精彩')
const cards = ref<HanziCardData[]>([])
const error = ref('')

const cardSize = ref<number>(600)
const font = ref<'lishu' | 'kaiti' | 'heiti' | 'songti'>('kaiti')

const cardsContainer = ref<HTMLElement | null>(null)
const cardRefs = reactive<HTMLElement[]>([])

function generate() {
  error.value = ''
  try {
    cards.value = parseInput(input.value)
  } catch (e: any) {
    error.value = e?.message || '输入有误'
    cards.value = []
  }
}

async function onExportPng() {
  if (!cardsContainer.value) return
  await exportCardsAsLongPng(cardsContainer.value)
}

async function onExportPdf() {
  if (!cardsContainer.value) return
  const realCardEls = Array.from(cardsContainer.value.querySelectorAll('.card')) as HTMLElement[]
  await exportCardsAsPDF(cardsContainer.value, realCardEls)
}

onMounted(() => {
  // Set default root font family by data attribute
  document.documentElement.setAttribute('data-font', font.value)
  generate()
})

watch(font, (f) => {
  document.documentElement.setAttribute('data-font', f)
})
</script>

<style scoped>
</style>
