import type { Fahrzeug, Fahrzeugdaten } from "../model/fahrzeugdaten.ts";
import { FahrzeugAktionen } from "./fahrzeug-aktionen.ts";

const serverHinweis = document.querySelector<HTMLElement>("#server-hinweis")!;
const speichern = document.querySelector<HTMLButtonElement>("#speichern")!;
const formular = document.querySelector<HTMLFormElement>("#fahrzeug-form")!;
const felder = document.querySelector<HTMLFieldSetElement>("#formular-felder")!;
const liste = document.querySelector<HTMLUListElement>("#fahrzeuge")!;
const vorlage = document.querySelector<HTMLTemplateElement>("#fahrzeug-vorlage")!;
const suche = document.querySelector<HTMLInputElement>("#suche")!;
const abbrechen = document.querySelector<HTMLButtonElement>("#abbrechen")!;
const neuLaden = document.querySelector<HTMLButtonElement>("#neu-laden")!;
const status = document.querySelector<HTMLElement>("#status")!;
let fahrzeuge: Fahrzeug[] = [];
let bearbeiteteId: string | undefined;
let wartet = false;
let bereit = false;
let kapazitaet = 0;
const fahrzeugAktionen = new FahrzeugAktionen((auto, art) => {
    const bisher = fahrzeuge.find(eintrag => eintrag.id === auto.id);
    const kilometerfeld = feld("kilometerstand");
    if (bearbeiteteId === auto.id && kilometerfeld.value === (bisher?.kilometerstand?.toString() ?? "")) {
        kilometerfeld.value = auto.kilometerstand?.toString() ?? "";
    }
    fahrzeuge = fahrzeuge.map(eintrag => eintrag.id === auto.id ? auto : eintrag);
    zeigeBestand();
    meldung(art === "fahren" ? "Fahrt gespeichert." : "Tankinhalt gespeichert.");
});
const optionaleFelder = ["baujahr", "kilometerstand", "hubraum", "verbrauch", "profilstand"] as const;
const zusatzfilter = optionaleFelder.map(name => ({
    name, eingabe: document.querySelector<HTMLInputElement>("#filter-" + name)!
}));

const leistungsklassen = [
    { von: 1, bis: 99, label: "1–99" },
    { von: 100, bis: 199, label: "100–199" },
    { von: 200, bis: 299, label: "200–299" },
    { von: 300, bis: 499, label: "300–499" },
    { von: 500, bis: Infinity, label: "500+" }
];
let leistungsklasse: typeof leistungsklassen[number] | undefined;
const farbwerte = new Map([
    ["rot", "#ff796e"], ["blau", "#79a9ff"], ["grün", "#74e2a5"], ["gelb", "#f0e864"],
    ["weiß", "#f2f2f5"], ["schwarz", "#8d8e9c"], ["silber", "#bfc5d3"], ["grau", "#a0a4b8"]
]);

const boxenplan = document.querySelector<HTMLElement>("#boxenplan")!;
const boxen = Array.from({ length: 40 }, () => {
    const box = document.createElement("span");
    box.className = "box";
    boxenplan.append(box);
    return box;
});
const balken = document.querySelector<HTMLElement>("#leistungsbalken")!;
const klassentasten = leistungsklassen.map(klasse => {
    const taste = document.createElement("button");
    taste.type = "button";
    taste.disabled = true;
    taste.setAttribute("aria-pressed", "false");
    const balkenfeld = document.createElement("span");
    balkenfeld.className = "balkenfeld";
    balkenfeld.setAttribute("aria-hidden", "true");
    const saeule = document.createElement("span");
    saeule.className = "balken";
    balkenfeld.append(saeule);
    const menge = document.createElement("span");
    menge.className = "menge";
    const beschriftung = document.createElement("span");
    beschriftung.className = "klasse";
    beschriftung.textContent = klasse.label;
    taste.append(menge, balkenfeld, beschriftung);
    taste.addEventListener("click", () => {
        leistungsklasse = leistungsklasse === klasse ? undefined : klasse;
        zeigeBestand();
    });
    balken.append(taste);
    return { taste, menge, saeule };
});

