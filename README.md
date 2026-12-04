# Portfolio

Een portfolio met een React-frontend (Vite, TypeScript, React Router) en een ASP.NET Core Web API op .NET 10. Projecten, blogposts en Identity-gebruikers worden via Entity Framework Core opgeslagen in Azure SQL Database. SQLite wordt alleen gebruikt voor geïsoleerde integratietests en de EF Core InMemory-provider voor servicetests.

Opdracht 4 voegt ASP.NET Core Identity, cookie-authenticatie, de rollen Gast/Editor/Admin en xUnit-integratietests toe. Opdracht 5 vervangt de statische HTML-site door een React-app in `frontend/` die alle projecten en blogposts uit de API haalt en registratie, login en beheer voor Editor en Admin aanbiedt. Opdracht 6 voegt Docker, Docker Compose, Azure Container Apps, Azure SQL Database en een GitHub Actions-pipeline toe.

## Benodigdheden

- .NET 10 SDK
- Node.js 22.12 of nieuwer en npm
- Docker Desktop voor de containeropzet
- Azure CLI (`az login`) voor toegang tot Azure SQL vanaf je eigen machine
- Python 3 en curl voor de hulpscripts en HTTP-voorbeelden

## Installatie

Voer vanuit de hoofdmap uit:

```sh
npm ci
dotnet restore Portfolio.slnx
dotnet tool restore
```

`npm ci` installeert via `postinstall` ook de frontendafhankelijkheden in `frontend/`. Los kan dat met `npm ci --prefix frontend`.

Stel eerst de connection string in zoals hieronder beschreven. Maak daarna de SQL Server-tabellen aan:

```sh
dotnet ef database update --context SqlServerPortfolioDbContext --project backend/Portfolio.Api
```

Voer de SQL Server-migratie uit voordat je de API start. Deze maakt de portfolio- en Identity-tabellen aan. De oude SQLite-database en migraties blijven behouden, maar SQLite-data wordt niet automatisch naar SQL Server gekopieerd.

## Starten

| Commando | Wat start er? |
|---|---|
| `npm run frontend` | React-devserver (Vite) op poort 2000 |
| `npm run backend` | API op poort 2001 |
| `npm run dev` | Beide tegelijk |

Frontend: <http://localhost:2000>. Swagger: <http://localhost:2001/swagger>. Stoppen kan met `Ctrl+C`.

Afzonderlijk starten kan ook, elk in een eigen terminal:

```sh
dotnet run --project backend/Portfolio.Api
```

```sh
cd frontend
npm run dev
```

Start de API vóór of tegelijk met de frontend; zonder API tonen de pagina's een foutmelding met een knop om het opnieuw te proberen.

Het launchprofiel gebruikt Development. Alleen daarin zijn Swagger en het lokale rollencommando beschikbaar. Buiten Development vereisen authenticatiecookies HTTPS. Configureer HTTPS bij hosting; de lokale HTTP-URL is voor ontwikkeling.

## Codestructuur

| Map | Verantwoordelijkheid |
|---|---|
| `frontend/src/api` | Alle `fetch`-aanroepen per resource (`projects`, `blogposts`, `auth`) en de gedeelde client |
| `frontend/src/auth` | Authenticatiestatus van de huidige gebruiker (React context) |
| `frontend/src/components` | Herbruikbare onderdelen zoals layout, formulieren, kaarten en statusmeldingen |
| `frontend/src/pages` | Pagina's per route |
| `frontend/src/hooks` | `useApiData` voor laden met afbreken van verouderde verzoeken |
| `backend/Portfolio.Api/Controllers` | HTTP-verzoeken, toegangscontrole en statuscodes |
| `backend/Portfolio.Api/Services` | CRUD, DTO-mapping en lokale roltoekenning |
| `backend/Portfolio.Api/Data` | IdentityDbContext met portfolio- en gebruikerstabellen |
| `backend/Portfolio.Api/Models` | Project- en Blogpost-entities |
| `backend/Portfolio.Api/DTOs` | Gevalideerde invoer en responsegegevens |
| `backend/Portfolio.Api/Migrations` | Versiebeheer van de databasestructuur |
| `backend/Portfolio.Api.Tests` | xUnit-tests via de echte HTTP-pipeline |

