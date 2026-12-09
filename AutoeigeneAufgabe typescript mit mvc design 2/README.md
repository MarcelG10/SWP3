# Fahrzeugatlas

Eigenständige Fahrzeugverwaltung mit Node.js 24. Zum Starten den Ordner in VS Code öffnen und **F5** drücken oder im Terminal `node server.ts` ausführen. Die App läuft auf [Port 4273](http://127.0.0.1:4273/).

Im Lackdiagramm stehen die Spalten für Farbgruppen und die Höhe für Leistung. Ab 500 PS liegen die Punkte in einem eigenen Band. Das Lacklabor zeigt sechs Farbgruppen. Wähle eine Lackprobe zum Filtern und blättere im Filmstreifen durch die Treffer. Die Fahrzeugakte steht neben der Auswahl. Die Ansicht „Leistungsbild“ zeigt das interaktive Diagramm. Klick auf einen Punkt oder wähle ein Auto im Register, um seine Akte zu öffnen.

- **Model:** `src/model/` mit Auto, Motor, Rad und Fuhrpark.
- **Controller:** `src/controller/` mit der CRUD-Schnittstelle.
- **View:** `index.html`, `style.css` und `src/view/app.ts` mit Lackwand, Filmstreifen, Leistungsbild, Fahrzeugakte und Formular.

Der Atlas hat seine eigene `data/fahrzeuge.json`. Sie enthält beim ersten Start eine Kopie des Bestands der Boxengasse. Beide Apps speichern Änderungen jeweils in ihrer eigenen Datei. Die Garage fasst 1.050 Fahrzeuge.

`npm test` prüft CRUD, Datenhaltung und Garagenkapazität.

## Showroom-Motiv

Das Titelmotiv des früheren Showroom-Entwurfs wurde mit dem integrierten ImageGen erzeugt und liegt unter `assets/showroom.jpg`.

> Use case: ads-marketing. Asset type: wide editorial header photograph for a vehicle management website. Create a very polished photorealistic monochrome cobalt-blue automotive campaign photograph, wide landscape composition 2.4:1. One fictional, unbranded, silver ice-blue grand touring sports coupe with clean 1980s Italian-inspired wedge proportions and modern minimalist details. Show the full car, three-quarter rear side angle, car occupies right 64 percent with some breathing room at the right and bottom; facing left. It sits on a polished slightly reflective cobalt concrete floor inside an atmospheric modern cobalt-blue photography studio/garage. Strong long thin white strip lights create architectural diagonals in the top, sculpting the clean metal surfaces. Rich saturated ultramarine wall, cool icy white highlights, graphite tires. Editorial automotive lens, realistic materials, high contrast, minimal upscale setting, quiet and sculptural. The left 30 percent of photo is mostly deep ultramarine wall/floor and dark simple ambient negative space. No people, logo, lettering, signage, text, watermarks or number plate characters. This is a standalone photograph, not a website mockup.

## Fahren und Tanken

Wähle ein Fahrzeug und gib bei **Fahren** die Strecke oder bei **Tanken** die Liter ein. Fehlt bei der ersten Fahrt der Kilometerstand, kannst du ihn im Dialog nachtragen. Für die Simulation hat jedes Auto einen 60-Liter-Tank. Bei erfasstem Verbrauch zieht eine Fahrt die benötigte Tankmenge ab. Ohne Verbrauchswert aktualisiert die Fahrt den Kilometerstand. Beide Aktionen speichern Änderungen in der JSON-Datei der jeweiligen App.
