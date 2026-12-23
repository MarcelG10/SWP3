import type { Schloss } from "./schloss.ts";

export class Auto implements Schloss {
    public zustand = true;

    aufsperren(): void {
        this.zustand = false;
        console.log("Auto ist aufgesperrt");
    }

    zusperren(): void {
        this.zustand = true;
        console.log("Auto ist zugesperrt");
    }
}
