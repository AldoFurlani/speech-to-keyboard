let recFlag = false
document.getElementById('button').onclick = () => {
    recFlag = !recFlag
    electronAPI.send('toggle-recognition', recFlag)
}