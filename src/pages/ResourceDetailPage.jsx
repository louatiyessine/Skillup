import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage'
import Spinner from '../components/Spinner'
import { getCoverUrl, getWork, pickDomain } from '../services/openLibrary'
import { addDays, todayISO } from '../utils/dates'

function ResourceDetailPage({ favorites, tasks, onToggleFavorite, onAddTask, onAsk, assistantBusy }) {
  const { id } = useParams() // l'id dans l'adresse : /ressources/OL45804W
  const navigate = useNavigate()

  const [work, setWork] = useState(null) // le livre reçu de l'API
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [expanded, setExpanded] = useState(false) // description complète ou coupée

  // On charge le livre au premier affichage, et à chaque changement d'id (ou clic sur Réessayer).
  useEffect(() => {
    let ignore = false

    async function loadWork() {
      setLoading(true)
      setError('')
      setExpanded(false)
      try {
        const data = await getWork(id)
        if (!ignore) setWork(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadWork()
    return () => {
      ignore = true
    }
  }, [id, reloadCount])

  const backButton = (
    <button type="button" className="btn btn-link back-link" onClick={() => navigate(-1)}>
      <i className="bi bi-arrow-left me-1"></i>
      Retour
    </button>
  )

  // 1) En chargement
  if (loading) {
    return (
      <section>
        {backButton}
        <Spinner label="Chargement de la ressource..." />
      </section>
    )
  }

  // 2) Erreur
  if (error) {
    return (
      <section>
        {backButton}
        <ErrorMessage
          title="Ressource indisponible"
          message={error}
          onRetry={() => setReloadCount(reloadCount + 1)}
        />
        <Link to="/ressources" className="btn btn-primary mt-3">
          Parcourir le catalogue
        </Link>
      </section>
    )
  }

  // 3) Le livre est arrivé
  const author = work.authors.length > 0 ? work.authors.join(', ') : 'Auteur inconnu'
  const isFavorite = favorites.some((favorite) => favorite.id === id)
  const hasTask = tasks.some((task) => task.resourceId === id)

  // Le livre au même format que les cartes du catalogue (c'est ce qu'on enregistre en favori).
  const book = {
    id,
    title: work.title,
    author,
    year: work.year,
    coverId: work.coverId,
    subjects: work.subjects.slice(0, 8),
  }

  function handleAddTask() {
    onAddTask({
      title: `Lire « ${work.title} »`,
      description: `Ressource du catalogue : ${work.title}, de ${author}.`,
      dueDate: addDays(todayISO(), 7), // dans 7 jours
      status: 'en-cours',
      resourceId: id, // permet de retrouver le livre depuis la tâche
    })
  }

  function handleAsk() {
    onAsk(`Présente-moi le livre « ${work.title} » de ${author} : de quoi parle-t-il et qu'est-ce que je peux y apprendre ?`)
    navigate('/assistant')
  }

  // Description longue : on n'affiche que les 600 premiers caractères tant qu'on n'a pas cliqué.
  const isLong = work.description.length > 600
  const shownDescription = isLong && !expanded ? work.description.slice(0, 600) + '…' : work.description

  return (
    <section>
      {backButton}

      <div className="detail">
        <div className="detail__cover">
          <div className="resource-card__placeholder detail__placeholder">
            <i className="bi bi-book-half"></i>
            <span>{work.title.charAt(0)}</span>
          </div>
          {work.coverId && (
            <img
              src={getCoverUrl(work.coverId, 'L')}
              alt={`Couverture de « ${work.title} »`}
              onError={(event) => (event.target.style.display = 'none')}
            />
          )}
        </div>

        <div className="detail__info">
          {work.subjects.length > 0 && <span className="domain-badge">{pickDomain(work.subjects)}</span>}
          <h1 className="detail__title">{work.title}</h1>
          <p className="detail__author">
            <i className="bi bi-person me-1"></i>
            {author}
            {work.year && <span className="text-muted-soft"> · {work.year}</span>}
          </p>

          <div className="detail__actions">
            <button
              type="button"
              className={`btn ${isFavorite ? 'btn-favorite' : 'btn-outline-light'}`}
              onClick={() => onToggleFavorite(book)}
            >
              <i className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'} me-2`}></i>
              {isFavorite ? 'Dans mes favoris' : 'Ajouter aux favoris'}
            </button>

            {hasTask ? (
              <Link to="/revisions" className="btn btn-outline-light">
                <i className="bi bi-check2-circle me-2"></i>
                Déjà dans mes révisions
              </Link>
            ) : (
              <button type="button" className="btn btn-outline-light" onClick={handleAddTask}>
                <i className="bi bi-calendar-plus me-2"></i>
                Planifier la lecture
              </button>
            )}

            <button type="button" className="btn btn-accent" disabled={assistantBusy} onClick={handleAsk}>
              <i className="bi bi-stars me-2"></i>
              Demander à Skilly
            </button>
          </div>

          <h2 className="detail__heading">Description</h2>
          {work.description ? (
            <p className="detail__description">{shownDescription}</p>
          ) : (
            <p className="text-muted-soft">Aucune description n'est disponible pour cette ressource.</p>
          )}
          {isLong && (
            <button type="button" className="btn btn-link px-0" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Réduire' : 'Lire la suite'}
            </button>
          )}

          {work.subjects.length > 0 && (
            <>
              <h2 className="detail__heading">Sujets</h2>
              <ul className="subject-list">
                {work.subjects.map((subject) => (
                  <li key={subject}>
                    <span className="chip chip--small">{subject}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <a href={work.url} target="_blank" rel="noreferrer" className="detail__external">
            Voir la fiche sur Open Library
            <i className="bi bi-box-arrow-up-right ms-1"></i>
          </a>
        </div>
      </div>
    </section>
  )
}

export default ResourceDetailPage
