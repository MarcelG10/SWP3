import { Motor } from "../Motor/motor.ts";
import { Rad } from "../Rad/rad.ts";

export class Auto {
    private _marke: string = "";
    private _ps: number = 0;
    private _farbe: string = "";
    private readonly _motor: Motor;
    private _raeder: Rad[];

    constructor(marke: string = "", ps: number, farbe: string = "") {
        this._marke = marke;
        this._ps = ps;
        this._farbe = farbe;
        this._motor = new Motor(ps);
        this._raeder = Array.from({ length: 4 }, () => new Rad());
    }

    get farbe(): string { return this._farbe; }
    set farbe(value: string) { this._farbe = value; }

    get marke(): string { return this._marke; }
    set marke(value: string) { this._marke = value; }

    get ps(): number { return this._ps; }
    set ps(value: number) {
        this._ps = value;
        this._motor.ps = value;
    }

    reifenAustauschen(neueRaeder: Rad[]): void {
        if (neueRaeder.length !== 4) {
            throw new RangeError("Ein Auto muss genau vier Räder haben.");
        }

        this._raeder = [...neueRaeder];
    }

    fahren(): void {
        console.log("Auto data Marke: " + this._marke + ", Ps: " + this._ps + ", Farbe: " + this._farbe + " fährt.");
    }

    tanken(): void {
        console.log("Auto data Marke: " + this._marke + ", Ps: " + this._ps + ", Farbe: " + this._farbe + " wird getankt.");
    }

    printdata(): void {
        console.log("Auto data Marke: " + this._marke + ", Ps: " + this._ps + ", Farbe: " + this._farbe);
    }
}