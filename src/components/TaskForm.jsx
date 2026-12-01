import { useState } from 'react'
import { todayISO } from '../utils/dates'

// Valeurs de départ du formulaire (aussi utilisées pour le vider après l'ajout).
const EMPTY_FORM = { title: '', description: '', dueDate: '', status: 'en-cours' }

// Vérifie les champs. Renvoie un objet { champ: 'message' }. Objet vide = formulaire valide.
function validate(formData) {
  const errors = {}

  if (formData.title.trim() === '') {
    errors.title = 'Le titre est obligatoire.'
  } else if (formData.title.trim().length < 3) {
    errors.title = 'Le titre doit contenir au moins 3 caractères.'
  }

  if (formData.description.length > 300) {
    errors.description = '300 caractères maximum.'
  }

  if (formData.dueDate === '') {
    errors.dueDate = 'La date limite est obligatoire.'
  } else if (formData.dueDate < todayISO()) {
    // Les dates « AAAA-MM-JJ » se comparent correctement comme du texte.
    errors.dueDate = 'La date limite ne peut pas être dans le passé.'
  }

  return errors
}

/**
 * Formulaire CONTRÔLÉ d'ajout de tâche.
 * Un seul objet `formData` pour tous les champs, et un objet `errors` pour les messages.
 */
function TaskForm({ onAddTask }) {
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  // Un seul gestionnaire pour tous les champs, grâce à l'attribut `name` de chaque champ.
  function handleChange(event) {
    const { name, value } = event.target
    setFormData({ ...formData, [name]: value }) // [name] : le nom du champ modifié (title, dueDate...)
    setErrors({ ...errors, [name]: '' }) // on efface l'erreur de ce champ
  }

  function handleSubmit(event) {
    event.preventDefault() // évite le rechargement de la page

    const newErrors = validate(formData)
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors) // il y a des erreurs : on les affiche et on s'arrête
      return
    }

    onAddTask({
      title: formData.title.trim(),
      description: formData.description.trim(),
      dueDate: formData.dueDate,
      status: formData.status,
    })
    setFormData(EMPTY_FORM) // on vide le formulaire
    setErrors({})
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2 className="panel__title">
        <i className="bi bi-plus-circle me-2"></i>
        Nouvelle tâche
      </h2>

      <div className="mb-3">
        <label htmlFor="task-title" className="form-label">
          Titre <span className="text-danger">*</span>
        </label>
        <input
          id="task-title"
          name="title"
          type="text"
          className={`form-control ${errors.title ? 'is-invalid' : ''}`}
          placeholder="Ex. : Réviser le chapitre 4 (useEffect)"
          maxLength={80}
          value={formData.title}
          onChange={handleChange}
        />
        {errors.title && <div className="invalid-feedback">{errors.title}</div>}
      </div>

      <div className="mb-3">
        <label htmlFor="task-description" className="form-label">
          Description <span className="text-muted-soft fw-normal">(facultative)</span>
        </label>
        <textarea
          id="task-description"
          name="description"
          rows={3}
          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
          placeholder="Ce que tu dois faire, les pages à relire..."
          value={formData.description}
          onChange={handleChange}
        ></textarea>
        <div className="form-text">{formData.description.length}/300</div>
        {errors.description && <div className="invalid-feedback d-block">{errors.description}</div>}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6">
          <label htmlFor="task-due" className="form-label">
            Date limite <span className="text-danger">*</span>
          </label>
          <input
            id="task-due"
            name="dueDate"
            type="date"
            className={`form-control ${errors.dueDate ? 'is-invalid' : ''}`}
            min={todayISO()}
            value={formData.dueDate}
            onChange={handleChange}
          />
          {errors.dueDate && <div className="invalid-feedback">{errors.dueDate}</div>}
        </div>
        <div className="col-sm-6">
          <label htmlFor="task-status" className="form-label">
            Statut
          </label>
          <select
            id="task-status"
            name="status"
            className="form-select"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="en-cours">En cours</option>
            <option value="terminee">Terminée</option>
          </select>
        </div>
      </div>

      <button type="submit" className="btn btn-primary w-100">
        <i className="bi bi-plus-lg me-1"></i>
        Ajouter la tâche
      </button>
    </form>
  )
}

export default TaskForm
