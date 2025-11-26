import { fetchDocuments } from './api'
import bell from '/assets/bellicon.png'

let notificationCount = 0

function getOrCreatePill() {
  let n = document.querySelector<HTMLDivElement>('.toast')
  if (!n) {
    n = document.createElement('div')
    n.className = 'toast'
    n.innerHTML = `
      <span class="bell">
        <img src="${bell}" alt="bell icon" class="bell-icon" />
      </span>
      <span class="count">0</span>
      <span class="text">New document added</span>
      <button class="dismiss">x</button>
    `

    n.querySelector('.dismiss')!.addEventListener('click', () => {
      n!.remove()
      notificationCount = 0
    })

    document.body.prepend(n)
  }
  return n
}

export async function handleNotification() {
  notificationCount += 1
  const n = getOrCreatePill()
  const countEl = n.querySelector('.count')
  if (countEl) countEl.textContent = String(notificationCount)
  const textEl = n.querySelector('.text')
  if (textEl) textEl.innerHTML = (notificationCount === 1) ? "New document added" : "New documents added"

  try {
    const ds = await fetchDocuments()
    return ds
  } catch (err) {
    console.error('fetch after notification failed', err)
    return null
  }
}

;(window as any).__notifications = {
  getCount: () => notificationCount,
  reset: () => { notificationCount = 0; const n = document.querySelector('.toast'); if (n) n.remove() }
}
