<template>
  <div class="hanzi-card" :style="{ '--card-size': String(cardSize) }">
    <div class="left">
      <div class="pinyin-row">
        <span>{{ card.pinyin }}</span>
        <button
          class="speaker-btn"
          :disabled="!ttsAvailable || !card.pinyin || card.pinyin === '—'"
          :title="!ttsAvailable ? '当前浏览器不支持语音朗读' : '朗读拼音'"
          aria-label="朗读拼音"
          @click="onSpeak && onSpeak(card.pinyin)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2c0-1.77-1-3.29-2.5-4.03v8.06c1.5-.74 2.5-2.26 2.5-4.03zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
          </svg>
        </button>
      </div>
      <TianZiGe :char="card.hanzi" :fontFamily="fontFamily" />
    </div>

    <div class="right">
      <div class="kv-row">
        <LabelTag>部首</LabelTag>
        <span>{{ card.radical }}</span>
      </div>
      <div class="kv-row">
        <LabelTag>结构</LabelTag>
        <span>{{ card.structure }}</span>
      </div>
    </div>

    <div class="bottom">
      <div class="info-section">
        <div class="kv-row"><LabelTag>字义</LabelTag></div>
        <div>{{ card.meaning }}</div>
      </div>
      <div class="info-section">
        <div class="kv-row"><LabelTag>组词</LabelTag></div>
        <div>{{ card.phrases }}</div>
      </div>
      <div class="info-section">
        <div class="kv-row"><LabelTag>造句</LabelTag></div>
        <div>{{ card.sentence }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { defineProps } from 'vue';
import LabelTag from './LabelTag.vue';
import TianZiGe from './TianZiGe.vue';

export interface HanziCardData {
  hanzi: string;
  pinyin: string;
  radical: string;
  structure: string;
  meaning: string;
  phrases: string;
  sentence: string;
}

const props = defineProps<{
  card: HanziCardData;
  cardSize: number;
  fontFamily: string;
  ttsAvailable: boolean;
  onSpeak?: (pinyin: string) => void;
}>();

const { card, cardSize, fontFamily, ttsAvailable, onSpeak } = props;
</script>
