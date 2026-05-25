Korte beschrijving
------------------
Deze repository bevat een Expo React Native app (mobile) waarmee gebruikers lokalen kunnen zoeken, de details en schedule van een room kunnen bekijken en issues (reports) kunnen aanmaken voor campusbeheer. De backend wordt tijdens development gesimuleerd met `json-server` en de data staat in `db.json`.

Technologieën
- Expo (React Native)
- React
- TypeScript
- json-server (mock backend)
- Jest + @testing-library/react-native (unit/integration tests)

Voorwaarden
- macOS (in deze README zijn de CLI-commando's afgestemd op macOS/zsh)
- Node.js en npm of yarn

Installatie & starten (development)
---------------------------------
1) Clone de repository en ga naar de projectmap:

```bash
cd /path/to/Examenopdracht_Webexpert2_BenVaes
```

2) Installeer dependencies:

```bash
npm install
```

3) Start de mock backend (json-server) die `db.json` serveert op port 3000:

```bash
npx json-server db.json
```

4) Start de app (Expo):

```bash
npx expo start
```

5) Open de app op een simulator of fysiek device via de Expo UI (Android / iOS / web).

Opmerkingen
- Het project gebruikt `BASE_URL` hardcoded in `app/api/api.ts` (standaard: `http://localhost:3000`). Pas deze waarde aan indien je backend op een ander adres draait (bijv. device IP bij testen op fysiek device).

API (endpoints & data types)
--------------------------------
De API is een json-server mock en exposeert resources die overeenkomen met `db.json`.
BASE_URL: `http://localhost:3000` (zie `app/api/api.ts`).

Endpoints
- GET /rooms
  - Beschrijving: Haal alle rooms op.
  - Response: Array van Room objects.

- GET /rooms/:id
  - Beschrijving: Haal één room op op basis van `id`.
  - Response: Room object.

- GET /schedule?roomId=ROOM_ID
  - Beschrijving: Haal schedule items voor een specifieke room.
  - Response: Array van Schedule objects.

- GET /reports
  - Beschrijving: Haal alle reports op.
  - Response: Array van Report objects.

- POST /reports
  - Beschrijving: Maak een nieuw report aan.
  - Request body (example):

```json
{
  "roomId": "A101",
  "userId": "1",
  "type": "Technisch",
  "description": "Beamer werkt niet",
  "status": "Open",
  "createdAt": "2026-05-25"
}
```

  - Response: het aangemaakte Report object met `id`.

- PATCH /reports/:id
  - Beschrijving: Update velden van een report (bv. `status`).
  - Request body (example): { "status": "In Behandeling" }

- GET /users
  - Beschrijving: Haal alle gebruikers op (mock data in `db.json`).

Data types (kort overzicht)
- Room: { id: string, name: string, floor: number, capacity: number, type: string, building: string }
- Schedule: { id: string, roomId: string, course: string, teacher: string, start: string, end: string, day: string }
- Report: { id?: string, roomId: string, userId: string, type: string, description: string, status: string, createdAt: string }
- User: { id: string, name: string, email: string, password: string, role: string }

Architectuur overzicht
----------------------
De mobiele app volgt een component- en provider-georiënteerde architectuur met navigators in `App.js`.

- Entrypoint: `App.js`
  - Regelt navigatie: Bottom Tabs, Drawer en verschillende Stack navigators.
  - Lazy-load van zwaardere screens (`ScanScreen`, `RoomDetailScreen`, `ReportOverviewScreen`) voor performance.

- Providers
  - `app/providers/AuthContext.tsx` — beheert user session / auth state.
  - `app/providers/ToastContext.tsx` — global toast notifications.

- Screens
  - `app/screens/HomeScreen.tsx`
  - `app/screens/LoginScreen.tsx`
  - `app/screens/RoomListScreen.tsx`
  - `app/screens/RoomDetailScreen.tsx`
  - `app/screens/ReportFormScreen.tsx`
  - `app/screens/ReportOverviewScreen.tsx`
  - `app/screens/ScanScreen.tsx` (QR scanner)
  - `app/screens/ProfielScreen.tsx`, `SettingsScreen.tsx`

- Components
  - `app/components/FormInput.tsx`, `LoadingSpinner.tsx`, `OfflineBanner.tsx`, `ToastNotification.tsx`

