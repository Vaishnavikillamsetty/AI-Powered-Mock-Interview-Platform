# Interview Pal

Practise interviews in the browser. Pal asks the questions, you answer, and you see what to work on.

**Live page:** https://vaishnavikillamsetty.github.io/AI-Powered-Mock-Interview-Platform/

![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=flat&logo=googleappsscript&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini%20API-4285F4?style=flat&logo=googlegemini&logoColor=white)

## The four rounds

| Round | What you do | How it is checked |
| --- | --- | --- |
| Technical | Choose 1 of 4 answers. 10 topics, 90 questions | At once, with the reason |
| Behavioural | Write a story from your own experience | You compare it with the STAR method. The page also looks at length, “I” against “we”, and numbers |
| System design | Describe your design | You tick the points a good answer covers |
| Coding | Write a function in JavaScript or Python | Your code runs against real test cases |

Each round has easy, medium, hard and mixed levels. Questions can be read aloud, and past scores stay in your browser.

## How it works

```mermaid
flowchart LR
    R["Choose a round,<br/>topic and level"] --> B["Built-in<br/>questions"]
    R -. "optional" .-> G["Apps Script<br/>and Gemini"]
    G -. "new question" .-> A
    B --> A["You answer"]
    A --> C["Checked<br/>in the page"]
    C --> S["Score and<br/>past rounds"]
```

Everything works without an account or a key. Code runs inside a web worker, so an endless loop is stopped after 5 seconds and cannot freeze the page. Python runs through [Pyodide](https://pyodide.org), which loads the first time you use it.

## Run it

```bash
git clone https://github.com/Vaishnavikillamsetty/AI-Powered-Mock-Interview-Platform.git
```

Open `index.html` in a browser. There is nothing to install.

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | The page and its look |
| `app.js` | The rounds, scoring and history |
| `questions.js` | All built-in questions and coding tests |
| `pal.js` | The animated interviewer |
| `runner.js` | Runs JavaScript and Python answers |
| `config.js` | The optional address of your AI backend |
| `code.gs` | The optional AI backend |

## Add AI (optional)

AI adds new technical questions and written feedback. You need a Google account and a key from [Google AI Studio](https://aistudio.google.com/app/apikey).

1. Create a project at [script.google.com](https://script.google.com/) and replace its code with `code.gs`.
2. Open **Project Settings > Script Properties** and add `GEMINI_API_KEY` with your key. The key stays there and never goes into this repository.
3. Choose **Deploy > New deployment > Web app**. Set **Execute as** to *Me* and **Who has access** to *Anyone*.
4. Copy the web app address into `config.js`.

To use another model, add a `GEMINI_MODEL` property. The default is `gemini-flash-latest`. If AI does not answer, the page goes back to the built-in questions.

## Author

Built by [Vaishnavi Killamsetty](https://github.com/Vaishnavikillamsetty).
