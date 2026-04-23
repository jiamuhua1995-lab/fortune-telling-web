'use client'

import { useState } from 'react'
import { generateByTime, buildInterpretPrompt, HexagramResult, Trigram } from '@/lib/divination'
import { chatWithAI } from '@/lib/ai'

export default function DivinationTab() {
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<HexagramResult | null>(null)
  const [interpretation, setInterpretation] = useState('')
  const [isInterpreting, setIsInterpreting] = useState(false)

  function handleGenerate() {
    setResult(generateByTime())
    setInterpretation('')
  }

  async function handleInterpret() {
    if (!result) return
    setIsInterpreting(true)
    try {
      const prompt = buildInterpretPrompt(result, question)
      const reply = await chatWithAI([{ role: 'user', content: prompt }])
      setInterpretation(reply)
    } catch {
      setInterpretation('解卦时出错，请稍后重试 🙏')
    } finally {
      setIsInterpreting(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto px-5 py-3">
      {/* Header */}
      <div className="flex flex-col items-center mb-5">
        <div className="w-[72px] h-[72px] rounded-full bg-[var(--lavender)] flex items-center justify-center shadow-lg text-4xl">☯</div>
        <h1 className="text-2xl font-bold mt-2.5 text-[var(--deep-text)]">梅花易数</h1>
        <p className="text-[13px] text-[var(--subtle-text)]">以时间起卦，窥探天机</p>
      </div>

      {/* 问题输入 */}
      <div className="mb-4">
        <label className="text-[13px] font-semibold text-[var(--subtle-text)]">所问之事</label>
        <textarea
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="输入你想问的问题（可选）"
          rows={2}
          className="mt-2 w-full px-3 py-2.5 rounded-[14px] border border-[#E6E0ED] bg-white text-sm focus:outline-none focus:border-[var(--mystic-brown)] resize-none"
        />
      </div>

      {/* 起卦按钮 */}
      <button
        onClick={handleGenerate}
        className="w-full h-[52px] rounded-2xl bg-gradient-to-r from-[var(--mystic-brown)] to-[var(--soft-brown)] text-white font-semibold text-base shadow-md hover:opacity-90 transition mb-5"
      >
        {result ? '✨ 重新起卦' : '✨ 以当前时间起卦'}
      </button>

      {result && (
        <>
          {/* 推演过程 */}
          <DerivationCard r={result} />

          {/* 三卦展示 */}
          <div className="grid grid-cols-3 gap-3 my-4">
            <HexagramCard title="主卦" upper={result.upper} lower={result.lower} name={result.mainName} color="var(--mystic-brown)" />
            <HexagramCard title="互卦" upper={result.huUpper} lower={result.huLower} name={result.huName} color="var(--gold)" />
            <HexagramCard title="变卦" upper={result.changedUpper} lower={result.changedLower} name={result.changedName} color="var(--warning)" />
          </div>

          {/* 六爻详图 */}
          <SixLinesCard lines={result.mainLines} changingLine={result.changingLine} />

          {/* AI 解卦 */}
          {!interpretation && !isInterpreting && (
            <button
              onClick={handleInterpret}
              className="w-full h-[50px] mt-4 rounded-[14px] border-2 border-[var(--gold)] text-[var(--gold)] font-semibold text-[15px] hover:bg-[var(--gold)] hover:text-white transition"
            >
              🧠 AI 解卦
            </button>
          )}
        </>
      )}

      {isInterpreting && (
        <div className="flex flex-col items-center py-6">
          <div className="w-8 h-8 border-3 border-[var(--mystic-brown)] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[var(--subtle-text)] mt-3">玄机大师正在解卦...</p>
        </div>
      )}

      {interpretation && (
        <div className="bg-white rounded-[20px] shadow-md p-[18px] mt-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-7 rounded-full bg-[var(--lavender)] flex items-center justify-center text-sm">☯</span>
            <span className="text-[17px] font-bold text-[var(--deep-text)]">解卦</span>
          </div>
          <hr className="border-[var(--lavender)] my-2.5" />
          <p className="text-sm leading-relaxed text-[var(--body-text)] whitespace-pre-wrap">{interpretation}</p>
        </div>
      )}

      <div className="h-6" />
    </div>
  )
}

function DerivationCard({ r }: { r: HexagramResult }) {
  const upperRem = r.upperNum % 8 === 0 ? 8 : r.upperNum % 8
  const lowerRem = r.lowerNum % 8 === 0 ? 8 : r.lowerNum % 8
  const hourDigits = r.hour.toString().split('').join(' + ')
  const minDigits = r.minute.toString().split('').join(' + ')

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-[var(--mystic-brown)] font-serif">ƒ</span>
          <span className="text-[15px] font-bold text-[var(--deep-text)]">起卦推演</span>
        </div>
        <span className="text-[11px] text-[var(--subtle-text)]">{r.time}</span>
      </div>
      <hr className="border-[var(--lavender)] mb-2" />
      <DerivationRow label="上卦" calc={`${hourDigits} = ${r.upperNum}`} mod={`÷8余${upperRem}`} res={`→ ${r.upper.name}（${r.upper.nature}）`} />
      <DerivationRow label="下卦" calc={`${minDigits} = ${r.lowerNum}`} mod={`÷8余${lowerRem}`} res={`→ ${r.lower.name}（${r.lower.nature}）`} />
      <DerivationRow label="动爻" calc={`${r.upperNum} + ${r.lowerNum} = ${r.upperNum + r.lowerNum}`} mod={`÷6余${r.changingLine}`} res={`→ 第${r.changingLine}爻动`} />
    </div>
  )
}

function DerivationRow({ label, calc, mod, res }: { label: string; calc: string; mod: string; res: string }) {
  return (
    <div className="flex items-center gap-1.5 py-[3px] flex-wrap">
      <span className="text-xs font-semibold text-white bg-[var(--mystic-brown)]/70 rounded-full px-2 py-0.5">{label}</span>
      <span className="text-[13px] text-[var(--body-text)] font-mono">{calc}</span>
      <span className="text-[11px] text-[var(--subtle-text)]">{mod}</span>
      <span className="text-[13px] font-medium text-[var(--mystic-brown)]">{res}</span>
    </div>
  )
}

function HexagramCard({ title, upper, lower, name, color }: { title: string; upper: Trigram; lower: Trigram; name: string; color: string }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border p-3 flex flex-col items-center" style={{ borderColor: `${color}33` }}>
      <span className="text-[11px] font-semibold mb-2" style={{ color }}>{title}</span>
      <div className="flex flex-col gap-[3px]">
        {[2, 1, 0].map(i => <MiniYaoLine key={`u${i}`} isYang={upper.lines[i]} />)}
        {[2, 1, 0].map(i => <MiniYaoLine key={`l${i}`} isYang={lower.lines[i]} />)}
      </div>
      <span className="text-xl mt-1.5">{upper.symbol}{lower.symbol}</span>
      <span className="text-[13px] font-bold text-[var(--deep-text)] text-center">{name}</span>
      <span className="text-[10px] text-[var(--subtle-text)]">{upper.nature}{lower.nature}</span>
    </div>
  )
}

