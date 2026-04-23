// 八卦数据（先天八卦数：1乾2兑3离4震5巽6坎7艮8坤）
export interface Trigram {
  id: number
  name: string
  symbol: string
  nature: string
  lines: boolean[] // 从下到上，true=阳爻，false=阴爻
}

export const trigrams: Trigram[] = [
  { id: 1, name: '乾', symbol: '☰', nature: '天', lines: [true, true, true] },
  { id: 2, name: '兑', symbol: '☱', nature: '泽', lines: [true, true, false] },
  { id: 3, name: '离', symbol: '☲', nature: '火', lines: [true, false, true] },
  { id: 4, name: '震', symbol: '☳', nature: '雷', lines: [true, false, false] },
  { id: 5, name: '巽', symbol: '☴', nature: '风', lines: [false, true, true] },
  { id: 6, name: '坎', symbol: '☵', nature: '水', lines: [false, true, false] },
  { id: 7, name: '艮', symbol: '☶', nature: '山', lines: [false, false, true] },
  { id: 8, name: '坤', symbol: '☷', nature: '地', lines: [false, false, false] },
]

// 六十四卦名
const hexagram64: Record<number, Record<number, string>> = {
  1: { 1: '乾为天', 2: '天泽履', 3: '天火同人', 4: '天雷无妄', 5: '天风姤', 6: '天水讼', 7: '天山遁', 8: '天地否' },
  2: { 1: '泽天夬', 2: '兑为泽', 3: '泽火革', 4: '泽雷随', 5: '泽风大过', 6: '泽水困', 7: '泽山咸', 8: '泽地萃' },
  3: { 1: '火天大有', 2: '火泽睽', 3: '离为火', 4: '火雷噬嗑', 5: '火风鼎', 6: '火水未济', 7: '火山旅', 8: '火地晋' },
  4: { 1: '雷天大壮', 2: '雷泽归妹', 3: '雷火丰', 4: '震为雷', 5: '雷风恒', 6: '雷水解', 7: '雷山小过', 8: '雷地豫' },
  5: { 1: '风天小畜', 2: '风泽中孚', 3: '风火家人', 4: '风雷益', 5: '巽为风', 6: '风水涣', 7: '风山渐', 8: '风地观' },
  6: { 1: '水天需', 2: '水泽节', 3: '水火既济', 4: '水雷屯', 5: '水风井', 6: '坎为水', 7: '水山蹇', 8: '水地比' },
  7: { 1: '山天大畜', 2: '山泽损', 3: '山火贲', 4: '山雷颐', 5: '山风蛊', 6: '山水蒙', 7: '艮为山', 8: '山地剥' },
  8: { 1: '地天泰', 2: '地泽临', 3: '地火明夷', 4: '地雷复', 5: '地风升', 6: '地水师', 7: '地山谦', 8: '坤为地' },
}

function trigramByNumber(num: number): Trigram {
  let n = num % 8
  if (n === 0) n = 8
  return trigrams.find(t => t.id === n)!
}

function hexagramName(upperId: number, lowerId: number): string {
  let u = upperId % 8; if (u === 0) u = 8
  let l = lowerId % 8; if (l === 0) l = 8
  return hexagram64[u]?.[l] ?? '未知卦'
}

function trigramFromLines(lines: boolean[]): Trigram {
  return trigrams.find(t =>
    t.lines[0] === lines[0] && t.lines[1] === lines[1] && t.lines[2] === lines[2]
  ) ?? trigrams[7]
}

function digitSum(n: number): number {
  return n.toString().split('').reduce((s, c) => s + parseInt(c), 0)
}

export interface HexagramResult {
  time: string
  hour: number
  minute: number
  upperNum: number
  lowerNum: number
  upper: Trigram
  lower: Trigram
  mainLines: boolean[]
  changingLine: number
  mainName: string
  changedUpper: Trigram
  changedLower: Trigram
  changedName: string
  huUpper: Trigram
  huLower: Trigram
  huName: string
}

const diZhi = ['子','丑','丑','寅','寅','卯','卯','辰','辰','巳','巳','午','午','未','未','申','申','酉','酉','戌','戌','亥','亥','子']
const weekDays = ['日','一','二','三','四','五','六']

export function generateByTime(): HexagramResult {
  const now = new Date()
  const hour = now.getHours()
  const minute = now.getMinutes()

  const upperNum = digitSum(hour)
  const lowerNum = digitSum(minute)
  const upper = trigramByNumber(upperNum)
  const lower = trigramByNumber(lowerNum)
  const mainLines = [...lower.lines, ...upper.lines]

  const changingSum = upperNum + lowerNum
  let changingLine = changingSum % 6
  if (changingLine === 0) changingLine = 6

  const changedLines = [...mainLines]
  changedLines[changingLine - 1] = !changedLines[changingLine - 1]

  let changedLower: Trigram, changedUpper: Trigram
  if (changingLine <= 3) {
    changedLower = trigramFromLines(changedLines.slice(0, 3))
    changedUpper = upper
  } else {
    changedLower = lower
    changedUpper = trigramFromLines(changedLines.slice(3, 6))
  }

  const huLower = trigramFromLines(mainLines.slice(1, 4))
  const huUpper = trigramFromLines(mainLines.slice(2, 5))

  const shichen = diZhi[hour]
  const y = now.getFullYear()
  const m = now.getMonth() + 1
  const d = now.getDate()
  const w = weekDays[now.getDay()]
  const hh = String(hour).padStart(2, '0')
  const mm = String(minute).padStart(2, '0')
  const timeStr = `${y}年${m}月${d}日 星期${w} ${hh}:${mm}（${shichen}时）`

  return {
    time: timeStr, hour, minute,
    upperNum, lowerNum, upper, lower,
    mainLines, changingLine,
    mainName: hexagramName(upper.id, lower.id),
    changedUpper, changedLower,
    changedName: hexagramName(changedUpper.id, changedLower.id),
    huUpper, huLower,
    huName: hexagramName(huUpper.id, huLower.id),
  }
}

export function buildInterpretPrompt(r: HexagramResult, question: string): string {
  return `请用梅花易数的方法解析以下卦象：

起卦时间：${r.time}
起卦方式：时间起卦（小时${r.hour}各位之和=${r.upperNum}取上卦，分钟${r.minute}各位之和=${r.lowerNum}取下卦）

主卦：${r.mainName}（上${r.upper.name}${r.upper.nature} 下${r.lower.name}${r.lower.nature}）
互卦：${r.huName}（上${r.huUpper.name}${r.huUpper.nature} 下${r.huLower.name}${r.huLower.nature}）
变卦：${r.changedName}（上${r.changedUpper.name}${r.changedUpper.nature} 下${r.changedLower.name}${r.changedLower.nature}）
动爻：第${r.changingLine}爻

所问之事：${question || '未指定'}

请从以下方面详细解析：
1. 主卦卦名、卦辞、卦义
2. 互卦分析（事情发展过程）
3. 变卦分析（事情最终结果）
4. 体用关系分析（动爻在哪个卦，该卦为用，另一卦为体）
5. 综合断语和建议`
}
