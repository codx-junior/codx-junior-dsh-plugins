// Browser-side file editing, creating, and deleting for the forked Files plugin.
// This block is concatenated into client.js before the plugin's exports by
// patch-client.mjs. It relies on the React module binding and the `apply`
// function already declared by the forked plugin.

const FILES_PLUS_NS = 'filesPlus'

const FILES_PLUS_LOCALES = {
  en: {
    'menu.edit': 'Edit file',
    'menu.delete': 'Delete file',
    'menu.newFile': 'New file…',
    'menu.newFolder': 'New folder…',
    'menu.saved': 'File saved',
    'menu.created': 'File created',
    'menu.folderCreated': 'Folder created',
    'menu.deleted': 'File deleted',
    'dialog.editTitle': 'Edit file',
    'dialog.createTitle': 'New file',
    'dialog.createFolderTitle': 'New folder',
    'dialog.deleteTitle': 'Delete file',
    'dialog.newFileIn': 'New file in {directory}',
    'dialog.newFolderIn': 'New folder in {directory}',
    'dialog.deleteBody': 'Delete “{path}”? This cannot be undone.',
    'dialog.nameLabel': 'File path',
    'dialog.namePlaceholder': 'notes.txt or src/notes.txt',
    'dialog.folderLabel': 'Folder path',
    'dialog.folderPlaceholder': 'assets or src/components',
    'dialog.contentLabel': 'Content',
    'dialog.loading': 'Reading file…',
    'dialog.save': 'Save',
    'dialog.create': 'Create',
    'dialog.delete': 'Delete',
    'dialog.saving': 'Saving…',
    'dialog.creating': 'Creating…',
    'dialog.deleting': 'Deleting…',
    'dialog.cancel': 'Cancel',
    'dialog.close': 'Close',
    'dialog.editBody': 'Editing {path}',
    'dialog.deleteBodyShort': 'Delete {path}? This cannot be undone.',
    'error.load': 'Could not read this file: {message}',
    'error.save': 'Could not save this file: {message}',
    'error.create': 'Could not create this file: {message}',
    'error.folder': 'Could not create this folder: {message}',
    'error.delete': 'Could not delete this file: {message}',
    'error.tooLarge': 'This file is too large to edit here.',
    'error.name': 'Enter a relative file path without leading slashes or “..” segments.',
  },
  es: {
    'menu.edit': 'Editar archivo',
    'menu.delete': 'Eliminar archivo',
    'menu.newFile': 'Nuevo archivo…',
    'menu.newFolder': 'Nueva carpeta…',
    'menu.saved': 'Archivo guardado',
    'menu.created': 'Archivo creado',
    'menu.folderCreated': 'Carpeta creada',
    'menu.deleted': 'Archivo eliminado',
    'dialog.editTitle': 'Editar archivo',
    'dialog.createTitle': 'Nuevo archivo',
    'dialog.createFolderTitle': 'Nueva carpeta',
    'dialog.deleteTitle': 'Eliminar archivo',
    'dialog.newFileIn': 'Nuevo archivo en {directory}',
    'dialog.newFolderIn': 'Nueva carpeta en {directory}',
    'dialog.deleteBody': '¿Eliminar «{path}»? Esta acción no se puede deshacer.',
    'dialog.nameLabel': 'Ruta del archivo',
    'dialog.namePlaceholder': 'notas.txt o src/notas.txt',
    'dialog.folderLabel': 'Ruta de la carpeta',
    'dialog.folderPlaceholder': 'assets o src/components',
    'dialog.contentLabel': 'Contenido',
    'dialog.loading': 'Leyendo archivo…',
    'dialog.save': 'Guardar',
    'dialog.create': 'Crear',
    'dialog.delete': 'Eliminar',
    'dialog.saving': 'Guardando…',
    'dialog.creating': 'Creando…',
    'dialog.deleting': 'Eliminando…',
    'dialog.cancel': 'Cancelar',
    'dialog.close': 'Cerrar',
    'dialog.editBody': 'Editando {path}',
    'dialog.deleteBodyShort': '¿Eliminar {path}? Esta acción no se puede deshacer.',
    'error.load': 'No se pudo leer este archivo: {message}',
    'error.save': 'No se pudo guardar este archivo: {message}',
    'error.create': 'No se pudo crear este archivo: {message}',
    'error.folder': 'No se pudo crear esta carpeta: {message}',
    'error.delete': 'No se pudo eliminar este archivo: {message}',
    'error.tooLarge': 'Este archivo es demasiado grande para editarlo aquí.',
    'error.name': 'Escribe una ruta de archivo relativa sin barras iniciales ni segmentos «..».',
  },
  zh: {
    'menu.edit': '编辑文件',
    'menu.delete': '删除文件',
    'menu.newFile': '新建文件…',
    'menu.newFolder': '新建文件夹…',
    'menu.saved': '文件已保存',
    'menu.created': '文件已创建',
    'menu.folderCreated': '文件夹已创建',
    'menu.deleted': '文件已删除',
    'dialog.editTitle': '编辑文件',
    'dialog.createTitle': '新建文件',
    'dialog.createFolderTitle': '新建文件夹',
    'dialog.deleteTitle': '删除文件',
    'dialog.newFileIn': '在 {directory} 中新建文件',
    'dialog.newFolderIn': '在 {directory} 中新建文件夹',
    'dialog.deleteBody': '删除“{path}”？此操作无法撤销。',
    'dialog.nameLabel': '文件路径',
    'dialog.namePlaceholder': 'notes.txt 或 src/notes.txt',
    'dialog.folderLabel': '文件夹路径',
    'dialog.folderPlaceholder': 'assets 或 src/components',
    'dialog.contentLabel': '内容',
    'dialog.loading': '正在读取文件…',
    'dialog.save': '保存',
    'dialog.create': '创建',
    'dialog.delete': '删除',
    'dialog.saving': '正在保存…',
    'dialog.creating': '正在创建…',
    'dialog.deleting': '正在删除…',
    'dialog.cancel': '取消',
    'dialog.close': '关闭',
    'dialog.editBody': '正在编辑 {path}',
    'dialog.deleteBodyShort': '删除 {path}？此操作无法撤销。',
    'error.load': '无法读取此文件：{message}',
    'error.save': '无法保存此文件：{message}',
    'error.create': '无法创建此文件：{message}',
    'error.folder': '无法创建此文件夹：{message}',
    'error.delete': '无法删除此文件：{message}',
    'error.tooLarge': '此文件太大，无法在此编辑。',
    'error.name': '请输入不以斜杠开头且不含“..”段的相对文件路径。',
  },
}