function MiniYaoLine({ isYang }: { isYang: boolean }) {
  return isYang ? (
    <div className="w-[50px] h-[5px] rounded-sm bg-[var(--yang-color)]" />
  ) : (
    <div className="flex gap-1 w-[50px]">
      <div className="flex-1 h-[5px] rounded-sm bg-[var(--yin-color)]" />
      <div className="flex-1 h-[5px] rounded-sm bg-[var(--yin-color)]" />
    </div>
  )
}

function SixLinesCard({ lines, changingLine }: { lines: boolean[]; changingLine: number }) {
  const labels = ['初', '2', '3', '4', '5', '上']
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4 flex flex-col items-center">
      <span className="text-[13px] font-semibold text-[var(--subtle-text)] mb-2.5">主卦六爻</span>
      {[5, 4, 3, 2, 1, 0].map(i => {
        const lineNum = i + 1
        const isChanging = changingLine === lineNum
        const color = isChanging ? 'var(--warning)' : lines[i] ? 'var(--yang-color)' : 'var(--yin-color)'
        return (
          <div key={i} className="flex items-center w-[220px] py-[3px]">
            <span className="w-4 text-[10px] font-medium" style={{ color: isChanging ? 'var(--warning)' : 'var(--subtle-text)' }}>
              {labels[i]}
            </span>
            <div className="flex-1 mx-1">
              {lines[i] ? (
                <div className="h-2.5 rounded-sm" style={{ background: color }} />
              ) : (
                <div className="flex gap-2">
                  <div className="flex-1 h-2.5 rounded-sm" style={{ background: color }} />
                  <div className="flex-1 h-2.5 rounded-sm" style={{ background: color }} />
                </div>
              )}
            </div>
            {isChanging ? (
              <span className="w-[18px] h-[18px] rounded-full bg-[var(--warning)] text-white text-[9px] font-bold flex items-center justify-center">动</span>
            ) : (
              <span className="w-[18px]" />
            )}
          </div>
        )
      })}
    </div>
  )
}
