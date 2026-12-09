// Anzeige holen und Startwerte setzen
const anzeige = document.getElementById("display");

let a = 0;
let rechenzeichen = "";
let neueZahl = true;

// Ziffer anzeigen oder anhängen
function eingeben(ziffer) {
    if (neueZahl || anzeige.value === "0") {
        anzeige.value = ziffer;
    } else {
        anzeige.value += ziffer;
    }
    neueZahl = false;
}

// a und das Rechenzeichen speichern
function zeichenWaehlen(zeichen) {
    if (anzeige.value === "Fehler") return;

    a = Number(anzeige.value);
    rechenzeichen = zeichen;
    neueZahl = true;
}

// b lesen und Ergebnis anzeigen
function berechnen() {
    if (rechenzeichen === "" || neueZahl) return;

    const b = Number(anzeige.value);
    let ergebnis;

    if (rechenzeichen === "+") {
        ergebnis = a + b;
    } else if (rechenzeichen === "-") {
        ergebnis = a - b;
    } else if (rechenzeichen === "*") {
        ergebnis = a * b;
    } else if (rechenzeichen === "/") {
        if (b === 0) {
            ergebnis = "Fehler";
        } else {
            ergebnis = a / b;
        }
    }

    anzeige.value = ergebnis;
    rechenzeichen = "";
    neueZahl = true;
}

// Anzeige auf 0 setzen
function loeschen() {
    anzeige.value = "0";
    rechenzeichen = "";
    neueZahl = true;
}