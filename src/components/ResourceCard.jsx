import { Link } from 'react-router-dom'
import { getCoverUrl } from '../services/openLibrary'

/**
 * Carte d'une ressource (livre).
 * Elle ne modifie rien elle-même : elle prévient le parent avec onToggleFavorite(book).
 */
function ResourceCard({ book, domain, isFavorite, onToggleFavorite }) {
  return (
    <article className="resource-card">
      <div className="resource-card__cover">
        {/* Couverture de remplacement : elle reste derrière l'image. */}
        <div className="resource-card__placeholder">
          <i className="bi bi-book-half"></i>
          <span>{book.title.charAt(0)}</span>
        </div>

        {/* Si le livre a une couverture, on l'affiche par-dessus.
            Si l'image ne charge pas (onError), on la cache : on revoit la couverture de remplacement. */}
        {book.coverId && (
          <img
            src={getCoverUrl(book.coverId, 'M')}
            alt=""
            loading="lazy"
            onError={(event) => (event.target.style.display = 'none')}
          />
        )}

        <button
          type="button"
          className={`favorite-button ${isFavorite ? 'is-active' : ''}`}
          aria-label={`Favori : « ${book.title} »`}
          title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          onClick={() => onToggleFavorite(book)}
        >
          <i className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}`}></i>
        </button>
      </div>

      <div className="resource-card__body">
        <span className="domain-badge">{domain}</span>
        <h2 className="resource-card__title">
          <Link to={`/ressources/${book.id}`} className="stretched-link">
            {book.title}
          </Link>
        </h2>
        <p className="resource-card__author">{book.author}</p>
        {book.year && <p className="resource-card__year">{book.year}</p>}
      </div>
    </article>
  )
}

export default ResourceCard
