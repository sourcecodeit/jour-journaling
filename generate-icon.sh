#!/bin/zsh

# Script per generare icon.icns da icon.png
# Uso: ./generate-icon.sh

set -e

echo "🎨 Generazione icona Jour..."

# Verifica che esista il file sorgente
if [[ ! -f "icon.png" ]]; then
    echo "❌ Errore: File icon.png non trovato!"
    exit 1
fi

# Crea la cartella assets se non esiste
mkdir -p assets

# Crea la cartella temporanea per l'iconset
ICONSET_DIR="assets/icon.iconset"
mkdir -p "$ICONSET_DIR"

echo "📐 Generazione dimensioni icona..."

# Genera tutte le dimensioni richieste
sips -z 16 16 icon.png --out "$ICONSET_DIR/icon_16x16.png" > /dev/null
sips -z 32 32 icon.png --out "$ICONSET_DIR/icon_16x16@2x.png" > /dev/null
sips -z 32 32 icon.png --out "$ICONSET_DIR/icon_32x32.png" > /dev/null
sips -z 64 64 icon.png --out "$ICONSET_DIR/icon_32x32@2x.png" > /dev/null
sips -z 128 128 icon.png --out "$ICONSET_DIR/icon_128x128.png" > /dev/null
sips -z 256 256 icon.png --out "$ICONSET_DIR/icon_128x128@2x.png" > /dev/null
sips -z 256 256 icon.png --out "$ICONSET_DIR/icon_256x256.png" > /dev/null
sips -z 512 512 icon.png --out "$ICONSET_DIR/icon_256x256@2x.png" > /dev/null
sips -z 512 512 icon.png --out "$ICONSET_DIR/icon_512x512.png" > /dev/null
sips -z 1024 1024 icon.png --out "$ICONSET_DIR/icon_512x512@2x.png" > /dev/null

echo "🔧 Generazione file .icns..."

# Genera il file .icns
iconutil -c icns "$ICONSET_DIR" -o "assets/icon.icns"

# Pulisci i file temporanei
rm -rf "$ICONSET_DIR"

# Verifica che il file sia stato creato
if [[ -f "assets/icon.icns" ]]; then
    FILE_SIZE=$(ls -lh assets/icon.icns | awk '{print $5}')
    echo "✅ Icona generata con successo!"
    echo "📁 File: assets/icon.icns ($FILE_SIZE)"
    echo "🚀 L'app utilizzerà la nuova icona al prossimo avvio"
else
    echo "❌ Errore nella generazione del file .icns"
    exit 1
fi