De bestaande CRUD-stroom blijft `Controller → Service → DbContext → SQL Server`. Identity beheert gebruikers, wachtwoordhashes, cookies en rollen. In de frontend roepen pagina's nooit zelf `fetch` aan maar altijd een functie uit `frontend/src/api`.

## Frontend

| Route | Toegang | Inhoud |
|---|---|---|
| `/` en `/contact` | Publiek | Home en contactformulier |
| `/projects`, `/projects/:id` | Publiek | Projectoverzicht en -detail |
| `/blogposts`, `/blogposts/:id` | Publiek | Blogoverzicht en -detail |
| `/register`, `/login` | Publiek | Account aanmaken (rol Gast) en inloggen |
| `/projects/new`, `/projects/:id/edit` | Editor, Admin | Project aanmaken en bewerken |
| `/blogposts/new`, `/blogposts/:id/edit` | Editor, Admin | Blogpost aanmaken en bewerken |
| Elke andere route | Publiek | 404-pagina |

Verwijderen gebeurt vanaf de detailpagina na een bevestigingsstap. Beheerknoppen zijn alleen zichtbaar voor Editor en Admin. Niet-ingelogde bezoekers die een beheerroute openen gaan naar `/login`; een Gast krijgt een melding dat de rechten ontbreken. Dat is alleen gebruiksgemak: de API controleert elke schrijfactie zelf en geeft 401 zonder login en 403 als Gast.

### Communicatie met de backend

De Vite-devserver stuurt alle verzoeken naar `/api` door naar `http://localhost:2001` (zie `frontend/vite.config.ts`). Voor de browser komen frontend en API daardoor van dezelfde origin, zodat het Identity-cookie met `SameSite=Strict` gewoon wordt meegestuurd en CORS niet nodig is. Een ander API-adres kan worden ingesteld met de omgevingsvariabele `VITE_API_PROXY_TARGET`.

Elke aanvraag gebruikt `credentials: 'include'`. Voor POST, PUT en DELETE haalt de client eerst een vers token op bij `GET /api/auth/csrf` en stuurt het mee in de header `X-CSRF-TOKEN`. Foutcodes worden omgezet naar leesbare meldingen: 400 toont de validatiefouten per veld, 401 vraagt om opnieuw in te loggen, 403 meldt ontbrekende rechten en 404 meldt dat het item niet bestaat.

Na het laden van de app vraagt de frontend `GET /api/auth/me` op. Zo blijft de gebruiker na verversen ingelogd zolang het cookie geldig is. Wachtwoorden, tokens en gebruikersgegevens worden niet in `localStorage` of `sessionStorage` bewaard; het HttpOnly-cookie is niet leesbaar voor JavaScript. Bij snel wisselen tussen detailpagina's breekt `useApiData` het vorige verzoek af met een `AbortController` en toont het alleen het antwoord dat bij de huidige route hoort.

### Cookies en CSRF in productie

In productie serveert Nginx de React-build en stuurt het `/api` door naar de backend. Voor de browser zijn frontend en API daardoor één HTTPS-origin:

- Het Identity-cookie en het antiforgery-cookie zijn `HttpOnly`, `SameSite=Strict` en buiten Development altijd `Secure`.
- Nginx geeft `X-Forwarded-Proto` door. De backend leest dat met `UseForwardedHeaders`, zodat ASP.NET Core weet dat de oorspronkelijke aanvraag HTTPS was.
- CSRF-bescherming met `X-CSRF-TOKEN` is ongewijzigd; CORS is niet nodig.
- Nginx stuurt onbekende routes naar `index.html`, zodat React Router ook werkt bij het rechtstreeks openen of verversen van bijvoorbeeld `/projects/1`.

## Database en migraties