const streckenpunkte = [
    { spurX: 207, spurY: 90, x: 208, y: 38, farbe: "#e7fa53" },
    { spurX: 455, spurY: 29, x: 453, y: 105, farbe: "#a7adff" },
    { spurX: 758, spurY: 207, x: 675, y: 179, farbe: "#ff9c77" },
    { spurX: 511, spurY: 328, x: 526, y: 253, farbe: "#82e6bb" },
    { spurX: 238, spurY: 281, x: 234, y: 216, farbe: "#a4d5ff" }
];

function zeichneRennstrecke(): void {
    const canvas = document.querySelector<HTMLCanvasElement>("#rennstrecke")!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(2, 2);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const strecke = new Path2D(
        "M175 277 C117 278 92 245 105 205 L128 133 C141 97 164 83 200 89 " +
        "L285 103 C325 110 348 101 376 77 L413 45 C443 19 480 27 505 58 " +
        "L552 120 C565 138 590 140 609 127 L643 105 C671 86 711 97 727 128 " +
        "L751 177 C775 227 748 270 704 269 L631 268 C600 267 581 278 560 297 " +
        "L541 315 C521 333 492 331 471 310 L429 269 C407 247 379 245 351 254 " +
        "L292 276 C276 282 255 283 234 281 Z"
    );
    const fahrbahn = ctx.createLinearGradient(94, 215, 767, 150);
    fahrbahn.addColorStop(0, "#323c4a");
    fahrbahn.addColorStop(.52, "#403e59");
    fahrbahn.addColorStop(1, "#3d344e");
    ctx.strokeStyle = "#0e0e15";
    ctx.lineWidth = 31;
    ctx.stroke(strecke);
    ctx.strokeStyle = "#a8a9c2";
    ctx.lineWidth = 23;
    ctx.stroke(strecke);
    ctx.strokeStyle = "#575975";
    ctx.setLineDash([6, 11]);
    ctx.lineWidth = 21;
    ctx.stroke(strecke);
    ctx.setLineDash([]);
    ctx.strokeStyle = fahrbahn;
    ctx.lineWidth = 15;
    ctx.stroke(strecke);
    ctx.strokeStyle = "#c2bfd762";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 8]);
    ctx.stroke(strecke);
    ctx.setLineDash([]);

    const sektoren = [
        ["M105 205 L128 133 C141 97 164 83 200 89 L285 103", "#e7fa53"],
        ["M376 77 L413 45 C443 19 480 27 505 58 L552 120", "#a7adff"],
        ["M727 128 L751 177 C775 227 748 270 704 269", "#ff9c77"],
        ["M560 297 L541 315 C521 333 492 331 471 310 L429 269", "#82e6bb"],
        ["M292 276 C276 282 255 283 234 281 L175 277", "#a4d5ff"]
    ];
    ctx.lineWidth = 2.8;
    for (const [linie, farbe] of sektoren) {
        ctx.strokeStyle = farbe;
        ctx.stroke(new Path2D(linie));
    }
    for (const { spurX, spurY, x, y, farbe } of streckenpunkte) {
        ctx.beginPath();
        ctx.moveTo(spurX, spurY);
        ctx.lineTo(x, y);
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = farbe;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(spurX, spurY, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#151620";
        ctx.fill();
        ctx.stroke();
    }

    ctx.save();
    ctx.translate(317, 267);
    ctx.rotate(-.34);
    for (let zeile = 0; zeile < 4; zeile++) {
        for (let spalte = 0; spalte < 2; spalte++) {
            ctx.fillStyle = (zeile + spalte) % 2 ? "#11131c" : "#f4f1e7";
            ctx.fillRect(spalte * 4 - 4, zeile * 4 - 8, 4, 4);
        }
    }
    ctx.restore();
}

let aktiveMarke: { name: string; key: string } | undefined;
const markenfilterLoesen = document.querySelector<HTMLButtonElement>("#markenfilter-loesen")!;
const streckenmarken = document.querySelector<HTMLElement>("#streckenmarken")!;
const markenTasten = streckenpunkte.map(({ x, y, farbe }) => {
    const taste = document.createElement("button");
    taste.type = "button";
    taste.className = "streckenpunkt";
    taste.hidden = true;
    taste.style.setProperty("--x", x / 840 * 100 + "%");
    taste.style.setProperty("--y", y / 360 * 100 + "%");
    taste.style.setProperty("--punktfarbe", farbe);
    const name = document.createElement("span");
    name.className = "streckenmarke";
    const anzahl = document.createElement("span");
    anzahl.className = "streckenanzahl";
    taste.append(name, anzahl);
    streckenmarken.append(taste);
    return { taste, name, anzahl };
});

