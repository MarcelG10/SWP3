export const RADPOSITIONEN = ["vorne links", "vorne rechts", "hinten links", "hinten rechts"] as const;
export type Radposition = typeof RADPOSITIONEN[number];

export class Rad {
    private _marke: string;
    private _groesse: number;
    readonly profilstand?: number;
    position?: Radposition;

    constructor(marke = "Michelin", groesse = 15, profilstand?: number) {
        this._marke = marke;
        this._groesse = groesse;
        this.profilstand = profilstand;
    }

    get marke(): string { return this._marke; }
    set marke(value: string) { this._marke = value; }
    get groesse(): number { return this._groesse; }
    set groesse(value: number) { this._groesse = value; }
}