De API gebruikt `ConnectionStrings:PortfolioDatabase` met de bestaande EF Core SQL Server-provider. De productiedatabase is Azure SQL Database `portfolio` op server `sql-portfolio-sc-b9bd5c.database.windows.net` (gratis serverless aanbod, pauzeert automatisch). De server accepteert alleen Microsoft Entra ID-authenticatie; er bestaat geen SQL-wachtwoord:

- De backend-container logt in met zijn managed identity (`Authentication=Active Directory Managed Identity`).
- Lokaal log je in met je eigen Azure-account via `az login` (`Authentication=Active Directory Default`). Je IP-adres moet dan in de firewall van de SQL-server staan.

`appsettings.json` bevat de Azure SQL-connection string zonder geheimen. Wil je een andere database gebruiken, bewaar die connection string dan in .NET User Secrets; die gaan in Development voor. Vanuit de hoofdmap kun je hem verborgen invoeren:

```sh
python3 -c "
import getpass
import json
import subprocess
connection = getpass.getpass('Volledige SQL Server connection string: ')
subprocess.run(['dotnet', 'user-secrets', 'set', '--project', 'backend/Portfolio.Api'], input=json.dumps({'ConnectionStrings:PortfolioDatabase': connection}), text=True, check=True)
"
```

Wil je lokaal een eigen SQL Server gebruiken, bijvoorbeeld SQL Server Developer Edition of een SQL Server-container, sla dan op dezelfde manier een connection string op zoals `Server=localhost,1433;Database=Portfolio;User Id=sa;Password=...;TrustServerCertificate=True` en voer daarna de migratie uit. De code hoeft daarvoor niet te veranderen.

User Secrets worden in Development geladen en staan buiten de repository. In containers wordt de connection string ingesteld als omgevingsvariabele `ConnectionStrings__PortfolioDatabase`; in Azure Container Apps als secret. Zet geen wachtwoorden in Git. Een eventueel lokaal aanwezige `DefaultConnection` wordt niet gebruikt.

Na een datamodelwijziging:

```sh
dotnet ef migrations add NaamVanDeWijziging --context SqlServerPortfolioDbContext --output-dir Migrations/SqlServer --project backend/Portfolio.Api
dotnet ef database update --context SqlServerPortfolioDbContext --project backend/Portfolio.Api
```

SQL Server heeft een eigen context en migratiereeks in `Migrations/SqlServer`. De bestaande SQLite-migraties blijven beschikbaar voor de tests. Controleer migraties voordat je ze toepast. Lokaal past de API ze niet automatisch toe. Met `Database__ApplyMigrationsOnStartup=true`, zoals in Docker Compose en Azure, voert de backend bij het opstarten `Database.MigrateAsync()` uit. Alleen ontbrekende migraties worden toegepast; bestaande gegevens blijven behouden. De rollen Gast, Editor en Admin worden bij het opstarten aangemaakt als ze ontbreken. Er zijn geen standaardaccounts of standaardwachtwoorden.

## Registreren en inloggen

Onderstaande voorbeelden zijn voor bash/zsh, vanuit de hoofdmap, met een draaiende API. Ze bewaren cookies en ingevoerde gegevens tijdelijk buiten de repository. Het wachtwoord wordt verborgen ingevoerd en komt niet in de shellgeschiedenis terecht.

```sh
API_URL=http://localhost:2001
AUTH_DIR=$(mktemp -d)
export AUTH_DIR
trap 'rm -rf "$AUTH_DIR"' EXIT
python3 -c "
import getpass
import json
import os
from pathlib import Path
email = input('E-mailadres: ')
password = getpass.getpass('Wachtwoord: ')
path = Path(os.environ['AUTH_DIR']) / 'credentials.json'
path.write_text(json.dumps({'email': email, 'password': password}))
path.chmod(0o600)
"
refresh_csrf() {
  CSRF_TOKEN=$(curl --fail --silent --show-error -b "$AUTH_DIR/cookies" -c "$AUTH_DIR/cookies" "$API_URL/api/auth/csrf" | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')
}
refresh_csrf
curl -i -b "$AUTH_DIR/cookies" -c "$AUTH_DIR/cookies" \
  -H 'Content-Type: application/json' -H "X-CSRF-TOKEN: $CSRF_TOKEN" \
  --data-binary "@$AUTH_DIR/credentials.json" "$API_URL/api/auth/register"
```

