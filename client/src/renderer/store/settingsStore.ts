import { create } from 'zustand'
interface SettingsState { volume: number; fontSize: number; theme: 'light'|'dark'; setVolume: (v:number)=>void; setFontSize: (s:number)=>void; setTheme: (t:'light'|'dark')=>void }
export const useSettingsStore = create<SettingsState>(set => ({ volume: 80, fontSize: 14, theme: 'light', setVolume: v => set({ volume: v }), setFontSize: s => set({ fontSize: s }), setTheme: t => set({ theme: t }) }))
