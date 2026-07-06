# KI-Knowledge-Base

Durchsuchbares, mehrseitiges Web-Nachschlagewerk zu KI-Begriffen, Modellen und Werkzeugen
(41 Begriffe, Stand der zeitkritischen Angaben: Juni 2026).

## Starten
`index.html` im Browser öffnen (Doppelklick) oder per GitHub Pages als Webseite bereitstellen.

## Funktionen
- Suchleiste auf jeder Seite (Begriffe, Bedeutungen, Beschreibungstexte)
- Ein-/ausklappbares Menüpanel mit direktem Zugriff auf jede Detailseite
- Export jeder Seite als HTML, Word oder PDF (Druckdialog)
- Keine externen Abhängigkeiten – läuft vollständig offline

## Struktur
- `index.html` – Startseite (Übersichtstabellen + Kurzbeschreibungen)
- `<begriff>.html` – je eine Detailseite pro Begriff
- `suche.html` – Trefferseite der Suche
- `data.js` – Inhalts-/Suchindex (alle Begriffe)
- `app.js` – Suche, Navigation, Export
- `style.css` – Gestaltung
- `generate_glossar.py` – Generator: erzeugt alle Seiten aus den Inhaltsdaten

## Neue Begriffe hinzufügen
Inhalte werden im Generator `generate_glossar.py` als `add(...)`-Einträge gepflegt
und daraus neu erzeugt. Am einfachsten: den KI-Assistenten bitten, neue Begriffe
zu ergänzen und neu zu generieren.
