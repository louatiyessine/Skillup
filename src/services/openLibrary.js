// Service Open Library : toutes les requêtes vers l'API sont ici.
// Les composants n'écrivent jamais d'URL : ils appellent seulement ces fonctions.

const BASE_URL = 'https://openlibrary.org'
const FIELDS = 'key,title,author_name,first_publish_year,cover_i,subject'

// Domaines proposés dans le filtre. `subject` = valeur envoyée à l'API.
export const CATEGORIES = [
  { id: 'all', label: 'Tous', icon: 'grid', subject: '' },
  { id: 'programmation', label: 'Programmation', icon: 'code-slash', subject: 'programming' },
  { id: 'web', label: 'Web', icon: 'globe2', subject: 'web site development' },
  { id: 'ia', label: 'IA & Data', icon: 'cpu', subject: 'artificial intelligence' },
  { id: 'maths', label: 'Mathématiques', icon: 'calculator', subject: 'mathematics' },
  { id: 'sciences', label: 'Sciences', icon: 'radioactive', subject: 'science' },
  { id: 'design', label: 'Design', icon: 'palette', subject: 'design' },
  { id: 'business', label: 'Business', icon: 'briefcase', subject: 'business' },
  { id: 'langues', label: 'Langues', icon: 'translate', subject: 'language and languages' },
  { id: 'psychologie', label: 'Psychologie', icon: 'lightbulb', subject: 'psychology' },
]

// Appelle l'API et renvoie le JSON. Si ça échoue, on lance une erreur avec un message en français.
async function getJson(url) {
  let response
  try {
    response = await fetch(url)
  } catch {
    throw new Error('Impossible de contacter Open Library. Vérifie ta connexion internet.')
  }

  if (response.status === 404) {
    throw new Error("Cette ressource n'existe pas sur Open Library.")
  }
  if (!response.ok) {
    throw new Error(`Open Library a renvoyé une erreur (code ${response.status}).`)
  }
  return response.json()
}

// Transforme un résultat brut de l'API en un objet simple pour nos composants.
function toBook(doc) {
  return {
    id: doc.key.replace('/works/', ''), // « /works/OL45804W » devient « OL45804W »
    title: doc.title || 'Titre inconnu',
    author: doc.author_name ? doc.author_name.slice(0, 2).join(', ') : 'Auteur inconnu',
    year: doc.first_publish_year || null,
    coverId: doc.cover_i || null,
    subjects: [...new Set(doc.subject || [])].slice(0, 8), // new Set enlève les doublons
  }
}

/**
 * Recherche des livres (24 par page).
 * query = texte (3 caractères minimum), subject = domaine, page = 1, 2, 3...
 */
export async function searchBooks(query, subject, page) {
  let url = `${BASE_URL}/search.json?limit=24&page=${page}&fields=${FIELDS}`
  if (query) url += `&q=${encodeURIComponent(query)}`
  if (subject) url += `&subject=${encodeURIComponent(subject)}`

  const data = await getJson(url)
  return {
    books: data.docs.map(toBook),
    total: data.numFound,
  }
}

// La description peut être un texte OU un objet { type, value }.
function readDescription(description) {
  if (!description) return ''
  const text = typeof description === 'string' ? description : description.value
  return text
    .split('---')[0] // Open Library ajoute des notes après une ligne « ---------- » : on les coupe
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [texte](lien) devient texte
    .trim()
}

/**
 * Détail d'un livre. L'API donne seulement les CLÉS des auteurs,
 * donc on fait une requête de plus par auteur pour avoir leur nom.
 */
export async function getWork(id) {
  const data = await getJson(`${BASE_URL}/works/${id}.json`)

  // Livre fusionné avec un autre : Open Library renvoie une « redirection ».
  if (data.type.key === '/type/redirect') {
    const work = await getWork(data.location.replace('/works/', ''))
    return { ...work, id } // on garde l'id de l'URL (celui des favoris et des tâches)
  }
  if (data.type.key !== '/type/work') {
    throw new Error("Cette ressource n'existe pas sur Open Library.")
  }

  // Noms des auteurs (3 maximum), un par un.
  const authors = []
  for (const entry of (data.authors || []).slice(0, 3)) {
    try {
      const author = await getJson(`${BASE_URL}${entry.author.key}.json`)
      authors.push(author.name)
    } catch {
      // un auteur introuvable ne doit pas bloquer la page
    }
  }

  // « first_publish_date » est un texte comme « March 1999 » : on garde les 4 chiffres de l'année.
  const yearMatch = data.first_publish_date ? data.first_publish_date.match(/\d{4}/) : null

  return {
    id,
    title: data.title || 'Titre inconnu',
    description: readDescription(data.description),
    subjects: [...new Set(data.subjects || [])].slice(0, 16),
    coverId: data.covers ? data.covers.find((cover) => cover > 0) : null,
    authors,
    year: yearMatch ? Number(yearMatch[0]) : null,
    url: `${BASE_URL}/works/${id}`,
  }
}

// URL de l'image de couverture. Tailles : 'S', 'M' ou 'L'.
export function getCoverUrl(coverId, size = 'M') {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`
}

// Choisit un sujet court et lisible pour l'afficher comme « domaine » sur une carte.
export function pickDomain(subjects) {
  const readable = subjects.find(
    (subject) => subject.length <= 28 && !/\d/.test(subject) && !subject.includes('--'),
  )
  return readable || 'Général'
}
