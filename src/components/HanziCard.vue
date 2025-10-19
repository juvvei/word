<template>
  <div class="card" :style="cardStyle" ref="cardRef">
    <div class="grid">
      <div class="left">
        <div class="pinyin-row">
          <div class="pinyin">{{ data.pinyin }}</div>
          <button class="speak-btn" :aria-label="`朗读拼音 ${data.pinyin}`" @click="speak" :disabled="!canSpeak" :title="canSpeak ? `朗读拼音 ${data.pinyin}` : '浏览器不支持语音朗读'">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M3 10v4a1 1 0 0 0 1 1h3l3.29 3.29A1 1 0 0 0 12 18v-12a1 1 0 0 0-1.71-.71L7 8H4a1 1 0 0 0-1 1z"/>
              <path d="M16.54 7.46a5 5 0 0 1 0 7.07" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
              <path d="M19.07 4.93a9 9 0 0 1 0 12.73" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <TianZiGe :char="data.hanzi" :cardSize="cardSize" />
      </div>
      <div class="right">
        <div class="item" :style="altBg(0)">
          <LabelTag text="部首" />
          <div class="value">{{ data.radical || '—' }}</div>
        </div>
        <div class="item" :style="altBg(1)">
          <LabelTag text="结构" />
          <div class="value">{{ data.structure || '—' }}</div>
        </div>
      </div>
      <div class="bottom">
        <div class="item" :style="altBg(2)">
          <LabelTag text="字义" />
          <div class="value">{{ data.meaning || '—' }}</div>
        </div>
        <div class="item" :style="altBg(3)">
          <LabelTag text="组词" />
          <div class="value">{{ data.words || '—' }}</div>
        </div>
        <div class="item" :style="altBg(4)">
          <LabelTag text="造句" />
          <div class="value">{{ data.sentence || '—' }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import LabelTag from './LabelTag.vue'
import TianZiGe from './TianZiGe.vue'

interface Props {
  data: {
    hanzi: string
    pinyin: string
    radical: string
    structure: string
    meaning: string
    words: string
    sentence: string
  }
  cardSize: number
}

const props = defineProps<Props>()
const cardRef = ref<HTMLElement | null>(null)

const cardStyle = computed(() => ({
  width: `${props.cardSize}px`,
  height: `${props.cardSize}px`,
  background: 'var(--card-bg)',
  borderRadius: 'var(--radius)',
  padding: 'var(--padding)',
  boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
  fontFamily: 'var(--font-family-active)',
}))

function altBg(idx: number) {
  return { background: idx % 2 === 0 ? 'var(--content-bg-1)' : 'var(--content-bg-2)' }
}

const canSpeak = ref(false)
let voices: SpeechSynthesisVoice[] = []

function loadVoices() {
  voices = window.speechSynthesis?.getVoices?.() || []
  canSpeak.value = typeof window !== 'undefined' && 'speechSynthesis' in window && voices.length > 0
}

onMounted(() => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    loadVoices()
    window.speechSynthesis.onvoiceschanged = () => loadVoices()
  }
})

function speak() {
  if (!canSpeak.value) return
  const utter = new SpeechSynthesisUtterance(props.data.pinyin)
  const zh = voices.find((v) => /zh|chinese|google.*chinese/i.test(`${v.lang} ${v.name}`))
  if (zh) utter.voice = zh
  utter.lang = zh?.lang || 'zh-CN'
  window.speechSynthesis.speak(utter)
}
</script>

<style scoped>
.card {
  display: flex;
  align-items: center;
  justify-content: center;
}
.grid {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: auto 1fr;
  gap: var(--gap);
}
.left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: var(--gap);
}
.pinyin-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pinyin {
  font-size: calc(var(--card-size) * 0.08);
  font-weight: 700;
}
.speak-btn {
  border: 1px solid #94a3b8;
  border-radius: 999px;
  background: white;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.right {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: var(--gap);
}
.bottom {
  grid-column: 1 / span 2;
  display: grid;
  grid-template-rows: repeat(3, 1fr);
  gap: var(--gap);
}
.item {
  border-radius: 10px;
  padding: calc(var(--card-size) * 0.03);
  display: grid;
  grid-template-columns: auto 1fr;
  gap: calc(var(--card-size) * 0.03);
  align-items: start;
}
.value {
  white-space: pre-wrap;
  word-break: break-word;
  font-size: calc(var(--card-size) * 0.05);
  line-height: 1.3;
}
</style>
