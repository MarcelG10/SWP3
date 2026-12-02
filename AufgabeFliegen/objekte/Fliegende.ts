export abstract class Fliegende {
    private _name: string;
    private _gewicht: number;
    private _farbe: string;
    private _maxgeschwindigkeit: number;
    

    constructor(n: string, g: number, f: string, mg: number){
        this._name = n;
        this._gewicht = g;
        this._farbe = f;
        this._maxgeschwindigkeit = mg;
    }
    set Name(n:string){this._name = n;}
    getName():string{return this._name;}
    setGewicht(g:number){this._gewicht = g;}
    getGewicht():number{return this._gewicht;}
    setFarbe(f:string){this._farbe = f;}
    getFarbe():string{return this._farbe;}
    setMaxgeschwindigkeit(mg:number){this._maxgeschwindigkeit = mg;}
    getMaxgeschwindigkeit():number{return this._maxgeschwindigkeit;}

    public printData(): string {
        return "Name: " + this._name + ", Gewicht: " + this._gewicht + ", Farbe: " + this._farbe + ", Maxgeschwindigkeit: " + this._maxgeschwindigkeit;
    }


    public abstract nahrungsverbrauch(): number;
}