export const TANKKAPAZITAET = 60;
export type Fahrzeugaktion = "fahren" | "tanken";

export interface Fahrzeugdaten {
    marke: string;
    farbe: string;
    ps: number;
    reifenmarke: string;
    reifengroesse: number;
    baujahr?: number;
    kilometerstand?: number;
    hubraum?: number;
    verbrauch?: number;
    profilstand?: number;
    tankinhalt?: number;
}

export interface Fahrzeug extends Fahrzeugdaten {
    id: string;
}

export function liesFahrzeugdaten(wert: unknown): Fahrzeugdaten | undefined {
    if (typeof wert !== "object" || wert === null) return;
    const {
        marke, farbe, ps, reifenmarke, reifengroesse, baujahr, kilometerstand, hubraum, verbrauch, profilstand, tankinhalt
    } = wert as Partial<Fahrzeugdaten>;
    if (typeof marke !== "string" || typeof farbe !== "string" ||
        typeof reifenmarke !== "string" || typeof ps !== "number" ||
        typeof reifengroesse !== "number") return;

    const daten = {
        marke: marke.trim(), farbe: farbe.trim(), reifenmarke: reifenmarke.trim(), ps, reifengroesse,
        baujahr, kilometerstand, hubraum, verbrauch, profilstand, tankinhalt
    };
    if (!daten.marke || daten.marke.length > 60 || !daten.farbe || daten.farbe.length > 40 ||
        !daten.reifenmarke || daten.reifenmarke.length > 60 ||
        !Number.isSafeInteger(ps) || ps <= 0 ||
        !Number.isSafeInteger(reifengroesse) || reifengroesse <= 0) return;

    if (baujahr !== undefined && (!Number.isSafeInteger(baujahr) || baujahr < 1886 || baujahr > 9999)) return;
    if (kilometerstand !== undefined && (!Number.isSafeInteger(kilometerstand) || kilometerstand < 0)) return;
    if (hubraum !== undefined && (!Number.isSafeInteger(hubraum) || hubraum < 0)) return;
    if (verbrauch !== undefined && (!Number.isFinite(verbrauch) || verbrauch < 0)) return;
    if (profilstand !== undefined && (!Number.isFinite(profilstand) || profilstand < 0)) return;

    if (tankinhalt !== undefined && (!Number.isFinite(tankinhalt) || tankinhalt < 0 || tankinhalt > TANKKAPAZITAET)) return;

    return daten;
}
