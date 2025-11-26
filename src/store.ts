import type { Document, SortKey } from './utils'
import { sortDocuments } from './utils'

let documents: Document[] = []
let localCreated: Document[] = []
export type ViewMode = 'list' | 'grid'
let viewMode: ViewMode = 'list'
let sortKey: SortKey = 'CreatedAt'
let sortAsc = false

export function setDocuments(docs: Document[]) {
  documents = docs
}

export function addLocalDocument(doc: Document) {
  localCreated.unshift(doc)
}

export function getViewMode() {
  return viewMode
}

export function toggleViewMode() {
  viewMode = viewMode === 'list' ? 'grid' : 'list'
  return viewMode
}

export function setSortKey(k: SortKey) {
  sortKey = k
}

export function toggleSortDir() {
  sortAsc = !sortAsc
  return sortAsc
}

export function getSortSettings() {
  return { sortKey, sortAsc }
}

export function getMergedSorted(): Document[] {
  return sortDocuments([...localCreated, ...documents], sortKey, sortAsc)
}

export function toggleSortDirection() {
  throw new Error("Function not implemented.")
}

