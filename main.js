const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const OpenAI = require('openai');
const os = require('os');

let mainWindow;
let config;
let encryptionKey = null;
let DATA_DIR = null;
const CONFIG_PATH = path.join(__dirname, 'config.json');
const USER_PREFS_PATH = path.join(os.homedir(), '.jour-preferences.json');
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const SALT_LENGTH = 32;
const TAG_LENGTH = 16;

// Carica la configurazione
async function loadConfig() {
  try {
    const configData = await fs.readFile(CONFIG_PATH, 'utf8');
    config = JSON.parse(configData);
  } catch (error) {
    console.error('Errore nel caricare la configurazione:', error);
    // Configurazione di default
    config = {
      editor: {
        maxWidth: "800px",
        fontSize: "16px",
        lineHeight: "1.6",
        zenMode: {
          fontSize: "18px",
          lineHeight: "1.8",
          padding: "40px 60px"
        }
      },
      window: {
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600
      },
      sidebar: {
        width: "300px"
      }
    };
  }
}

// Funzioni di crittografia
function deriveKey(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha512');
}

function encrypt(text, password) {
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = deriveKey(password, salt);
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipher(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  // Combina salt + iv + tag + encrypted data
  const result = Buffer.concat([
    salt,
    iv,
    tag,
    Buffer.from(encrypted, 'hex')
  ]);
  
  return result.toString('base64');
}

function decrypt(encryptedData, password) {
  const buffer = Buffer.from(encryptedData, 'base64');
  
  const salt = buffer.subarray(0, SALT_LENGTH);
  const iv = buffer.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const tag = buffer.subarray(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
  const encrypted = buffer.subarray(SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
  
  const key = deriveKey(password, salt);
  
  const decipher = crypto.createDecipher(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  
  let decrypted = decipher.update(encrypted, null, 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

// Gestione preferenze utente
async function loadUserPreferences() {
  try {
    const prefsData = await fs.readFile(USER_PREFS_PATH, 'utf8');
    return JSON.parse(prefsData);
  } catch {
    return null;
  }
}

async function saveUserPreferences(prefs) {
  try {
    await fs.writeFile(USER_PREFS_PATH, JSON.stringify(prefs, null, 2));
    return true;
  } catch (error) {
    console.error('Errore nel salvare le preferenze:', error);
    return false;
  }
}

async function selectDataDirectory() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Seleziona la cartella per salvare i tuoi diari',
    defaultPath: os.homedir(),
    properties: ['openDirectory', 'createDirectory'],
    message: 'Scegli dove salvare i tuoi file di diario crittografati'
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const selectedPath = result.filePaths[0];
    const dataDir = path.join(selectedPath, 'Jour Data');
    
    // Salva la preferenza
    await saveUserPreferences({ dataDirectory: dataDir });
    
    return dataDir;
  }
  
  return null;
}

async function initializeDataDirectory() {
  // Carica le preferenze esistenti
  const prefs = await loadUserPreferences();
  
  if (prefs && prefs.dataDirectory) {
    DATA_DIR = prefs.dataDirectory;
  } else {
    // Chiedi all'utente di selezionare una cartella
    DATA_DIR = await selectDataDirectory();
    
    if (!DATA_DIR) {
      // Se l'utente annulla, usa una cartella di default nella home
      const defaultDir = path.join(os.homedir(), 'Documents', 'Jour Data');
      await saveUserPreferences({ dataDirectory: defaultDir });
      DATA_DIR = defaultDir;
    }
  }
  
  // Assicura che la cartella esista
  await ensureDataDir();
}

// Assicura che la cartella data esista
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: config.window.width,
    height: config.window.height,
    minWidth: config.window.minWidth,
    minHeight: config.window.minHeight,
    title: 'Jour',
    icon: path.join(__dirname, 'assets', 'icon.icns'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'hiddenInset',
    show: false
  });

  mainWindow.loadFile('index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Gestione eventi IPC
ipcMain.handle('set-password', async (event, password) => {
  encryptionKey = password;
  return { success: true };
});

ipcMain.handle('verify-password', async (event, password) => {
  // Verifica la password provando a decrittare un file esistente
  try {
    const files = await fs.readdir(DATA_DIR);
    const jsonFiles = files.filter(file => file.endsWith('.jour'));
    
    if (jsonFiles.length === 0) {
      // Nessun file crittografato, password valida
      encryptionKey = password;
      return { success: true };
    }
    
    // Prova a decrittare il primo file
    const filePath = path.join(DATA_DIR, jsonFiles[0]);
    const encryptedData = await fs.readFile(filePath, 'utf8');
    decrypt(encryptedData, password);
    
    encryptionKey = password;
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Password non corretta' };
  }
});

ipcMain.handle('save-entry', async (event, entry) => {
  if (!encryptionKey) {
    return { success: false, error: 'Password non impostata' };
  }

  try {
    const date = new Date(entry.timestamp).toISOString().split('T')[0];
    const filePath = path.join(DATA_DIR, `${date}.jour`);
    
    let entries = [];
    try {
      const encryptedData = await fs.readFile(filePath, 'utf8');
      const decryptedData = decrypt(encryptedData, encryptionKey);
      entries = JSON.parse(decryptedData);
    } catch {
      // File non esiste o non può essere decrittato, inizia con array vuoto
    }

    // Trova se l'entry esiste già (stesso ID)
    const existingIndex = entries.findIndex(e => e.id === entry.id);
    if (existingIndex >= 0) {
      entries[existingIndex] = entry;
    } else {
      entries.push(entry);
    }

    // Ordina per timestamp
    entries.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    // Critta e salva
    const jsonData = JSON.stringify(entries, null, 2);
    const encryptedData = encrypt(jsonData, encryptionKey);
    await fs.writeFile(filePath, encryptedData);
    
    return { success: true };
  } catch (error) {
    console.error('Errore nel salvare entry:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('load-entries', async (event, date) => {
  if (!encryptionKey) {
    return [];
  }

  try {
    const filePath = path.join(DATA_DIR, `${date}.jour`);
    const encryptedData = await fs.readFile(filePath, 'utf8');
    const decryptedData = decrypt(encryptedData, encryptionKey);
    return JSON.parse(decryptedData);
  } catch {
    return [];
  }
});

ipcMain.handle('get-all-dates', async () => {
  try {
    const files = await fs.readdir(DATA_DIR);
    const dates = files
      .filter(file => file.endsWith('.jour'))
      .map(file => file.replace('.jour', ''))
      .sort()
      .reverse();
    return dates;
  } catch {
    return [];
  }
});

ipcMain.handle('get-config', async () => {
  return config;
});

ipcMain.handle('ask-ai-assistant', async (event, text) => {
  try {
    if (!config.openai || !config.openai.apiKey || config.openai.apiKey === 'YOUR_OPENAI_API_KEY_HERE') {
      return { success: false, error: 'Chiave API OpenAI non configurata' };
    }

    const openai = new OpenAI({
      apiKey: config.openai.apiKey,
    });

    const systemPrompt = config.openai.systemPrompt || 'Sei un assistente gentile e premuroso che aiuta le persone con la scrittura del loro diario. Fai domande thoughtful e incoraggianti per aiutarle a riflettere più profondamente sui loro pensieri ed esperienze.';
    const userPromptTemplate = config.openai.userPrompt || 'Sto redigendo il mio diario, ecco cosa ho scritto finora: {text}\n\nC\'è qualcosa che vorresti chiedermi?';
    const userPrompt = userPromptTemplate.replace('{text}', text);

    const completion = await openai.chat.completions.create({
      model: config.openai.model || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: userPrompt
        }
      ],
      max_tokens: config.openai.maxTokens || 150,
      temperature: 0.7,
    });

    const response = completion.choices[0]?.message?.content;
    
    if (response) {
      return { success: true, response: response.trim() };
    } else {
      return { success: false, error: 'Nessuna risposta ricevuta dall\'AI' };
    }
  } catch (error) {
    console.error('Errore nell\'interrogare l\'AI:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('change-data-directory', async () => {
  try {
    const newDataDir = await selectDataDirectory();
    
    if (newDataDir) {
      DATA_DIR = newDataDir;
      await ensureDataDir();
      return { success: true, path: DATA_DIR };
    } else {
      return { success: false, error: 'Selezione annullata' };
    }
  } catch (error) {
    console.error('Errore nel cambiare cartella dati:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-data-directory', async () => {
  return DATA_DIR;
});

app.whenReady().then(async () => {
  // Imposta il nome dell'applicazione per macOS
  if (process.platform === 'darwin') {
    app.setName('Jour');
  }
  
  await loadConfig();
  createWindow();
  
  // Inizializza la cartella dati dopo che la finestra è pronta
  await initializeDataDirectory();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
