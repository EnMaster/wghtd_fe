# WGHTD_FE - Frontend Application

Frontend React per l'applicazione di tracciamento del peso corporeo.

## 📋 Requisiti

- Node.js >= 18
- npm o yarn
- Backend WGHTD_BE in esecuzione

## 🚀 Installazione

### 1. Clona il repository

```bash
git clone <repository-url>
cd wghtd_fe
```

### 2. Installa le dipendenze

```bash
npm install
```

### 3. Configura l'API endpoint

Modifica il file `src/lib/api.js` se il backend non è su `http://127.0.0.1:8000`:

```javascript
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', // Cambia se necessario
  // ...
});
```

### 4. Avvia il server di sviluppo

```bash
npm run dev
```

L'applicazione sarà disponibile su `http://localhost:5173`

## 🏗️ Build per Produzione

```bash
# Crea build ottimizzata
npm run build

# Preview della build
npm run preview
```

## 🎨 Stack Tecnologico

- **Framework:** React 18
- **Build Tool:** Vite
- **Routing:** React Router v6
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **Charts:** Recharts
- **HTTP Client:** Axios
- **Icons:** Lucide React

## 📱 Funzionalità

### Autenticazione
- ✅ Registrazione utente
- ✅ Login con token JWT
- ✅ Logout
- ✅ Protezione route private

### Dashboard
- ✅ Panoramica statistiche (peso attuale, variazione, totale misurazioni)
- ✅ Grafici andamento peso
- ✅ Filtri periodo (settimana, mese, anno, custom range)
- ✅ Cards sempre visibili anche senza dati

### Misurazioni
- ✅ Inserimento nuova misurazione
- ✅ Lista misurazioni con tabella
- ✅ Eliminazione misurazione
- ✅ Selezione bilancia utilizzata
- ✅ Flag "a stomaco vuoto"

### Bilance
- ✅ Inserimento nuova bilancia
- ✅ Lista bilance condivise
- ✅ Eliminazione bilancia (solo creatore)
- ✅ Informazioni creatore

## 🗂️ Struttura Progetto

```
wghtd_fe/
├── src/
│   ├── components/
│   │   ├── ui/              # Componenti shadcn/ui
│   │   └── Layout/
│   │       ├── Sidebar.jsx
│   │       └── DashboardLayout.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Misurazioni.jsx
│   │   └── Bilance.jsx
│   ├── lib/
│   │   ├── api.js           # Configurazione Axios
│   │   └── utils.js         # Utilities
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/
├── package.json
├── vite.config.js
├── tailwind.config.js
├── components.json          # Config shadcn/ui
└── jsconfig.json
```

## 🎯 Route

| Route | Componente | Descrizione | Autenticazione |
|-------|-----------|-------------|----------------|
| `/` | Redirect | Redirect a login o dashboard | - |
| `/login` | Login | Pagina di login | No |
| `/register` | Register | Pagina di registrazione | No |
| `/dashboard` | Dashboard | Panoramica e statistiche | Sì |
| `/misurazioni` | Misurazioni | Gestione misurazioni | Sì |
| `/bilance` | Bilance | Gestione bilance | Sì |

## 🔐 Autenticazione

L'app utilizza token Bearer JWT salvati in `localStorage`:
- `token` - Access token per le API
- `user` - Informazioni utente

Gli interceptor Axios gestiscono automaticamente:
- Aggiunta del token alle richieste
- Redirect a `/login` in caso di 401 Unauthorized

## 📊 Grafici Dashboard

### Filtri Periodo
- **Questa settimana** - Ultimi 7 giorni
- **Questo mese** - Mese corrente
- **Questo anno** - Anno corrente
- **Tutto** - Tutte le misurazioni
- **Range personalizzato** - Selezione date custom

### Statistiche Cards
1. **Peso Attuale** - Ultima misurazione registrata
2. **Variazione** - Differenza tra peso attuale e primo peso
3. **Misurazioni** - Totale misurazioni registrate
4. **A Stomaco Vuoto** - Percentuale misurazioni a digiuno

### Grafico Lineare
- Visualizza l'andamento del peso nel tempo
- Responsive e interattivo
- Tooltip con dettagli

## 🎨 Temi e Styling

L'app usa Tailwind CSS con variabili CSS per temi:
- Supporto dark mode (configurabile)
- Palette colori personalizzabile in `src/index.css`
- Componenti shadcn/ui con stile "New York"

## 🛠️ Comandi Disponibili

```bash
# Sviluppo
npm run dev

# Build
npm run build

# Preview build
npm run preview

# Lint
npm run lint
```

## 📦 Componenti shadcn/ui Installati

- `button` - Bottoni
- `input` - Input form
- `card` - Card container
- `label` - Label form
- `table` - Tabelle dati
- `select` - Select dropdown
- `checkbox` - Checkbox
- `sheet` - Sidebar mobile
- `dialog` - Modal (futuro uso)
- `toast` - Notifiche (futuro uso)

## 🔄 Flusso Dati

```
User Input → React State → Axios → Laravel API → Database
                ↓
         Update UI ← Response ← API
```

## 🐛 Troubleshooting

### Il login non funziona
- Verifica che il backend sia in esecuzione
- Controlla l'URL in `src/lib/api.js`
- Apri la console browser (F12) per errori

### CORS Errors
- Assicurati che il backend abbia CORS configurato
- Controlla `config/cors.php` nel backend

### Componenti shadcn non si vedono
- Verifica che Tailwind CSS sia configurato correttamente
- Controlla `tailwind.config.js` e `src/index.css`

### Grafici non si caricano
- Verifica che `recharts` sia installato: `npm install recharts`
- Controlla la console per errori

## 📱 Responsive Design

L'applicazione è completamente responsive:
- **Mobile** - Menu hamburger, layout a colonna
- **Tablet** - Layout adattivo
- **Desktop** - Sidebar fissa, layout ottimizzato

## 🚀 Prossimi Sviluppi

- [ ] Modifica misurazioni esistenti
- [ ] Export dati (CSV/PDF)
- [ ] Obiettivi peso
- [ ] Notifiche push
- [ ] Modalità dark/light toggle
- [ ] Grafici aggiuntivi (BMI, trend)
- [ ] Confronto periodi
- [ ] Note per misurazione

## 📄 Licenza

Progetto personale - Tutti i diritti riservati

## 🤝 Contributi

Progetto personale non aperto a contributi esterni.

## 📧 Contatti

Per domande o supporto, contatta il maintainer del progetto.