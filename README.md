# speech to keyboard input electron app

As the title suggests, a simple electron application for translating speech into keystrokes. 

![Demo gif](docs/demo.gif)

Uses the [Vosk](https://alphacephei.com/vosk/) small us-english model for speech recognition.

## Usage
Note that the electron forge executable does not have microphone access since the binary is not signed. Currently the full application can only be used by running the electron app in terminal with required dependencies.

```bash
npm install
python3 -m venv .venv
// choose next command based on terminal
source python-backend/.venv/bin/activate **macOS / Linux / WSL / Git-Bash**
.\python-backend\.venv\Scripts\Activate.ps1 **Windows PowerShell**
pip3 install -r python-backend/requirements.txt 
npm start
```





