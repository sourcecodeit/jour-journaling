# Generazione Icona Jour

Questo documento spiega come rigenerare l'icona dell'applicazione Jour.

## Prerequisiti

- macOS con `sips` e `iconutil` (inclusi di default)
- File `icon.png` nella root del progetto

## Utilizzo

### Generazione automatica

Esegui lo script per generare automaticamente il file `.icns`:

```bash
./generate-icon.sh
```

### Processo manuale

Se preferisci eseguire i comandi manualmente:

```bash
# 1. Crea la cartella iconset
mkdir -p assets/icon.iconset

# 2. Genera tutte le dimensioni
sips -z 16 16 icon.png --out assets/icon.iconset/icon_16x16.png
sips -z 32 32 icon.png --out assets/icon.iconset/icon_16x16@2x.png
sips -z 32 32 icon.png --out assets/icon.iconset/icon_32x32.png
sips -z 64 64 icon.png --out assets/icon.iconset/icon_32x32@2x.png
sips -z 128 128 icon.png --out assets/icon.iconset/icon_128x128.png
sips -z 256 256 icon.png --out assets/icon.iconset/icon_128x128@2x.png
sips -z 256 256 icon.png --out assets/icon.iconset/icon_256x256.png
sips -z 512 512 icon.png --out assets/icon.iconset/icon_256x256@2x.png
sips -z 512 512 icon.png --out assets/icon.iconset/icon_512x512.png
sips -z 1024 1024 icon.png --out assets/icon.iconset/icon_512x512@2x.png

# 3. Genera il file .icns
iconutil -c icns assets/icon.iconset -o assets/icon.icns

# 4. Pulisci i file temporanei
rm -rf assets/icon.iconset
```

## Dimensioni generate

Lo script genera automaticamente tutte le dimensioni richieste per macOS:

- 16x16 pixel (icon_16x16.png)
- 32x32 pixel (icon_16x16@2x.png, icon_32x32.png)
- 64x64 pixel (icon_32x32@2x.png)
- 128x128 pixel (icon_128x128.png)
- 256x256 pixel (icon_128x128@2x.png, icon_256x256.png)
- 512x512 pixel (icon_256x256@2x.png, icon_512x512.png)
- 1024x1024 pixel (icon_512x512@2x.png)

## File di output

- **Input**: `icon.png` (file sorgente)
- **Output**: `assets/icon.icns` (icona finale per l'app)

## Note

- Il file `icon.png` deve essere di alta qualità (preferibilmente 1024x1024 o superiore)
- L'icona generata sarà utilizzata automaticamente dall'app al prossimo avvio
- Lo script pulisce automaticamente i file temporanei
- Il formato `.icns` è ottimizzato per macOS e supporta display Retina
