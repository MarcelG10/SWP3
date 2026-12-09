// Klassen importieren
import { Auto } from "./src/model/Auto/auto.ts";
import { Rad } from "./src/model/Rad/rad.ts";

// Mögliche Farben, Automarken und Reifenmarken
const farben = ["rot", "blau", "grün", "gelb"];
const automarken = ["BMW", "Mercedes", "Audi", "VW", "Opel"];
const reifenMarken = ["Pirelli", "Michelin", "Continental", "Bridgestone"];

// Zufälligen Wert aus einem Array auswählen
function zufallsWert(liste: string[]): string {
    let index = Math.floor(Math.random() * liste.length);
    return liste[index];
}

// Zufällige Automarke und Farbe auswählen
let marke = zufallsWert(automarken);
let farbe = zufallsWert(farben);

// Einzelnes Auto erstellen
let auto = new Auto(marke, 890, farbe);

// Leeres Reifen-Array erstellen
let reifen: Rad[] = [];

// Vier Michelin-Reifen erstellen
for (let i = 0; i < 4; i++) {
    let rad = new Rad("Michelin", 18);
    reifen.push(rad);
}

// Reifen des Autos austauschen
auto.reifenAustauschen(reifen);

// Autodaten ausgeben
console.log("--- Einzelnes Auto ---");
auto.printdata();

// Leeres Auto-Array erstellen
let autos: Auto[] = [];

// 1000 Autos erstellen
for (let i = 0; i < 1000; i++) {

    // Zufällige Eigenschaften bestimmen
    let marke = zufallsWert(automarken);
    let farbe = zufallsWert(farben);
    let leistung = Math.floor(Math.random() * 350) + 1;

    // Neues Auto erstellen
    let neuesAuto = new Auto(marke, leistung, farbe);

    // Auto zum Array hinzufügen
    autos.push(neuesAuto);
}

// Alle Autos durchgehen
for (let auto of autos) {

    // Zufällige Reifenmarke und Größe bestimmen
    let reifenMarke = zufallsWert(reifenMarken);
    let groesse = Math.floor(Math.random() * 3) + 16;

    // Leeres Reifen-Array erstellen
    let neueReifen: Rad[] = [];

    // Vier neue Reifen erstellen
    for (let i = 0; i < 4; i++) {
        let rad = new Rad(reifenMarke, groesse);
        neueReifen.push(rad);
    }

    // Reifen des jeweiligen Autos austauschen
    auto.reifenAustauschen(neueReifen);
}

// Suchfunktionen
function sucheAutosNachMarke(autos: Auto[], gesuchteMarke: string): Auto[] {
    return autos.filter(auto => auto.marke.toLowerCase() === gesuchteMarke.toLowerCase());
}

function sucheAutosNachFarbe(autos: Auto[], gesuchteFarbe: string): Auto[] {
    return autos.filter(auto => auto.farbe.toLowerCase() === gesuchteFarbe.toLowerCase());
}

//Die Funktion gibt eine Überschrift, die Anzahl der Autos und anschließend die Daten jedes Autos aus.
function autosAusgeben(ueberschrift: string, autos: Auto[]): void {
    console.log("\n" + ueberschrift);
    console.log("Anzahl Autos: " + autos.length);

    for (const auto of autos) {
        auto.printdata();
    }
}

autosAusgeben("Alle Autos", autos);
autosAusgeben("Gefundene BMWs", sucheAutosNachMarke(autos, "BMW"));
autosAusgeben("Gefundene rote Autos", sucheAutosNachFarbe(autos, "rot"));