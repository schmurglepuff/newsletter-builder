import { store } from '../state/store';
import { exportOutlookHtml } from '../export/outlook';
import { exportTeamsHtml } from '../export/teams';
import { copyHtmlToClipboard, copyPlainHtmlToClipboard } from '../export/clipboard';
import { downloadHtml } from '../export/download';
import { showPreview } from './preview';
import { el } from '../utils/dom';

// Persist file handle on window so HMR doesn't lose it
const win = window as unknown as Record<string, unknown>;
const hasFileSystemAccess = typeof window.showSaveFilePicker === 'function';

function getHandle(): FileSystemFileHandle | null {
  return (win.__nbFileHandle as FileSystemFileHandle) ?? null;
}
function setHandle(h: FileSystemFileHandle | null) {
  win.__nbFileHandle = h;
}
function getFileName(): string {
  return (win.__nbFileName as string) ?? '';
}
function setFileName(n: string) {
  win.__nbFileName = n;
}

function updateTitle(titleEl: HTMLElement) {
  const name = getFileName();
  titleEl.textContent = name
    ? `Nyhetsbrev-builder — ${name}`
    : 'Nyhetsbrev-builder';
}

async function writeToHandle(handle: FileSystemFileHandle, json: string) {
  const writable = await handle.createWritable();
  await writable.write(json);
  await writable.close();
}

const FILE_PICKER_OPTS = {
  types: [{
    description: 'Nyhetsbrev-prosjekt',
    accept: { 'application/json': ['.json'] as `.${string}`[] },
  }],
  suggestedName: 'nyhetsbrev.json',
};

