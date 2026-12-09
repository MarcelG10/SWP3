import type { Fahrzeug, Fahrzeugdaten } from "../model/fahrzeugdaten.ts";
import { FahrzeugAktionen } from "./fahrzeug-aktionen.ts";

function element<T extends HTMLElement = HTMLElement>(id: string): T {
    return document.getElementById(id) as T;
}

const diagramm = element<HTMLCanvasElement>("lackdiagramm");
const kontext = diagramm.getContext("2d");
const suche = element<HTMLInputElement>("suche");
const filter = element<HTMLFormElement>("zusatzfilter");
const formular = element<HTMLFormElement>("fahrzeug-form");
const dialog = element<HTMLDialogElement>("erfassung");
const felder = element<HTMLFieldSetElement>("formular-felder");
const register = element<HTMLUListElement>("register-liste");
const akteninhalt = element("akte-inhalt");
const neu = element<HTMLButtonElement>("neu");
const optionaleFelder = ["baujahr", "kilometerstand", "hubraum", "verbrauch", "profilstand"] as const;
const format = new Intl.NumberFormat("de-AT");
const seitenlaenge = 6;

const paletten = [
    { name: "Rot", farbe: "#aa3b35", hell: "#f2d8d1" },
    { name: "Gelb", farbe: "#976310", hell: "#f4e3b2" },
    { name: "Grün", farbe: "#27785e", hell: "#d3ebd7" },
    { name: "Blau", farbe: "#233faf", hell: "#dce3f8" },
    { name: "Neutral", farbe: "#575a68", hell: "#e5e3e1" },
    { name: "Weitere", farbe: "#885586", hell: "#eddded" }
];
const farbnamen = new Map([
    ["rot", 0], ["orange", 0], ["gelb", 1], ["gold", 1], ["grün", 2], ["gruen", 2],
    ["blau", 3], ["türkis", 3], ["schwarz", 4], ["weiß", 4], ["weiss", 4], ["grau", 4], ["silber", 4]
]);

let fahrzeuge: Fahrzeug[] = [];
let treffer: Fahrzeug[] = [];
let kapazitaet = 0;
const fahrzeugAktionen = new FahrzeugAktionen((auto, art) => {
    fahrzeuge = fahrzeuge.map(eintrag => eintrag.id === auto.id ? auto : eintrag);
    zeigeBestand();
    oeffneAkte(auto, false);
    meldung("akte-status", art === "fahren" ? "Fahrt gespeichert." : "Tankinhalt gespeichert.");
});
let seite = 0;
let farbfilter: number | undefined;
let auswahl: Fahrzeug | undefined;
let bearbeiten: Fahrzeug | undefined;
let bereit = false;
let speichert = false;
let hover: string | undefined;
let punkte: { auto: Fahrzeug; x: number; y: number }[] = [];

function farbgruppe(auto: Fahrzeug): number {
    return farbnamen.get(auto.farbe.trim().toLowerCase()) ?? 5;
}

const proben = paletten.map((farbe, index) => {
    const taste = document.createElement("button");
    taste.type = "button";
    taste.className = "lackprobe";
    taste.style.setProperty("--lack", farbe.farbe);
    taste.style.setProperty("--lackhell", farbe.hell);
    const name = document.createElement("span");
    name.textContent = farbe.name;
    const anzahl = document.createElement("strong");
    anzahl.className = "probenanzahl";
    taste.append(name, anzahl);
    taste.addEventListener("click", () => {
        farbfilter = farbfilter === index ? undefined : index;
        sucheAktualisieren();
    });
    element("lackproben").append(taste);
    return { taste, anzahl };
});

function feld(form: HTMLFormElement, name: keyof Fahrzeugdaten): HTMLInputElement {
    return form.elements.namedItem(name) as HTMLInputElement;
}

function meldung(id: string, nachricht: string, fehler = false): void {
    const ziel = element(id);
    ziel.textContent = nachricht;
    ziel.classList.toggle("fehler", fehler);
}

