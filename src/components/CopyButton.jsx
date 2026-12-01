import { useState } from 'react'

// Bouton qui copie un texte dans le presse-papiers et affiche « Copié » pendant 2 secondes.
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000) // après 2 secondes, on revient à « Copier »
  }

  return (
    <button type="button" className="chat-copy" onClick={handleCopy}>
      <i className={`bi ${copied ? 'bi-check2' : 'bi-copy'}`}></i>
      <span>{copied ? 'Copié' : 'Copier'}</span>
    </button>
  )
}

export default CopyButton
