import { useEffect, useState } from 'react'
import CategoryFilter from '../components/CategoryFilter'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import PageHeader from '../components/PageHeader'
import ResourceCard from '../components/ResourceCard'
import SearchForm from '../components/SearchForm'
import Spinner from '../components/Spinner'
import { CATEGORIES, pickDomain, searchBooks } from '../services/openLibrary'

function ResourcesPage({ favorites, onToggleFavorite }) {
  const [query, setQuery] = useState('') // le texte recherché
  const [categoryId, setCategoryId] = useState('all') // le domaine choisi
  const category = CATEGORIES.find((item) => item.id === categoryId) || CATEGORIES[0]

  // Sans recherche et sans domaine, on affiche une sélection « programmation ».
  const isDiscovery = query === '' && category.id === 'all'
  const subject = isDiscovery ? 'programming' : category.subject

  const [books, setBooks] = useState([])
  const [total, setTotal] = useState(0) // nombre total de résultats (pas seulement ceux affichés)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0) // +1 = on relance la recherche (bouton Réessayer)

  const [loadingMore, setLoadingMore] = useState(false) // chargement du bouton « Voir plus »
  const [loadMoreError, setLoadMoreError] = useState('')

  // On appelle l'API au premier affichage, puis à chaque changement de query, subject ou reloadCount.
  useEffect(() => {
    let ignore = false // passe à true si la recherche change avant l'arrivée de la réponse

    async function loadBooks() {
      setLoading(true)
      setError('')
      setLoadMoreError('')
      try {
        const result = await searchBooks(query, subject, 1)
        if (!ignore) {
          setBooks(result.books)
          setTotal(result.total)
          setPage(1)
        }
      } catch {
        if (!ignore) {
          setError('Impossible de charger les ressources. Vérifie ta connexion internet et réessaie.')
          setBooks([])
          setTotal(0)
        }
      }
      if (!ignore) setLoading(false)
    }

    loadBooks()

    // Nettoyage : si la recherche change, on ignore la réponse de l'ancienne recherche.
    return () => {
      ignore = true
    }
  }, [query, subject, reloadCount])

  // Bouton « Voir plus » : on charge la page suivante et on l'ajoute à la suite.
  async function handleLoadMore() {
    setLoadingMore(true)
    setLoadMoreError('')
    try {
      const result = await searchBooks(query, subject, page + 1)
      // Nouveau tableau = anciens livres + nouveaux livres (sans ceux qu'on a déjà).
      const newBooks = result.books.filter((book) => !books.some((old) => old.id === book.id))
      setBooks([...books, ...newBooks])
      setPage(page + 1)
    } catch {
      setLoadMoreError('Impossible de charger la suite. Réessaie.')
    }
    setLoadingMore(false)
  }

  // Remet la recherche et le domaine à zéro.
  function handleReset() {
    setQuery('')
    setCategoryId('all')
  }

  // Titre au-dessus des résultats : « 125 résultats pour « react » en Web »
  let resultsTitle = 'Sélection pour bien démarrer : programmation'
  if (!isDiscovery) {
    resultsTitle = `${total.toLocaleString('fr-FR')} résultat${total > 1 ? 's' : ''}`
    if (query) resultsTitle += ` pour « ${query} »`
    if (category.id !== 'all') resultsTitle += ` en ${category.label}`
  }

  const hasMore = !loading && !error && books.length > 0 && books.length < total

  return (
    <section>
      <PageHeader
        icon="book"
        title="Ressources"
        subtitle="Des milliers de livres d'Open Library pour apprendre à ton rythme."
      />

      <div className="panel mb-4">
        {/* key={query} : après « Réinitialiser », React recrée le formulaire avec un champ vide. */}
        <SearchForm key={query} initialValue={query} onSearch={setQuery} />
        <CategoryFilter categories={CATEGORIES} selected={category.id} onSelect={setCategoryId} />
      </div>

      {loading && <Spinner label="Recherche des ressources..." />}

      {!loading && error && (
        <ErrorMessage
          title="Impossible de charger les ressources"
          message={error}
          onRetry={() => setReloadCount(reloadCount + 1)}
        />
      )}

      {!loading && !error && books.length === 0 && (
        <EmptyState
          title="Aucun résultat"
          message="Aucune ressource ne correspond à ta recherche. Essaie un autre mot ou un autre domaine."
        >
          <button type="button" className="btn btn-outline-light" onClick={handleReset}>
            Réinitialiser la recherche
          </button>
        </EmptyState>
      )}

      {!loading && !error && books.length > 0 && (
        <>
          <p className="results-title">{resultsTitle}</p>
          <div className="resource-grid">
            {books.map((book) => (
              <ResourceCard
                key={book.id}
                book={book}
                domain={category.id !== 'all' ? category.label : pickDomain(book.subjects)}
                isFavorite={favorites.some((favorite) => favorite.id === book.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </>
      )}

      {loadMoreError && <ErrorMessage message={loadMoreError} onRetry={handleLoadMore} />}

      {hasMore && (
        <div className="text-center mt-4">
          <button type="button" className="btn btn-outline-light" onClick={handleLoadMore} disabled={loadingMore}>
            {loadingMore ? (
              <span className="spinner-border spinner-border-sm me-2"></span>
            ) : (
              <i className="bi bi-plus-lg me-2"></i>
            )}
            {loadingMore ? 'Chargement...' : 'Voir plus de ressources'}
          </button>
        </div>
      )}
    </section>
  )
}

export default ResourcesPage
