# Design- und Pflegeregeln der KI-Knowledge-Base
(Für spätere Änderungen verbindlich. Quelle der Wahrheit ist der Generator `generate_glossar.py`
— niemals die erzeugten HTML-Dateien direkt editieren, sondern Regeln im Generator ändern und neu erzeugen:
`GLOSSAR_OUT=<tmp> WEBOUT=<dieser Ordner> python3 generate_glossar.py`.)

## Navigation (3 Ebenen, Fluss 0 -> 1 -> 2)
- Level 0 (Übersichtstabelle): Klick auf einen **Begriff** springt zur **Level-1**-Kurzerklärung (`#l1-<id>`), NICHT direkt zu Level 2.
- Tabellenzeilen haben Anker: `row-<id>` (Tabelle „Begriffe und Konzepte“) bzw. `trow-<id>` (Tabelle „Plattformen und Tools“).
- Level 1 (Kurzerklärung): enthält **„← Zurück zur Übersicht“** (zur zuletzt gewählten Tabellenzeile, primärer Anker)
  UND **„→ Detailseite (Level 2)“**.
- Level 2 (Detailseite): enthält unter der Überschrift **„← Zurück zur Kurzerklärung (Level 1)“** (`index.html#l1-<id>`).

## Automatische Begriffsverlinkung (gilt auch für künftige Begriffe automatisch)
- Jeder in der Knowledge-Base vorhandene Begriff wird im **Fließtext** (Level 1 und Level 2) automatisch
  mit seiner **Level-1-Erklärung** verlinkt (Funktion `autolink`). Aliase werden aus den Begriffsnamen abgeleitet
  (Hauptname ohne Klammerzusatz, Slash-Teile), Mindestlänge 3, Wortgrenzen inkl. Bindestrich, erste Fundstelle je Feld,
  kein Selbstlink. Stoppliste in `_GENERIC_STOP`.
- Level 1 verlinkt auf `#l1-<id>` (gleiche Seite), Level 2 auf `index.html#l1-<id>`.

## Begriffe, die zugleich Tool/Plattform sind
- Solche Begriffe (z. B. Claude, Gemini) erhalten im `add(...)` das Flag **`auch_tool=True`** und erscheinen damit
  in BEIDEN Tabellen (Begriffe UND Plattformen/Tools). Zeilen-IDs bleiben eindeutig (`row-` vs. `trow-`).

## Inhaltliche Regeln
- Sprache Deutsch; Begriff als Titel (ggf. englischer Originalbegriff).
- Quellen angeben; informelle/vom Autor geprägte Begriffe als solche kennzeichnen; Unsicherheit/Aktualität transparent machen.
- Struktur je Begriff: Level 0 (Tabellenzeile), Level 1 (Was/Warum/Beispiele), Level 2 (Kurzdefinition, einfache & fachliche
  Erklärung, Einordnung, Anwendungsfälle, Vorteile, Nachteile, Praxis, Tools, Missverständnisse, Quellen).
- Neue Begriffe einfach per `add(...)` im Generator ergänzen; Struktur bleibt unverändert erweiterbar.

## Technik
- Reine statische Website (HTML/CSS/JS), keine externen Abhängigkeiten; Druck/PDF über Browser-Druckdialog.
- Suche, klappbares Menü (Pfeile ▾ aus / ▸ ein), sortierbare Tabelle (Begriff/Bedeutung/Kategorie) in `app.js`.

## Deployment: GitHub Pages (öffentlich) — funktionierender Ablauf
(Erprobt für Repo `mgrcc/KI-Glossar`, Ergebnis-URL `https://mgrcc.github.io/KI-Glossar/`.)

Voraussetzung: Repo **öffentlich** (GitHub Pages im Free-Tarif nur bei öffentlichen Repos).

Einmalige Einrichtung:
1. Settings → Pages → **Source = „GitHub Actions"** (nicht „Deploy from a branch").
2. **Genau EIN** Pages-Workflow unter `.github/workflows/deploy.yml`
   (Vorlage `github-workflow/deploy.yml`: `actions/checkout@v5` → keine Node-20-Warnung, dazu `configure-pages@v5`,
   `upload-pages-artifact@v3`, `deploy-pages@v5`, `path: '.'`). Keine zweite Pages-Vorlage (Jekyll/Static HTML) zusätzlich.
3. Alte/konkurrierende Runs stoppen/löschen, dann Workflow neu ausführen bzw. Datei committen → Seite ist sofort da.

Stolpersteine:
- „Deployment failed, try again later." bei `deploy-pages` = meist Quelle noch nicht auf „GitHub Actions",
  privates Repo im Free-Tarif, oder Environment-Regeln (`github-pages` → `main` erlauben). Auch temporäre GitHub-Störung → Re-run.
- Node-20-Deprecation-Meldung ist eine **Warnung**, kein Abbruch.

Updates: geänderte Dateien ins Repo laden → Workflow deployt automatisch (wenige Minuten).
Sichtbarkeit: öffentliche Pages = für jeden mit Link sichtbar. Für firmenintern/geschützt →
Azure Static Web Apps (`ANLEITUNG-Hosting-intern.html` + `KI-KNOWLEDGE-BASE-deploy.zip`).