Registratie retourneert **201** met e-mailadres en de rol Gast. Je bent daarna nog niet ingelogd. Het wachtwoord moet minimaal tien tekens bevatten, inclusief een hoofdletter, kleine letter, cijfer en speciaal teken. E-mailadressen zijn uniek; ongeldige registratie retourneert **400**. Rollen uit registratie-invoer worden niet overgenomen.

Log vervolgens in met dezelfde gegevens:

```sh
curl -i -b "$AUTH_DIR/cookies" -c "$AUTH_DIR/cookies" \
  -H 'Content-Type: application/json' -H "X-CSRF-TOKEN: $CSRF_TOKEN" \
  --data-binary "@$AUTH_DIR/credentials.json" "$API_URL/api/auth/login"
refresh_csrf
curl -i -b "$AUTH_DIR/cookies" "$API_URL/api/auth/me"
```

Login retourneert **200** en een HttpOnly-cookie met SameSite=Strict. Onjuiste gegevens geven **401**. Na vijf mislukte wachtwoordpogingen wordt het account standaard vijf minuten geblokkeerd. `GET /api/auth/me` geeft e-mailadres en rollen terug.

POST, PUT en DELETE vereisen een `X-CSRF-TOKEN`-header met het token van `GET /api/auth/csrf` en de bijbehorende cookie. Haal na login opnieuw een token op: tokens zijn aan de huidige identiteit gekoppeld. Ontbrekende of ongeldige tokens geven **400** wanneer de gebruiker toegang tot de actie heeft. Autorisatie blijft eerder plaatsvinden: schrijfverzoeken zonder login geven **401**, als Gast **403**.

## Lokaal rollen toekennen

Er zijn geen standaardaccounts. Maak testaccounts zo aan:

1. Registreer drie accounts via <http://localhost:2000/register> (of de curl-voorbeelden hierboven). Elk nieuw account krijgt automatisch de rol Gast.
2. Laat één account Gast en geef de andere twee de rol Editor en Admin met de commando's hieronder.
3. Log daarna opnieuw in.

Registreer eerst een gebruiker. Voer vervolgens in een tweede terminal uit met diens e-mailadres:

```sh
dotnet run --project backend/Portfolio.Api -- assign-role gebruiker@example.com Editor
dotnet run --project backend/Portfolio.Api -- assign-role gebruiker@example.com Admin
```

Elk commando vervangt de huidige rol; de gebruiker heeft steeds precies één rol. Terugzetten kan met `Gast`. Het commando is herhaalbaar, vereist Development, weigert onbekende rollen of gebruikers en start geen webserver. Gebruik dezelfde databaseconfiguratie als de API.

Een rolwijziging trekt bestaande authenticatiecookies in. Log opnieuw in en haal een nieuw CSRF-token op. Gebruik hiervoor de logincommando's hierboven, voorafgegaan door `refresh_csrf`. Er is geen publiek endpoint waarmee gebruikers zichzelf een hogere rol kunnen geven.

## Gegevens wijzigen en uitloggen

Als Editor of Admin, na opnieuw inloggen en `refresh_csrf`:

```sh
curl -i -b "$AUTH_DIR/cookies" \
  -H 'Content-Type: application/json' -H "X-CSRF-TOKEN: $CSRF_TOKEN" \
  --data '{"title":"Mijn project","description":"Portfolio API","category":"Web","technologies":["C#","SQLite"]}' \
  "$API_URL/api/projects"
```

Gebruik voor PUT dezelfde velden en de URL `/api/projects/{id}`. Blogposts gebruiken `title`, `category`, `summary`, `content` en `publicationDate`. Swagger toont de DTO-schema's en haalt bij iedere schrijfactie automatisch een nieuw CSRF-token op. Het token en de bijbehorende cookies worden meegestuurd, ook na login of logout. Vul bij registratie en login alleen `email` en `password` in en klik op Execute; handmatig een token kopiëren is niet nodig. Gebruik een wachtwoord dat aan de bovenstaande eisen voldoet. Voor curl blijven de expliciete cookie- en CSRF-headers uit de voorbeelden nodig.

