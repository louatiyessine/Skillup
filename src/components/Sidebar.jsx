import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { getTaskStats } from '../utils/tasks'
import Mascot from './Mascot'
import ProgressBar from './ProgressBar'

// Logo + nom de l'application (affiché dans la barre latérale et dans la barre du haut sur mobile).
function Brand({ onClick }) {
  return (
    <Link to="/" className="brand" onClick={onClick}>
      <Mascot size={38} />
      <span className="brand__name">
        Skill<span className="brand__up">Up</span>
      </span>
    </Link>
  )
}

function Sidebar({ favorites, tasks }) {
  // Menu ouvert ou fermé (utile seulement sur mobile).
  const [open, setOpen] = useState(false)

  const stats = getTaskStats(tasks)

  // Un tableau + map() évite de répéter 5 fois le même JSX.
  // `count` = petit badge à droite du lien (affiché seulement s'il est supérieur à 0).
  const links = [
    { to: '/', label: 'Accueil', icon: 'house-door' },
    { to: '/ressources', label: 'Ressources', icon: 'book' },
    { to: '/favoris', label: 'Favoris', icon: 'heart', count: favorites.length },
    { to: '/revisions', label: 'Révisions', icon: 'check2-square', count: stats.pending },
    { to: '/assistant', label: 'Assistant IA', icon: 'stars' },
  ]

  return (
    <>
      {/* Barre du haut, visible uniquement sur mobile */}
      <header className="mobile-topbar d-lg-none">
        <button
          type="button"
          className="icon-button"
          aria-label="Ouvrir ou fermer le menu"
          onClick={() => setOpen(!open)}
        >
          <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`}></i>
        </button>
        <Brand onClick={() => setOpen(false)} />
      </header>

      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="d-none d-lg-block">
          <Brand onClick={() => setOpen(false)} />
        </div>

        <nav className="sidebar__nav">
          <p className="sidebar__section">Menu</p>
          <ul className="list-unstyled mb-0">
            {links.map((link) => (
              <li key={link.to}>
                {/* NavLink ajoute tout seul la classe « active » sur le lien de la page actuelle.
                    `end` sur « / » : sinon l'accueil serait « actif » sur toutes les pages. */}
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => `sidebar__link ${isActive ? 'active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  <i className={`bi bi-${link.icon}`}></i>
                  <span className="flex-grow-1">{link.label}</span>
                  {link.count > 0 && <span className="sidebar__badge">{link.count}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <Link to="/revisions" className="sidebar__progress" onClick={() => setOpen(false)}>
          <span className="d-flex justify-content-between align-items-baseline mb-2">
            <span className="small fw-semibold">Ta progression</span>
            <span className="sidebar__percent">{stats.percent}%</span>
          </span>
          <ProgressBar value={stats.percent} size="sm" label="Progression des révisions" />
          <span className="d-block small text-muted-soft mt-2">
            {stats.total === 0
              ? 'Aucune tâche pour le moment'
              : `${stats.done} / ${stats.total} tâche(s) terminée(s)`}
          </span>
        </Link>

        <p className="sidebar__footer">
          Données livres : <a href="https://openlibrary.org" target="_blank" rel="noreferrer">Open Library</a>
        </p>
      </aside>

      {/* Fond sombre cliquable derrière le menu mobile */}
      {open && <div className="sidebar-backdrop d-lg-none" onClick={() => setOpen(false)}></div>}
    </>
  )
}

export default Sidebar
