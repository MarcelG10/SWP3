import { Auto } from "./Auto/auto.ts";
import { Rad } from "./Rad/rad.ts";

const farben = ["rot", "blau", "grün", "gelb"];
const automarken = ["BMW", "Mercedes", "Audi", "VW", "Opel"];
const reifenMarken = ["Pirelli", "Michelin", "Continental", "Bridgestone"]; // Neue Reifenmarken

// --- Einzelnes Auto erstellen + Reifen austauschen ---
const auto = new Auto(
    automarken[Math.floor(Math.random() * automarken.length)],
    890,
    farben[Math.floor(Math.random() * farben.length)]
);
auto.reifenAustauschen([
    new Rad("Michelin", 18),
    new Rad("Michelin", 18),
    new Rad("Michelin", 18),
    new Rad("Michelin", 18)
]);
console.log("--- Einzelnes Auto (mit Reifen) ---");
auto.printdata();

// --- 1000 Autos erstellen ---
const anzahlAutos = 1000;
const autos: Auto[] = [];
for (let i = 0; i < anzahlAutos; i++) {
    autos.push(new Auto(
        automarken[Math.floor(Math.random() * automarken.length)],
        Math.floor(Math.random() * 350) + 1,
        farben[Math.floor(Math.random() * farben.length)]
    ));
}

// 🔥 NEU: Reifenaustausch für ALLE 1000 Autos
for (const auto of autos) {
    // Zufällige Reifenmarke und Größe (16-18 Zoll)
    const reifenMarke = reifenMarken[Math.floor(Math.random() * reifenMarken.length)];
    const reifenGroesse = Math.floor(Math.random() * 3) + 16; // 16, 17 oder 18

    auto.reifenAustauschen([
        new Rad(reifenMarke, reifenGroesse),
        new Rad(reifenMarke, reifenGroesse),
        new Rad(reifenMarke, reifenGroesse),
        new Rad(reifenMarke, reifenGroesse)
    ]);
}

// --- Suchfunktionen (mit filter) ---
function sucheAutosNachMarke(autos: Auto[], gesuchteMarke: string): Auto[] {
    return autos.filter(auto => auto.marke.toLowerCase() === gesuchteMarke.toLowerCase());
}

function sucheAutosNachFarbe(autos: Auto[], gesuchteFarbe: string): Auto[] {
    return autos.filter(auto => auto.farbe.toLowerCase() === gesuchteFarbe.toLowerCase());
}

// --- Übersichtliche Ausgabe ---
console.log("\n--- Alle Autos (erster 10 von 1000, mit neuen Reifen) ---");
for (let i = 0; i < Math.min(10, autos.length); i++) {
    autos[i].printdata();
}

const gefundeneBMWs = sucheAutosNachMarke(autos, "BMW");
console.log(`\n--- Gefundene BMWs (${gefundeneBMWs.length} Stück) ---`);
for (let i = 0; i < Math.min(5, gefundeneBMWs.length); i++) {
    gefundeneBMWs[i].printdata();
}

const gefundeneRoteAutos = sucheAutosNachFarbe(autos, "rot");
console.log(`\n--- Gefundene rote Autos (${gefundeneRoteAutos.length} Stück) ---`);
for (let i = 0; i < Math.min(5, gefundeneRoteAutos.length); i++) {
    gefundeneRoteAutos[i].printdata();
}