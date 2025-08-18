let recFlag = false
const button = document.getElementById('button')
button.onclick = () => {
    recFlag = !recFlag
    button.innerText = recFlag ? 'stop' : 'start'
    electronAPI.send('toggle-recognition', recFlag)
}