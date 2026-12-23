import { Auto } from "./auto.ts";
import { Haus } from "./haus.ts";
import { Necklace } from "./necklace.ts";
import type { Schloss } from "./schloss.ts";

const schliessbar: Schloss[] = [new Necklace("Goldkette"), new Auto(), new Haus()];

// Schließe alle Objekte.
for (const objekt of schliessbar) {
    objekt.zusperren();
}

// Öffne alle Objekte.
for (const objekt of schliessbar) {
    objekt.aufsperren();
}

// Gib den aktuellen Zustand aller Objekte aus.
for (const objekt of schliessbar) {
    console.log(`${objekt.constructor.name}: ${objekt.zustand ? "geschlossen" : "offen"}`);
}
