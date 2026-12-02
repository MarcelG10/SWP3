import { Fliegende } from "./Fliegende.ts";
export class Einhorn extends Fliegende {
    public override nahrungsverbrauch(): number {
      throw new Error("Method not implemented.");
    }
    private _horn : number;
    constructor(n:string, g: number, f: string, mg: number, a : number){
        // Elternklasse initialisieren mit super!!!, verweist auf die Elternklasse!!
        super(n,g,f,mg);
        this._horn = a;
    }
 
    set Horn(a:number){
        this._horn = a;
    }
    get Horn():number{
        return this._horn;
    }
    // Überschreibe vorhandene Methode von Fliegende !!!
    override printData() {
        return super.printData() + " horn sind " + this._horn;
    }
 
}