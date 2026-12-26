# Frequenzraum

Eine mobiloptimierte Web-App zum Abspielen einzelner Frequenzen und Verwalten eigener Presets.

## Funktionen

- Start-Presets: 174, 285, 396, 417, 432, 440, 528, 639, 741, 852 und 963 Hz
- Reine Sinustöne mit Start/Stopp
- Eigene Presets hinzufügen und alle Presets löschen
- Presets bleiben über `localStorage` im jeweiligen Browser gespeichert
- Läuft ohne Build-Schritt auf GitHub Pages

## Lokal öffnen

`index.html` im Browser öffnen. Für zuverlässige Web Audio API-Unterstützung auf Mobilgeräten die Seite über HTTPS bereitstellen (zum Beispiel GitHub Pages).

## GitHub Pages

Repository-Einstellungen öffnen, unter **Pages** die Bereitstellung aus dem Branch `main` und dem Ordner `/ (root)` auswählen und speichern. Danach wird die Pages-Adresse in diesem Bereich angezeigt.

## Hinweis

Die Frequenz-Presets sind reine Töne, keine Musikstücke. Lautstärke zuerst niedrig einstellen; Browser und Gerät können die tatsächliche Wiedergabe-Lautstärke beeinflussen.
