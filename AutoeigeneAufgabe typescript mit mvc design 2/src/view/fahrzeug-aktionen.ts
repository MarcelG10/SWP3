import type { Fahrzeug, Fahrzeugaktion } from "../model/fahrzeugdaten.ts";

const format = new Intl.NumberFormat("de-AT", { maximumFractionDigits: 2 });
const dialog = document.querySelector<HTMLDialogElement>("#fahrzeug-aktion")!;
const formular = document.querySelector<HTMLFormElement>("#fahrzeug-aktion-form")!;
const felder = document.querySelector<HTMLFieldSetElement>("#aktion-felder")!;
const menge = document.querySelector<HTMLInputElement>("#aktion-menge")!;
const startstand = document.querySelector<HTMLInputElement>("#aktion-startstand")!;
const startfeld = document.querySelector<HTMLLabelElement>("#aktion-startfeld")!;
const status = document.querySelector<HTMLElement>("#aktion-status")!;
const absenden = document.querySelector<HTMLButtonElement>("#aktion-absenden")!;

export class FahrzeugAktionen {
    tankkapazitaet = 0;
    private vorgang?: { auto: Fahrzeug; art: Fahrzeugaktion };
    private speichert = false;
    private readonly beiAenderung: (auto: Fahrzeug, art: Fahrzeugaktion) => void;

    constructor(beiAenderung: (auto: Fahrzeug, art: Fahrzeugaktion) => void) {
        this.beiAenderung = beiAenderung;
        document.querySelector("#aktion-schliessen")!.addEventListener("click", () => {
            if (!this.speichert) dialog.close();
        });
        dialog.addEventListener("cancel", event => {
            if (this.speichert) event.preventDefault();
        });
        formular.addEventListener("submit", event => {
            event.preventDefault();
            void this.speichern();
        });
    }

    tankAnzeige(auto: Fahrzeug): string {
        const tank = format.format(auto.tankinhalt ?? 0);
        const limit = this.tankkapazitaet ? " / " + format.format(this.tankkapazitaet) : "";
        return tank + limit + " l";
    }

    oeffnen(auto: Fahrzeug, art: Fahrzeugaktion): void {
        if (this.speichert) return;
        this.vorgang = { auto, art };
        formular.reset();
        status.textContent = "";
        const fahrt = art === "fahren";
        const standFehlt = fahrt && auto.kilometerstand === undefined;
        startfeld.hidden = !standFehlt;
        startstand.disabled = !standFehlt;
        startstand.required = standFehlt;
        menge.min = fahrt ? "1" : "0.01";
        menge.step = fahrt ? "1" : "any";
        document.querySelector("#aktion-titel")!.textContent = fahrt ? "Fahren" : "Tanken";
        document.querySelector("#aktion-mengeneinheit")!.textContent = fahrt ? "Strecke (km)" : "Tankmenge (Liter)";
        absenden.textContent = fahrt ? "Fahrt speichern" : "Tanken";
        const hinweis = fahrt && auto.verbrauch === undefined
            ? " Ohne Verbrauchswert wird nur der Kilometerstand erhöht."
            : "";
        document.querySelector("#aktion-info")!.textContent =
            auto.marke + " · Tank: " + this.tankAnzeige(auto) + "." + hinweis;
        dialog.showModal();
        (standFehlt ? startstand : menge).focus();
    }

    private async speichern(): Promise<void> {
        if (!this.vorgang || this.speichert) return;
        const { auto, art } = this.vorgang;
        this.speichert = true;
        felder.disabled = true;
        status.textContent = "";
        let geaendert: Fahrzeug;
        try {
            const antwort = await fetch("/api/fahrzeuge/" + encodeURIComponent(auto.id) + "/" + art, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    menge: menge.valueAsNumber,
                    startstand: startstand.disabled ? undefined : startstand.valueAsNumber
                })
            });
            const daten = await antwort.json();
            if (!antwort.ok) throw new Error(daten.fehler ?? "Die Aktion ist fehlgeschlagen.");
            geaendert = daten as Fahrzeug;
        } catch (fehler) {
            status.textContent = fehler instanceof TypeError
                ? "Der Server ist gerade nicht erreichbar."
                : fehler instanceof Error ? fehler.message : "Die Aktion ist fehlgeschlagen.";
            return;
        } finally {
            this.speichert = false;
            felder.disabled = false;
        }
        dialog.close();
        this.beiAenderung(geaendert, art);
    }
}
