export const BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8080'

export type Message = {
  Timestamp: string
  UserID: string
  UserName: string
  DocumentID: string
  DocumentTitle: string
}

export type Document = {
  ID: string
  CreatedAt: string
  UpdatedAt: string
  Title: string
  Attachments: string[]
  Contributors: { ID: string; Name: string }[]
  Version: string
}

export async function fetchDocuments(): Promise<Document[]> {
  const res = await fetch(`${BASE_URL}/documents`, { method: 'GET' })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`fetch /documents failed: ${res.status} ${text}`)
  }
  return res.json()
}

export function connectNotifications(onMessage: (msg: Message) => void) {
  const scheme = BASE_URL.startsWith('https') ? 'wss' : 'ws'
  const host = BASE_URL.replace(/^https?:\/\//, '')
  const url = `${scheme}://${host}/notifications`
  const ws = new WebSocket(url)

  ws.addEventListener('open', () => console.log('WebSocket abierto', url))
  ws.addEventListener('message', (ev) => {
    try {
      onMessage(JSON.parse(ev.data))
    } catch (err) {
      console.error('WebSocket parse error', err)
    }
  })
  ws.addEventListener('close', () => console.log('WebSocket cerrado'))
  ws.addEventListener('error', (e) => console.error('WebSocket error', e))

  return ws
}