'use client'

import { useState } from 'react'
import { chatWithAI } from '@/lib/ai'

export default function DreamTab() {
  const [dreamText, setDreamText] = useState('')
  const [interpretation, setInterpretation] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleInterpret() {
    if (!dreamText.trim() || loading) return
    setLoading(true)
    setInterpretation('')
    try {
      const prompt = `你是周公解梦大师，精通《周公解梦》和中国传统梦境解析。请解析以下梦境：

梦境描述：${dreamText.trim()}

请从以下方面解析：
1. 梦境中关键意象的传统寓意
2. 《周公解梦》中的对应解释
3. 心理学角度的分析
4. 综合解读与建议
5. 吉凶判断

注意：保持客观，提醒用户梦境解析仅供参考。`
      const reply = await chatWithAI([{ role: 'user', content: prompt }])
      setInterpretation(reply)
    } catch {
      setInterpretation('解梦时出错，请稍后重试 🙏')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto px-5 py-3">
      {/* Header */}
      <div className="flex flex-col items-center mb-5">
        <div className="w-[72px] h-[72px] rounded-full bg-[var(--lavender)] flex items-center justify-center shadow-lg text-4xl">🌙</div>
        <h1 className="text-2xl font-bold mt-2.5 text-[var(--deep-text)]">周公解梦</h1>
        <p className="text-[13px] text-[var(--subtle-text)]">述说梦境，解读天机</p>
      </div>

      {/* 梦境输入 */}
      <div className="mb-4">
        <label className="text-[13px] font-semibold text-[var(--subtle-text)]">描述你的梦境</label>
        <textarea
          value={dreamText}
          onChange={e => setDreamText(e.target.value)}
          placeholder="尽量详细地描述梦中的场景、人物、事件..."
          rows={4}
          className="mt-2 w-full px-3 py-2.5 rounded-[14px] border border-[#E6E0ED] bg-white text-sm focus:outline-none focus:border-[var(--mystic-brown)] resize-none"
        />
      </div>

      <button
        onClick={handleInterpret}
        disabled={!dreamText.trim() || loading}
        className="w-full h-[52px] rounded-2xl bg-gradient-to-r from-[var(--mystic-brown)] to-[var(--soft-brown)] text-white font-semibold text-base shadow-md hover:opacity-90 transition disabled:opacity-50 mb-5"
      >
        🌙 解梦
      </button>

      {loading && (
        <div className="flex flex-col items-center py-6">
          <div className="w-8 h-8 border-3 border-[var(--mystic-brown)] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[var(--subtle-text)] mt-3">周公正在解梦...</p>
        </div>
      )}

      {interpretation && (
        <div className="bg-white rounded-[20px] shadow-md p-[18px]">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-7 rounded-full bg-[var(--lavender)] flex items-center justify-center text-sm">🌙</span>
            <span className="text-[17px] font-bold text-[var(--deep-text)]">解梦结果</span>
          </div>
          <hr className="border-[var(--lavender)] my-2.5" />
          <p className="text-sm leading-relaxed text-[var(--body-text)] whitespace-pre-wrap">{interpretation}</p>
        </div>
      )}

      <div className="h-6" />
    </div>
  )
}
