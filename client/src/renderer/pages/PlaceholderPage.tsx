import { Result, Button } from 'antd'
import { ExperimentOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

export default function PlaceholderPage({ title }: { title: string }) {
  const navigate = useNavigate()
  return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 120px)' }}>
    <Result icon={<ExperimentOutlined style={{ color: '#059669' }} />} title={title} subTitle="该功能正在开发中，暂未实现"
      extra={<Button type="primary" onClick={() => navigate('/vocabulary')}>前往词汇本（已可用）</Button>} />
  </div>
}
