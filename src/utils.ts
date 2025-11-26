export type Document = {
  ID: string
  CreatedAt: string
  UpdatedAt: string
  Title: string
  Attachments: string[]
  Contributors: { ID: string; Name: string }[]
  Version: string
}

export type Message = {
  Timestamp: string
  UserID: string
  UserName: string
  DocumentID: string
  DocumentTitle: string
}

export function escapeHtml(s: string) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export type SortKey = 'Title' | 'Version' | 'CreatedAt'

export function sortDocuments(docs: Document[], key: SortKey = 'CreatedAt', asc = false) {
  const copy = [...docs]
  copy.sort((a, b) => {
    let va: string | number = ''
    let vb: string | number = ''
    if (key === 'Title') {
      va = a.Title.toLowerCase()
      vb = b.Title.toLowerCase()
    } else if (key === 'Version') {
      va = a.Version || ''
      vb = b.Version || ''
    } else {
      va = new Date(a.CreatedAt).getTime()
      vb = new Date(b.CreatedAt).getTime()
    }
    if (va < vb) return asc ? -1 : 1
    if (va > vb) return asc ? 1 : -1
    return 0
  })
  return copy
}