const FILES_PLUS_CSS = `
.dsh-files-plus-root{pointer-events:auto;position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px}
.dsh-files-plus-mask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1);backdrop-filter:var(--dsw-mask-blur)}
.dsh-files-plus-dialog{box-sizing:border-box;position:relative;z-index:1;display:flex;flex-direction:column;width:min(760px,100%);max-height:100%;overflow:hidden;border-radius:var(--dsw-radius-panel);background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-elevation-prominent);color:var(--dsw-alias-label-primary)}
.dsh-files-plus-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px 8px}
.dsh-files-plus-title{margin:0;font-size:16px;line-height:24px;font-weight:500}
.dsh-files-plus-close{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:var(--dsw-radius-sm);background:transparent;cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:20px;line-height:1}
.dsh-files-plus-close:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsh-files-plus-subtitle{margin:0;padding:0 20px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.dsh-files-plus-body{display:flex;flex-direction:column;gap:8px;min-height:0;overflow:auto;padding:12px 20px}
.dsh-files-plus-body p{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;overflow-wrap:anywhere}
.dsh-files-plus-label{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dsh-files-plus-input,.dsh-files-plus-textarea{box-sizing:border-box;width:100%;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;padding:8px 10px;outline:none}
.dsh-files-plus-input:focus,.dsh-files-plus-textarea:focus{border-color:var(--dsw-alias-state-business-primary);box-shadow:0 0 0 1px var(--dsw-alias-state-business-primary)}
.dsh-files-plus-textarea{flex:1 1 auto;min-height:240px;resize:vertical;font-family:var(--dsw-font-markdown-code-block,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:12px;line-height:18px;white-space:pre;tab-size:2}
.dsh-files-plus-error{margin:0;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.dsh-files-plus-footer{display:flex;justify-content:flex-end;gap:8px;padding:10px 20px 18px}
.dsh-files-plus-button{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 14px;border:0.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;cursor:pointer}
.dsh-files-plus-button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.dsh-files-plus-button:disabled{cursor:not-allowed;opacity:.4}
.dsh-files-plus-button--primary{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}
.dsh-files-plus-button--primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
.dsh-files-plus-button--danger{border-color:transparent;background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary-foreground)}
.dsh-files-plus-button--danger:hover:not(:disabled){background:var(--dsw-alias-state-error-primary);opacity:.9}
`

