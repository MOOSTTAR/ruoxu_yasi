import { ipcMain } from 'electron'; import { queryAll, execute } from '../database'; import { vocabularyData } from './seed'
let seeded = false
export function seedVocabulary(): void {
  if (seeded) return
  const existing = queryAll('SELECT COUNT(*) as cnt FROM vocabulary_categories')
  if (existing[0] && (existing[0].cnt as number) > 0) { seeded = true; return }
  for (let ci = 0; ci < vocabularyData.length; ci++) {
    const cat = vocabularyData[ci]; const r = execute('INSERT INTO vocabulary_categories (name, sort_order) VALUES (?, ?)', [cat.name, ci])
    for (let wi = 0; wi < cat.words.length; wi++) {
      const w = cat.words[wi]; execute('INSERT INTO vocabulary_words (category_id, num, english, phonetic, pos, chinese, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)', [r.lastId, w.num, w.english, w.phonetic, w.pos, w.chinese, wi])
    }
  }
  seeded = true
}
export function setupVocabularyIPC(): void {
  ipcMain.handle('vocabulary:getCategories', async () => { seedVocabulary(); return queryAll('SELECT c.id, c.name, COUNT(w.id) as word_count FROM vocabulary_categories c LEFT JOIN vocabulary_words w ON w.category_id = c.id GROUP BY c.id ORDER BY c.sort_order') })
  ipcMain.handle('vocabulary:getWordsByCategory', async (_e, categoryId: number) => { seedVocabulary(); return queryAll('SELECT * FROM vocabulary_words WHERE category_id = ? ORDER BY sort_order', [categoryId]) })
  ipcMain.handle('vocabulary:searchWords', async (_e, query: string) => { seedVocabulary(); const q = `%${query}%`; return queryAll('SELECT w.*, c.name as category_name FROM vocabulary_words w LEFT JOIN vocabulary_categories c ON c.id = w.category_id WHERE w.english LIKE ? OR w.chinese LIKE ? ORDER BY c.sort_order, w.sort_order LIMIT 200', [q, q]) })
  ipcMain.handle('vocabulary:getAllWords', async () => { seedVocabulary(); return queryAll('SELECT w.*, c.name as category_name FROM vocabulary_words w LEFT JOIN vocabulary_categories c ON c.id = w.category_id ORDER BY c.sort_order, w.sort_order') })
  ipcMain.handle('vocabulary:getStats', async () => { seedVocabulary(); const catCount = queryAll('SELECT COUNT(*) as cnt FROM vocabulary_categories')[0]; const wordCount = queryAll('SELECT COUNT(*) as cnt FROM vocabulary_words')[0]; const m0 = queryAll('SELECT COUNT(*) as cnt FROM vocabulary_words WHERE mastery = 0')[0]; const m1 = queryAll('SELECT COUNT(*) as cnt FROM vocabulary_words WHERE mastery = 1')[0]; const m2 = queryAll('SELECT COUNT(*) as cnt FROM vocabulary_words WHERE mastery = 2')[0]; return { totalCategories: catCount?.cnt || 0, totalWords: wordCount?.cnt || 0, notMastered: m0?.cnt || 0, someFamiliar: m1?.cnt || 0, fullyFamiliar: m2?.cnt || 0 } })
  ipcMain.handle('vocabulary:setMastery', async (_e, wordId: number, level: number) => { seedVocabulary(); execute('UPDATE vocabulary_words SET mastery = ? WHERE id = ?', [level, wordId]); return { success: true } })
  ipcMain.handle('vocabulary:getByMastery', async (_e, level: number) => { seedVocabulary(); return queryAll('SELECT w.*, c.name as category_name FROM vocabulary_words w LEFT JOIN vocabulary_categories c ON c.id = w.category_id WHERE w.mastery = ? ORDER BY c.sort_order, w.sort_order', [level]) })
}
