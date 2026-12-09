# Boxengasse

Die Fuhrparkverwaltung aus der OOP-Aufgabe läuft lokal mit **Node.js 24**. Zusätzliche Pakete sind nicht nötig.

1. Diesen Ordner in VS Code öffnen.
2. In VS Code F5 drücken und gegebenenfalls „Boxengasse starten“ wählen. Alternativ im VS-Code-Terminal `node server.ts` ausführen.
3. [Boxengasse öffnen](http://127.0.0.1:4173/).

## MVC

| Teil | Ordner | Aufgabe |
| --- | --- | --- |
| Model | `src/model/` | `Auto`, `Motor` und `Rad` bilden Fahrzeuge ab. `Fuhrpark` verwaltet die Objekte und speichert sie in JSON. |
| Controller | `src/controller/` | Nimmt HTTP-Anfragen an, prüft Eingaben und ruft die passende Modellmethode auf. |
| View | `src/view/`, `index.html`, `style.css` | Zeigt Formular und Bestand und sendet Benutzeraktionen an den Controller. |

Die Anwendung liest beim Start `data/fahrzeuge.json`. Anlegen, Bearbeiten und Löschen aktualisieren diese Datei. Die vier Räder werden als gemeinsamer Reifensatz verwaltet. Die Garage fasst 1.050 Fahrzeuge. Ist sie voll, kann man vorhandene Fahrzeuge weiterhin bearbeiten oder löschen. Baujahr, Kilometerstand, Hubraum, Verbrauch und Profiltiefe sind optionale Angaben. Die vier Radpositionen vergibt das Auto automatisch.

## CRUD prüfen

`node --test test/crud.test.ts` führt den Test für Anlegen, Lesen, Bearbeiten und Löschen aus. Der Test verwendet eine eigene JSON-Datei und prüft das erneute Einlesen nach einem Neustart.

## Fahren und Tanken

Wähle ein Fahrzeug und gib bei **Fahren** die Strecke oder bei **Tanken** die Liter ein. Fehlt bei der ersten Fahrt der Kilometerstand, kannst du ihn im Dialog nachtragen. Für die Simulation hat jedes Auto einen 60-Liter-Tank. Bei erfasstem Verbrauch zieht eine Fahrt die benötigte Tankmenge ab. Ohne Verbrauchswert aktualisiert die Fahrt den Kilometerstand. Beide Aktionen speichern Änderungen in der JSON-Datei der jeweiligen App.
