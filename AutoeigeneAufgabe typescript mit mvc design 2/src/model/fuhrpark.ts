import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, writeFileSync, rmSync } from "node:fs";
import { Auto } from "./Auto/auto.ts";
import { Rad } from "./Rad/rad.ts";
import { liesFahrzeugdaten } from "./fahrzeugdaten.ts";
import type { Fahrzeug, Fahrzeugaktion, Fahrzeugdaten } from "./fahrzeugdaten.ts";

export class Fuhrpark {
    private readonly datei: string;
    readonly kapazitaet: number;
    private autos = new Map<string, Auto>();

    constructor(datei: string, kapazitaet = 1050) {
        if (!Number.isSafeInteger(kapazitaet) || kapazitaet <= 0) {
            throw new RangeError("Die Garage braucht mindestens einen Stellplatz.");
        }
        this.datei = datei;
        this.kapazitaet = kapazitaet;
        const eintraege: unknown = JSON.parse(readFileSync(datei, "utf8").replace(/^\uFEFF/, ""));
        if (!Array.isArray(eintraege)) throw new Error("Die JSON-Datei muss eine Fahrzeugliste enthalten.");
        for (const eintrag of eintraege) {
            const daten = liesFahrzeugdaten(eintrag);
            if (!daten || typeof eintrag.id !== "string" || !/^[\w-]+$/.test(eintrag.id) || this.autos.has(eintrag.id)) {
                throw new Error("Ungültiger oder doppelter Fahrzeugeintrag in der JSON-Datei.");
            }
            this.autos.set(eintrag.id, this.erstelleAuto(daten));
        }
    }

    alle(): Fahrzeug[] {
        return this.alsListe(this.autos);
    }

    anlegen(daten: Fahrzeugdaten): Fahrzeug | undefined {
        if (this.autos.size >= this.kapazitaet) return;
        const id = randomUUID();
        const auto = this.erstelleAuto({ ...daten, tankinhalt: undefined });
        this.uebernehmen(id, auto);
        return this.alsFahrzeug(id, auto);
    }

    bearbeiten(id: string, daten: Fahrzeugdaten): Fahrzeug | undefined {
        const vorhanden = this.autos.get(id);
        if (!vorhanden) return;
        const auto = this.erstelleAuto({ ...daten, tankinhalt: vorhanden.tankinhalt });
        this.uebernehmen(id, auto);
        return this.alsFahrzeug(id, auto);
    }

    ausfuehren(id: string, aktion: Fahrzeugaktion, menge: number, startstand?: number): Fahrzeug | undefined {
        const vorhanden = this.autos.get(id);
        if (!vorhanden) return;

        const auto = this.erstelleAuto(this.alsFahrzeug(id, vorhanden));
        if (aktion === "fahren") auto.fahren(menge, startstand);
        else auto.tanken(menge);
        this.uebernehmen(id, auto);
        return this.alsFahrzeug(id, auto);
    }

    loeschen(id: string): boolean {
        if (!this.autos.has(id)) return false;
        this.uebernehmen(id);
        return true;
    }

    private erstelleAuto(daten: Fahrzeugdaten): Auto {
        const auto = new Auto(
            daten.marke, daten.ps, daten.farbe, daten.baujahr, daten.kilometerstand, daten.hubraum, daten.verbrauch,
            daten.tankinhalt
        );
        auto.reifenAustauschen(Array.from({ length: 4 }, () =>
            new Rad(daten.reifenmarke, daten.reifengroesse, daten.profilstand)
        ));
        return auto;
    }

    private alsFahrzeug(id: string, auto: Auto): Fahrzeug {
        const rad = auto.raeder[0];
        return { id, marke: auto.marke, farbe: auto.farbe, ps: auto.ps,
            reifenmarke: rad.marke, reifengroesse: rad.groesse, baujahr: auto.baujahr,
            kilometerstand: auto.kilometerstand, hubraum: auto.motor.hubraum,
            verbrauch: auto.motor.verbrauch, profilstand: rad.profilstand, tankinhalt: auto.tankinhalt };
    }

    private alsListe(autos: Map<string, Auto>): Fahrzeug[] {
        return Array.from(autos, ([id, auto]) => this.alsFahrzeug(id, auto));
    }

    private uebernehmen(id: string, auto?: Auto): void {
        const neuerBestand = new Map(this.autos);
        if (auto) neuerBestand.set(id, auto);
        else neuerBestand.delete(id);

        const temporaer = this.datei + "." + randomUUID() + ".tmp";
        try {
            writeFileSync(temporaer, JSON.stringify(this.alsListe(neuerBestand), null, 2) + "\n", "utf8");
            renameSync(temporaer, this.datei);
        } catch (fehler) {
            rmSync(temporaer, { force: true });
            throw fehler;
        }
        this.autos = neuerBestand;
    }
}
