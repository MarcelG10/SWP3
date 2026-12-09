import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { Fuhrpark } from "./src/model/fuhrpark.ts";
import { FahrzeugController } from "./src/controller/fahrzeug-controller.ts";

const dateien = new Map([
    ["/", ["index.html", "text/html"]],
    ["/style.css", ["style.css", "text/css"]],
    ["/assets/showroom.jpg", ["assets/showroom.jpg", "image/jpeg"]],
    ["/src/view/app.ts", ["src/view/app.ts", "text/javascript"]],
    ["/src/view/fahrzeug-aktionen.ts", ["src/view/fahrzeug-aktionen.ts", "text/javascript"]]
]);

export function erstelleServer(datei = fileURLToPath(new URL("./data/fahrzeuge.json", import.meta.url))) {
    const controller = new FahrzeugController(new Fuhrpark(datei));

    return createServer(async (anfrage, antwort) => {
        const pfad = anfrage.url?.split("?")[0] ?? "/";
        const api = /^\/api\/fahrzeuge(?:\/([\w-]+)(?:\/(fahren|tanken))?)?$/.exec(pfad);
        try {
            if (api) {
                await controller.bearbeiten(anfrage, antwort, api[1], api[2]);
                return;
            }
            const eintrag = dateien.get(pfad);
            if (!eintrag) {
                antwort.writeHead(404).end("Datei nicht gefunden.");
                return;
            }
            const [dateiPfad, mime] = eintrag;
            const textdatei = mime.startsWith("text/");
            const quelle = await readFile(new URL(dateiPfad, import.meta.url));
            const inhalt = textdatei ? quelle.toString("utf8") : quelle;
            antwort.writeHead(200, {
                "Content-Type": textdatei ? mime + "; charset=utf-8" : mime,
                "Cache-Control": "no-store"
            }).end(dateiPfad.endsWith(".ts") ? stripTypeScriptTypes(quelle.toString("utf8")) : inhalt);
        } catch (fehler) {
            console.error(fehler);
            if (antwort.headersSent) antwort.destroy();
            else antwort.writeHead(500, { "Content-Type": "application/json; charset=utf-8" })
                .end(JSON.stringify({ fehler: "Der Fuhrpark konnte nicht auf die Daten zugreifen." }));
        }
    });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const server = erstelleServer();
    server.on("error", fehler => {
        console.error("Server konnte nicht starten. " + fehler.message);
        process.exitCode = 1;
    });
    server.listen(4273, "127.0.0.1", () => console.log("Fahrzeugatlas läuft unter http://127.0.0.1:4273/"));
}
