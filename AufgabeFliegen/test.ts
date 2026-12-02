import {Fliegende} from "./objekte/Fliegende.ts";
import {FJoudi} from "./objekte/FJoudi.ts";
import {FKrake} from "./objekte/FKrake.ts";
import {Einhorn} from "./objekte/Einhorn.ts";

const fliegende = new Fliegende("name", 400, "rot", 167);
console.log(fliegende.printData());

const fj = new FJoudi("name", 400, "rot", 167, true);
console.log(fj.printData());

const fk = new FKrake("name", 400, "rot", 167, 8);
console.log(fk.printData());

const ei = new Einhorn("name", 400, "rot", 167, 1);
console.log(ei.printData());