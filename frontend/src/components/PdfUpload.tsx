import { useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { uploadDocument } from '../api'
import type { UploadResult } from '../api'

interface PdfUploadProps {
  onUploaded: (result: UploadResult) => void
}

type Status = 'idle' | 'uploading' | 'done' | 'error'

function PdfUpload({ onUploaded }: PdfUploadProps) {
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [fileName, setFileName] = useState<string | null>(null)
  const [chunksCreated, setChunksCreated] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setStatus('error')
      setError('Only PDF files are allowed')
      return
    }

    setStatus('uploading')
    setProgress(0)
    setFileName(file.name)
    setError(null)

    try {
      const result = await uploadDocument(file, setProgress)
      setStatus('done')
      setChunksCreated(result.chunks_created)
      onUploaded(result)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Upload failed')
    }
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const reset = () => {
    setStatus('idle')
    setProgress(0)
    setFileName(null)
    setChunksCreated(null)
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="upload-panel">
      <h2>Document</h2>

      <div
        className={`dropzone${isDragging ? ' dropzone--active' : ''}${status === 'uploading' ? ' dropzone--busy' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => status !== 'uploading' && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) handleFile(file)
          }}
        />

        {status === 'idle' && (
          <>
            <p className="dropzone__title">Drop a PDF here</p>
            <p className="dropzone__hint">or click to browse</p>
          </>
        )}

        {status === 'uploading' && (
          <>
            <p className="dropzone__title">Uploading {fileName}</p>
            <div className="progress-bar">
              <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="dropzone__hint">{progress}%</p>
          </>
        )}

        {status === 'done' && (
          <>
            <p className="dropzone__title">✅ {fileName}</p>
            <p className="dropzone__hint">{chunksCreated} chunks indexed</p>
          </>
        )}

        {status === 'error' && (
          <>
            <p className="dropzone__title dropzone__title--error">Upload failed</p>
            <p className="dropzone__hint">{error}</p>
          </>
        )}
      </div>

      {status !== 'idle' && status !== 'uploading' && (
        <button className="secondary-button" onClick={reset}>
          Upload a different file
        </button>
      )}
    </div>
  )
}

export default PdfUpload
