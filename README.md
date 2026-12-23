# REBOOT Play — Inventari amb assistent IA (v0.3)

Aplicació web per a la gestió d'inventari local d'equips informàtics desenvolupada per al client **Play (Casal de Joves)** dins de la iniciativa **REBOOT**. El projecte està creat amb **React + Vite** i desa les dades al navegador amb **`localStorage`**, sense cap base de dades externa. Des de la v0.3 inclou un assistent d'IA que suggereix què fer amb cada equip. **La IA només suggereix: la decisió final la pren un tècnic.**

---

## 🚀 Característiques principals

- **Suggeriment IA (v0.3):**
  - A la fitxa de vida, l'assistent suggereix *Reutilitzar*, *Reparar*, *Aprofitar peces*, *Reciclar* o *Cal revisar-ho*, amb un motiu i el proveïdor que ha respost.
  - Només envia dades tècniques de l'equip (ID, tipus i proves del banc). Mai dades personals.
  - **Mode manual:** si la connexió falla, l'app prepara el prompt per enganxar-lo a Gemini o Copilot.
- **Decisió humana i registre (v0.3):**
  - El tècnic accepta el suggeriment o el canvia, indicant-ne el motiu.
  - Cada decisió queda al **Registre de decisions**, que es pot descarregar com a `registre_ia.json`.
- **Fitxa de vida amb les proves del banc:**
  - Mostra les proves de cada equip (`src/data/proves.json`), de la més nova a la més antiga, i el botó *«Aplica el resultat»*.
- **Dades inicials d'exemple (hardcoded):**
  - Els deu casos de prova de l'assistent, de `T-01` a `T-10`.
  - Incorpora d'origen els equips inicials especificats pel projecte:
    - `RB-A` | *Portàtil* | *En prova*
    - `RB-B` | *Portàtil* | *Apte*
    - `RB-C` | *Portàtil* | *Diagnosi*
- **Formulari de registre amb ID automàtic:**
  - Generació automàtica i correlativa de nous identificadors (`RB-001`, `RB-002`, `RB-003`...).
  - Selecció del tipus d'equip a partir d'un catàleg predefinit (*Portàtil*, *Ordinador de sobretaula*, *Servidor*, *Tauleta*, *Mòbil*, *Monitor*).
  - Estat inicial automàticament assignat a **«En prova»**.
- **Validació de dades integrada:**
  - Control de camps obligatoris amb missatge d'alerta en català: *«Si us plau, selecciona un tipus d'equip.»* si s'intenta desar sense triar categoria.
- **Selector d'estat interactiu en temps real:**
  - Cada equip disposa d'un menú desplegable (`<select>`) directe per alternar l'estat entre **«En prova»**, **«Apte»** i **«Diagnosi»**.
- **Comptadors i telemetria en viu (Live Telemetry):**
  - Mètriques reactives superiors que es recalculen a l'instant en afegir equips o modificar estats:
    - *Total Nodes* (100% de la flota)
    - *Aptes per a joc* (còmput i percentatge)
    - *En prova / Lab* (benchmarking i burn-in)
    - *En revisió* (diagnosi tècnica)
- **Cerca i filtratge ràpid:**
  - Barra de cerca en viu per identificador o model (amb distintiu de drecera `⌘K`).
  - Xips de filtrat ràpid per estat (*Tots els estats*, *Apte*, *En prova*, *Diagnosi*).
- **Selector de vista dual (Targetes / Taula):**
  - Permet commutar entre la vista de targetes riques amb fitxa tècnica de components (CPU, GPU, RAM, disc) i la vista tradicional de taula resumida.
- **Disseny visual Stitch (Dark / Neon-Lime):**
  - Interfície d'estil ciberpunk adaptada de Stitch amb fons fosc carbó, accents verd neó llima (`#ccff00` / `#c5f400`) i tons liles per a estats de laboratori.
  - Tipografies combinades: `Press Start 2P` (pixel-art per a la capçalera), `Space Grotesk`, `JetBrains Mono` i `Geist`.
  - Logotip corporatiu integrat amb iconografia SVG en línia i insígnia *CASAL DE JOVES*.
- **Persistència local:**
  - Tota l'activitat (altes, modificacions i estats) es sincronitza automàticament amb la clau `reeboot_inventory_devices` de `localStorage`, preservant les dades en recarregar la pàgina (`F5`).
  - El registre de decisions de la IA es desa amb la clau `reboot-ai-log`.
- **Interfície 100% en català:**
  - Tots els textos, missatges de confirmació, alertes i etiquetes estan redactats íntegrament en català.

---

## 🛠️ Pila tecnològica (Tech Stack)

