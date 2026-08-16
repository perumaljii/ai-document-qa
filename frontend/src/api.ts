export interface UploadResult {
  message: string
  document_id: number
  filename: string
  chunks_created: number
}

export interface AskResult {
  document_id: number
  question: string
  answer: string
  chunks_used: number
}

export function uploadDocument(
  file: File,
  onProgress: (percent: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const formData = new FormData()
    formData.append('file', file)

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    })

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText))
      } else {
        try {
          const body = JSON.parse(xhr.responseText)
          reject(new Error(body.detail || `Upload failed (${xhr.status})`))
        } catch {
          reject(new Error(`Upload failed (${xhr.status})`))
        }
      }
    })

    xhr.addEventListener('error', () => {
      reject(new Error('Network error while uploading file'))
    })

    xhr.open('POST', '/documents/upload')
    xhr.send(formData)
  })
}

export async function askQuestion(
  documentId: number,
  question: string,
): Promise<AskResult> {
  const params = new URLSearchParams({ question })
  const response = await fetch(`/documents/${documentId}/ask?${params.toString()}`, {
    method: 'POST',
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.detail || `Request failed (${response.status})`)
  }

  return response.json()
}
