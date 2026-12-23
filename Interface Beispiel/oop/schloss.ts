export interface Schloss {
    zustand: boolean; // true = geschlossen, false = offen
    aufsperren(): void;
    zusperren(): void;
}