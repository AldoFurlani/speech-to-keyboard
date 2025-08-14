import asyncio

from websockets.asyncio.server import serve
from vosk import Model, KaldiRecognizer
import json, os, sys, pathlib

if getattr(sys, 'frozen', False):
    exe_dir = pathlib.Path(sys.executable).parent
else:
    exe_dir = os.path.join(pathlib.Path(__file__).parent, "dist")

MODEL_PATH = os.path.join(exe_dir, 'model')
model = Model(MODEL_PATH)
recognizer = KaldiRecognizer(model, 16000)

async def audio_handler(websocket):
    async for audioBuffer in websocket:
        if recognizer.AcceptWaveform(audioBuffer):
            text = json.loads(recognizer.Result())['text']
            await websocket.send(text)
        
        else:
            text = json.loads(recognizer.PartialResult())['partial']

async def main():
    async with serve(audio_handler, "localhost", 8765) as server:
        print("READY", flush=True)
        await server.serve_forever()

if __name__ == "__main__":
    asyncio.run(main())