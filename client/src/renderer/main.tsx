import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ConfigProvider, App as AntdApp, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import './styles/global.css'
import { useSettingsStore } from './store/settingsStore'

function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const uiTheme = useSettingsStore(s => s.theme)
  React.useEffect(() => { document.documentElement.setAttribute('data-theme', uiTheme) }, [uiTheme])
  const cfg = {
    algorithm: uiTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: { colorPrimary: '#059669', colorSuccess: '#059669', colorWarning: '#d97706', colorError: '#dc2626', borderRadius: 12, fontSize: 16 },
    components: { Menu: { itemBorderRadius: 8, itemHeight: 40, itemSelectedBg: uiTheme === 'dark' ? '#064e3b' : '#ecfdf5', itemSelectedColor: uiTheme === 'dark' ? '#34d399' : '#059669' }, Card: { paddingLG: 24 }, Button: { primaryShadow: 'none', fontWeight: 500 } }
  }
  return <ConfigProvider locale={zhCN} theme={cfg}><AntdApp>{children}</AntdApp></ConfigProvider>
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><HashRouter><ThemeWrapper><App /></ThemeWrapper></HashRouter></React.StrictMode>
)
