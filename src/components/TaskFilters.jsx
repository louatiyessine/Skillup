// Les 3 filtres : Toutes / En cours / Terminées.
const FILTERS = [
  { id: 'all', label: 'Toutes' },
  { id: 'en-cours', label: 'En cours' },
  { id: 'terminee', label: 'Terminées' },
]

// `counts` = le nombre de tâches pour chaque filtre. `filter` = le filtre actif.
function TaskFilters({ filter, counts, onChange }) {
  return (
    <div className="segmented">
      {FILTERS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`segmented__item ${filter === item.id ? 'is-active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          {item.label}
          <span className="segmented__count">{counts[item.id]}</span>
        </button>
      ))}
    </div>
  )
}

export default TaskFilters
