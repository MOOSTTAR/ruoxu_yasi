import { useState, useEffect, useCallback } from 'react'
import { Card, Button, Typography, Spin, Statistic, Space } from 'antd'
import { SoundOutlined, ThunderboltOutlined, RightOutlined } from '@ant-design/icons'
import { useSettingsStore } from '@/store/settingsStore'

const { Title, Text } = Typography
const MC = ['#dc2626', '#ca8a04', '#059669']
const ML = ['未掌握', '已了解', '已掌握']

interface VW { id: number; num: number; english: string; phonetic: string; pos: string; chinese: string; mastery: number }

export default function VocabularyQuizPage() {
  const [words, setWords] = useState<VW[]>([])
  const [cur, setCur] = useState<VW | null>(null)
  const [reveal, setReveal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [cnt, setCnt] = useState(0)
  const vol = useSettingsStore(s => s.volume)
  const fs = useSettingsStore(s => s.fontSize)

  useEffect(() => { loadWords() }, [])
  const loadWords = async () => { setLoading(true); try { const all = await window.electronAPI.getAllVocabulary(); setWords(all as VW[]); pick(all as VW[]) } catch {} finally { setLoading(false) } }
  const pick = useCallback((pool?: VW[]) => { const s = pool || words; if (!s.length) return; const i = Math.floor(Math.random() * s.length); setCur(s[i]); setReveal(false) }, [words])
  const next = () => { pick(); setCnt(c => c + 1) }
  const speak = (w: string) => { const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = 0.8; u.volume = vol / 100; speechSynthesis.speak(u) }
  const setM = async (id: number, l: number) => { await window.electronAPI.setVocabularyMastery(id, l); if (cur && cur.id === id) setCur({ ...cur, mastery: l }) }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><Spin size="large" /></div>
  if (!cur) return <div style={{ padding: 48, textAlign: 'center' }}><Text type="secondary">暂无词汇数据</Text></div>

  return <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
    <div style={{ marginBottom: 24 }}><Title level={3}><ThunderboltOutlined style={{ marginRight: 8, color: '#059669' }} />词汇测试</Title><Text type="secondary">随机抽取，点击虚线显示答案</Text></div>
    <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}><Statistic title="已测" value={cnt} /><Statistic title="词库总量" value={words.length} /></div>
    <Card style={{ textAlign: 'center', marginBottom: 24 }}>
      <div style={{ marginBottom: 8 }}><Text type="secondary" style={{ fontSize: fs }}>#{cur.num}</Text></div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
        <Text strong style={{ fontSize: fs + 8 }}>{cur.english}</Text>
        <SoundOutlined style={{ fontSize: fs + 4, color: '#8c8c8c', cursor: 'pointer' }} onClick={() => speak(cur.english)} />
      </div>
      <Text type="secondary" style={{ fontSize: fs }}>{cur.phonetic}</Text>
      <Text type="secondary" style={{ fontSize: fs - 1, color: '#059669', marginLeft: 8 }}>{cur.pos}</Text>
      <div style={{ marginTop: 16 }}>
        {reveal ? <Text style={{ fontSize: fs + 4, cursor: 'pointer', userSelect: 'none' }} onClick={() => setReveal(false)}>{cur.chinese}</Text>
          : <span onClick={() => setReveal(true)} style={{ display: 'inline-block', width: 200, height: 24, border: '1px dashed #d9d9d9', borderRadius: 4, cursor: 'pointer' }} />}
      </div>
    </Card>
    <Card size="small" style={{ marginBottom: 16, textAlign: 'center' }}>
      <Space>{[0, 1, 2].map(l => <Button key={l} size="small" type={cur.mastery === l ? 'primary' : 'default'} style={{ background: cur.mastery === l ? MC[l] : undefined, borderColor: cur.mastery === l ? MC[l] : undefined }} onClick={() => setM(cur.id, l)}>{ML[l]}</Button>)}</Space>
    </Card>
    <Button type="primary" size="large" block icon={<RightOutlined />} onClick={next}>下一个</Button>
  </div>
}
