export interface ElectronAPI {
  getVocabularyCategories: () => Promise<Record<string,unknown>[]>
  getWordsByCategory: (id:number) => Promise<Record<string,unknown>[]>
  searchVocabulary: (q:string) => Promise<Record<string,unknown>[]>
  getAllVocabulary: () => Promise<Record<string,unknown>[]>
  getVocabularyStats: () => Promise<{totalCategories:number;totalWords:number;notMastered:number;someFamiliar:number;fullyFamiliar:number}>
  setVocabularyMastery: (id:number,l:number) => Promise<{success:boolean}>
  getVocabularyByMastery: (l:number) => Promise<Record<string,unknown>[]>
  minimizeWindow: () => Promise<void>
  maximizeWindow: () => Promise<void>
  closeWindow: () => Promise<void>
  isMaximized: () => Promise<boolean>
  onMaximizedChange: (cb:(m:boolean)=>void) => void
}
declare global { interface Window { electronAPI: ElectronAPI } }
