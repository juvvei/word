export interface HanziCardItem {
  hanzi: string;
  pinyin: string;
  radical: string;
  structure: string;
  meaning: string;
  phrases: string;
  sentence: string;
}

const PLACEHOLDER = '—';

function normalizeSeparators(text: string): string {
  return text
    .replace(/[＆&]+/g, '&')
    .replace(/[｜│|]+/g, '|')
    .replace(/\u00A0/g, ' ')
    .replace(/[\s\t]+/g, ' ');
}

export function parseInputDetailed(text: string): { cards: HanziCardItem[]; errors: string[] } {
  const normalized = normalizeSeparators(text || '').trim();
  if (!normalized) return { cards: [], errors: [] };

  const segments = normalized.split(/\s*[&]\s*/);
  const cards: HanziCardItem[] = [];
  const errors: string[] = [];

  for (const raw of segments) {
    const s = raw.trim();
    if (!s) continue;

    const parts = s.split('|').map(p => p.trim());
    const [hanzi, pinyin, radical, structure, meaning, phrases, sentence] = parts;

    if (!hanzi) {
      errors.push(`跳过无效条目：“${s}”。示例：学|xué|子|左右|学习、钻研的意思|学生/学问/学习|他喜欢学习`);
      continue;
    }

    const item: HanziCardItem = {
      hanzi: hanzi || PLACEHOLDER,
      pinyin: pinyin || PLACEHOLDER,
      radical: radical || PLACEHOLDER,
      structure: structure || PLACEHOLDER,
      meaning: meaning || PLACEHOLDER,
      phrases: phrases || PLACEHOLDER,
      sentence: sentence || PLACEHOLDER,
    };

    cards.push(item);
  }

  return { cards, errors };
}

export default function parseInput(text: string): HanziCardItem[] {
  return parseInputDetailed(text).cards;
}
