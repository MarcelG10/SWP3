export class Motor {
    private _ps: number;
    private _kraftstoff: string;
    readonly hubraum?: number;
    readonly verbrauch?: number;

    constructor(ps: number, kraftstoff = "Benzin", hubraum?: number, verbrauch?: number) {
        this._ps = ps;
        this._kraftstoff = kraftstoff;
        this.hubraum = hubraum;
        this.verbrauch = verbrauch;
    }

    get ps(): number { return this._ps; }
    set ps(value: number) { this._ps = value; }
    get kraftstoff(): string { return this._kraftstoff; }
    set kraftstoff(value: string) { this._kraftstoff = value; }
}
