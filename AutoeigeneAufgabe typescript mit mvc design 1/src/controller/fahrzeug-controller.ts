import type { IncomingMessage, ServerResponse } from "node:http";
import type { Fuhrpark } from "../model/fuhrpark.ts";
import { liesFahrzeugdaten, TANKKAPAZITAET } from "../model/fahrzeugdaten.ts";

function json(antwort: ServerResponse, status: number, daten: unknown): void {
    antwort.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    antwort.end(JSON.stringify(daten));
}

export class FahrzeugController {
    private readonly modell: Fuhrpark;

    constructor(modell: Fuhrpark) {
        this.modell = modell;
    }

    async bearbeiten(anfrage: IncomingMessage, antwort: ServerResponse, id?: string, aktion?: string): Promise<void> {
        const methode = anfrage.method;
        if (!id && methode === "GET") {
            antwort.setHeader("X-Garagenlimit", this.modell.kapazitaet);
            antwort.setHeader("X-Tankkapazitaet", TANKKAPAZITAET);
            json(antwort, 200, this.modell.alle());
            return;
        }
        if (id && !aktion && methode === "DELETE") {
            if (this.modell.loeschen(id)) antwort.writeHead(204).end();
            else json(antwort, 404, { fehler: "Fahrzeug nicht gefunden." });
            return;
        }
        const fahrzeugaktion = id && (aktion === "fahren" || aktion === "tanken") && methode === "POST";
        if (!fahrzeugaktion && !((!id && methode === "POST") || (id && !aktion && methode === "PUT"))) {
            antwort.setHeader("Allow", aktion ? "POST" : id ? "PUT, DELETE" : "GET, POST");
            json(antwort, 405, { fehler: "Methode nicht erlaubt." });
            return;
        }
        if (anfrage.headers["content-type"]?.split(";")[0].trim() !== "application/json") {
            json(antwort, 415, { fehler: "Die Anfrage muss JSON enthalten." });
            return;
        }
        let inhalt = "";
        for await (const teil of anfrage.setEncoding("utf8")) {
            inhalt += teil;
            if (inhalt.length > 8192) {
                json(antwort, 413, { fehler: "Die Anfrage ist zu groß." });
                return;
            }
        }
        let eingabe: unknown;
        try {
            eingabe = JSON.parse(inhalt);
        } catch {
            json(antwort, 400, { fehler: "Ungültiges JSON." });
            return;
        }

        if (id && (aktion === "fahren" || aktion === "tanken")) {
            const { menge, startstand } = (eingabe ?? {}) as { menge?: unknown; startstand?: unknown };
            if (typeof menge !== "number" || (startstand !== undefined && typeof startstand !== "number")) {
                json(antwort, 400, { fehler: "Bitte die Strecke oder Tankmenge als Zahl eingeben." });
                return;
            }
            try {
                const auto = this.modell.ausfuehren(id, aktion, menge, startstand);
                if (auto) json(antwort, 200, auto);
                else json(antwort, 404, { fehler: "Fahrzeug nicht gefunden." });
            } catch (fehler) {
                if (!(fehler instanceof RangeError)) throw fehler;
                json(antwort, 400, { fehler: fehler.message });
            }
            return;
        }
        const daten = liesFahrzeugdaten(eingabe);
        if (!daten) {
            json(antwort, 400, { fehler: "Bitte prüfe die Pflichtfelder und die eingegebenen Zahlen." });
            return;
        }
        const auto = id ? this.modell.bearbeiten(id, daten) : this.modell.anlegen(daten);
        if (auto) json(antwort, id ? 200 : 201, auto);
        else if (id) json(antwort, 404, { fehler: "Fahrzeug nicht gefunden." });
        else json(antwort, 409, { fehler: "Garage voll. Lösche zuerst ein Fahrzeug, um Platz zu schaffen." });
    }
}