function fahrzeugPasst(auto: Fahrzeug, wort: string, kompakt: string): boolean {
    const textPasst = [auto.marke, auto.farbe, auto.reifenmarke].some(wert => wert.toLowerCase().includes(wort));
    const zahlPasst = [String(auto.ps), String(auto.reifengroesse), auto.ps + "ps", auto.reifengroesse + "zoll"]
        .includes(kompakt);
    return (textPasst || zahlPasst) && (farbfilter === undefined || farbfilter === farbgruppe(auto)) &&
        optionaleFelder.every(name => {
            const eingabe = feld(filter, name);
            return (eingabe.value === "" && !eingabe.validity.badInput) || auto[name] === eingabe.valueAsNumber;
        });
}

function zeichneDiagramm(): void {
    if (!kontext) return;
    const { width, height } = diagramm.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    const dpi = window.devicePixelRatio || 1;
    const pixelbreite = Math.round(width * dpi);
    const pixelhoehe = Math.round(height * dpi);
    if (diagramm.width !== pixelbreite || diagramm.height !== pixelhoehe) {
        diagramm.width = pixelbreite;
        diagramm.height = pixelhoehe;
    }
    kontext.setTransform(dpi, 0, 0, dpi, 0, 0);
    kontext.clearRect(0, 0, width, height);
    const bahn = width / paletten.length;
    paletten.forEach((farbe, i) => {
        kontext.fillStyle = farbe.hell;
        kontext.fillRect(i * bahn, 0, bahn, height);
        kontext.fillStyle = "#ffffff";
        kontext.fillRect(i * bahn, 0, 1, height);
    });
    kontext.strokeStyle = "#36344b55";
    kontext.setLineDash([2, 4]);
    for (const teil of [.15, .312, .474, .636, .798, .96]) {
        kontext.beginPath();
        kontext.moveTo(0, teil * height);
        kontext.lineTo(width, teil * height);
        kontext.stroke();
    }
    kontext.setLineDash([]);

    const oberesEnde = fahrzeuge.reduce((max, auto) => Math.max(max, auto.ps), 501);
    punkte = treffer.map(auto => {
        const gruppe = farbgruppe(auto);
        let hash = 2166136261;
        for (const zeichen of auto.id) hash = Math.imul(hash ^ zeichen.charCodeAt(0), 16777619);
        hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
        const x = (gruppe + .10 + ((hash >>> 0) % 1009) / 1008 * .80) * bahn;
        const anteil = auto.ps > 500 ? .12 - (auto.ps - 500) / (oberesEnde - 500) * .075 : .96 - auto.ps / 500 * .81;
        return { auto, x, y: anteil * height };
    });
    kontext.globalAlpha = .67;
    for (const { auto, x, y } of punkte) {
        kontext.fillStyle = paletten[farbgruppe(auto)].farbe;
        kontext.fillRect(x - 1.75, y - 1.75, 3.5, 3.5);
    }
    kontext.globalAlpha = 1;
    for (const { auto, x, y } of punkte) {
        if (auto.id !== hover && auto.id !== auswahl?.id) continue;
        kontext.strokeStyle = "#20233c";
        kontext.lineWidth = 2;
        kontext.strokeRect(x - 5, y - 5, 10, 10);
        kontext.fillStyle = paletten[farbgruppe(auto)].farbe;
        kontext.fillRect(x - 2.5, y - 2.5, 5, 5);
    }
}

function naechsterPunkt(event: PointerEvent): Fahrzeug | undefined {
    const rahmen = diagramm.getBoundingClientRect();
    const x = event.clientX - rahmen.left;
    const y = event.clientY - rahmen.top;
    let distanz = 13 ** 2;
    let nah: Fahrzeug | undefined;
    for (const punkt of punkte) {
        const abstand = (x - punkt.x) ** 2 + (y - punkt.y) ** 2;
        if (abstand >= distanz) continue;
        distanz = abstand;
        nah = punkt.auto;
    }
    return nah;
}

function setzeVorschau(auto?: Fahrzeug): void {
    if (hover === auto?.id) return;
    hover = auto?.id;
    element("kartenhinweis").textContent = auto ? auto.marke + " · " + auto.farbe + " · " + auto.ps + " PS" : "";
    zeichneDiagramm();
}