function filesPlusMessage(error) {
  if (error !== null && typeof error === 'object' && typeof error.message === 'string' && error.message !== '') return error.message
  return String(error)
}

function filesPlusJoin(directory, name) {
  if (directory.endsWith('/') || directory.endsWith('\\')) return directory + name
  return directory + '/' + name
}

function filesPlusValidRelativePath(value) {
  const trimmed = value.trim()
  if (trimmed === '' || trimmed.startsWith('/') || trimmed.startsWith('\\')
    || trimmed.includes('\\') || trimmed.includes('\0') || /^[A-Za-z]:/.test(trimmed)) return false
  return trimmed.split('/').every(segment => segment !== '' && segment !== '.' && segment !== '..')
}

async function filesPlusPost(operation, payload) {
  const url = new URL('api/workspace-files-plus/' + operation, document.baseURI).href
  let response
  try {
    response = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch (error) {
    throw new Error(filesPlusMessage(error))
  }
  const text = await response.text()
  let body
  if (text !== '') {
    try {
      body = JSON.parse(text)
    } catch (_error) {
      throw new Error('Unexpected response from the files server (HTTP ' + response.status + ').')
    }
  }
  if (!response.ok || body === undefined || body.ok !== true) {
    const message = body !== undefined && body.ok === false && body.error !== undefined && typeof body.error.message === 'string'
      ? body.error.message
      : 'Request failed with HTTP ' + response.status + '.'
    throw new Error(message)
  }
  return body.value
}

function createFilesPlusController(ctx) {
  const listeners = new Set()
  let current = null
  let nextId = 0
  const t = ctx.locale.bind(FILES_PLUS_NS)

  const subscribe = listener => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }
  const getSnapshot = () => current
  const publish = () => {
    for (const listener of [...listeners]) listener()
  }
  const open = request => {
    current = Object.assign({ id: ++nextId }, request)
    publish()
  }
  const close = () => {
    if (current === null) return
    current = null
    publish()
  }
  const notify = message => {
    if (typeof ctx.contextMenus?.notify === 'function') ctx.contextMenus.notify(message, true)
  }
  const read = async (sessionId, path, signal) => {
    let result
    try {
      result = await ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)
    } catch (error) {
      if (signal !== undefined && signal.aborted) throw error
      throw new Error(filesPlusMessage(error))
    }
    if (!result.ok) throw new Error(result.error?.message ?? 'The file could not be read.')
    return result.value
  }
  const remove = async (sessionId, path) => {
    let result
    try {
      result = await ctx.remote.workspaceFiles.stat(sessionId, path)
    } catch (error) {
      throw new Error(filesPlusMessage(error))
    }
    if (!result.ok) throw new Error(result.error?.message ?? 'The file could not be found.')
    return filesPlusPost('delete', { sessionId, path, expectedVersion: result.value.version })
  }
  return {
    subscribe,
    getSnapshot,
    close,
    notifySaved() { notify(t('menu.saved')) },
    notifyCreated() { notify(t('menu.created')) },
    notifyFolderCreated() { notify(t('menu.folderCreated')) },
    notifyDeleted() { notify(t('menu.deleted')) },
    openEdit(sessionId, path) { open({ kind: 'edit', sessionId, path }) },
    openDelete(sessionId, path) { open({ kind: 'delete', sessionId, path }) },
    openCreate(sessionId, directory) { open({ kind: 'create', sessionId, directory }) },
    openCreateDirectory(sessionId, directory) { open({ kind: 'create-directory', sessionId, directory }) },
    read,
    write(sessionId, path, content, expectedVersion) {
      return filesPlusPost('write', { sessionId, path, content, expectedVersion })
    },
    create(sessionId, path, content) {
      return filesPlusPost('create', { sessionId, path, content })
    },
    createDirectory(sessionId, path) {
      return filesPlusPost('mkdir', { sessionId, path })
    },
    remove,
  }
}

function FilesPlusOverlay(props) {
  const controller = props.controller
  const t = props.t
  const request = react.useSyncExternalStore(controller.subscribe, controller.getSnapshot, () => null)
  if (request === null) return null
  return react.createElement(FilesPlusDialog, { key: request.id, request, controller, t })
}

