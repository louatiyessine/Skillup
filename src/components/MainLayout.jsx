import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import ChatWidget from './ChatWidget'
import Sidebar from './Sidebar'
import Toast from './Toast'

/**
 * MainLayout = le « cadre » commun à toutes les pages.
 * La Sidebar, la bulle de chat et le Toast restent toujours affichés.
 * <Outlet /> est l'endroit où React Router affiche la page de la route enfant active.
 */
function MainLayout({ favorites, tasks, messages, loading, error, onAsk, onRetry, onClear, toast, onCloseToast }) {
  const { pathname } = useLocation() // l'adresse actuelle, par exemple « /favoris »

  // À chaque changement de page, on remonte en haut.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app-shell">
      <Sidebar favorites={favorites} tasks={tasks} />

      <main className="app-main">
        <div className="app-container">
          {/* Ici s'affiche HomePage, ResourcesPage, FavoritesPage... selon l'adresse */}
          <Outlet />
        </div>
      </main>

      {/* Sur /assistant, le chat est déjà en pleine page : pas de bulle flottante. */}
      {pathname !== '/assistant' && (
        <ChatWidget
          messages={messages}
          loading={loading}
          error={error}
          onAsk={onAsk}
          onRetry={onRetry}
          onClear={onClear}
        />
      )}

      <Toast toast={toast} onClose={onCloseToast} />
    </div>
  )
}

export default MainLayout
