# speech to keyboard input electron app

As the title suggests, a simple electron application for translating speech into keystrokes. 

![Demo gif](docs/demo.gif)

Uses the [Vosk](https://alphacephei.com/vosk/) small us-english model for speech recognition.

## Usage
Note that the electron forge executable does not have microphone access since the binary is not signed. Currently the full application can only be used by running the electron app in terminal with required dependencies.

**macOS / Linux / WSL / Git-Bash**
```bash
npm install
python3 -m venv python-backend/.venv
source python-backend/.venv/bin/activate
pip3 install -r python-backend/requirements.txt 
npm start
```
**Windows PowerShell**
```bash
npm install
python3 -m venv python-backend/.venv
.\python-backend\.venv\Scripts\Activate.ps1 
pip3 install -r python-backend/requirements.txt 
npm start
```