function FilesPlusDialog(props) {
  const request = props.request
  const controller = props.controller
  const t = props.t
  const [content, setContent] = react.useState('')
  const [name, setName] = react.useState('')
  const [version, setVersion] = react.useState(undefined)
  const [loading, setLoading] = react.useState(request.kind === 'edit')
  const [busy, setBusy] = react.useState(false)
  const [error, setError] = react.useState('')
  const [tooLarge, setTooLarge] = react.useState(false)

  react.useEffect(() => {
    if (request.kind !== 'edit') return undefined
    const abort = new AbortController()
    let active = true
    setLoading(true)
    controller.read(request.sessionId, request.path, abort.signal).then(value => {
      if (!active) return
      setContent(value.text)
      setVersion(value.version)
      setTooLarge(value.eof === false)
      setLoading(false)
    }, failure => {
      if (!active) return
      setError(t('error.load', { message: filesPlusMessage(failure) }))
      setLoading(false)
    })
    return () => {
      active = false
      abort.abort()
    }
  }, [request])

  react.useEffect(() => {
    const onKeyDown = event => {
      if (event.key !== 'Escape' || busy) return
      event.preventDefault()
      event.stopPropagation()
      controller.close()
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => { document.removeEventListener('keydown', onKeyDown, true) }
  }, [busy, controller])

  const submit = async () => {
    if (busy || loading) return
    if (request.kind === 'edit' && tooLarge) {
      setError(t('error.tooLarge'))
      return
    }
    setBusy(true)
    setError('')
    try {
      if (request.kind === 'edit') {
        await controller.write(request.sessionId, request.path, content, version)
        controller.notifySaved()
      } else if (request.kind === 'create') {
        const trimmed = name.trim()
        if (!filesPlusValidRelativePath(trimmed)) {
          throw new Error(t('error.name'))
        }
        await controller.create(request.sessionId, filesPlusJoin(request.directory, trimmed), content)
        controller.notifyCreated()
      } else if (request.kind === 'create-directory') {
        const trimmed = name.trim()
        if (!filesPlusValidRelativePath(trimmed)) {
          throw new Error(t('error.name'))
        }
        await controller.createDirectory(request.sessionId, filesPlusJoin(request.directory, trimmed))
        controller.notifyFolderCreated()
      } else {
        await controller.remove(request.sessionId, request.path)
        controller.notifyDeleted()
      }
      controller.close()
    } catch (failure) {
      const key = request.kind === 'edit'
        ? 'error.save'
        : request.kind === 'create'
          ? 'error.create'
          : request.kind === 'create-directory'
            ? 'error.folder'
            : 'error.delete'
      setError(t(key, { message: filesPlusMessage(failure) }))
    } finally {
      setBusy(false)
    }
  }

  const closeButton = react.createElement('button', {
    type: 'button',
    className: 'dsh-files-plus-close',
    'aria-label': t('dialog.close'),
    title: t('dialog.close'),
    disabled: busy,
    onClick: () => { if (!busy) controller.close() },
  }, '×')

  let title
  let subtitle
  let body
  let primaryLabel
  let primaryClass = 'dsh-files-plus-button dsh-files-plus-button--primary'
  let primaryDisabled = busy || loading
    || (request.kind === 'edit' && (tooLarge || version === undefined))
    || (request.kind === 'create' && name.trim() === '')
    || (request.kind === 'create-directory' && name.trim() === '')
  if (request.kind === 'edit') {
    title = t('dialog.editTitle')
    subtitle = t('dialog.editBody', { path: request.path })
    body = loading
      ? react.createElement('p', null, t('dialog.loading'))
      : react.createElement('textarea', {
          className: 'dsh-files-plus-textarea',
          'aria-label': t('dialog.contentLabel'),
          value: content,
          autoFocus: true,
          readOnly: busy,
          spellCheck: false,
          onChange: event => { setContent(event.target.value) },
        })
    primaryLabel = busy ? t('dialog.saving') : t('dialog.save')
  } else if (request.kind === 'create') {
    title = t('dialog.createTitle')
    subtitle = t('dialog.newFileIn', { directory: request.directory })
    body = react.createElement(react.Fragment, null,
      react.createElement('label', { className: 'dsh-files-plus-label', htmlFor: 'dsh-files-plus-name' }, t('dialog.nameLabel')),
      react.createElement('input', {
        id: 'dsh-files-plus-name',
        className: 'dsh-files-plus-input',
        value: name,
        placeholder: t('dialog.namePlaceholder'),
        autoFocus: true,
        spellCheck: false,
        disabled: busy,
        onChange: event => { setName(event.target.value) },
      }),
      react.createElement('label', { className: 'dsh-files-plus-label', htmlFor: 'dsh-files-plus-content' }, t('dialog.contentLabel')),
      react.createElement('textarea', {
        id: 'dsh-files-plus-content',
        className: 'dsh-files-plus-textarea',
        value: content,
        spellCheck: false,
        readOnly: busy,
        onChange: event => { setContent(event.target.value) },
      }))
    primaryLabel = busy ? t('dialog.creating') : t('dialog.create')
  } else if (request.kind === 'create-directory') {
    title = t('dialog.createFolderTitle')
    subtitle = t('dialog.newFolderIn', { directory: request.directory })
    body = react.createElement(react.Fragment, null,
      react.createElement('label', { className: 'dsh-files-plus-label', htmlFor: 'dsh-files-plus-name' }, t('dialog.folderLabel')),
      react.createElement('input', {
        id: 'dsh-files-plus-name',
        className: 'dsh-files-plus-input',
        value: name,
        placeholder: t('dialog.folderPlaceholder'),
        autoFocus: true,
        spellCheck: false,
        disabled: busy,
        onChange: event => { setName(event.target.value) },
      }))
    primaryLabel = busy ? t('dialog.creating') : t('dialog.create')
  } else {
    title = t('dialog.deleteTitle')
    subtitle = request.path
    body = react.createElement('p', null, t('dialog.deleteBody', { path: request.path }))
    primaryLabel = busy ? t('dialog.deleting') : t('dialog.delete')
    primaryClass = 'dsh-files-plus-button dsh-files-plus-button--danger'
  }

  const onBackdrop = () => {
    if (!busy) controller.close()
  }

  return react.createElement('div', { className: 'dsh-files-plus-root', role: 'presentation' },
    react.createElement('style', null, FILES_PLUS_CSS),
    react.createElement('div', { className: 'dsh-files-plus-mask', onClick: onBackdrop }),
    react.createElement('div', {
      className: 'dsh-files-plus-dialog',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': title,
    },
      react.createElement('div', { className: 'dsh-files-plus-header' },
        react.createElement('h2', { className: 'dsh-files-plus-title' }, title),
        closeButton),
      react.createElement('p', { className: 'dsh-files-plus-subtitle' }, subtitle),
      react.createElement('div', { className: 'dsh-files-plus-body' },
        body,
        error === '' ? null : react.createElement('p', { className: 'dsh-files-plus-error', role: 'alert' }, error)),
      react.createElement('div', { className: 'dsh-files-plus-footer' },
        react.createElement('button', {
          type: 'button',
          className: 'dsh-files-plus-button',
          disabled: busy,
          autoFocus: request.kind === 'delete',
          onClick: () => { if (!busy) controller.close() },
        }, t('dialog.cancel')),
        react.createElement('button', {
          type: 'button',
          className: primaryClass,
          disabled: primaryDisabled,
          onClick: submit,
        }, primaryLabel))))
}

function applyFilesPlus(ctx) {
  const t = ctx.locale.bind(FILES_PLUS_NS)
  const controller = createFilesPlusController(ctx)
  ctx.effect(() => ctx.locale.register(FILES_PLUS_NS, FILES_PLUS_LOCALES), 'files-plus: dictionaries')
  ctx.effect(() => ctx.contextMenus.register({
    id: 'files-plus.file',
    target: 'file',
    order: 40,
    resolve: ({ sessionId, path }) => [
      {
        id: 'edit',
        label: t('menu.edit'),
        run: () => { controller.openEdit(sessionId, path) },
      },
      {
        id: 'delete',
        label: t('menu.delete'),
        danger: true,
        separatorBefore: true,
        run: () => { controller.openDelete(sessionId, path) },
      },
    ],
  }), 'files-plus: file menu')
  ctx.effect(() => ctx.contextMenus.register({
    id: 'files-plus.directory',
    target: 'directory',
    order: 40,
    resolve: ({ sessionId, path }) => [
      {
        id: 'newFile',
        label: t('menu.newFile'),
        run: () => { controller.openCreate(sessionId, path) },
      },
      {
        id: 'newFolder',
        label: t('menu.newFolder'),
        run: () => { controller.openCreateDirectory(sessionId, path) },
      },
    ],
  }), 'files-plus: directory menu')
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'files-plus.editor',
    locale: FILES_PLUS_NS,
    inject: () => ({ controller }),
  }, FilesPlusOverlay))
}

const __filesPlusOriginalApply = apply
apply = function (ctx) {
  __filesPlusOriginalApply(ctx)
  applyFilesPlus(ctx)
}
