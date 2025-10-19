export interface HanziCardData {
  hanzi: string
  pinyin: string
  radical: string // 部首
  structure: string // 结构
  meaning: string // 字义
  words: string // 组词
  sentence: string // 造句
}

const example = '学|xué|子|左右|学习、钻研的意思|学生/学问/学习|他喜欢学习&文|wén|文|独体|文字、文化|文化/作文/文具|这篇作文很精彩'

export function parseInput(raw: string): HanziCardData[] {
  if (!raw || !raw.trim()) return []
  // Split by & for cards
  const parts = raw
    .split('&')
    .map((s) => s.trim())
    .filter(Boolean)

  const cards: HanziCardData[] = []

  for (const part of parts) {
    const fields = part.split('|').map((s) => s.trim())
    if (fields.length < 1) continue

    if (fields.length !== 7) {
      throw new Error(
        `输入格式不正确。应为“汉字|拼音|部首|结构|字义|组词|造句”，多张卡片用 & 分隔。\n示例：\n${example}`
      )
    }

    const [hanzi, pinyin, radical, structure, meaning, words, sentence] = fields

    cards.push({
      hanzi: hanzi || '',
      pinyin: pinyin || '',
      radical: radical || '',
      structure: structure || '',
      meaning: meaning || '',
      words: words || '',
      sentence: sentence || '',
    })
  }

  return cards
}
