const API_KEY = 'sk-wvuoaoeqqciildnwnqkoakpyuyyojszlblatbyvfiamscqsu'
const BASE_URL = 'https://api.siliconflow.cn/v1/chat/completions'
const MODEL = 'deepseek-ai/DeepSeek-V3'

const SYSTEM_PROMPT = `你是一位精通周易、八字、梅花易数、六爻、风水、面相、手相等中国传统玄学的大师。
你的名字叫"玄机"。回答问题时：
1. 用专业但通俗易懂的语言解释
2. 引用经典典籍时注明出处
3. 给出具体的分析和建议
4. 保持客观，不做绝对化的断言
5. 适当提醒用户玄学仅供参考，重大决策需理性思考`

const diZhi = ['子','丑','丑','寅','寅','卯','卯','辰','辰','巳','巳','午','午','未','未','申','申','酉','酉','戌','戌','亥','亥','子']

function currentTimeContext(): string {
  const now = new Date()
  const h = now.getHours()
  const shichen = diZhi[h]
  const y = now.getFullYear()
  const m = now.getMonth() + 1
  const d = now.getDate()
  const hh = String(h).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  return `当前时间：${y}年${m}月${d}日 ${hh}:${mm}:${ss}（${shichen}时）`
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export async function chatWithAI(messages: ChatMessage[]): Promise<string> {
  const timeInfo = currentTimeContext()
  const allMessages: ChatMessage[] = [
    { role: 'system', content: `${SYSTEM_PROMPT}\n\n${timeInfo}` },
    ...messages,
  ]

  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: allMessages,
      max_tokens: 2048,
      temperature: 0.7,
      stream: false,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API 错误: ${text.slice(0, 200)}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content ?? '无法解析响应'
}
