import { useState } from 'react'
import { Link } from 'react-router-dom'
import ChatPanel from './ChatPanel'
import Mascot from './Mascot'

// Bouton flottant en bas à droite qui ouvre le chat dans un petit panneau.
// (Il n'est pas affiché sur /assistant : c'est MainLayout qui décide.)
function ChatWidget({ messages, loading, error, onAsk, onRetry, onClear }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="chat-widget">
      {open && (
        <section className="chat-widget__panel">
          <header className="chat-widget__header">
            <Mascot size={34} />
            <div className="flex-grow-1">
              <p className="mb-0 fw-semibold">Skilly</p>
              <p className="mb-0 small text-muted-soft">Assistant IA</p>
            </div>
            <Link
              to="/assistant"
              className="icon-button icon-button--sm"
              aria-label="Ouvrir en plein écran"
              title="Ouvrir en plein écran"
              onClick={() => setOpen(false)}
            >
              <i className="bi bi-arrows-angle-expand"></i>
            </Link>
            <button
              type="button"
              className="icon-button icon-button--sm"
              aria-label="Fermer l'assistant"
              onClick={() => setOpen(false)}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </header>

          <ChatPanel
            messages={messages}
            loading={loading}
            error={error}
            onAsk={onAsk}
            onRetry={onRetry}
            onClear={onClear}
          />
        </section>
      )}

      <button
        type="button"
        className={`chat-widget__fab ${open ? 'is-open' : ''}`}
        aria-label="Ouvrir ou fermer l'assistant IA"
        onClick={() => setOpen(!open)}
      >
        {open ? <i className="bi bi-chevron-down"></i> : <Mascot size={44} mood={loading ? 'thinking' : 'happy'} />}
        {loading && !open && <span className="chat-widget__pulse"></span>}
      </button>
    </div>
  )
}

export default ChatWidget