function zeigeRegister(): void {
    const gesamtseiten = Math.max(1, Math.ceil(treffer.length / seitenlaenge));
    seite = Math.min(seite, gesamtseiten - 1);
    register.replaceChildren();
    for (const auto of treffer.slice(seite * seitenlaenge, (seite + 1) * seitenlaenge)) {
        const li = document.createElement("li");
        const taste = document.createElement("button");
        taste.type = "button";
        taste.className = "aktenzeile";
        taste.dataset.fahrzeug = auto.id;
        taste.setAttribute("aria-controls", "fahrzeugakte");
        taste.setAttribute("aria-pressed", String(auswahl?.id === auto.id));
        const farbe = paletten[farbgruppe(auto)];
        taste.style.setProperty("--lack", farbe.farbe);
        taste.style.setProperty("--lackhell", farbe.hell);
        const info = document.createElement("span");
        const marke = document.createElement("strong");
        marke.textContent = auto.marke;
        const meta = document.createElement("span");
        meta.className = "meta";
        meta.textContent = auto.farbe + (auto.baujahr === undefined ? "" : " · " + auto.baujahr);
        const leistung = document.createElement("span");
        leistung.className = "leistungswert";
        leistung.textContent = format.format(auto.ps) + " PS";
        info.append(marke, meta);
        const reifen = document.createElement("span");
        reifen.className = "reifenwert";
        reifen.textContent = auto.reifenmarke + " · " + auto.reifengroesse + "″";
        const fuss = document.createElement("span");
        fuss.className = "karten-fuss";
        fuss.append(leistung, reifen);
        taste.append(info, fuss);
        taste.addEventListener("click", () => oeffneAkte(auto));
        li.append(taste);
        register.append(li);
    }
    element("treffer").textContent = treffer.length
        ? format.format(treffer.length) + (treffer.length === 1 ? " Fahrzeug" : " Fahrzeuge")
        : "Keine Treffer";
    element("seitenstand").textContent = (seite + 1) + " / " + gesamtseiten;
    element("seitenwahl").hidden = gesamtseiten === 1;
    element<HTMLButtonElement>("seite-zurueck").disabled = seite === 0;
    element<HTMLButtonElement>("seite-weiter").disabled = seite + 1 === gesamtseiten;
}

