import { Suspense, lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
import { Spin } from 'antd'
import MainLayout from './components/Layout/MainLayout'

const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'))
const VocabularyPage = lazy(() => import('./pages/vocabulary/VocabularyPage'))
const VocabularyQuizPage = lazy(() => import('./pages/VocabularyQuizPage'))
const PlaceholderPage = lazy(() => import('./pages/PlaceholderPage'))

function LazyLoad({ children }: { children: React.ReactNode }) { return <Suspense fallback={<div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100%',minHeight:400}}><Spin size="large" /></div>}>{children}</Suspense> }

export const routes: RouteObject[] = [{ path: '/', element: <MainLayout />, children: [
  { index: true, element: <LazyLoad><DashboardPage /></LazyLoad> },
  { path: 'dashboard', element: <LazyLoad><DashboardPage /></LazyLoad> },
  { path: 'vocabulary', element: <LazyLoad><VocabularyPage /></LazyLoad> },
  { path: 'vocabulary-quiz', element: <LazyLoad><VocabularyQuizPage /></LazyLoad> },
  { path: 'listening', element: <LazyLoad><PlaceholderPage title="听力练习" /></LazyLoad> },
  { path: 'listening/*', element: <LazyLoad><PlaceholderPage title="听力练习" /></LazyLoad> },
  { path: 'reading', element: <LazyLoad><PlaceholderPage title="阅读练习" /></LazyLoad> },
  { path: 'reading/*', element: <LazyLoad><PlaceholderPage title="阅读练习" /></LazyLoad> },
  { path: 'writing', element: <LazyLoad><PlaceholderPage title="写作练习" /></LazyLoad> },
  { path: 'writing/*', element: <LazyLoad><PlaceholderPage title="写作练习" /></LazyLoad> },
  { path: 'speaking', element: <LazyLoad><PlaceholderPage title="口语练习" /></LazyLoad> },
  { path: 'speaking/*', element: <LazyLoad><PlaceholderPage title="口语练习" /></LazyLoad> },
  { path: 'mock-exam', element: <LazyLoad><PlaceholderPage title="模拟考试" /></LazyLoad> },
  { path: 'mock-exam/*', element: <LazyLoad><PlaceholderPage title="模拟考试" /></LazyLoad> },
  { path: 'report', element: <LazyLoad><PlaceholderPage title="学习报告" /></LazyLoad> },
  { path: 'wrong-book', element: <LazyLoad><PlaceholderPage title="错题本" /></LazyLoad> },
  { path: 'settings', element: <LazyLoad><PlaceholderPage title="设置" /></LazyLoad> },
]}]
