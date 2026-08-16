import { useState } from 'react'
import './App.css'
import PdfUpload from './components/PdfUpload'
import Chat from './components/Chat'
import type { UploadResult } from './api'

function App() {
  const [document, setDocument] = useState<UploadResult | null>(null)

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI Document Q&A</h1>
      </header>

      <main className="app-body">
        <PdfUpload onUploaded={setDocument} />
        <Chat
          documentId={document?.document_id ?? null}
          documentName={document?.filename ?? null}
        />
      </main>
    </div>
  )
}

export default App
