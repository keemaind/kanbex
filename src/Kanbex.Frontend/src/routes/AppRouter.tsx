import { Suspense, lazy } from 'react'

import { Navigate, Route, Routes } from 'react-router'

import { AboutPage } from '@/pages/AboutPage.js'
import { HomePage } from '@/pages/HomePage.js'
import { LoginPage } from '@/pages/LoginPage.js'
import { NotFoundPage } from '@/pages/NotFoundPage.js'
import { RegisterPage } from '@/pages/RegisterPage.js'
import { LoadingState } from '@kanbex/ui'

import { MainMenuLayout } from '../app/MainMenuLayout.js'
import { RequireAuth } from '../app/RequireAuth.js'

function PageFallback() {
  return (
    <div className="kb-page">
      <LoadingState label="Загружаем страницу…" />
    </div>
  )
}

// Тяжёлые страницы грузятся отдельными чанками по маршруту; страницы
// импортируются напрямую, без barrel, чтобы не тянуть весь pages-слой.
const BoardPage = lazy(() => import('@/pages/BoardPage.js').then((module) => ({ default: module.BoardPage })))
const BoardsPage = lazy(() => import('@/pages/BoardsPage.js').then((module) => ({ default: module.BoardsPage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage.js').then((module) => ({ default: module.ProfilePage })))
const SettingsPage = lazy(() => import('@/pages/SettingsPage.js').then((module) => ({ default: module.SettingsPage })))
const LibraryPage = lazy(() => import('@/pages/library/LibraryPage.js').then((module) => ({ default: module.LibraryPage })))
const PublicBoardPage = lazy(() =>
  import('@/pages/PublicBoardPage.js').then((module) => ({ default: module.PublicBoardPage })),
)

/**
 * Дерево клиентских маршрутов: главная с боковым меню, проекты, доска
 * и служебные страницы.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      {/* Публичная read-only доска: без RequireAuth и главного меню. */}
      <Route
        path="/share/:boardId"
        element={
          <Suspense fallback={<PageFallback />}>
            <PublicBoardPage />
          </Suspense>
        }
      />

      <Route
        element={
          <RequireAuth>
            <MainMenuLayout />
          </RequireAuth>
        }
      >
        <Route path="/home" element={<HomePage />} />
        <Route
          path="/boards"
          element={
            <Suspense fallback={<PageFallback />}>
              <BoardsPage />
            </Suspense>
          }
        />
        <Route
          path="/board"
          element={
            <Suspense fallback={<PageFallback />}>
              <BoardsPage />
            </Suspense>
          }
        />
        <Route
          path="/boards/:boardId"
          element={
            <Suspense fallback={<PageFallback />}>
              <BoardPage />
            </Suspense>
          }
        />
        {/* Серверный путь /board из architecture.md — тот же SPA-хост. */}
        <Route
          path="/board/:boardId"
          element={
            <Suspense fallback={<PageFallback />}>
              <BoardPage />
            </Suspense>
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/settings"
          element={
            <Suspense fallback={<PageFallback />}>
              <SettingsPage />
            </Suspense>
          }
        />
        <Route
          path="/profile"
          element={
            <Suspense fallback={<PageFallback />}>
              <ProfilePage />
            </Suspense>
          }
        />
        <Route
          path="/library"
          element={
            <Suspense fallback={<PageFallback />}>
              <LibraryPage />
            </Suspense>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
