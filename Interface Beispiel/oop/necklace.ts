import type { Schloss } from "./schloss.ts";
export class Necklace implements Schloss {
    private _name: string;
    public zustand: boolean;
    constructor(name: string) {
        this._name = name;
        this.zustand = true;
    }
    set name(n: string) {
        this._name = n;
    }
    get name(){
        return this._name;
    }

    aufsperren() {
        this.zustand = false;
        console.log("Necklace ist aufgesperrt");
    }
    zusperren() {
        this.zustand = true;
        console.log("Necklace ist zugesperrt");
    }
    schlosszustand(): boolean {
        return this.zustand;
    }
}
