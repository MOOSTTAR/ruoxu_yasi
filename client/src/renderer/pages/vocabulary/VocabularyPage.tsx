import { useState, useEffect, useMemo } from 'react'
import { Typography, Card, Input, List, Tag, Spin, Collapse, Empty, Statistic, Row, Col, Segmented, Pagination } from 'antd'
import { BookOutlined, SearchOutlined, SoundOutlined, UpOutlined } from '@ant-design/icons'
import { useSettingsStore } from '@/store/settingsStore'

const { Title, Text } = Typography
const { Panel } = Collapse
const MC = ['#dc2626', '#ca8a04', '#059669']
const ML = ['未掌握', '已了解', '已掌握']

interface VW { id: number; category_id: number; num: number; english: string; phonetic: string; pos: string; chinese: string; mastery: number; sort_order: number; category_name?: string }
interface Cat { id: number; name: string; word_count: number }

export default function VocabularyPage() {
  const [cats, setCats] = useState<Cat[]>([])
  const [allWords, setAllWords] = useState<VW[]>([])
  const [searchText, setSearchText] = useState('')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalCategories: 0, totalWords: 0, notMastered: 0, someFamiliar: 0, fullyFamiliar: 0 })
  const [activeKeys, setActiveKeys] = useState<string[]>([])
  const [masteryFilter, setMasteryFilter] = useState<number>(-1)
  const [viewMode, setViewMode] = useState<string>('category')
  const [flatPage, setFlatPage] = useState(1)
  const [hiddenMap, setHiddenMap] = useState<Record<number, 'none' | 'word' | 'chinese'>>({})
  const [showBackTop, setShowBackTop] = useState(false)
  const PAGE_SIZE = 100
  const fs = useSettingsStore(s => s.fontSize)
  const volume = useSettingsStore(s => s.volume)

  const toggleHidden = (wordId: number, side: 'word' | 'chinese') => {
    setHiddenMap(prev => {
      const cur = prev[wordId] || 'none'
      if (side === 'word') {
        if (cur === 'none') return { ...prev, [wordId]: 'word' }
        if (cur === 'word') return { ...prev, [wordId]: 'none' }
        return { ...prev, [wordId]: 'word' }
      } else {
        if (cur === 'none') return { ...prev, [wordId]: 'chinese' }
        if (cur === 'chinese') return { ...prev, [wordId]: 'none' }
        return { ...prev, [wordId]: 'chinese' }
      }
    })
  }

  useEffect(() => { loadData() }, [])
  useEffect(() => {
    const el = document.querySelector('.ant-layout-content'); if (!el) return
    const h = () => setShowBackTop(el.scrollTop > 400)
    el.addEventListener('scroll', h, { passive: true }); return () => el.removeEventListener('scroll', h)
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [c, w, s] = await Promise.all([window.electronAPI.getVocabularyCategories(), window.electronAPI.getAllVocabulary(), window.electronAPI.getVocabularyStats()])
      setCats(c as Cat[]); setAllWords(w as VW[]); setStats(s as typeof stats)
    } catch {} finally { setLoading(false) }
  }

  const setM = async (id: number, l: number) => {
    await window.electronAPI.setVocabularyMastery(id, l)
    setAllWords(prev => prev.map(w => w.id === id ? { ...w, mastery: l } : w))
    const s = await window.electronAPI.getVocabularyStats(); setStats(s as typeof stats)
  }

  const groupedByCategory = useMemo(() => { const m: Record<number, VW[]> = {}; for (const w of allWords) { if (!m[w.category_id]) m[w.category_id] = []; m[w.category_id].push(w) } return m }, [allWords])
  const filteredWords = useMemo(() => masteryFilter < 0 ? allWords : allWords.filter(w => w.mastery === masteryFilter), [allWords, masteryFilter])
  const searchResults = useMemo(() => {
    if (!searchText.trim()) return null
    const q = searchText.toLowerCase(); const src = masteryFilter >= 0 ? filteredWords : allWords
    return src.filter(w => w.english.toLowerCase().includes(q) || w.chinese.includes(q))
  }, [allWords, filteredWords, searchText, masteryFilter])
  const catMasteryCounts = useMemo(() => {
    const m: Record<number, { m0: number; m1: number; m2: number }> = {}
    for (const w of allWords) { if (!m[w.category_id]) m[w.category_id] = { m0: 0, m1: 0, m2: 0 }; if (w.mastery === 0) m[w.category_id].m0++; else if (w.mastery === 1) m[w.category_id].m1++; else m[w.category_id].m2++ }
    return m
  }, [allWords])

  const handleExpandAll = () => { if (activeKeys.length > 0) setActiveKeys([]); else setActiveKeys(cats.map(c => String(c.id))) }
  const speak = (word: string) => { const u = new SpeechSynthesisUtterance(word); u.lang = 'en-US'; u.rate = 0.8; u.volume = volume / 100; speechSynthesis.speak(u) }

  const renderWordRow = (item: VW) => {
    const hidden = hiddenMap[item.id] || 'none'
    const wH = hidden === 'word'; const cH = hidden === 'chinese'
    return <div style={{ width: '100%', display: 'flex', alignItems: 'baseline', gap: 0 }}>
      <Text type="secondary" style={{ width: 40, fontSize: fs, flexShrink: 0 }}>{item.num}.</Text>
      {wH ? <span onClick={() => toggleHidden(item.id, 'word')} style={{ width: 166, height: 18, border: '1px dashed #d9d9d9', borderRadius: 4, cursor: 'pointer', flexShrink: 0, alignSelf: 'center', marginRight: 4 }} />
        : <Text strong style={{ width: 170, fontSize: fs + 1, flexShrink: 0, cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleHidden(item.id, 'word')}>{item.english}</Text>}
      <SoundOutlined style={{ width: 24, fontSize: fs, color: '#8c8c8c', cursor: 'pointer', flexShrink: 0, textAlign: 'center' }} onClick={() => speak(item.english)} />
      <Text type="secondary" style={{ width: 140, fontSize: fs, flexShrink: 0 }}>{item.phonetic}</Text>
      <Text type="secondary" style={{ width: 70, fontSize: fs - 1, flexShrink: 0, color: '#059669' }}>{item.pos}</Text>
      {cH ? <span onClick={() => toggleHidden(item.id, 'chinese')} style={{ flex: 1, height: 18, border: '1px dashed #d9d9d9', borderRadius: 4, cursor: 'pointer', alignSelf: 'center' }} />
        : <Text style={{ fontSize: fs, flex: 1, cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleHidden(item.id, 'chinese')}>{item.chinese}</Text>}
      <span style={{ display: 'flex', gap: 3, flexShrink: 0, marginLeft: 8 }}>
        {[0, 1, 2].map(l => <span key={l} title={ML[l]} style={{ width: 16, height: 16, borderRadius: '50%', background: MC[l], opacity: item.mastery === l ? 1 : 0.2, cursor: 'pointer', border: item.mastery === l ? '1px solid #1a1a1a' : '1px solid transparent' }} onClick={() => setM(item.id, l)} />)}
      </span>
    </div>
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><Spin size="large" /></div>

  return <div style={{ padding: 24, maxWidth: 960, margin: '0 auto' }}>
    <div style={{ marginBottom: 24 }}><Title level={3}><BookOutlined style={{ marginRight: 8, color: '#059669' }} />雅思高频同义替换 · 学术词汇</Title><Text type="secondary">按语义分类整理，共 {stats.totalCategories} 个分类 · {stats.totalWords} 个词汇</Text></div>
    <Row gutter={[12, 12]} style={{ marginBottom: 24 }}>
      <Col xs={6} sm={3}><Card size="small" style={{ textAlign: 'center' }}><Statistic title="分类" value={stats.totalCategories} valueStyle={{ fontSize: 20 }} /></Card></Col>
      <Col xs={6} sm={3}><Card size="small" style={{ textAlign: 'center' }}><Statistic title="总词汇" value={stats.totalWords} valueStyle={{ fontSize: 20, color: '#1a1a1a' }} /></Card></Col>
      <Col xs={4} sm={3}><Card size="small" style={{ textAlign: 'center', borderTop: '2px solid #dc2626' }}><Statistic title="未掌握" value={stats.notMastered} valueStyle={{ fontSize: 20, color: '#dc2626' }} /></Card></Col>
      <Col xs={4} sm={3}><Card size="small" style={{ textAlign: 'center', borderTop: '2px solid #ca8a04' }}><Statistic title="已了解" value={stats.someFamiliar} valueStyle={{ fontSize: 20, color: '#ca8a04' }} /></Card></Col>
      <Col xs={4} sm={3}><Card size="small" style={{ textAlign: 'center', borderTop: '2px solid #059669' }}><Statistic title="已掌握" value={stats.fullyFamiliar} valueStyle={{ fontSize: 20, color: '#059669' }} /></Card></Col>
    </Row>
    <Card style={{ marginBottom: 16 }}>
      <Input prefix={<SearchOutlined />} placeholder="搜索英文或中文..." value={searchText} onChange={e => setSearchText(e.target.value)} allowClear size="large" style={{ border: 'none', boxShadow: 'none', marginBottom: 8 }} />
      <Segmented options={[{ label: `全部 (${stats.totalWords})`, value: -1 }, { label: `未掌握 (${stats.notMastered})`, value: 0 }, { label: `已了解 (${stats.someFamiliar})`, value: 1 }, { label: `已掌握 (${stats.fullyFamiliar})`, value: 2 }]} value={masteryFilter} onChange={v => setMasteryFilter(v as number)} block />
    </Card>
    <Segmented options={[{ label: '分类视图', value: 'category' }, { label: '全部词汇', value: 'flat' }]} value={viewMode} onChange={v => { setViewMode(v as string); setFlatPage(1) }} style={{ marginBottom: 16 }} />

    {/* Search results - flat */}
    {searchResults !== null && viewMode === 'flat' && <Card title={`搜索结果 (${searchResults.length})`}>
      {searchResults.length === 0 ? <Empty description="未找到" /> : <>
        <List size="small" dataSource={searchResults.slice((flatPage - 1) * PAGE_SIZE, flatPage * PAGE_SIZE)} renderItem={item => <List.Item style={{ padding: '4px 0' }}>{renderWordRow(item)}</List.Item>} />
        {searchResults.length > PAGE_SIZE && <div style={{ textAlign: 'center', marginTop: 16 }}><Pagination current={flatPage} pageSize={PAGE_SIZE} total={searchResults.length} onChange={p => setFlatPage(p)} showSizeChanger={false} size="small" /></div>}
      </>}
    </Card>}

    {/* Search results - category */}
    {searchResults !== null && viewMode === 'category' && <Card title={`搜索结果 (${searchResults.length})`}>
      {searchResults.length === 0 ? <Empty description="未找到" /> : <Collapse size="small">{(() => {
        const g: Record<string, VW[]> = {}; for (const w of searchResults) { const cn = w.category_name || '其他'; if (!g[cn]) g[cn] = []; g[cn].push(w) }
        return Object.entries(g).map(([cn, words]) => <Panel key={cn} header={<span><Text strong>{cn}</Text><Tag style={{ marginLeft: 8 }}>{words.length} 词</Tag></span>}><List size="small" dataSource={words} renderItem={item => <List.Item style={{ padding: '4px 0' }}>{renderWordRow(item)}</List.Item>} /></Panel>)
      })()}</Collapse>}
    </Card>}

    {/* Non-search flat */}
    {!searchText && viewMode === 'flat' && <>
      <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
        <a onClick={() => { const m: Record<number, 'none' | 'word' | 'chinese'> = {}; for (const w of allWords) m[w.id] = 'chinese'; setHiddenMap(m) }}>隐藏所有中文</a>
        <a onClick={() => { const m: Record<number, 'none' | 'word' | 'chinese'> = {}; for (const w of allWords) m[w.id] = 'word'; setHiddenMap(m) }}>隐藏所有英文</a>
        <a onClick={() => setHiddenMap({})}>全部显示</a>
      </div>
      <Card><List size="small" dataSource={filteredWords.slice((flatPage - 1) * PAGE_SIZE, flatPage * PAGE_SIZE)} renderItem={item => <List.Item style={{ padding: '4px 0' }}>{renderWordRow(item)}</List.Item>} />
        <div style={{ textAlign: 'center', marginTop: 16 }}><Pagination current={flatPage} pageSize={PAGE_SIZE} total={filteredWords.length} onChange={p => setFlatPage(p)} showSizeChanger={false} size="small" /></div>
      </Card>
    </>}

    {/* Non-search category */}
    {!searchText && viewMode === 'category' && <>
      <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
        <a onClick={() => { const m: Record<number, 'none' | 'word' | 'chinese'> = {}; for (const w of allWords) m[w.id] = 'chinese'; setHiddenMap(m) }}>隐藏所有中文</a>
        <a onClick={() => { const m: Record<number, 'none' | 'word' | 'chinese'> = {}; for (const w of allWords) m[w.id] = 'word'; setHiddenMap(m) }}>隐藏所有英文</a>
        <a onClick={() => setHiddenMap({})}>全部显示</a>
        <div style={{ flex: 1 }} />
        <a onClick={handleExpandAll}>{activeKeys.length > 0 ? '收起全部' : '展开全部'}</a>
      </div>
      <Collapse activeKey={activeKeys} onChange={keys => setActiveKeys(keys as string[])} size="small">
        {cats.filter(cat => { const w = (groupedByCategory[cat.id] || []).filter(w => masteryFilter < 0 || w.mastery === masteryFilter); return w.length > 0 }).map(cat => {
          const words = (groupedByCategory[cat.id] || []).filter(w => masteryFilter < 0 || w.mastery === masteryFilter)
          const cnts = catMasteryCounts[cat.id] || { m0: 0, m1: 0, m2: 0 }
          return <Panel key={String(cat.id)} header={<div style={{ display: 'flex', alignItems: 'center', width: '100%', paddingRight: 24 }}>
            <Text strong style={{ width: 160, flexShrink: 0 }}>{cat.name}</Text>
            <Tag style={{ width: 52, textAlign: 'center', flexShrink: 0 }}>{cat.word_count} 词</Tag>
            <div style={{ display: 'flex', gap: 0, marginLeft: 16, flex: 1 }}>
              <span style={{ width: 80, fontSize: 12, color: '#dc2626' }}>未掌握 {cnts.m0}</span>
              <span style={{ width: 80, fontSize: 12, color: '#ca8a04' }}>已了解 {cnts.m1}</span>
              <span style={{ width: 80, fontSize: 12, color: '#059669' }}>已掌握 {cnts.m2}</span>
            </div>
          </div>}>{words.length === 0 ? <Empty description="该分类下没有匹配的词汇" /> : <List size="small" dataSource={words} renderItem={item => <List.Item style={{ padding: '4px 0' }}>{renderWordRow(item)}</List.Item>} />}</Panel>
        })}
      </Collapse>
    </>}

    {showBackTop && <div style={{ position: 'fixed', right: 32, bottom: 32, zIndex: 100 }}>
      <div onClick={() => document.querySelector('.ant-layout-content')?.scrollTo({ top: 0, behavior: 'smooth' })} style={{ padding: '8px 16px', borderRadius: 20, background: 'var(--accent)', color: '#fff', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
        <UpOutlined />回到最上方</div></div>}
  </div>
}
