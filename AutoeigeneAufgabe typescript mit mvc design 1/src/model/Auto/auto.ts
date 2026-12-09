import { Motor } from "../Motor/motor.ts";
import { Rad, RADPOSITIONEN } from "../Rad/rad.ts";
import { TANKKAPAZITAET } from "../fahrzeugdaten.ts";

export class Auto {
    private _marke: string;
    private _farbe: string;
    private readonly _motor: Motor;
    private _raeder: Rad[] = [];
    readonly baujahr?: number;
    private _kilometerstand?: number;
    private _tankinhalt?: number;

    constructor(
        marke: string = "", ps: number, farbe: string = "",
        baujahr?: number, kilometerstand?: number, hubraum?: number, verbrauch?: number, tankinhalt?: number
    ) {
        this._marke = marke;
        this._farbe = farbe;
        this.baujahr = baujahr;
        this._kilometerstand = kilometerstand;
        this._tankinhalt = tankinhalt;
        this._motor = new Motor(ps, "Benzin", hubraum, verbrauch);
        this.reifenAustauschen(Array.from({ length: 4 }, () => new Rad()));
    }

    get farbe(): string { return this._farbe; }
    set farbe(value: string) { this._farbe = value; }
    get marke(): string { return this._marke; }
    set marke(value: string) { this._marke = value; }
    get ps(): number { return this._motor.ps; }
    set ps(value: number) { this._motor.ps = value; }
    get motor(): Readonly<Motor> { return this._motor; }
    get kilometerstand(): number | undefined { return this._kilometerstand; }
    get tankinhalt(): number | undefined { return this._tankinhalt; }
    get raeder(): readonly Rad[] { return [...this._raeder]; }

    reifenAustauschen(neueRaeder: Rad[]): void {
        if (neueRaeder.length !== 4 || new Set(neueRaeder).size !== 4) {
            throw new RangeError("Ein Auto muss genau vier verschiedene Rad-Objekte haben.");
        }
        this._raeder = neueRaeder.map((rad, index) => {
            rad.position = RADPOSITIONEN[index];
            return rad;
        });
    }

    fahren(km?: number, startstand?: number): void {
        if (km === undefined) {
            console.log(this._marke + " fährt.");
            return;
        }
        const stand = this._kilometerstand ?? startstand;
        if (stand === undefined || !Number.isSafeInteger(stand) || stand < 0) {
            throw new RangeError("Vor der Fahrt einen gültigen Kilometerstand erfassen.");
        }
        const neuerStand = stand + km;
        if (!Number.isSafeInteger(km) || km <= 0 || !Number.isSafeInteger(neuerStand)) {
            throw new RangeError("Die Strecke muss eine positive ganze Kilometerzahl sein.");
        }
        const bedarf = (this._motor.verbrauch ?? 0) * (km / 100);
        if (bedarf > 0) {
            const rest = (this._tankinhalt ?? 0) - bedarf;
            if (rest < -1e-9) throw new RangeError("Zu wenig Kraftstoff für diese Strecke. Bitte zuerst tanken.");
            this._tankinhalt = Math.max(0, rest);
        }
        this._kilometerstand = neuerStand;
    }

    tanken(liter?: number): void {
        if (liter === undefined) {
            console.log(this._marke + " wird getankt.");
            return;
        }
        if (!Number.isFinite(liter) || liter <= 0) {
            throw new RangeError("Gib eine positive Menge in Litern ein.");
        }
        const neuerInhalt = (this._tankinhalt ?? 0) + liter;
        if (neuerInhalt > TANKKAPAZITAET + 1e-9) {
            throw new RangeError("Diese Menge passt nicht in den Tank. Maximal " + TANKKAPAZITAET + " Liter.");
        }
        this._tankinhalt = Math.min(neuerInhalt, TANKKAPAZITAET);
    }

    printdata(): void {
        console.log("Auto data Marke: " + this._marke + ", Ps: " + this.ps + ", Farbe: " + this._farbe);
    }
}