function zeigeStreckenmarken(): void {
    const marken = new Map<string, { name: string; key: string; anzahl: number }>();
    for (const auto of fahrzeuge) {
        const key = auto.marke.toLowerCase();
        const vorhanden = marken.get(key);
        if (vorhanden) vorhanden.anzahl++;
        else marken.set(key, { name: auto.marke, key, anzahl: 1 });
    }
    const rangliste = [...marken.values()].sort((a, b) => b.anzahl - a.anzahl || a.name.localeCompare(b.name, "de"));
    markenTasten.forEach(({ taste, name, anzahl }, index) => {
        const marke = rangliste[index];
        taste.hidden = !marke;
        if (!marke) return;
        name.textContent = marke.name;
        anzahl.textContent = String(marke.anzahl);
        const beschriftung = marke.name + " · " + marke.anzahl + " Fahrzeuge";
        taste.setAttribute("aria-label", beschriftung);
        taste.title = beschriftung;
        taste.setAttribute("aria-pressed", String(aktiveMarke?.key === marke.key));
        taste.onclick = () => {
            aktiveMarke = aktiveMarke?.key === marke.key ? undefined : marke;
            zeigeBestand();
        };
    });
    text("streckenstatus", aktiveMarke ? "Markenfilter aktiv: " + aktiveMarke.name : "");
    markenfilterLoesen.hidden = !aktiveMarke;
    if (aktiveMarke) markenfilterLoesen.textContent = aktiveMarke.name + " · Filter lösen";
}

function feld(name: keyof Fahrzeugdaten): HTMLInputElement {
    return formular.elements.namedItem(name) as HTMLInputElement;
}

function text(id: string, wert: string): void {
    document.getElementById(id)!.textContent = wert;
}

function meldung(nachricht: string, fehler = false): void {
    status.textContent = nachricht;
    status.classList.toggle("fehler", fehler);
}

function zeigeFormular(auto?: Fahrzeug): void {
    formular.reset();
    bearbeiteteId = auto?.id;
    text("form-titel", auto ? "Fahrzeug bearbeiten" : "Fahrzeug einchecken");
    text("speichern", auto ? "Änderungen speichern" : "Einchecken");
    abbrechen.hidden = !auto;
    if (auto) {
        feld("marke").value = auto.marke;
        feld("farbe").value = auto.farbe;
        feld("ps").value = String(auto.ps);
        feld("reifenmarke").value = auto.reifenmarke;
        feld("reifengroesse").value = String(auto.reifengroesse);
        for (const name of optionaleFelder) {
            feld(name).value = auto[name]?.toString() ?? "";
        }
        feld("marke").focus();
    }
}

function zeigeInstrumente(): void {
    const psSumme = fahrzeuge.reduce((summe, auto) => summe + auto.ps, 0);
    const durchschnitt = fahrzeuge.length ? Math.round(psSumme / fahrzeuge.length) : 0;
    const skalenende = Math.max(500, Math.ceil(durchschnitt / 500) * 500);
    const winkel = (durchschnitt / skalenende) * 260 + "deg";
    const nadel = document.querySelector<HTMLElement>("#nadel")!;
    const instrument = document.querySelector<HTMLElement>(".drehzahlmesser")!;
    nadel.style.setProperty("--winkel", winkel);
    instrument.style.setProperty("--bogen-winkel", winkel);
    text("durchschnitt", String(durchschnitt));
    text("skala-ende", String(skalenende));

    const frei = Math.max(0, kapazitaet - fahrzeuge.length);
    text("anzahl", String(fahrzeuge.length));
    text("kapazitaet", kapazitaet
        ? "von " + kapazitaet + " · " + (frei ? frei + " frei" : "Garage voll")
        : "Fahrzeuge");
    const belegt = kapazitaet ? fahrzeuge.length / kapazitaet * boxen.length : 0;
    boxen.forEach((box, index) => {
        box.style.setProperty("--belegt", Math.min(1, Math.max(0, belegt - index)) * 100 + "%");
    });

    const mengen = leistungsklassen.map(({ von, bis }) => fahrzeuge.filter(auto => auto.ps >= von && auto.ps <= bis).length);
    const maximum = Math.max(1, ...mengen);
    klassentasten.forEach(({ taste, menge, saeule }, index) => {
        const anzahl = mengen[index];
        const klasse = leistungsklassen[index];
        menge.textContent = String(anzahl);
        saeule.style.setProperty("--hoehe", anzahl ? "max(2px, " + anzahl / maximum * 100 + "%)" : "0");
        taste.disabled = !bereit;
        taste.setAttribute("aria-pressed", String(leistungsklasse === klasse));
        taste.setAttribute("aria-label", klasse.label + " PS, " + anzahl + " Fahrzeuge");
    });
}

