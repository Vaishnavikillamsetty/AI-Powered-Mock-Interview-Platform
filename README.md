# AI-Powered Mock Interview Platform

Interview practice in the browser. Gemini writes a new question for your topic and level, then scores your answer and explains it.

![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=flat&logo=googleappsscript&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini%20API-4285F4?style=flat&logo=googlegemini&logoColor=white)

**Live demo:** not hosted yet. Follow the steps below to run it.

## How it works

```mermaid
flowchart LR
    U["Pick a topic<br/>and difficulty"] --> Q["Gemini writes<br/>a question"]
    Q --> A["You answer"]
    A --> E["Gemini scores it<br/>from 1 to 10"]
    E --> F["Feedback<br/>on the page"]
    F -- "next question" --> Q
```

The page is `interview.html`. It sends requests to a Google Apps Script web app (`code.gs`), which holds the API key and calls Gemini.

## Features

- Technical, behavioral, system design and coding practice
- Easy, medium and hard levels
- A score and written feedback for each answer
- Questions already asked are left out of new requests
- Questions can be read aloud by the browser

## Set it up

You need a Google account and a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

**Backend**

1. Create a project at [script.google.com](https://script.google.com/) and replace its code with `code.gs`.
2. Open **Project Settings > Script Properties** and add `GEMINI_API_KEY` with your key.
3. Choose **Deploy > New deployment > Web app**. Set **Execute as** to *Me* and **Who has access** to *Anyone*.
4. Copy the web app URL.

To use another model, add a `GEMINI_MODEL` property. The default is `gemini-flash-latest`.

**Page**

1. Clone this repository.

   ```bash
   git clone https://github.com/Vaishnavikillamsetty/AI-Powered-Mock-Interview-Platform.git
   ```

2. In `interview.html`, find this line and put your web app URL between the quotes:

   ```js
   const APPS_SCRIPT_WEB_APP_URL = 'APPS_SCRIPT_WEB_APP_URL';
   ```

3. Open `interview.html` in a browser.

## Ideas for later

User accounts, interview history, timed sessions and questions based on a resume.

## Author

Built by [Vaishnavi Killamsetty](https://github.com/Vaishnavikillamsetty).
