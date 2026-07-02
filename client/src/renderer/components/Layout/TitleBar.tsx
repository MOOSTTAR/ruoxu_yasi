import { useState, useEffect } from 'react'
import logoIcon from '@resources/icon.png'

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false)
  useEffect(() => { window.electronAPI?.isMaximized().then(setIsMaximized); window.electronAPI?.onMaximizedChange(setIsMaximized) }, [])
  const btn = { width: 46, height: 32, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex' as const, alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: 10, borderRadius: 0, transition: 'background 0.15s' }
  return <div style={{ height: 32, display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-color)', userSelect: 'none', WebkitAppRegion: 'drag' as any, flexShrink: 0 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, flex: 1 }}>
      <img src={logoIcon} alt="" style={{ width: 16, height: 16, borderRadius: 3, objectFit: 'contain' }} />
      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>若煦雅思</span>
    </div>
    <div style={{ display: 'flex', WebkitAppRegion: 'no-drag' as any }}>
      <button style={btn} onClick={() => window.electronAPI?.minimizeWindow()} onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}><svg width="10" height="1" viewBox="0 0 10 1"><rect width="10" height="1" fill="currentColor"/></svg></button>
      <button style={btn} onClick={() => window.electronAPI?.maximizeWindow()} onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>{isMaximized ? <svg width="10" height="10" viewBox="0 0 10 10"><rect x="2" y="0" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1"/><rect x="0" y="2" width="8" height="8" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1"/></svg> : <svg width="10" height="10" viewBox="0 0 10 10"><rect width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1"/></svg>}</button>
      <button style={{ ...btn, fontSize: 12 }} onClick={() => window.electronAPI?.closeWindow()} onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#dc2626'; (e.currentTarget as HTMLElement).style.color = '#fff' }} onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)' }}>✕</button>
    </div>
  </div>
}
