// processor.js
class PCM16Processor extends AudioWorkletProcessor {
    constructor() {
        super()
        this.buf = new Int16Array(0);
    }

    process(inputs, outputs, parameters) {
        const input = inputs[0]

        if (!input || !input[0]) return true

        const pcm = new Int16Array(input[0].length)
        for (let i = 0; i < pcm.length; i++) {
            const s = input[0][i]
            pcm[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
        }

        const combined = new Int16Array(this.buf.length + pcm.length)
        combined.set(this.buf)
        combined.set(pcm, this.buf.length)
        this.buf = combined

        const TARGET_SAMPLES = 16000 // one second of samples
        if (this.buf.length >= TARGET_SAMPLES) {
            this.port.postMessage(this.buf.buffer, [this.buf.buffer])
            this.buf = new Int16Array(0)
        }

        return true
    }
}

registerProcessor('pcm16', PCM16Processor)