function zeigeBestand(): void {
    const wort = suche.value.trim().toLowerCase();
    const kompakt = wort.replace(/\s+(?=ps$|zoll$|["″]$)/, "").replace(/["″]$/, "zoll");
    treffer = fahrzeuge.filter(auto => fahrzeugPasst(auto, wort, kompakt));
    const mengen = paletten.map(() => 0);
    fahrzeuge.forEach(auto => mengen[farbgruppe(auto)]++);
    const maxMenge = Math.max(1, ...mengen);
    proben.forEach(({ taste, anzahl }, i) => {
        taste.style.setProperty("--stapel", mengen[i] / maxMenge * 65 + "%");
        anzahl.textContent = format.format(mengen[i]);
        taste.disabled = !bereit;
        taste.setAttribute("aria-label", paletten[i].name + ", " + mengen[i] + " Fahrzeuge im Bestand");
        taste.setAttribute("aria-pressed", String(farbfilter === i));
    });
    const frei = Math.max(0, kapazitaet - fahrzeuge.length);
    element("kapazitaet").textContent = kapazitaet
        ? format.format(fahrzeuge.length) + " im Bestand · " + (frei ? format.format(frei) + " Plätze frei" : "Garage voll")
        : format.format(fahrzeuge.length) + " im Bestand";
    const belegung = kapazitaet ? Math.min(100, fahrzeuge.length / kapazitaet * 100) : 0;
    element("belegung-fuellung").style.setProperty("--belegung", belegung + "%");
    element("reset-filter").hidden = !wort && farbfilter === undefined &&
        optionaleFelder.every(name => feld(filter, name).value === "" && !feld(filter, name).validity.badInput);
    const erstesPassendesAuto = treffer.find(auto => auto.id === auswahl?.id) ?? treffer[0];
    if (erstesPassendesAuto) oeffneAkte(erstesPassendesAuto, false);
    else leereAkte();
    zeigeRegister();
    zeichneDiagramm();
}

function oeffneAkte(auto: Fahrzeug, fokus = true): void {
    auswahl = auto;
    element("akte-leer").hidden = true;
    akteninhalt.hidden = false;
    meldung("akte-status", "");
    for (const taste of register.querySelectorAll("button")) {
        taste.setAttribute("aria-pressed", String(taste.dataset.fahrzeug === auto.id));
    }
    const probe = paletten[farbgruppe(auto)];
    const lackkarte = element("lackkarte");
    lackkarte.style.setProperty("--lack", probe.farbe);
    lackkarte.style.setProperty("--lackhell", probe.hell);
    element("akte-farbe").textContent = auto.farbe;
    element("akte-ps").textContent = format.format(auto.ps) + " PS";
    element("akte-marke").textContent = auto.marke;
    const liste = element("akte-daten");
    const daten: [string, string | undefined][] = [
        ["Reifenmarke", auto.reifenmarke], ["Reifengröße", format.format(auto.reifengroesse) + " Zoll"],
        ["Tank", fahrzeugAktionen.tankAnzeige(auto)],
        ["Baujahr", auto.baujahr?.toString()],
        ["Kilometerstand", auto.kilometerstand === undefined ? undefined : format.format(auto.kilometerstand) + " km"],
        ["Hubraum", auto.hubraum === undefined ? undefined : format.format(auto.hubraum) + " cm³"],
        ["Verbrauch", auto.verbrauch === undefined ? undefined : format.format(auto.verbrauch) + " l/100 km"],
        ["Profiltiefe", auto.profilstand === undefined ? undefined : format.format(auto.profilstand) + " mm"]
    ];
    liste.replaceChildren();
    for (const [label, wert] of daten) {
        if (wert === undefined) continue;
        const zeile = document.createElement("div");
        const titel = document.createElement("dt");
        const inhalt = document.createElement("dd");
        titel.textContent = label;
        inhalt.textContent = wert;
        zeile.append(titel, inhalt);
        liste.append(zeile);
    }
    zeichneDiagramm();
    if (fokus) element("akte-marke").focus({ preventScroll: matchMedia("(min-width: 721px)").matches });
}

function leereAkte(): void {
    auswahl = undefined;
    akteninhalt.hidden = true;
    element("akte-leer").hidden = false;
}

function zeigeAnsicht(diagrammAktiv: boolean): void {
    element("lackproben").hidden = diagrammAktiv;
    element("atlasblatt").hidden = !diagrammAktiv;
    element("ansicht-galerie").setAttribute("aria-pressed", String(!diagrammAktiv));
    element("ansicht-diagramm").setAttribute("aria-pressed", String(diagrammAktiv));
    if (diagrammAktiv) zeichneDiagramm();
}

function sucheAktualisieren(): void {
    if (!bereit) return;
    seite = 0;
    hover = undefined;
    element("kartenhinweis").textContent = "";
    zeigeBestand();
}

async function api(methode: string, id?: string, daten?: Fahrzeugdaten): Promise<unknown> {
    const antwort = await fetch("/api/fahrzeuge" + (id ? "/" + encodeURIComponent(id) : ""), {
        method: methode,
        headers: daten ? { "Content-Type": "application/json" } : undefined,
        body: daten ? JSON.stringify(daten) : undefined
    });
    if (antwort.status === 204) return;
    const inhalt = await antwort.json();
    if (!antwort.ok) throw new Error(inhalt.fehler ?? "Die Anfrage ist fehlgeschlagen.");
    if (methode === "GET") {
        kapazitaet = Number(antwort.headers.get("X-Garagenlimit"));
        fahrzeugAktionen.tankkapazitaet = Number(antwort.headers.get("X-Tankkapazitaet"));
    }
    return inhalt;
}

async function ladeBestand(): Promise<void> {
    element("neu-laden").hidden = true;
    try {
        fahrzeuge = await api("GET") as Fahrzeug[];
        bereit = true;
        neu.disabled = false;
        element("server-hinweis").hidden = true;
        meldung("status", "");
        zeigeBestand();
    } catch {
        element("kapazitaet").textContent = "Server nicht erreichbar";
        meldung("status", "Der Bestand konnte nicht geladen werden.", true);
        element("neu-laden").hidden = false;
    }
}

function oeffneFormular(auto?: Fahrzeug): void {
    bearbeiten = auto;
    formular.reset();
    meldung("formular-status", "");
    element("form-titel").textContent = auto ? "Fahrzeugakte bearbeiten" : "Fahrzeug aufnehmen";
    formular.querySelector("details")!.open = false;
    if (auto) {
        const namen = ["marke", "farbe", "ps", "reifenmarke", "reifengroesse", ...optionaleFelder] as const;
        for (const name of namen) feld(formular, name).value = auto[name]?.toString() ?? "";
    }
    dialog.showModal();
}

formular.addEventListener("submit", async event => {
    event.preventDefault();
    if (speichert) return;
    const daten: Fahrzeugdaten = {
        marke: feld(formular, "marke").value.trim(),
        farbe: feld(formular, "farbe").value.trim(),
        ps: feld(formular, "ps").valueAsNumber,
        reifenmarke: feld(formular, "reifenmarke").value.trim(),
        reifengroesse: feld(formular, "reifengroesse").valueAsNumber
    };
    for (const name of optionaleFelder) {
        const eingabe = feld(formular, name);
        if (eingabe.value !== "") daten[name] = eingabe.valueAsNumber;
    }

    speichert = true;
    felder.disabled = true;
    try {
        const id = bearbeiten?.id;
        const auto = await api(id ? "PUT" : "POST", id, daten) as Fahrzeug;
        fahrzeuge = id ? fahrzeuge.map(eintrag => eintrag.id === id ? auto : eintrag) : [auto, ...fahrzeuge];
        dialog.close();
        zeigeBestand();
        oeffneAkte(auto);
        meldung("akte-status", id ? "Änderungen gespeichert." : "Fahrzeug aufgenommen.");
    } catch (fehler) {
        meldung("formular-status", fehler instanceof Error ? fehler.message : "Speichern fehlgeschlagen.", true);
    } finally {
        felder.disabled = false;
        speichert = false;
    }
});

element("loeschen").addEventListener("click", async () => {
    const auto = auswahl;
    if (!auto || speichert || !confirm(auto.marke + " (" + auto.farbe + ") wirklich löschen?")) return;
    speichert = true;
    element<HTMLButtonElement>("loeschen").disabled = true;
    try {
        await api("DELETE", auto.id);
        fahrzeuge = fahrzeuge.filter(eintrag => eintrag.id !== auto.id);
        zeigeBestand();
        suche.focus();
        meldung("status", "Fahrzeug gelöscht.");
    } catch (fehler) {
        meldung("akte-status", fehler instanceof Error ? fehler.message : "Löschen fehlgeschlagen.", true);
    } finally {
        element<HTMLButtonElement>("loeschen").disabled = false;
        speichert = false;
    }
});

for (const art of ["fahren", "tanken"] as const) {
    element(art).addEventListener("click", () => {
        if (auswahl && !speichert) fahrzeugAktionen.oeffnen(auswahl, art);
    });
}
neu.addEventListener("click", () => oeffneFormular());
element("bearbeiten").addEventListener("click", () => { if (auswahl && !speichert) oeffneFormular(auswahl); });
element("abbrechen").addEventListener("click", () => { if (!speichert) dialog.close(); });
dialog.addEventListener("cancel", event => { if (speichert) event.preventDefault(); });

element("ansicht-galerie").addEventListener("click", () => zeigeAnsicht(false));
element("ansicht-diagramm").addEventListener("click", () => zeigeAnsicht(true));
element("seite-zurueck").addEventListener("click", () => { seite--; zeigeRegister(); });
element("seite-weiter").addEventListener("click", () => { seite++; zeigeRegister(); });
element("neu-laden").addEventListener("click", () => { void ladeBestand(); });
element("reset-filter").addEventListener("click", () => {
    suche.value = "";
    filter.reset();
    farbfilter = undefined;
    sucheAktualisieren();
    suche.focus();
});
suche.addEventListener("input", sucheAktualisieren);
filter.addEventListener("input", sucheAktualisieren);
filter.addEventListener("submit", event => event.preventDefault());
diagramm.addEventListener("pointermove", event => setzeVorschau(naechsterPunkt(event)));
diagramm.addEventListener("pointerleave", () => setzeVorschau());
diagramm.addEventListener("pointerup", event => {
    const auto = naechsterPunkt(event);
    if (auto) oeffneAkte(auto);
});
new ResizeObserver(zeichneDiagramm).observe(diagramm);
void ladeBestand();
