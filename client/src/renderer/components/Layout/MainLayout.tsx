import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button, theme, Slider, Popover, Segmented } from 'antd'
import { DashboardOutlined, CustomerServiceOutlined, ReadOutlined, EditOutlined, AudioOutlined, BarChartOutlined, ThunderboltOutlined, BookOutlined, SettingOutlined, UserOutlined, FileTextOutlined, SoundOutlined, FontSizeOutlined, BulbOutlined } from '@ant-design/icons'
import TitleBar from './TitleBar'
import logoIcon from '@resources/icon.png'
import { useSettingsStore } from '@/store/settingsStore'

const { Sider, Content } = Layout

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '首页' },
  { type: 'divider' as const },
  { key: '/listening', icon: <CustomerServiceOutlined />, label: '听力' },
  { key: '/reading', icon: <ReadOutlined />, label: '阅读' },
  { key: '/writing', icon: <EditOutlined />, label: '写作' },
  { key: '/speaking', icon: <AudioOutlined />, label: '口语' },
  { key: '/mock-exam', icon: <FileTextOutlined />, label: '模考' },
  { type: 'divider' as const },
  { key: '/report', icon: <BarChartOutlined />, label: '报告' },
  { key: '/wrong-book', icon: <ThunderboltOutlined />, label: '错题' },
  { key: '/vocabulary', icon: <BookOutlined />, label: '词汇' },
  { key: '/vocabulary-quiz', icon: <ThunderboltOutlined />, label: '词汇测试' },
]

function SiderSettings({ collapsed }: { collapsed: boolean }) {
  const { volume, setVolume, fontSize, setFontSize, theme: uiTheme, setTheme } = useSettingsStore()
  const [open, setOpen] = useState(false)
  const content = <div style={{ width: 220 }}>
    <div style={{ marginBottom: 12 }}><div style={{ fontSize: 13, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}><SoundOutlined /> 音量 {volume}%</div><Slider min={0} max={100} value={volume} onChange={setVolume} /></div>
    <div style={{ marginBottom: 12 }}><div style={{ fontSize: 13, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}><FontSizeOutlined /> 字号 {fontSize}px</div><Slider min={12} max={20} value={fontSize} onChange={setFontSize} /></div>
    <div><div style={{ fontSize: 13, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}><BulbOutlined /> 主题</div><Segmented size="small" options={[{ label: '白天', value: 'light' }, { label: '黑夜', value: 'dark' }]} value={uiTheme} onChange={v => setTheme(v as 'light' | 'dark')} block /></div>
  </div>
  return <Popover open={open} onOpenChange={setOpen} trigger="click" placement="right" content={content}>
    <Button type="text" size="small" icon={<SettingOutlined />} style={{ width: '100%', color: 'var(--text-secondary)' }}>{collapsed ? '' : '设置'}</Button>
  </Popover>
}

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { token: t } = theme.useToken()
  const selectedKey = '/' + location.pathname.split('/')[1]

  return <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
    <TitleBar />
    <Layout style={{ flex: 1, overflow: 'hidden' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} width={220} collapsedWidth={72} style={{ background: t.colorBgContainer, borderRight: `1px solid ${t.colorBorderSecondary}`, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: collapsed ? '20px 12px' : '24px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={logoIcon} alt="" style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, objectFit: 'contain' }} />
          {!collapsed && <span style={{ fontSize: 17, fontWeight: 700, color: t.colorText, letterSpacing: '-0.02em' }}>若煦雅思</span>}
        </div>
        <Menu mode="inline" selectedKeys={[selectedKey]} items={menuItems} onClick={({ key }) => navigate(key)} style={{ border: 'none', flex: 1, paddingTop: 8 }} />
        <div style={{ padding: '8px 12px', borderTop: `1px solid ${t.colorBorderSecondary}` }}>
          <SiderSettings collapsed={collapsed} />
          <Button type="text" size="small" onClick={() => setCollapsed(!collapsed)} style={{ width: '100%', marginTop: 4, color: t.colorTextSecondary, fontSize: 12 }}>{collapsed ? '→' : '← 收起'}</Button>
        </div>
      </Sider>
      <Content style={{ overflow: 'auto', background: t.colorBgLayout }}><Outlet /></Content>
    </Layout>
  </div>
}