- Utils
  - `app/utils/*` bevat cache, network helpers, error handling, validation.

Dataflow
- UI components call functions in `app/api/api.ts` (fetch wrappers) that talk to the mock backend.
- AuthProvider exposes `currentUser` and `isLoading` to gate access to main navigation.

Geïmplementeerde features
-------------------------
- User authentication flow (mocked against users in `db.json`) — login via `LoginScreen`.
- Room listing (`RoomListScreen`) — toont rooms uit GET /rooms.
- Room detail (`RoomDetailScreen`) — toont room details en schedule via GET /rooms/:id en GET /schedule?roomId=.
- Report creation (`ReportFormScreen`) — POST /reports.
- Reports overzicht per user (`ReportOverviewScreen`) — GET /reports.
- Basic offline/caching utilities (in `app/utils/cache.ts` / `cachedApi.ts`).
- Global toast notifications and loading spinner.

Known limitations & belangrijke opmerkingen
---------------------------------------
- QR scanner: De `ScanScreen` (QR scanning) is aanwezig maar NIET getest met echte QR-codes omdat er geen sample QR-codes zijn.

- Hardcoded BASE_URL: `app/api/api.ts` gebruikt `http://localhost:3000`. Wanneer je test op een fysiek device, vervang dit met je machine's LAN IP (bijv. `http://192.168.1.100:3000`).

- Plaintext wachtwoorden: `db.json` bevat plaintext passwords (mock data). Gebruik dit enkel voor development; migreer naar secure auth and password hashing voor productie.

- Mock backend: `json-server` is een mock; sommige real-world behaviors (auth tokens, validation, file upload, concurrency) worden niet gesimuleerd.

Verbeteringsvoorstellen (concrete stappen)
----------------------------------------
1) QR scanner testen en verbeteren
   - Genereer test QR-codes die de app verwacht (bijv. room id or room URL). Gebruik een online QR generator of `qrencode` CLI.
   - Test op een fysiek device (Expo Go) omdat simulator camera ondersteuning beperkt kan zijn.
   - Automatiseer tests: bouw E2E-tests (Detox of Appium) die QR-scan flow mocken of gebruiken met pre-recorded camera input / virtual camera feed.

2) Configuratie
   - Maak `BASE_URL` configureerbaar via environment variables / config file (e.g. using `app.config.js` or a small config module) en support different environments (development/staging/production).

3) Secure auth
   - Verplaats naar echte auth met hashed passwords and token-based auth (JWT / OAuth).

4) Testing & CI
   - Voeg CI (GitHub Actions) met `npm test` and coverage report upload.

5) Backend
   - Vervang `json-server` door een echte backend (Node/Express, Firebase, etc.) met validation, auth en persisted storage.

Teststrategie
-------------
Unit & integration tests
- Test framework: Jest met `jest-expo` en `@testing-library/react-native`.
- Run tests:

```bash
npm test
```

- Tests aanwezig in: `__tests__/*` en onder `app/*/__tests__`.


End-to-end tests (aanbevolen)
- Voor E2E: gebruik Detox (voor native) of Appium. E2E scenarios to add:
  - Login flow
  - Create report
  - QR-scan flow (of mock camera input)

Manual QR-scan test stappen (zonder sample images)
1) Kies wat je wilt encoderen in de QR (bijv. een room id zoals `A101` of een URL `findit://room/A101`).
2) Genereer een QR-code met een online generator of met CLI (bijv. `brew install qrencode` en dan `qrencode -o roomA101.png "A101"`).
3) Open de image op een tweede device/screen en scan met de app op je test device of gebruik the simulator camera passthrough features.

Deployment notes
----------------
- Dit project is momenteel gericht op development. Voor productie:
  - Zorg voor een echte backend met secure auth.
  - Verwijder of vervang plaintext credentials in `db.json`.
  - Configureer build pipelines (EAS, App Store / Play Store) en CI.

Where to look in the codebase
-----------------------------
- Main entry: `App.js`
- API wrappers: `app/api/api.ts`
- Mock data: `db.json`
- Providers: `app/providers/AuthContext.tsx`, `app/providers/ToastContext.tsx`
- Screens: `app/screens/*.tsx`
- Components: `app/components/*.tsx`
- Utils: `app/utils/*.ts`

