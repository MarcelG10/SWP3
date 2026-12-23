import type { Schloss } from "./schloss.ts";

export class Haus implements Schloss {
    public zustand = true;

    aufsperren(): void {
        this.zustand = false;
        console.log("Haus ist aufgesperrt");
    }

    zusperren(): void {
        this.zustand = true;
        console.log("Haus ist zugesperrt");
    }
}