export function initToolbar(container: HTMLElement) {
  const title = el('span', { className: 'toolbar-title' }, ['Nyhetsbrev-builder']);
  updateTitle(title);

  const undoBtn = el('button', { type: 'button', title: 'Angre (Ctrl+Z)' }, ['↩ Angre']);
  const redoBtn = el('button', { type: 'button', title: 'Gjør om (Ctrl+Shift+Z)' }, ['↪ Gjør om']);
  undoBtn.addEventListener('click', () => store.undo());
  redoBtn.addEventListener('click', () => store.redo());

  const previewBtn = el('button', { type: 'button' }, ['Forhåndsvisning']);
  previewBtn.addEventListener('click', () => {
    const html = exportOutlookHtml(store.getState().blocks);
    showPreview(html);
  });

  const copyOutlookBtn = el('button', { type: 'button', className: 'btn-primary' }, ['Kopier Outlook HTML']);
  copyOutlookBtn.addEventListener('click', async () => {
    const html = exportOutlookHtml(store.getState().blocks);
    await copyHtmlToClipboard(html);
    flash(copyOutlookBtn, 'Kopiert!');
  });

  const copyTeamsBtn = el('button', { type: 'button' }, ['Kopier for Teams']);
  copyTeamsBtn.addEventListener('click', async () => {
    const html = exportTeamsHtml(store.getState().blocks);
    await copyHtmlToClipboard(html);
    flash(copyTeamsBtn, 'Kopiert!');
  });

  const copyRawBtn = el('button', { type: 'button' }, ['Kopier rå HTML']);
  copyRawBtn.addEventListener('click', async () => {
    const html = exportOutlookHtml(store.getState().blocks);
    await copyPlainHtmlToClipboard(html);
    flash(copyRawBtn, 'Kopiert!');
  });

  const downloadBtn = el('button', { type: 'button' }, ['Last ned HTML']);
  downloadBtn.addEventListener('click', () => {
    const html = exportOutlookHtml(store.getState().blocks);
    downloadHtml(html, 'nyhetsbrev.html');
  });

  // --- Project management ---
  const sep = el('span', { className: 'toolbar-sep' }, ['|']);
  sep.style.color = '#ccc';
  sep.style.margin = '0 4px';

  const newBtn = el('button', { type: 'button' }, ['Nytt']);
  newBtn.addEventListener('click', () => {
    if (store.getState().blocks.length === 0 || confirm('Er du sikker? Gjeldende nyhetsbrev vil bli slettet.')) {
      store.loadBlocks([]);
      setHandle(null);
      setFileName('');
      updateTitle(title);
    }
  });

  const saveBtn = el('button', { type: 'button' }, ['Lagre']);
  saveBtn.addEventListener('click', async () => {
    const json = JSON.stringify(store.getState().blocks, null, 2);
    const handle = getHandle();

    if (handle) {
      try {
        await writeToHandle(handle, json);
        flash(saveBtn, 'Lagret!');
        return;
      } catch {
        // Handle lost — fall through to saveAs
      }
    }
    await saveAs(json, title, saveBtn);
  });

  const saveAsBtn = el('button', { type: 'button' }, ['Lagre som']);
  saveAsBtn.addEventListener('click', async () => {
    const json = JSON.stringify(store.getState().blocks, null, 2);
    await saveAs(json, title, saveAsBtn);
  });

  const openBtn = el('button', { type: 'button' }, ['Åpne']);
  openBtn.addEventListener('click', async () => {
    if (hasFileSystemAccess) {
      try {
        const [handle] = await window.showOpenFilePicker({
          types: FILE_PICKER_OPTS.types,
          multiple: false,
        });
        const file = await handle.getFile();
        const text = await file.text();
        const blocks = JSON.parse(text);
        if (!Array.isArray(blocks)) {
          alert('Ugyldig fil: forventet en liste med blokker.');
          return;
        }
        store.loadBlocks(blocks);
        setHandle(handle);
        setFileName(file.name);
        updateTitle(title);
        flash(openBtn, 'Åpnet!');
        return;
      } catch (e: unknown) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    // Fallback for Safari/Firefox
    openFallback(title, openBtn);
  });

  const sep2 = el('span', { className: 'toolbar-sep' }, ['|']);
  sep2.style.color = '#ccc';
  sep2.style.margin = '0 4px';

  if (!hasFileSystemAccess) {
    saveBtn.title = 'Bruk Chrome/Edge for å lagre direkte til fil. I denne nettleseren lastes filen ned.';
    saveAsBtn.title = saveBtn.title;
  }

  container.append(
    title, undoBtn, redoBtn,
    sep, newBtn, saveBtn, saveAsBtn, openBtn,
    sep2, previewBtn, copyOutlookBtn, copyTeamsBtn, copyRawBtn, downloadBtn,
  );

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's' && !e.shiftKey) {
      e.preventDefault();
      saveBtn.click();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's' && e.shiftKey) {
      e.preventDefault();
      saveAsBtn.click();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
      e.preventDefault();
      openBtn.click();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
      e.preventDefault();
      store.undo();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
      e.preventDefault();
      store.redo();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
      e.preventDefault();
      store.redo();
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || (active as HTMLElement).isContentEditable)) return;
      const { selectedId } = store.getState();
      if (selectedId) {
        e.preventDefault();
        store.removeBlock(selectedId);
      }
    }
  });
}

async function saveAs(json: string, titleEl: HTMLElement, btn: HTMLButtonElement) {
  if (hasFileSystemAccess) {
    try {
      const handle = await window.showSaveFilePicker(FILE_PICKER_OPTS);
      await writeToHandle(handle, json);
      setHandle(handle);
      setFileName(handle.name);
      updateTitle(titleEl);
      flash(btn, 'Lagret!');
      return;
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  // Fallback: download
  const name = getFileName() || 'nyhetsbrev.json';
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  setFileName(name);
  updateTitle(titleEl);
  flash(btn, 'Lastet ned!');
}

function openFallback(titleEl: HTMLElement, btn: HTMLButtonElement) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const blocks = JSON.parse(reader.result as string);
        if (Array.isArray(blocks)) {
          store.loadBlocks(blocks);
          setHandle(null);
          setFileName(file.name);
          updateTitle(titleEl);
          flash(btn, 'Åpnet!');
        } else {
          alert('Ugyldig fil: forventet en liste med blokker.');
        }
      } catch {
        alert('Kunne ikke lese filen. Er det gyldig JSON?');
      }
    };
    reader.readAsText(file);
  });
  input.click();
}

function flash(btn: HTMLButtonElement, text: string) {
  const orig = btn.textContent;
  btn.textContent = text;
  setTimeout(() => { btn.textContent = orig; }, 1500);
}
