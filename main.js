const { app, BrowserWindow, ipcMain, screen } = require('electron')
const path = require('path')
const { spawn } = require('child_process')
const { keyTap } = require('robotjs')

let pyProc
let overlayWin
let controlWin

function startPython() {
  const pyExe = app.isPackaged ? path.join(process.resourcesPath, "stt-backend")
  : "python3"
  const pyScript = app.isPackaged ? []
  : [path.join(__dirname, "python-backend", "websocket_server.py")]

  pyProc = spawn(pyExe, pyScript, { stdio: 'inherit' })
}

const createOverlay = () => {
  const display = screen.getPrimaryDisplay().workAreaSize
  const x = Math.round(display.width / 2) - 110

  overlayWin = new BrowserWindow({
    width: 600,
    height: 600,
    x,
    y: 0,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })

  overlayWin.setIgnoreMouseEvents(true, { forward: true })
  overlayWin.loadFile('./renderer/overlay.html')
}

const createControlPanel = () => {
  controlWin = new BrowserWindow({
    width: 320,
    height: 400,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })
  controlWin.loadFile('./renderer/control.html')
}

app.on('window-all-closed', () => {
  if (pyProc) pyProc.kill()
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  if (pyProc) pyProc.kill()
})

app.whenReady().then(async () => {
  startPython()
  createOverlay()
  createControlPanel()

  ipcMain.on('text-channel', (event, text) => {
    text.split('').forEach(c => keyTap(c))
    keyTap(' ')
  })

  ipcMain.on('toggle-recognition', (event, flag) => {
    if (overlayWin) overlayWin.webContents.send('rec-state', flag)
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})