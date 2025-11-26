import './style.css'
import { fetchDocuments, connectNotifications } from './api'
import * as store from './store'
import * as ui from './ui'
import * as notifications from './notifications'

;(window as any).__appTest = {
  createDocument: (opts: { title?: string; version?: string; contributors?: string[]; attachments?: string[] }) => {
    const title = opts.title || 'Untitled'
    const version = opts.version || '0.0.1'
    const contribs = opts.contributors || []
    const attach = opts.attachments || []
    const doc = {
      ID: (Math.random() + '').slice(2),
      CreatedAt: new Date().toISOString(),
      UpdatedAt: new Date().toISOString(),
      Title: title,
      Attachments: attach,
      Contributors: contribs.map((n) => ({ ID: (Math.random() + '').slice(2), Name: n })),
      Version: version
    }
    store.addLocalDocument(doc as any)
    ui.renderDocuments()
    return doc
  },
notify: async (fake?: { DocumentTitle: string }) => {
  if (fake) {
    const d = document.createElement('div')
    d.className = 'toast'
    d.textContent = `Notification: ${fake.DocumentTitle}`
    document.body.appendChild(d)
    setTimeout(() => d.remove(), 3000)
  }

  const ds = await notifications.handleNotification()
  if (ds) store.setDocuments(ds as any)
  ui.renderDocuments()
}

}

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app')!;
  app.innerHTML = `<h1>Documents</h1>`;

  const container = document.createElement('div');
  container.id = 'documents';
  app.appendChild(container);

  ui.renderToolbar(app,
    () => ui.showCreateForm(() => renderUI()),
    () => { store.toggleViewMode(); renderUI() },
    (k: any) => { store.setSortKey(k); renderUI() },
    () => { store.toggleSortDir(); renderUI() }
  );

  function renderUI() {
    ui.renderDocuments();
  }

  fetchDocuments()
    .then((ds) => { store.setDocuments(ds as any); renderUI(); })
    .catch((err) => { 
      console.error(err);
      const p = document.createElement('pre');
      p.textContent = 'Error fetching documents: ' + String(err);
      container.appendChild(p);
    });

  connectNotifications(() => {
    notifications.handleNotification().then((ds) => {
      if(ds) store.setDocuments(ds as any);
      renderUI();
    });
  });
});
