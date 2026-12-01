import { useState } from 'react'

const MIN_LENGTH = 3 // l'API Open Library refuse les recherches de moins de 3 caractères

/**
 * Formulaire de recherche CONTRÔLÉ.
 * Le texte tapé est dans le state `text`. Le parent est prévenu (onSearch)
 * seulement quand on valide le formulaire.
 */
function SearchForm({ initialValue, onSearch }) {
  const [text, setText] = useState(initialValue)
  const [error, setError] = useState('')

  function handleChange(event) {
    setText(event.target.value)
    setError('') // on efface l'erreur dès que l'utilisateur tape
  }

  function handleSubmit(event) {
    event.preventDefault() // évite le rechargement de la page
    const query = text.trim()

    if (query.length > 0 && query.length < MIN_LENGTH) {
      setError(`Tape au moins ${MIN_LENGTH} caractères.`)
      return
    }
    onSearch(query)
  }

  function handleClear() {
    setText('')
    setError('')
    onSearch('')
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <label htmlFor="search-input" className="visually-hidden">
        Rechercher une ressource
      </label>
      <div className="search-form__field">
        <i className="bi bi-search"></i>
        <input
          id="search-input"
          type="search"
          className={`form-control ${error ? 'is-invalid' : ''}`}
          placeholder="Titre, auteur ou sujet (ex. : react, python, Victor Hugo)"
          value={text}
          onChange={handleChange}
          autoComplete="off"
        />
        {text && (
          <button type="button" className="search-form__clear" aria-label="Effacer la recherche" onClick={handleClear}>
            <i className="bi bi-x-circle-fill"></i>
          </button>
        )}
      </div>
      <button type="submit" className="btn btn-primary">
        Rechercher
      </button>
      {error && <p className="search-form__error">{error}</p>}
    </form>
  )
}

export default SearchForm
