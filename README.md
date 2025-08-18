# speech to keybaord input electron app

As the title suggests, a simple electron application that translates speech into keyboard inputs in realtime. Uses the [Vosk](https://alphacephei.com/vosk/) small us-english model for speech recognition.

## Usage
```bash
npm install
npm start
```

npm build creates an executable but microphone functionality doesn't work on mac because the binary isn't signed. Would assume the same goes for windows but haven't tried.




