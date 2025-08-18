const url = 'ws://localhost:8765';

window.addEventListener('DOMContentLoaded', () => {
    let ctx
    let ws
    let currentFrame
    let canvas
    let canvasCtx

    connectWithRetry()

    function connectWithRetry(attempt = 0, max = 60) {
        ws = new WebSocket(url)

        ws.onopen = () => {
            console.log('WS connected')
            onConnect()
        }

        ws.onerror = () => {
            if (attempt < max) {
                console.log("connection failed, retry in 1 sec")
                setTimeout(() => {
                    connectWithRetry(attempt + 1, max)
                }, 1000)
            } else {
                console.log('connection limit reached')
            }
        }
    }

    function onConnect() {
        ws.onmessage = event => {
            event.data && console.log(event.data)
            event.data && window.electronAPI.send('text-channel', event.data)
        }

        electronAPI.on('rec-state', async (flag) => {
            if (flag && !ctx) {
                ctx = new AudioContext({ sampleRate: 16000 })
                await ctx.audioWorklet.addModule('./processor.js')
                const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } })
                const src = ctx.createMediaStreamSource(stream)
                const worklet = new AudioWorkletNode(ctx, 'pcm16')
                const analyser = ctx.createAnalyser()

                worklet.port.onmessage = e => {
                    if (ws.readyState === WebSocket.OPEN) {
                        ws.send(e.data)
                    }

                }

                src.connect(worklet)
                src.connect(analyser)
                drawWaveForm(analyser)
                await ctx.resume()
            } else if (ctx) {
                ctx.close()
                closeWaveForm()
                ctx = null
            }
        })

        ws.binaryType = 'arraybuffer'
    }

    function drawWaveForm(analyser) {
        canvas = document.querySelector("canvas")
        canvasCtx = canvas.getContext("2d")
        const bufferLength = analyser.frequencyBinCount
        const dataArray = new Uint8Array(bufferLength)

        canvasCtx.clearRect(0, 0, canvas.width, canvas.height)

        draw()

        function draw() {
            currentFrame = requestAnimationFrame(draw)
            analyser.getByteTimeDomainData(dataArray)

            canvasCtx.globalCompositeOperation = 'destination-out'
            canvasCtx.fillStyle = 'rgba(0, 0, 0)'
            canvasCtx.lineWidth = 2;
            canvasCtx.fillRect(0, 0, canvas.width, canvas.height)

            canvasCtx.globalCompositeOperation = 'source-over'
            canvasCtx.beginPath()

            const sliceWidth = canvas.width / bufferLength
            let x = 0
            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * (canvas.height / 2);

                if (i === 0) {
                    canvasCtx.moveTo(x, y)
                } else {
                    canvasCtx.lineTo(x, y)
                }

                x += sliceWidth
            }

            canvasCtx.lineTo(canvas.width, canvas.height / 2)
            canvasCtx.stroke()
        }
    }

    function closeWaveForm() {
        cancelAnimationFrame(currentFrame)

        canvasCtx.globalCompositeOperation = 'destination-out'
        canvasCtx.fillStyle = 'rgba(0, 0, 0)'
        canvasCtx.lineWidth = 2;
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height)

        canvasCtx.globalCompositeOperation = 'source-over'

        canvasCtx.beginPath()
        canvasCtx.moveTo(0, canvas.height / 2)
        canvasCtx.lineTo(canvas.width, canvas.height / 2)
        canvasCtx.stroke()
    }
})