function zeigeBestand(): void {
    const suchtext = suche.value.trim().toLowerCase();
    const zahlMitEinheit = suchtext.replace(/\s+(?=ps$|zoll$|["″]$)/, "").replace(/["″]$/, "zoll");
    const aktiveFilter = zusatzfilter.filter(({ eingabe }) => eingabe.value !== "" || eingabe.validity.badInput);
    const sucheAktiv = suchtext !== "" || aktiveFilter.length > 0 || leistungsklasse !== undefined || aktiveMarke !== undefined;
    const treffer = fahrzeuge.filter(auto => {
        const passtZurSuche = [auto.marke, auto.farbe, auto.reifenmarke]
            .some(wert => wert.toLowerCase().includes(suchtext)) ||
            [String(auto.ps), String(auto.reifengroesse), auto.ps + "ps", auto.reifengroesse + "zoll"]
                .includes(zahlMitEinheit);
        const passtZurLeistung = !leistungsklasse || (auto.ps >= leistungsklasse.von && auto.ps <= leistungsklasse.bis);
        const passtZurMarke = !aktiveMarke || auto.marke.toLowerCase() === aktiveMarke.key;
        return passtZurSuche && passtZurLeistung && passtZurMarke &&
            aktiveFilter.every(({ name, eingabe }) => auto[name] === eingabe.valueAsNumber);
    });
    zeigeInstrumente();
    zeigeStreckenmarken();
    text("treffer", sucheAktiv ? treffer.length + " von " + fahrzeuge.length + " Fahrzeugen" : "");
    const leer = document.querySelector<HTMLElement>("#leer")!;
    leer.hidden = treffer.length > 0;
    leer.textContent = bereit
        ? (sucheAktiv ? "Keine Fahrzeuge zur Suche gefunden." : "Die Stellplätze sind frei.")
        : "Bestand wird geladen …";

    liste.replaceChildren();
    for (const auto of treffer) {
        const karte = vorlage.content.cloneNode(true) as DocumentFragment;
        const farbwert = farbwerte.get(auto.farbe.toLowerCase());
        if (farbwert) karte.querySelector<HTMLElement>(".fahrzeug")!.style.setProperty("--fahrzeugfarbe", farbwert);
        karte.querySelector(".marke")!.textContent = auto.marke;
        karte.querySelector(".farbe")!.textContent = auto.farbe;
        karte.querySelector(".ps")!.textContent = auto.ps + " PS";
        karte.querySelector(".reifensatz")!.textContent = auto.reifenmarke + " · " + auto.reifengroesse + "″";
        karte.querySelector(".tank")!.textContent = fahrzeugAktionen.tankAnzeige(auto);
        const details = karte.querySelector<HTMLElement>(".details")!;
        const daten: [number | undefined, string][] = [
            [auto.baujahr, "Baujahr"], [auto.kilometerstand, "km"], [auto.hubraum, "cm³"],
            [auto.verbrauch, "l/100 km"], [auto.profilstand, "mm Profil"]
        ];
        const angaben = daten.filter(([wert]) => wert !== undefined).map(([wert, einheit]) => wert + " " + einheit);
        details.hidden = angaben.length === 0;
        details.querySelector("dd")!.textContent = angaben.join(" · ");
        const bearbeiten = karte.querySelector<HTMLButtonElement>(".bearbeiten")!;
        const loeschen = karte.querySelector<HTMLButtonElement>(".loeschen")!;
        bearbeiten.setAttribute("aria-label", auto.marke + " bearbeiten");
        loeschen.setAttribute("aria-label", auto.marke + " löschen");
        bearbeiten.onclick = () => {
            if (wartet) return;
            zeigeFormular(auto);
            meldung("");
        };
        karte.querySelector<HTMLButtonElement>(".fahren")!.onclick = () => {
            if (!wartet) fahrzeugAktionen.oeffnen(auto, "fahren");
        };
        karte.querySelector<HTMLButtonElement>(".tanken")!.onclick = () => {
            if (!wartet) fahrzeugAktionen.oeffnen(auto, "tanken");
        };
        loeschen.onclick = () => {
            if (!wartet && confirm(auto.marke + " (" + auto.farbe + ") wirklich löschen?")) {
                void aktion(async () => {
                    await api("DELETE", auto.id);
                    fahrzeuge = fahrzeuge.filter(eintrag => eintrag.id !== auto.id);
                    if (bearbeiteteId === auto.id) zeigeFormular();
                    zeigeBestand();
                    meldung("Fahrzeug gelöscht.");
                });
            }
        };
        liste.append(karte);
    }
}

async function api(methode: string, id?: string, daten?: Fahrzeugdaten): Promise<unknown> {
    const antwort = await fetch("/api/fahrzeuge" + (id ? "/" + encodeURIComponent(id) : ""), {
        method: methode,
        headers: daten ? { "Content-Type": "application/json" } : undefined,
        body: daten ? JSON.stringify(daten) : undefined
    });
    if (antwort.status === 204) return;
    if (!antwort.headers.get("content-type")?.includes("application/json")) {
        throw new Error("Diese Seite ist nicht mit der JSON-Speicherung der Boxengasse verbunden.");
    }
    const inhalt = await antwort.json();
    if (!antwort.ok) throw new Error(inhalt.fehler ?? "Die Anfrage ist fehlgeschlagen.");
    if (methode === "GET") {
        kapazitaet = Number(antwort.headers.get("X-Garagenlimit"));
        fahrzeugAktionen.tankkapazitaet = Number(antwort.headers.get("X-Tankkapazitaet"));
    }
    return inhalt;
}

async function aktion(ausfuehren: () => Promise<void>): Promise<void> {
    wartet = true;
    felder.disabled = true;
    try {
        await ausfuehren();
    } catch (fehler) {
        const nachricht = fehler instanceof TypeError
            ? "Der Server ist gerade nicht erreichbar."
            : fehler instanceof Error ? fehler.message : "Die Aktion ist fehlgeschlagen.";
        meldung(nachricht, true);
    } finally {
        wartet = false;
        felder.disabled = false;
        speichern.disabled = !bereit;
    }
}

async function ladeBestand(): Promise<void> {
    neuLaden.hidden = true;
    await aktion(async () => {
        fahrzeuge = await api("GET") as Fahrzeug[];
        bereit = true;
        serverHinweis.hidden = true;
        zeigeBestand();
        meldung("");
    });
    if (!bereit) {
        text("leer", "Bestand konnte nicht geladen werden.");
        neuLaden.hidden = false;
    }
}

formular.addEventListener("submit", event => {
    event.preventDefault();
    if (!bereit || wartet) return;
    const daten: Fahrzeugdaten = {
        marke: feld("marke").value.trim(),
        farbe: feld("farbe").value.trim(),
        ps: feld("ps").valueAsNumber,
        reifenmarke: feld("reifenmarke").value.trim(),
        reifengroesse: feld("reifengroesse").valueAsNumber
    };
    for (const name of optionaleFelder) {
        if (feld(name).value !== "") daten[name] = feld(name).valueAsNumber;
    }
    const id = bearbeiteteId;
    void aktion(async () => {
        const auto = await api(id ? "PUT" : "POST", id, daten) as Fahrzeug;
        fahrzeuge = id ? fahrzeuge.map(eintrag => eintrag.id === id ? auto : eintrag) : [...fahrzeuge, auto];
        zeigeFormular();
        zeigeBestand();
        meldung(id ? "Änderungen gespeichert." : "Fahrzeug eingecheckt.");
    });
});
abbrechen.addEventListener("click", () => { zeigeFormular(); meldung(""); });
function sucheAktualisieren(): void {
    if (bereit) zeigeBestand();
}
suche.addEventListener("input", sucheAktualisieren);
document.querySelector("#zusatzfilter")!.addEventListener("input", sucheAktualisieren);
markenfilterLoesen.addEventListener("click", () => {
    aktiveMarke = undefined;
    zeigeBestand();
    suche.focus();
});
zeichneRennstrecke();
neuLaden.addEventListener("click", () => { void ladeBestand(); });
void ladeBestand();
