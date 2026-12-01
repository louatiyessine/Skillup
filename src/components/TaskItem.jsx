import { useState } from 'react'
import { Link } from 'react-router-dom'
import { describeDeadline, formatDate } from '../utils/dates'

// Une tâche de la liste. Les modifications sont faites par le parent (callbacks).
function TaskItem({ task, onToggle, onDelete }) {
  // Suppression en deux clics (poubelle, puis « Supprimer ») pour éviter les erreurs.
  const [confirming, setConfirming] = useState(false)

  const isDone = task.status === 'terminee'
  const deadline = describeDeadline(task.dueDate)

  return (
    <li className={`task-item ${isDone ? 'is-done' : ''}`}>
      <input
        id={`task-check-${task.id}`}
        type="checkbox"
        className="form-check-input task-item__check"
        checked={isDone}
        onChange={() => onToggle(task.id)}
      />

      <div className="task-item__content">
        <label htmlFor={`task-check-${task.id}`} className="task-item__title">
          {task.title}
        </label>
        {task.description && <p className="task-item__description">{task.description}</p>}

        <div className="task-item__meta">
          <span className={`status-badge status-badge--${isDone ? 'done' : 'pending'}`}>
            {isDone ? 'Terminée' : 'En cours'}
          </span>
          <span
            className={`deadline deadline--${isDone ? 'muted' : deadline.tone}`}
            title={`Échéance : ${formatDate(task.dueDate)}`}
          >
            <i className="bi bi-calendar-event me-1"></i>
            {isDone ? formatDate(task.dueDate) : deadline.label}
          </span>
          {/* Seulement pour les tâches créées avec « Planifier la lecture » */}
          {task.resourceId && (
            <Link to={`/ressources/${task.resourceId}`} className="task-item__link">
              <i className="bi bi-book me-1"></i>
              Voir la ressource
            </Link>
          )}
        </div>
      </div>

      <div className="task-item__actions">
        {confirming ? (
          <>
            <button type="button" className="btn btn-sm btn-danger" onClick={() => onDelete(task.id)}>
              Supprimer
            </button>
            <button type="button" className="btn btn-sm btn-outline-light" onClick={() => setConfirming(false)}>
              Annuler
            </button>
          </>
        ) : (
          <button
            type="button"
            className="icon-button icon-button--sm icon-button--danger"
            aria-label={`Supprimer la tâche « ${task.title} »`}
            onClick={() => setConfirming(true)}
          >
            <i className="bi bi-trash3"></i>
          </button>
        )}
      </div>
    </li>
  )
}

export default TaskItem
