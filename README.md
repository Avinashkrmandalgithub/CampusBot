# CampusBot

**A conversational helpdesk for Brainware University students.**

[Try CampusBot](https://campusbot-ai.vercel.app/chat) · [Run locally](#run-locally) · [API](#api) · [Testing](#testing)

Ask **“BCA ki fees kitni hai?”** and then **“Aur duration?”** in the same chat. CampusBot remembers the course, looks up the relevant university record and shows a source link when one is available. If it cannot verify a campus detail, it can flag the question for an administrator to review.

CampusBot is a student project. Check the [university website](https://www.brainwareuniversity.ac.in/) for current fees, dates and eligibility requirements.

## Try it in a minute

| Send this message | What to look for |
| --- | --- |
| `BCA ki fees kitni hai` | Matches the BCA fees entry from a Hinglish question |
| `Aur duration?` | Carries BCA into the follow-up |
| `Hostel fees` | Switches topics without attaching BCA to the hostel query |
| `Libary timings` | Corrects a spelling mistake and searches the FAQs |
| `BCA semester 9 examination timetable` | Avoids returning a timetable for a different semester |
| `Explain binary search` | Uses Gemini for a general question when configured |

Students can reopen conversations, listen to answers and rate replies. Administrators can manage FAQs, university information, news and events. The dashboard tracks query volume, response time, resolution rate and feedback.

## How answers are selected

```mermaid
flowchart TD
    A[Student message] --> B[Normalize text and resolve context]
    B --> C{Question type}
    C -->|Campus| D[Search FAQs, university records, news and events]
    C -->|General| E[Gemini]
    C -->|Greeting| F[Greeting response]
    D --> G{Match quality}
    G -->|Strong| H[Return answer and available sources]
    G -->|Ambiguous| I[Ask for clarification]
    G -->|Unverified| J[Flag for review]
    J --> K[Admin verifies and publishes FAQ]
    K --> D
```

- **Retrieval** combines spelling correction, synonyms, intent detection and relevance scoring. Course and semester checks help reject misleading matches. Normalization covers common English, Hinglish, Hindi and Bengali expressions.
- **Conversation history** uses a signed session cookie and a conversation ID. The same browser session can resume a conversation without a student account.
- **Caching** reuses knowledge records and avoids duplicate concurrent reads. Successful content updates invalidate the knowledge cache. The Gemini client also reuses repeated prompts and handles timeouts and transient failures.
- **Review** lets an administrator turn a missed question into a reusable FAQ. For example, a reviewer can verify [library hours](https://www.brainwareuniversity.ac.in/library-info/library-hours.php), publish the answer and test the original question again.

## Project structure

| Location | Responsibility |
| --- | --- |
| [frontend/src](frontend/src) | React, Vite, Tailwind CSS, React Router, Zustand and Axios |
| [backend/src/routes](backend/src/routes) | Express endpoints for chat, conversations, content and analytics |
| [backend/src/services](backend/src/services) | Context, knowledge retrieval, Gemini fallback, caching and analytics |
| [backend/src/models](backend/src/models) | MongoDB documents managed with Mongoose |
| [backend/scripts](backend/scripts) | Knowledge seeding, placement extraction and API evaluation |
| [backend/tests](backend/tests) | Automated tests using the Node.js test runner |

## Run locally

Install [Node.js with npm](https://nodejs.org/en/download) and start [MongoDB](https://www.mongodb.com/docs/manual/installation/) or use an Atlas connection string. The frontend and backend have separate lockfiles.

```sh
git clone https://github.com/Avinashkrmandalgithub/CampusBot.git
cd CampusBot
npm ci --prefix backend
npm ci --prefix frontend
```

### 1. Configure the backend

Create `backend/.env` and replace each placeholder with a different random value.

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/CampusBot
CLIENT_URL=http://localhost:5173
CHAT_COOKIE_SECRET=replace_with_random_value
JWT_SECRET=replace_with_random_value
ANALYTICS_HASH_SECRET=replace_with_random_value
CHAT_COOKIE_CROSS_SITE=false
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

Run this command once per secret and keep the generated values stable across restarts.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

For general questions, set a [Gemini API key](https://ai.google.dev/gemini-api/docs/api-key) and choose a model available to your account. Keep credentials in the backend environment and exclude both local environment files from Git.

### 2. Configure the frontend

Create `frontend/.env` with the backend origin.

```dotenv
VITE_API_URL=http://localhost:5000
```

### 3. Load campus information

From the repository root, preview the proposed entries. Check the database name and the source material before applying changes.

```sh
cd backend
node scripts/seedKnowledge.js
node scripts/seedKnowledge.js --apply
```

The [seed script](backend/scripts/seedKnowledge.js) adds university records for courses, accommodation, scholarships and placements. FAQs are stored separately. A fresh database may lack some examples from the live demo.

### 4. Start both services

In the same backend terminal, run the API.

```sh
node server.js
```

In another terminal at the repository root, start Vite.

```sh
cd frontend
npm run dev
```

Check [API health](http://localhost:5000/api/health), then open [student chat](http://localhost:5173/chat). If Vite uses a different port, update `CLIENT_URL` and restart the API.

The [admin login](http://localhost:5173/admin-login) requires an existing authorized admin account. The [password change script](backend/scripts/changeAdminPassword.js) updates an existing account. Seeding university records does not create one.

## API

The following PowerShell example keeps the cookie and conversation ID across two requests. Run it against your local development server.

```powershell
$base = "http://localhost:5000/api"
$first = Invoke-RestMethod -Method Post -Uri "$base/chat" -ContentType "application/json" -SessionVariable student -Body (@{
    message = "BCA fees"
} | ConvertTo-Json)

$next = Invoke-RestMethod -Method Post -Uri "$base/chat" -ContentType "application/json" -WebSession $student -Body (@{
    message = "Aur duration?"
    conversationId = $first.conversationId
} | ConvertTo-Json)

$next | Select-Object title, reply, source, contextUsed, isFollowUp
```

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/chat` | Send a message, optionally continuing a conversation |
| GET | `/api/conversations` | List conversations for the current session |
| GET | `/api/conversations/:id` | Load a conversation and its messages |
| PATCH | `/api/conversations/:conversationId/messages/:messageId/feedback` | Set feedback to `positive`, `negative` or `null` |
| POST | `/api/admin-auth/login` | Start an admin session |
| GET | `/api/analytics/dashboard` | Load admin analytics |
| GET | `/api/query-review/pending` | List questions awaiting review |
| POST | `/api/query-review/:id/convert-to-faq` | Publish a reviewed answer as an FAQ |

## Testing

Run these commands from the repository root.

| Command | What it checks | Recorded result |
| --- | --- | --- |
| `npm test --prefix backend` | Normalization, retrieval, context, mocked Gemini behavior, caching and validation | 80/80 passed |
| `npm run test:evaluate --prefix backend` | Live API responses for a fixed set of questions, including safe fallbacks | 27/27 passed |
| `npm run lint --prefix frontend` | Frontend lint rules | Passed |
| `npm run build --prefix frontend` | Production bundle | Passed |

These results describe development runs. The 27 cases check expected matches and fallback behavior on a populated database. They do not measure accuracy across all student questions. Run the [evaluation](backend/scripts/evaluateChat.js) against a running development API with the relevant FAQs and university entries. Test messages can appear in conversation history and analytics.

## Deployment notes

The [live app](https://campusbot-ai.vercel.app/chat) uses Vercel. For a separate deployment, point the frontend's `/api` rewrite at your own backend and keep it ahead of the React Router fallback. Set the backend's `CLIENT_URL` to the deployed frontend origin and configure production secrets in the hosting environment.

After deployment, start a chat, send a follow-up and refresh the page. If the conversation disappears, check that both requests use the same API origin and that the browser sends the session cookie. Verify admin login and dashboard access separately.


## License

CampusBot is licensed under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Please read our
[Contribution Guidelines](CONTRIBUTING.md).

## Security

For responsible vulnerability disclosure, please refer
to our [Security Policy](SECURITY.md).## License

CampusBot is licensed under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Please read our
[Contribution Guidelines](CONTRIBUTING.md).

## Security

For responsible vulnerability disclosure, please refer
to our [Security Policy](SECURITY.md).