Uitloggen:

```sh
curl -i -X POST -b "$AUTH_DIR/cookies" -c "$AUTH_DIR/cookies" \
  -H "X-CSRF-TOKEN: $CSRF_TOKEN" "$API_URL/api/auth/logout"
rm -rf "$AUTH_DIR"
```

## Routes en toegangsrechten

Onderstaande matrix geldt zowel voor `/api/projects` als `/api/blogposts`:

| Route | Niet ingelogd | Gast | Editor | Admin |
|---|---|---|---|---|
| `GET /api/{resource}` | 200 | 200 | 200 | 200 |
| `GET /api/{resource}/{id}` | 200/404 | 200/404 | 200/404 | 200/404 |
| `POST /api/{resource}` | 401 | 403 | 201/400 | 201/400 |
| `PUT /api/{resource}/{id}` | 401 | 403 | 204/400/404 | 204/400/404 |
| `DELETE /api/{resource}/{id}` | 401 | 403 | 204/400/404 | 204/400/404 |

Schrijfacties vereisen geldige invoer en een geldig CSRF-token. Een niet-bestaand ID geeft bij geldige, toegestane verzoeken 404. Een POST-response bevat het gemaakte item en de Location-header; PUT en DELETE geven 204 zonder responsebody.

| Authenticatieroute | Toegang | Resultaat |
|---|---|---|
| `GET /api/auth/csrf` | Publiek | 200, token en antiforgery-cookie |
| `POST /api/auth/register` | Publiek, CSRF vereist | 201 of 400 |
| `POST /api/auth/login` | Publiek, CSRF vereist | 200, 400 of 401 |
| `GET /api/auth/me` | Ingelogd | 200 of 401 |
| `POST /api/auth/logout` | Ingelogd, CSRF vereist | 204, 400 of 401 |

De React-frontend praat tijdens ontwikkeling via de Vite-proxy met de API en heeft CORS daarom niet nodig. CORS staat de origins `https://nazihtoureportfolio.netlify.app`, `http://localhost:2000` en `http://127.0.0.1:2000` toe, met alle methoden en headers, inclusief preflight-verzoeken. Andere origins krijgen geen CORS-toestemming. CORS is een browserbeperking en blokkeert geen rechtstreekse API-clients. Autorisatie en CSRF-controles blijven gelden. Er wordt geen `Access-Control-Allow-Credentials` teruggestuurd. Cross-origin cookie-login is niet ingeschakeld; zie de paragraaf over online publicatie.

## Tests uitvoeren

```sh
dotnet build Portfolio.slnx
dotnet test Portfolio.slnx
```

De 35 xUnit-testgevallen gebruiken per test een eigen in-memory SQLite-database met de echte migraties. Ze wijzigen geen lokale portfoliodatabase. De HTTP-tests gebruiken WebApplicationFactory, echte Identity-gebruikers en cookies; authenticatie wordt niet nagebootst.

Getest worden:

- CRUD voor beide resources als Editor en Admin, response-inhoud en databasewijzigingen.
- Publieke GET-routes, 401 zonder login en 403 als Gast, zonder ongewenste datamutaties.
- Ongeldige invoer, project-URL's, null-technologielijsten en ontbrekende IDs.
- Registratie, unieke e-mailadressen, wachtwoordhashing en automatische Gast-toekenning.
- Login, cookie-eigenschappen, logout, mislukte login en accountblokkering.
- CSRF-bescherming, herhaalbare roltoekenning en intrekking van sessies bij rolwijzigingen.
- Behoud van bestaande SQLite-portfolio-inhoud bij de Identity-migratie.
- CORS voor de portfolio-origin, beide lokale frontendadressen en geweigerde andere origins, inclusief preflight-verzoeken en behoud van autorisatie.

## Frontendbuild en lint

```sh
npm run build
npm run lint
```

