import { Fliegende } from "./Fliegende.ts";
export class FJoudi extends Fliegende {
    private _Fußball : boolean;
    constructor(n:string, g: number, f: string, mg: number, a : boolean){
        // Elternklasse initialisieren mit super!!!, verweist auf die Elternklasse!!
        super(n,g,f,mg);
        this._Fußball = a;
    }
 
    set Fußball(a:boolean){
        this._Fußball = a;
    }
    get Fußball():boolean{
        return this._Fußball;
    }
    // Überschreibe vorhandene Methode von Fliegende !!!
    override printData() {
        return "FJ ist " + super.printData() + ", fußball ist " + this._Fußball;
    }
    public override nahrungsverbrauch(): number {
        return this.getGewicht() * 0.1;
    }
 
}