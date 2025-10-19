<template>
  <div class="app-container" :style="{ '--card-size': String(selectedSize), '--font-family': fontStacks[selectedFontKey] } as any">
    <div class="controls">
      <div class="row" style="margin-bottom:8px;">
        <textarea v-model="inputText" placeholder="输入格式：汉字|拼音|部首|结构|字义|组词|造句，多张卡片用 & 分隔。例如：\n学|xué|子|左右|学习、钻研的意思|学生/学问/学习|他喜欢学习 & 文|wén|文|独体|文字、文化|文化/作文/文具|这篇作文很精彩"></textarea>
      </div>
      <div class="row">
        <button class="primary" aria-label="生成字卡" @click="onGenerate">生成字卡</button>
        <button aria-label="导出 PNG 长图" @click="onExportPng" :disabled="cards.length === 0">导出 PNG 长图</button>
        <button aria-label="导出 PDF" @click="onExportPdf" :disabled="cards.length === 0">导出 PDF</button>
        <span class="hint">卡片尺寸：</span>
        <select v-model.number="selectedSize" aria-label="卡片尺寸">
          <option :value="400">400</option>
          <option :value="600">600</option>
          <option :value="800">800</option>
        </select>
        <span class="hint">字体：</span>
        <select v-model="selectedFontKey" aria-label="字体">
          <option value="li">隶书</option>
          <option value="kai">楷体</option>
          <option value="hei">黑体</option>
          <option value="song">宋体</option>
        </select>
        <span class="hint" v-if="!ttsSupported">朗读不可用（浏览器不支持）</span>
      </div>
      <div class="row" v-if="errors.length" style="margin-top:8px;color:#b45309;">
        <div>
          <strong>提示：</strong>部分条目格式不正确，已跳过。
          <ul>
            <li v-for="(err, idx) in errors" :key="idx">{{ err }}</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="cards-wrapper">
      <div v-if="cards.length === 0" class="empty-state">
        请输入内容并点击“生成字卡”。示例：学|xué|子|左右|学习、钻研的意思|学生/学问/学习|他喜欢学习 & 文|wén|文|独体|文字、文化|文化/作文/文具|这篇作文很精彩
      </div>
      <div ref="cardsContainer" class="cards-container">
        <HanziCard
          v-for="(c, idx) in cards"
          :key="idx + '-' + c.hanzi"
          :card="c"
          :cardSize="selectedSize"
          :fontFamily="fontStacks[selectedFontKey]"
          :ttsAvailable="ttsSupported"
          :onSpeak="speakPinyin"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import HanziCard from './components/HanziCard.vue';
import { parseInputDetailed, type HanziCardItem } from './utils/parseInput';
import { exportAllToPng, exportAllToPdf } from './utils/exporters';

const inputText = ref('');
const cards = ref<HanziCardItem[]>([]);
const errors = ref<string[]>([]);

const selectedSize = ref<number>(600);
const selectedFontKey = ref<'li' | 'kai' | 'hei' | 'song'>('kai');

const cardsContainer = ref<HTMLElement | null>(null);

const fontStacks: Record<string, string> = {
  li: 'STLiti, FZLiShu, LiSu, serif',
  kai: 'Kaiti SC, KaiTi, FZKai, serif',
  hei: 'Heiti SC, SimHei, Microsoft YaHei, sans-serif',
  song: 'Songti SC, SimSun, serif',
};

// TTS support
const ttsSupported = ref<boolean>(typeof window !== 'undefined' && 'speechSynthesis' in window);
let zhVoice: SpeechSynthesisVoice | null = null;

function pickZhVoice() {
  if (!ttsSupported.value) return;
  const voices = window.speechSynthesis.getVoices();
  zhVoice = voices.find(v => /zh|中文|Chinese|中国/i.test(`${v.lang} ${v.name}`)) || null;
}

function handleVoicesChanged() {
  pickZhVoice();
}

onMounted(() => {
  if (ttsSupported.value) {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
    // Some browsers require calling getVoices once and later event fires
    pickZhVoice();
    // Fallback timer in case voiceschanged doesn't fire
    setTimeout(pickZhVoice, 300);
  }
});

onBeforeUnmount(() => {
  if (ttsSupported.value) {
    window.speechSynthesis.onvoiceschanged = null as any;
  }
});

function speakPinyin(pinyin: string) {
  if (!ttsSupported.value) return;
  const clean = (pinyin || '').replace(/\s+/g, ' ').trim();
  if (!clean) return;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'zh-CN';
  if (zhVoice) u.voice = zhVoice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function onGenerate() {
  const { cards: parsed, errors: errs } = parseInputDetailed(inputText.value);
  cards.value = parsed;
  errors.value = errs;
}

function onExportPng() {
  if (!cardsContainer.value) return;
  exportAllToPng(cardsContainer.value);
}

function onExportPdf() {
  if (!cardsContainer.value) return;
  const gap = getGapForSize(selectedSize.value);
  exportAllToPdf(cardsContainer.value, selectedSize.value, gap);
}

function getGapForSize(size: number) {
  if (size <= 400) return 16;
  if (size >= 800) return 32;
  return 24; // default for 600
}
</script>

<style scoped>
.app-container { font-family: var(--font-family); }
</style>
