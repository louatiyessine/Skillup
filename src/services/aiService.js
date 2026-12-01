// Service de l'assistant IA.
// La clé n'est JAMAIS écrite ici : elle est lue dans le fichier .env.local (VITE_AI_API_KEY).
// Deux fournisseurs possibles : Google Gemini (par défaut) et Groq.

const API_KEY = import.meta.env.VITE_AI_API_KEY
const PROVIDER = import.meta.env.VITE_AI_PROVIDER === 'groq' ? 'groq' : 'gemini'
const DEFAULT_MODEL = PROVIDER === 'groq' ? 'openai/gpt-oss-20b' : 'gemini-3.5-flash-lite'
const MODEL = import.meta.env.VITE_AI_MODEL || DEFAULT_MODEL

// Infos affichées dans la page « Assistant IA ».
export const aiInfo = {
  provider: PROVIDER === 'groq' ? 'Groq' : 'Google Gemini',
  model: MODEL,
}

// La valeur d'exemple du fichier .env.example compte comme « pas de clé ».
export function isAiConfigured() {
  return Boolean(API_KEY) && API_KEY !== 'votre_cle_ici'
}

const SYSTEM_PROMPT = `Tu es Skilly, l'assistant pédagogique de l'application SkillUp.
Tu aides des étudiants à apprendre et à réviser.
Réponds en français, de façon claire, bienveillante et concise (environ 10 lignes, sauf si on te demande plus).
Réponds en texte brut, sans Markdown : pas d'astérisques, pas de dièses, pas de tableaux.
Pour une liste, commence chaque ligne par un tiret simple.`

// Message d'erreur en français selon le code HTTP renvoyé par l'API.
function errorMessage(status) {
  if (status === 400 || status === 401 || status === 403) {
    return 'Le service a refusé la demande : vérifie ta clé API (VITE_AI_API_KEY dans .env.local).'
  }
  if (status === 404) {
    return `Le modèle « ${MODEL} » est introuvable. Vérifie VITE_AI_MODEL dans .env.local.`
  }
  if (status === 429) {
    return 'Trop de questions en peu de temps. Attends une minute puis réessaie.'
  }
  if (status >= 500) {
    return "Le service d'IA est momentanément indisponible. Réessaie dans un instant."
  }
  return `Une erreur inattendue est survenue (code ${status}).`
}

/**
 * Envoie une question à l'IA et renvoie la réponse en texte brut.
 * question = le texte de l'utilisateur
 * history  = les messages précédents [{ role: 'user' ou 'assistant', text }]
 */
export async function askAssistant(question, history) {
  if (!isAiConfigured()) {
    throw new Error(
      "L'assistant n'est pas encore configuré : ajoute VITE_AI_API_KEY dans le fichier .env.local, puis relance « npm run dev ».",
    )
  }

  // On envoie seulement les 6 derniers messages pour garder le contexte.
  const recent = history.slice(-6)

  // Chaque fournisseur a sa propre URL, ses propres en-têtes et son propre format.
  let url, headers, body
  if (PROVIDER === 'groq') {
    url = 'https://api.groq.com/openai/v1/chat/completions'
    headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` }
    body = {
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...recent.map((message) => ({ role: message.role, content: message.text })),
        { role: 'user', content: question },
      ],
    }
  } else {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`
    headers = { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY }
    body = {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        ...recent.map((message) => ({
          role: message.role === 'assistant' ? 'model' : 'user', // Gemini appelle l'IA « model »
          parts: [{ text: message.text }],
        })),
        { role: 'user', parts: [{ text: question }] },
      ],
    }
  }

  let response
  try {
    response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  } catch {
    throw new Error('Impossible de joindre le service. Vérifie ta connexion internet.')
  }

  if (!response.ok) {
    throw new Error(errorMessage(response.status))
  }

  // On lit la réponse (le format dépend du fournisseur).
  const data = await response.json()
  let answer
  if (PROVIDER === 'groq') {
    answer = data.choices[0].message.content
  } else {
    const parts = data.candidates?.[0]?.content?.parts || []
    // Gemini peut renvoyer des parties « thought » (réflexion interne) : on les ignore.
    answer = parts
      .filter((part) => !part.thought)
      .map((part) => part.text)
      .join('')
  }

  if (!answer || !answer.trim()) {
    throw new Error("L'assistant n'a pas pu répondre à cette question. Essaie de la reformuler.")
  }
  return answer.trim()
}