- **Framework / Llibreria UI:** [React](https://react.dev/) (v19)
- **Eina de construcció i empaquetament:** [Vite](https://vite.dev/) (v8)
- **Llenguatge:** JavaScript (ES Modules, JSX)
- **Estils i Maquetació:** [Tailwind CSS](https://tailwindcss.com/) (motor JIT via CDN amb tokens Stitch personalitzats) + CSS natiu
- **Fonts i Icones:** Google Fonts (`Geist`, `JetBrains Mono`, `Space Grotesk`, `Press Start 2P`) i Material Symbols Outlined
- **Persistència de dades:** Web Storage API (`localStorage`)
- **IA:** [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) en local, amb Google AI Studio, Groq i OpenRouter

---

## 💻 Instruccions d'instal·lació i execució

### Requisits previs
Assegura't de tenir instal·lat [Node.js](https://nodejs.org/) (versió 20.19 o superior de la branca 20, o 22.12 o superior) i el gestor de paquets `npm`.

### 1. Clonar o accedir a la carpeta del repositori
```bash
cd c:\reeboot-study
```

### 2. Instal·lar les dependències
Executa la comanda següent per descarregar els paquets necessaris de `node_modules`:
```bash
npm install
```

### 3. Iniciar el servidor de desenvolupament
Inicia el servidor local amb recàrrega ràpida en calent (HMR):
```bash
npm run dev
```

Un cop engegat, obre el teu navegador i accedeix a la URL indicada (per defecte: [http://localhost:5173](http://localhost:5173)).

### 4. Connectar l'assistent d'IA (opcional)
Sense aquest pas, l'app funciona igual i l'assistent es pot fer servir en mode manual.

```text
App REBOOT → proxy de Vite (/ia) → FreeLLMAPI (port 3001) → Google AI Studio · Groq · OpenRouter
```

1. Instal·la i engega [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) amb Node.js 20.18 o superior, però inferior a 25.
2. Al seu tauler ([http://localhost:3001](http://localhost:3001)), afegeix les claus dels proveïdors i copia la clau unificada.
3. Crea un fitxer `.env` a l'arrel d'aquest projecte:
   ```text
   FREELLMAPI_KEY=la-teva-clau-unificada
   ```
4. Reinicia `npm run dev`.

> ⚠️ El fitxer `.env` és al `.gitignore` i no s'ha de pujar mai. La clau l'afegeix el proxy de Vite i no arriba al navegador. La connexió funciona amb `npm run dev`, no amb la versió compilada.

### Altres ordres disponibles
- **Compilació per a producció:**
  ```bash
  npm run build
  ```
  Genera la versió optimitzada del lloc web a la carpeta `dist/`.
- **Previsualització del build:**
  ```bash
  npm run preview
  ```
- **Revisió de linter (ESLint):**
  ```bash
  npm run lint
  ```

---

## 📁 Estructura del projecte

```text
reeboot-study/
├── public/                       # Recursos estàtics públics (favicons, icones SVG)
│   ├── favicon.svg
│   └── icons.svg
├── src/                          # Codi font de l'aplicació React
│   ├── assets/                   # Imatges i logotips de suport
│   ├── components/               # Components visuals de la interfície
│   │   ├── AiSuggestion.jsx      # Secció «Suggeriment IA» i decisió del tècnic
│   │   ├── DecisionLog.jsx       # Registre de decisions i descàrrega del JSON
│   │   ├── FitxaDeVida.jsx       # Fitxa de vida amb les proves de cada equip
│   │   ├── Inventory.jsx         # Component principal de la pantalla d'Inventari
│   │   └── Inventory.css         # Estils addicionals per al component
│   ├── data/                     # Dades estàtiques i catàlegs de referència
│   │   ├── devices.js            # Llista inicial d'equips, tipus i estats
│   │   └── proves.json           # Proves del banc (casos T-01 a T-09)
│   ├── utils/
│   │   └── aiSuggestion.js       # Prompt, petició a la IA i lectura de la resposta
│   ├── App.css                   # Estils globals del contenidor de l'aplicació
│   ├── App.jsx                   # Component arrel que renderitza la vista principal
│   ├── index.css                 # Estils base i configuració de pantalla completa
│   └── main.jsx                  # Punt d'entrada de React i muntatge al DOM
├── index.html                    # Plantilla HTML amb càrrega de fonts i Tailwind Stitch
├── package.json                  # Scripts de l'aplicació i dependències del projecte
├── vite.config.js                # Configuració de Vite i proxy /ia cap a FreeLLMAPI
└── README.md                     # Documentació tècnica del projecte
```

---

## 📋 Llicència i context educatiu

Aquest projecte s'emmarca en les activitats pràctiques d'aprenentatge del projecte **REBOOT Play** per al **Casal de Joves**, promovent la reutilització circular d'equips informàtics per a entorns lúdics i comunitaris lliures d'obsolescència.
