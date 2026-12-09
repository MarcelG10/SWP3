import { test } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { Readable } from "node:stream";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { erstelleServer } from "../server.ts";
import { Auto } from "../src/model/Auto/auto.ts";

function anfrage(server: Server, method: string, url: string, eingabe?: unknown) {
    return new Promise<{ status: number; inhalt: string; daten: any }>((aufloesen, ablehnen) => {
        const request = Object.assign(
            Readable.from(eingabe === undefined ? [] : [JSON.stringify(eingabe)]),
            { method, url, headers: { "content-type": "application/json" } }
        );
        let status = 200;
        let typ = "";
        const response = {
            setHeader() {},
            writeHead(code: number, header: Record<string, string> = {}) {
                status = code;
                typ = header["Content-Type"] ?? "";
                return this;
            },
            end(inhalt = "") {
                aufloesen({ status, inhalt, daten: typ.includes("application/json") ? JSON.parse(inhalt) : undefined });
            }
        };
        if (!server.emit("request", request, response)) ablehnen(new Error("Kein HTTP-Handler registriert."));
    });
}

const pfad = "/api/fahrzeuge";
const audi = { marke: "Audi", farbe: "Blau", ps: 150, reifenmarke: "Michelin", reifengroesse: 17 };

test("CRUD über die HTTP-Routen mit echter JSON-Datei", async t => {
    const ordner = mkdtempSync(join(tmpdir(), "boxengasse-"));
    t.after(() => rmSync(ordner, { recursive: true, force: true }));
    const datei = join(ordner, "fahrzeuge.json");
    writeFileSync(datei, "[]");
    let server = erstelleServer(datei);
    let id: string;
    const bestand = () => JSON.parse(readFileSync(datei, "utf8"));

    await t.test("Create legt einen Eintrag an und schreibt ihn in die Datei", async () => {
        const ergebnis = await anfrage(server, "POST", pfad, audi);
        assert.equal(ergebnis.status, 201);
        id = ergebnis.daten.id;
        assert.match(id, /^[\w-]+$/);
        assert.deepEqual(ergebnis.daten, { id, ...audi });
        assert.deepEqual(bestand(), [{ id, ...audi }]);
    });

    await t.test("Read liefert nach einem Neustart denselben Bestand", async () => {
        server = erstelleServer(datei);
        const ergebnis = await anfrage(server, "GET", pfad);
        assert.equal(ergebnis.status, 200);
        assert.deepEqual(ergebnis.daten, [{ id, ...audi }]);
    });

    await t.test("Update ändert Farbe, PS und Reifensatz bei gleichbleibender ID", async () => {
        const geaendert = { ...audi, farbe: "Rot", ps: 220, reifenmarke: "Pirelli", reifengroesse: 19 };
        const ergebnis = await anfrage(server, "PUT", pfad + "/" + id, geaendert);
        assert.equal(ergebnis.status, 200);
        assert.deepEqual(ergebnis.daten, { id, ...geaendert });
        server = erstelleServer(datei);
        assert.deepEqual((await anfrage(server, "GET", pfad)).daten, [{ id, ...geaendert }]);
        assert.deepEqual(bestand(), [{ id, ...geaendert }]);
    });

    await t.test("Ungültige Eingaben verändern die Datei nicht", async () => {
        const vorher = bestand();
        assert.equal((await anfrage(server, "POST", pfad, { ...audi, ps: -10 })).status, 400);
        assert.equal((await anfrage(server, "PUT", pfad + "/unbekannt", audi)).status, 404);
        assert.deepEqual(bestand(), vorher);
    });

    await t.test("Delete entfernt den Eintrag dauerhaft", async () => {
        assert.equal((await anfrage(server, "DELETE", pfad + "/" + id)).status, 204);
        assert.equal((await anfrage(server, "DELETE", pfad + "/" + id)).status, 404);
        server = erstelleServer(datei);
        assert.deepEqual((await anfrage(server, "GET", pfad)).daten, []);
        assert.deepEqual(bestand(), []);
    });

    await t.test("HTML, CSS und Browser-JavaScript werden ausgeliefert", async () => {
        assert.match((await anfrage(server, "GET", "/")).inhalt, /Fahrzeugatlas/);
        assert.match((await anfrage(server, "GET", "/style.css")).inhalt, /--akzent/);
        const script = await anfrage(server, "GET", "/src/view/app.ts");
        assert.equal(script.status, 200);
        assert.match(script.inhalt, /import \{ FahrzeugAktionen \} from "\.\/fahrzeug-aktionen\.ts"/);
        const aktionen = await anfrage(server, "GET", "/src/view/fahrzeug-aktionen.ts");
        assert.equal(aktionen.status, 200);
        assert.match(aktionen.inhalt, /export class FahrzeugAktionen/);
        assert.equal((await anfrage(server, "GET", "/data/fahrzeuge.json")).status, 404);
    });
});

