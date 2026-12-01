import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from './components/MainLayout'
import AssistantPage from './pages/AssistantPage'
import FavoritesPage from './pages/FavoritesPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ResourceDetailPage from './pages/ResourceDetailPage'
import ResourcesPage from './pages/ResourcesPage'
import RevisionsPage from './pages/RevisionsPage'
import { askAssistant } from './services/aiService'

// Lit une liste sauvegardée dans localStorage (ou une liste vide s'il n'y a rien).
function loadList(key) {
  const saved = localStorage.getItem(key)
  return saved ? JSON.parse(saved) : []
}

/**
 * App possède l'état PARTAGÉ (favoris, tâches, conversation IA, notification)
 * et le donne aux pages par props, avec les fonctions pour le modifier.
 */
function App() {
  // ----- Favoris et tâches : sauvegardés dans localStorage -----
  // useState(() => ...) : la fonction n'est exécutée qu'UNE fois, au premier affichage.
  const [favorites, setFavorites] = useState(() => loadList('skillup.favorites'))
  const [tasks, setTasks] = useState(() => loadList('skillup.tasks'))

  // À chaque changement des favoris (ou des tâches), on les réécrit dans localStorage.
  useEffect(() => {
    localStorage.setItem('skillup.favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('skillup.tasks', JSON.stringify(tasks))
  }, [tasks])

  // ----- Notification (Toast) -----
  const [toast, setToast] = useState(null)

  // Quand une notification apparaît, un minuteur la fait disparaître après 3 secondes.
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(timer) // nettoyage : on annule le minuteur si une autre notification arrive
  }, [toast])

  function showToast(message, icon = 'check-circle-fill') {
    setToast({ id: Date.now(), message, icon })
  }

  // ----- Favoris -----
  function handleToggleFavorite(book) {
    const isFavorite = favorites.some((favorite) => favorite.id === book.id)

    if (isFavorite) {
      // filter() renvoie un NOUVEAU tableau sans ce livre.
      setFavorites(favorites.filter((favorite) => favorite.id !== book.id))
      showToast('Retiré des favoris', 'heartbreak')
    } else {
      // Nouveau tableau = anciens favoris + le livre. Pas de doublon : on arrive ici
      // seulement si le livre n'est pas déjà dans la liste.
      setFavorites([...favorites, book])
      showToast('Ajouté aux favoris', 'heart-fill')
    }
  }

  // ----- Tâches -----
  function handleAddTask(taskData) {
    const newTask = { id: Date.now(), ...taskData } // Date.now() = identifiant unique pour la `key`
    setTasks([...tasks, newTask])
    showToast('Tâche ajoutée à tes révisions')
  }

  function handleToggleTask(taskId) {
    // map() renvoie un nouveau tableau ; seule la tâche cliquée est copiée avec le nouveau statut.
    setTasks(
      tasks.map((task) => {
        if (task.id !== taskId) return task
        return { ...task, status: task.status === 'terminee' ? 'en-cours' : 'terminee' }
      }),
    )
  }

  function handleDeleteTask(taskId) {
    setTasks(tasks.filter((task) => task.id !== taskId))
    showToast('Tâche supprimée', 'trash3')
  }

  function handleClearCompleted() {
    setTasks(tasks.filter((task) => task.status !== 'terminee'))
    showToast('Tâches terminées supprimées', 'trash3')
  }

  // ----- Assistant IA -----
  // La bulle flottante ET la page /assistant utilisent ces mêmes données : même conversation.
  const [messages, setMessages] = useState([]) // [{ id, role: 'user' ou 'assistant', text }]
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('') // message d'erreur ('' = pas d'erreur)

  // Envoie la question à l'IA, puis ajoute la réponse.
  async function sendToAI(question, history) {
    setLoading(true)
    setError('')
    try {
      const answer = await askAssistant(question, history)
      // Ici on écrit prev => [...prev, ...] : après un `await`, la variable `messages`
      // de cette fonction est périmée. `prev` est toujours la valeur la plus récente.
      setMessages((prev) => [...prev, { id: Date.now(), role: 'assistant', text: answer }])
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  function handleAsk(question) {
    const text = question.trim()
    if (text === '' || loading) return

    // Si la question précédente a échoué, elle n'a pas de réponse : on ne l'envoie pas comme contexte.
    const history = error ? messages.slice(0, -1) : messages
    setMessages([...messages, { id: Date.now(), role: 'user', text }])
    sendToAI(text, history)
  }

  // « Réessayer » : on renvoie la dernière question (déjà affichée dans le chat).
  function handleRetry() {
    const lastQuestion = messages[messages.length - 1]
    sendToAI(lastQuestion.text, messages.slice(0, -1))
  }

  function handleClear() {
    setMessages([])
    setError('')
  }

  return (
    <Routes>
      {/* Route PARENTE : MainLayout affiche le cadre commun (Sidebar, chat, Toast)
          et place la page de la route enfant active dans son <Outlet />. */}
      <Route
        path="/"
        element={
          <MainLayout
            favorites={favorites}
            tasks={tasks}
            messages={messages}
            loading={loading}
            error={error}
            onAsk={handleAsk}
            onRetry={handleRetry}
            onClear={handleClear}
            toast={toast}
            onCloseToast={() => setToast(null)}
          />
        }
      >
        {/* Routes ENFANTS : chemins relatifs au parent "/" */}
        <Route
          index
          element={<HomePage favorites={favorites} tasks={tasks} onAsk={handleAsk} assistantBusy={loading} />}
        />
        <Route
          path="ressources"
          element={<ResourcesPage favorites={favorites} onToggleFavorite={handleToggleFavorite} />}
        />
        <Route
          path="ressources/:id"
          element={
            <ResourceDetailPage
              favorites={favorites}
              tasks={tasks}
              onToggleFavorite={handleToggleFavorite}
              onAddTask={handleAddTask}
              onAsk={handleAsk}
              assistantBusy={loading}
            />
          }
        />
        <Route
          path="favoris"
          element={<FavoritesPage favorites={favorites} onToggleFavorite={handleToggleFavorite} />}
        />
        <Route
          path="revisions"
          element={
            <RevisionsPage
              tasks={tasks}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onClearCompleted={handleClearCompleted}
            />
          }
        />
        <Route
          path="assistant"
          element={
            <AssistantPage
              messages={messages}
              loading={loading}
              error={error}
              onAsk={handleAsk}
              onRetry={handleRetry}
              onClear={handleClear}
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
