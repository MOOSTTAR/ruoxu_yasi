import { useState, useEffect } from 'react'
import { Card, Typography, Statistic, Row, Col } from 'antd'
import { BookOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const { Title, Text } = Typography

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ totalCategories: 0, totalWords: 0, notMastered: 0, someFamiliar: 0, fullyFamiliar: 0 })
  useEffect(() => { window.electronAPI.getVocabularyStats().then(setStats).catch(() => {}) }, [])

  return <div style={{ padding: '40px 48px', maxWidth: 900, margin: '0 auto' }}>
    <div style={{ marginBottom: 40 }}>
      <Text style={{ fontSize: 14, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>离线学习模式</Text>
      <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em', margin: '8px 0 0', color: 'var(--text-primary)' }}>欢迎使用若煦雅思</h1>
      <Text style={{ fontSize: 15, color: 'var(--text-secondary)' }}>离线单机版，无需联网</Text>
    </div>
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      <Col xs={12}><Card><Statistic title="语义分类" value={stats.totalCategories} valueStyle={{ color: '#059669' }} /></Card></Col>
      <Col xs={12}><Card><Statistic title="雅思高频词汇" value={stats.totalWords} valueStyle={{ color: '#059669' }} /></Card></Col>
      <Col xs={4}><Card size="small" style={{ textAlign: 'center', borderTop: '2px solid #dc2626' }}><Statistic title="未掌握" value={stats.notMastered} valueStyle={{ fontSize: 20, color: '#dc2626' }} /></Card></Col>
      <Col xs={4}><Card size="small" style={{ textAlign: 'center', borderTop: '2px solid #ca8a04' }}><Statistic title="已了解" value={stats.someFamiliar} valueStyle={{ fontSize: 20, color: '#ca8a04' }} /></Card></Col>
      <Col xs={4}><Card size="small" style={{ textAlign: 'center', borderTop: '2px solid #059669' }}><Statistic title="已掌握" value={stats.fullyFamiliar} valueStyle={{ fontSize: 20, color: '#059669' }} /></Card></Col>
    </Row>
    <Card hoverable onClick={() => navigate('/vocabulary')} style={{ textAlign: 'center', background: 'var(--accent-subtle)', border: '1px solid var(--emerald-200)', marginBottom: 24, borderRadius: 12 }}>
      <BookOutlined style={{ fontSize: 32, color: 'var(--accent)', marginBottom: 8 }} /><Title level={4}>雅思高频同义替换 · 学术词汇</Title><Text type="secondary">按语义分类，{stats.totalWords} 词，{stats.totalCategories} 类</Text>
    </Card>
  </div>
}
