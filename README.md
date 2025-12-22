
# Argumentative Essay Builder

An interactive web application that guides students through the process of writing effective paragraphs for an argumentative essay. It features T.I.D.E. acronym guidance, AI-powered text-to-speech, and flow checking.

## Features

*   **Interactive Guidance:** Step-by-step prompts for Introductions, Body Paragraphs, and Conclusions.
*   **T.I.D.E. Method:** Visual aids for Topic, Important Evidence, Detailed Explanation, and End.
*   **Text-to-Speech:** Audio support for reading instructions and user drafts.
*   **Flow Check:** Interactive logic to ensure smooth sentence transitions.
*   **Google Docs Integration:** Export drafts directly to Google Docs.
*   **Local Autosave:** Progress is saved automatically to the browser.

## Getting Started

### Prerequisites

*   [Node.js](https://nodejs.org/) (Version 16 or higher recommended)
*   npm (comes with Node.js)

### Installation

1.  Clone or download this repository.
2.  Open your terminal/command prompt in the project folder.
3.  Install the dependencies:

    ```bash
    npm install
    ```

### Running Locally

To start the development server:

```bash
npm run dev
```

Open your browser to the URL shown (usually `http://localhost:5173`).

## Deploying to GitHub Pages

Since this project uses React and TypeScript (`.tsx`), it must be "built" before it can run on GitHub Pages.

### Step 1: Update `vite.config.ts`

Open `vite.config.ts` and ensure the `base` property matches your repository name.

*   If your repo is `https://username.github.io/my-essay-app/`, set base to:
    ```ts
    base: '/my-essay-app/',
    ```
*   If your repo is just `username.github.io`, set base to `'/'`.

### Step 2: Build and Deploy

You can deploy easily using the `gh-pages` package included in this project.

1.  **Build the project:**
    ```bash
    npm run build
    ```

2.  **Deploy:**
    ```bash
    npm run deploy
    ```

*Note: The first time you run this, it will create a `gh-pages` branch in your repository and push the built code there. You may need to go to your Repository Settings > Pages on GitHub and ensure the source is set to the `gh-pages` branch.*

## Configuration

*   **Google Cloud Client ID:** To use the Google Docs export feature, you must create an OAuth 2.0 Client ID in the Google Cloud Console and add it to a `.env` file as `VITE_GOOGLE_CLIENT_ID=your_client_id`.
*   **Gemini API Key:** The Text-to-Speech feature requires a valid Gemini API Key configured in your environment as `API_KEY`.
