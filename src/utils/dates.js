// Petites fonctions pour les dates au format « AAAA-MM-JJ »
// (le format donné par <input type="date">).

// Transforme un texte « AAAA-MM-JJ » en objet Date (à minuit, heure locale).
function toDate(iso) {
  return new Date(iso + 'T00:00:00')
}

// Transforme un objet Date en texte « AAAA-MM-JJ ».
function toISO(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0') // padStart : 5 devient « 05 »
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function todayISO() {
  return toISO(new Date())
}

export function addDays(iso, days) {
  const date = toDate(iso)
  date.setDate(date.getDate() + days)
  return toISO(date)
}

// Nombre de jours entre aujourd'hui et la date (négatif = date dépassée).
function daysUntil(iso) {
  const oneDay = 24 * 60 * 60 * 1000 // millisecondes dans une journée
  return Math.round((toDate(iso) - toDate(todayISO())) / oneDay)
}

// « 2026-12-02 » devient « 2 déc. 2026 ».
export function formatDate(iso) {
  return toDate(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Texte et couleur d'une échéance : « En retard de 2 j », « Demain »...
export function describeDeadline(iso) {
  const days = daysUntil(iso)
  if (days < 0) return { label: `En retard de ${-days} j`, tone: 'danger' }
  if (days === 0) return { label: "Aujourd'hui", tone: 'warning' }
  if (days === 1) return { label: 'Demain', tone: 'warning' }
  if (days <= 7) return { label: `Dans ${days} jours`, tone: 'info' }
  return { label: formatDate(iso), tone: 'muted' }
}

// Une tâche « en cours » dont la date limite est passée est en retard.
export function isLate(iso) {
  return daysUntil(iso) < 0
}
