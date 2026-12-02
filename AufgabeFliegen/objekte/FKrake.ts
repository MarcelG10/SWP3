import { Fliegende } from "./Fliegende.ts";
export class FKrake extends Fliegende {
    private _arme : number;
    constructor(n:string, g: number, f: string, mg: number, a : number){
        // Elternklasse initialisieren mit super!!!, verweist auf die Elternklasse!!
        super(n,g,f,mg);
        this._arme = a;
    }
 
    set Arme(a:number){
        this._arme = a;
    }
    get Arme():number{
        return this._arme;
    }
    // Überschreibe vorhandene Methode von Fliegende !!!
    override printData() {
        return super.printData() + " arme sind " + this._arme;
    }
    
    public override nahrungsverbrauch(): number {
        return 10000;
    }
}