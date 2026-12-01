import { isLate } from './dates'

// Un statut de tâche est soit 'en-cours', soit 'terminee'.

// Statistiques CALCULÉES à partir de la liste : on ne les stocke jamais dans le state.
export function getTaskStats(tasks) {
  const total = tasks.length
  const done = tasks.filter((task) => task.status === 'terminee').length
  const overdue = tasks.filter((task) => task.status === 'en-cours' && isLate(task.dueDate)).length

  return {
    total,
    done,
    pending: total - done,
    overdue,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

// Tri pour l'affichage : les tâches en cours d'abord (date la plus proche en haut), puis les terminées.
// [...tasks] fait une COPIE : sort() modifie le tableau, donc on ne l'applique jamais au state.
export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'en-cours' ? -1 : 1
    return a.dueDate.localeCompare(b.dueDate)
  })
}