test("Modell weist Radpositionen zu und erhöht beim Fahren den Kilometerstand", () => {
    const auto = new Auto("Audi", 150, "Blau", 2018, 32000, 1984, 6.4);
    assert.deepEqual(auto.raeder.map(rad => rad.position),
        ["vorne links", "vorne rechts", "hinten links", "hinten rechts"]);
    assert.equal(auto.motor.hubraum, 1984);
    auto.tanken(10);
    auto.fahren(25);
    assert.equal(auto.tankinhalt, 8.4);
    assert.equal(auto.kilometerstand, 32025);
    assert.throws(() => auto.fahren(-1), RangeError);
    assert.equal(auto.kilometerstand, 32025);
});

test("Garage mit 1050 Stellplätzen speichert Zusatzdaten und lehnt weitere Fahrzeuge ab", async t => {
    const ordner = mkdtempSync(join(tmpdir(), "boxengasse-limit-"));
    t.after(() => rmSync(ordner, { recursive: true, force: true }));
    const datei = join(ordner, "fahrzeuge.json");
    writeFileSync(datei, JSON.stringify(Array.from({ length: 1049 }, (_, i) => ({ id: "auto-" + i, ...audi }))));
    const server = erstelleServer(datei);
    const zusatzdaten = { ...audi, baujahr: 2018, kilometerstand: 32000, hubraum: 1984, verbrauch: 6.4, profilstand: 5.2 };

    const letzter = await anfrage(server, "POST", pfad, zusatzdaten);
    assert.equal(letzter.status, 201);
    const id = letzter.daten.id;
    assert.deepEqual(letzter.daten, { id, ...zusatzdaten });
    const dateiVoll = readFileSync(datei, "utf8");

    const abgelehnt = await anfrage(server, "POST", pfad, audi);
    assert.equal(abgelehnt.status, 409);
    assert.match(abgelehnt.daten.fehler, /Garage voll/);
    assert.equal(readFileSync(datei, "utf8"), dateiVoll);

    const geaendert = { ...zusatzdaten, kilometerstand: 32025 };
    assert.equal((await anfrage(server, "PUT", pfad + "/" + id, geaendert)).status, 200);
    const nachNeustart = (await anfrage(erstelleServer(datei), "GET", pfad)).daten;
    assert.equal(nachNeustart.length, 1050);
    assert.deepEqual(nachNeustart.at(-1), { id, ...geaendert });
    assert.deepEqual(nachNeustart[0], { id: "auto-0", ...audi });

    assert.equal((await anfrage(server, "DELETE", pfad + "/" + id)).status, 204);
    assert.equal((await anfrage(server, "POST", pfad, audi)).status, 201);
});

test("Fahren und Tanken ändern den JSON-Bestand dauerhaft", async t => {
    const ordner = mkdtempSync(join(tmpdir(), "fuhrpark-fahrt-"));
    t.after(() => rmSync(ordner, { recursive: true, force: true }));
    const datei = join(ordner, "fahrzeuge.json");
    writeFileSync(datei, JSON.stringify([{ id: "audi", ...audi, verbrauch: 8 }]));
    const server = erstelleServer(datei);
    const autoPfad = pfad + "/audi";
    const bestand = () => JSON.parse(readFileSync(datei, "utf8"))[0];
    const vorFahrt = bestand();

    assert.equal((await anfrage(server, "POST", autoPfad + "/fahren", { menge: 25 })).status, 400);
    assert.equal((await anfrage(server, "POST", autoPfad + "/fahren", { menge: 25, startstand: 100 })).status, 400);
    assert.deepEqual(bestand(), vorFahrt);

    const getankt = await anfrage(server, "POST", autoPfad + "/tanken", { menge: 60 });
    assert.equal(getankt.status, 200);
    assert.equal(getankt.daten.tankinhalt, 60);
    assert.equal((await anfrage(server, "POST", autoPfad + "/tanken", { menge: 1 })).status, 400);
    assert.equal(bestand().tankinhalt, 60);

    const gefahren = await anfrage(server, "POST", autoPfad + "/fahren", { menge: 25, startstand: 100 });
    assert.equal(gefahren.status, 200);
    assert.equal(gefahren.daten.kilometerstand, 125);
    assert.equal(gefahren.daten.tankinhalt, 58);

    assert.equal((await anfrage(server, "PUT", autoPfad, { ...audi, farbe: "Rot", kilometerstand: 125 })).status, 200);
    const gespeichert = (await anfrage(erstelleServer(datei), "GET", pfad)).daten[0];
    assert.equal(gespeichert.tankinhalt, 58);
    assert.equal(gespeichert.kilometerstand, 125);
    assert.equal(gespeichert.farbe, "Rot");
    const ohneVerbrauch = await anfrage(server, "POST", autoPfad + "/fahren", { menge: 1 });
    assert.equal(ohneVerbrauch.daten.kilometerstand, 126);
    assert.equal(ohneVerbrauch.daten.tankinhalt, 58);
    assert.equal((await anfrage(server, "POST", pfad + "/unbekannt/tanken", { menge: 10 })).status, 404);
    assert.equal((await anfrage(server, "DELETE", autoPfad + "/tanken")).status, 405);
});