`npm run build` voert eerst de TypeScript-typecheck uit en bouwt daarna de productieversie in `frontend/dist`. `npm run lint` controleert de frontendcode met oxlint. Beide commando's werken ook vanuit `frontend/`.

## Docker Compose

`docker-compose.yml` start drie services:

| Service | Image | Rol |
|---|---|---|
| `mssql` | `mcr.microsoft.com/mssql/server:2022-latest` | SQL Server met named volume `mssql-data` |
| `backend` | `backend/Dockerfile` | ASP.NET Core API op poort 8080, past migraties toe bij het opstarten |
| `frontend` | `frontend/Dockerfile` | Nginx met de React-productiebuild en een reverse proxy voor `/api` |

Kopieer eerst `.env.example` naar `.env` en vul een sterk SA-wachtwoord in (minimaal 8 tekens, hoofdletter, kleine letter, cijfer en symbool). `.env` staat in `.gitignore`.

```sh
cp .env.example .env
docker compose up -d --build
```

Open daarna <http://localhost:8080>. Gegevens staan in het volume `mssql-data` en blijven behouden bij `docker compose down` en bij het opnieuw bouwen of vervangen van containers. Alleen `docker compose down -v` verwijdert het volume. Het testproject zit niet in de backend-image: de Dockerfile kopieert alleen `Portfolio.Api`.

## Deployment naar Azure

Alle resources staan in resourcegroep `rg-portfolio`:

| Resource | Naam | Doel |
|---|---|---|
| Container Registry | `acrportfolio` | Images `portfolio-backend` en `portfolio-frontend` |
| Container Apps Environment | `cae-portfolio` | Gedeelde omgeving voor beide apps |
| Container App | `frontend` | Publiek via HTTPS, Nginx met React en proxy naar de backend |
| Container App | `backend` | Alleen intern bereikbaar binnen de environment |
| Azure SQL | `sql-portfolio-sc-b9bd5c` / `portfolio` | Database, gratis serverless aanbod |
| Managed identity | `id-portfolio-github` | Wachtwoordloze toegang voor GitHub Actions |

De backend heeft een system-assigned managed identity met lees-, schrijf- en DDL-rechten op de database. Beide apps halen images op met de managed identity van de environment. Beide apps schalen naar 0 replica's zonder verkeer om kosten te besparen; de eerste aanvraag na een rustige periode duurt daardoor enkele seconden langer.

De backend krijgt deze omgevingsvariabelen:

| Variabele | Waarde |
|---|---|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `Database__ApplyMigrationsOnStartup` | `true` |
| `ConnectionStrings__PortfolioDatabase` | Container App-secret met de Azure SQL-connection string (managed identity, geen wachtwoord) |

De frontend krijgt `BACKEND_URL=http://backend`, het interne adres van de backend binnen de environment.

### Rollen toekennen in Azure

Registreer een account via de website; dat krijgt de rol Gast. Geef het daarna lokaal een andere rol, met je eigen Azure-login tegen dezelfde database:

```sh
dotnet run --project backend/Portfolio.Api -- assign-role gebruiker@example.com Editor
```

## CI/CD

`.github/workflows/deploy.yml` draait bij elke push en pull request naar `main`:

1. **Checks:** `dotnet test`, `npm ci`, `npm run lint` en `npm run build`.
2. **Deploy:** alleen bij een push naar `main` en alleen als de checks slagen. De workflow logt wachtwoordloos in bij Azure (OpenID Connect met `id-portfolio-github`), bouwt en pusht beide images met de commit-SHA als tag en werkt daarna de Container Apps `backend` en `frontend` bij.

Faalt een test, lint of build, dan wordt er niets gebouwd of gedeployd. Bij elke deployment draait de backend alleen nieuwe migraties, zodat bestaande gegevens behouden blijven.

De workflow gebruikt de repository-secrets `AZURE_CLIENT_ID`, `AZURE_TENANT_ID` en `AZURE_SUBSCRIPTION_ID`. Dat zijn ID's, geen wachtwoorden; de federated credential vertrouwt alleen workflows van de branch `main` van deze repository.
