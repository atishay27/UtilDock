import type { CategoryCopyOverrides, ToolCopyOverrides } from './types';

export const categoriesDe: CategoryCopyOverrides = {
  json: {
    blurb: 'JSON lesen, prüfen, reparieren, vergleichen und umformen, ohne die Seite zu verlassen.',
  },
  jwt: {
    blurb: 'Lies, was ein Token behauptet — und prüfe, dass es wirklich signiert wurde.',
  },
  text: {
    name: 'Text',
    blurb: 'Einen Text vermessen und ihn sauber abrichten.',
  },
  encode: {
    name: 'Encoding',
    blurb: 'Texte, Dateien und URLs in eine sichere Form zum Übertragen bringen und wieder lesbar machen.',
  },
};

/**
 * German developers search for these tools in English — "json formatter", not
 * "JSON-Formatierer" — so the names keep the English noun. The keyword lists
 * carry the German phrasings that do get typed, mostly verb forms like "json
 * formatieren" and "json vergleichen".
 */
export const toolsDe: ToolCopyOverrides = {
  'json-formatter': {
    name: 'JSON Formatter',
    tagline: 'Eine unlesbare Antwort formatieren — oder minifizieren',
    does: ['Formatieren', 'Auf eine Zeile minifizieren', 'Schlüssel sortieren', 'Einrückung 2 / 4 / Tab'],
    title: 'JSON Formatter — formatieren und minifizieren',
    description:
      'Kostenloser JSON Formatter und Minifier. Mit beliebiger Einrückung formatieren, auf eine Zeile komprimieren, Schlüssel sortieren. Läuft im Browser.',
    overview:
      'Ein JSON Formatter und Minifier in einem. Formatiere mit zwei, drei oder vier Leerzeichen oder mit Tabs, komprimiere das Dokument zurück auf eine einzige Zeile, oder sortiere die Schlüssel jedes Objekts alphabetisch, damit sich zwei Dateien in der Versionsverwaltung sauber vergleichen lassen. Das Ergebnis aktualisiert sich beim Tippen, und das Dokument wird nie hochgeladen.',
    faqs: [
      {
        q: 'Was ist der Unterschied zwischen JSON formatieren und minifizieren?',
        a: 'Formatieren fügt Einrückung und Zeilenumbrüche hinzu, damit die Struktur lesbar wird. Minifizieren entfernt jedes Byte optionalen Leerraums, und das willst du, bevor du JSON in eine Umgebungsvariable, eine URL oder über die Leitung packst. Beide erzeugen dieselben Daten.',
      },
      {
        q: 'Wozu sollte ich die Schlüssel sortieren?',
        a: 'Zwei Dokumente, die dasselbe beschreiben, ihre Schlüssel aber in unterschiedlicher Reihenfolge auflisten, erzeugen einen verrauschten Text-Diff. Alphabetisch sortiert stehen die Schlüssel in beiden in derselben Reihenfolge, sodass verschobene Schlüssel in der Versionsverwaltung nicht mehr die echten Änderungen verdecken.',
      },
      {
        q: 'Kommt er mit sehr großen Dateien zurecht?',
        a: 'Ja. Parsen und Formatieren laufen in einem Web Worker, sodass Dokumente von mehreren Megabyte neu formatiert werden, ohne dass die Seite beim Tippen nicht mehr reagiert.',
      },
      {
        q: 'Wird mein JSON auf einen Server hochgeladen?',
        a: 'Niemals. Der Formatter ist JavaScript, das in deinem eigenen Tab läuft, und es gibt kein Backend, an das etwas gesendet werden könnte. Er funktioniert auch bei getrennter Netzwerkverbindung weiter.',
      },
    ],
    keywords: [
      'json formatter',
      'json formatieren',
      'json formatter online',
      'json beautifier',
      'json minifizieren',
      'json formatter kostenlos',
      'json formatieren ohne upload',
    ],
  },

  'json-viewer': {
    name: 'JSON Viewer',
    tagline: 'Ein Payload erkunden, das zu groß zum Durchscrollen ist',
    does: ['Einklappbarer Baum', 'Schlüssel und Werte suchen', 'Jeden Pfad kopieren', 'Schafft 100.000+ Knoten'],
    title: 'JSON Viewer — einklappbarer Baum mit Suche',
    description:
      'Kostenloser JSON Viewer. Jedes Dokument als einklappbaren, farbkodierten Baum erkunden, Schlüssel und Werte suchen, Pfade kopieren. Läuft im Browser.',
    overview:
      'Ein JSON Viewer, der aus einer Textwand eine lesbare Struktur macht. Füge eine API-Antwort, eine Konfigurationsdatei oder eine Logzeile ein und erkunde sie als einklappbaren Baum — nach Typ eingefärbt, durchsuchbar nach Schlüssel oder Wert, mit jedem Pfad einen Klick von deiner Zwischenablage entfernt. Nichts wird hochgeladen: das Dokument wird in diesem Tab geparst.',
    faqs: [
      {
        q: 'Ist es sicher, Produktionsdaten in diesen JSON Viewer einzufügen?',
        a: 'Ja. Das Dokument verlässt deinen Browser nie. Es gibt keinen Upload, kein serverseitiges Parsen und keine Anfrage, die deine Daten mitträgt — du kannst die Netzwerkverbindung trennen, und der Viewer arbeitet weiter. Öffne den Netzwerk-Tab deines Browsers, während du ihn benutzt, und du wirst sehen, dass nichts aus dem Editor irgendwohin gesendet wird.',
      },
      {
        q: 'Wie große JSON-Dateien kann er öffnen?',
        a: 'Dokumente von mehreren Megabyte sind kein Problem. Das Parsen läuft in einem Web Worker, sodass die Seite nie einfriert, und es werden nur die gerade sichtbaren Baumzeilen gerendert, sodass Dokumente mit Hunderttausenden Knoten flüssig scrollbar bleiben.',
      },
      {
        q: 'Wie kopiere ich den Pfad zu einem Wert?',
        a: 'Fahr über eine beliebige Zeile und klick auf die Pfad-Schaltfläche. Du erhältst den vollständigen Pfad zu diesem Wert, bereit zum Einfügen in deinen Code oder in einen jq-Ausdruck.',
      },
      {
        q: 'Kostet es etwas oder braucht es ein Konto?',
        a: 'Nein. Jedes Werkzeug auf UtilDock ist kostenlos, werbefrei, ohne Anmeldung und ohne Nutzungslimit.',
      },
    ],
    keywords: [
      'json viewer',
      'json anzeigen',
      'json baum viewer',
      'json online ansehen',
      'json viewer online kostenlos',
      'große json datei ansehen',
    ],
  },

  'json-validator': {
    name: 'JSON Validator',
    tagline: 'Die exakte Zeile finden, an der etwas ablehnt',
    does: ['Exakte Zeile und Spalte', 'JSON Schema 2020-12 / 2019-09 / 07', 'Zu jedem Fehler springen'],
    title: 'JSON Validator — Syntax- und Schemafehler',
    description:
      'Kostenloser JSON Validator. Exakte Zeile und Spalte jedes Syntaxfehlers, dazu Prüfung gegen ein JSON Schema. Läuft vollständig im Browser.',
    overview:
      'Ein JSON Validator, der dir sagt, wo das Problem liegt, nicht nur dass es eines gibt. Jeder Syntaxfehler wird mit exakter Zeile und Spalte gemeldet und im Editor unterstrichen. Schalte die Schemaprüfung ein, und auch die Form deiner Daten wird validiert — gegen JSON Schema Draft 2020-12, 2019-09 oder 07. Sowohl Dokument als auch Schema bleiben in diesem Tab.',
    faqs: [
      {
        q: 'Warum ist mein JSON ungültig, obwohl es korrekt aussieht?',
        a: 'Die üblichen Ursachen sind Schlüssel oder Zeichenketten in einfachen statt doppelten Anführungszeichen, ein Schlüssel ohne Anführungszeichen, ein fehlendes Komma oder ein nicht maskierter Zeilenumbruch oder Backslash in einer Zeichenkette. Der Validator zeigt die genaue Zeile und Spalte, damit du siehst, was zutrifft.',
      },
      {
        q: 'Welche JSON-Schema-Drafts werden unterstützt?',
        a: 'Die Drafts 2020-12, 2019-09 und 07, einschließlich der Standard-Formatschlüsselwörter wie date-time, email und uri. Jeder Verstoß wird mit seinem Pfad aufgelistet, und ein Klick darauf springt im Dokument dorthin.',
      },
      {
        q: 'Werden meine Daten oder mein Schema irgendwohin gesendet?',
        a: 'Nein. Die Validierung läuft als JavaScript in deinem eigenen Tab, sodass ein Produktions-Payload oder ein internes Schema nie deinen Rechner verlässt. Es gibt keinen Server, der sie empfangen könnte.',
      },
      {
        q: 'Kann er JSON Lines oder JSON mit Kommentaren validieren?',
        a: 'Kommentare und abschließende Kommas: ja. Das Dokument wird geprüft, du erfährst, dass es kein striktes JSON ist, und eine Schaltfläche entfernt sie. JSON Lines wird noch nicht unterstützt.',
      },
    ],
    keywords: [
      'json validator',
      'json validieren',
      'json schema validator',
      'json syntax prüfen',
      'json validator online kostenlos',
      'json schema validator online',
    ],
  },

  'json-fix': {
    name: 'JSON Fixer',
    tagline: 'Fehlerhaftes JSON reparieren und jede Änderung sehen',
    does: ['Anführungszeichen und Kommas', 'Schlüssel ohne Anführungszeichen', 'Python-Literale', 'Jede Änderung aufgelistet'],
    title: 'JSON reparieren — ungültiges JSON beheben',
    description:
      'JSON kostenlos online reparieren: Anführungszeichen, Kommas, Schlüssel und fehlende Klammern. Jede Änderung wird gelistet. Läuft im Browser.',
    overview:
      'Eine JSON-Reparatur, die zeigt, was sie tut. Füge ein Dokument ein, das sich nicht parsen lässt, und die reparierte Fassung erscheint daneben, mit einer Liste jeder Änderung, der betroffenen Zeile und einer Markierung für alles, was vermutet werden musste. Lässt sich dem Dokument nicht folgen, wird nichts geändert und du erfährst, wo es hakt. Die Reparatur läuft in diesem Tab, das Dokument wird also nie hochgeladen.',
    faqs: [
      {
        q: 'Welche Fehler im JSON kann er beheben?',
        a: 'Einfache oder typografische Anführungszeichen, Schlüssel und Text ohne Anführungszeichen, fehlende Kommas und Doppelpunkte, doppelte Kommas sowie True, False und None aus Python. Außerdem maskiert er Zeilenumbrüche, Tabulatoren und einzelne Backslashes in Zeichenketten, schreibt Zahlen wie .5 oder +1 um, macht aus NaN, Infinity und undefined null und schließt Klammern, die am Ende des Dokuments offen sind.',
      },
      {
        q: 'Was kann er nicht beheben?',
        a: 'Meist ein fehlendes Anführungszeichen, einen Schlüssel ohne Wert, nicht zueinander passende Klammern oder etwas außerhalb des Dokuments, etwa einen Markdown-Codeblock, einen Funktionsaufruf darum herum oder einen zweiten JSON-Wert dahinter. Dann ändert er nichts und nennt Zeile und Spalte, an der er stehen geblieben ist.',
      },
      {
        q: 'Kann ich dem reparierten JSON vertrauen?',
        a: 'Das Ergebnis lässt sich immer parsen, aber das beweist nicht, dass es das aussagt, was gemeint war. Änderungen, die auf einer Annahme beruhen, sind als vermutet markiert; prüfe diese zuerst. Zwei Fehler übersieht man leicht: Nicht maskierte Anführungszeichen in einer Zeichenkette können als Beginn eines neuen Schlüssels gelesen werden, und ein Windows-Pfad wie C:\\temp enthält mit \\t bereits eine erlaubte Escape-Sequenz und bleibt deshalb ein Tabulator.',
      },
      {
        q: 'Was passiert mit Kommentaren und abschließenden Kommas?',
        a: 'Sie werden aus dem Ergebnis entfernt und gezählt, denn striktes JSON erlaubt beides nicht. Schalte „Strikt machen“ aus, um sie zu behalten, etwa in einer tsconfig.json.',
      },
      {
        q: 'Wird mein JSON für die Reparatur hochgeladen?',
        a: 'Nein. Die Reparatur besteht aus festen Regeln in JavaScript, die in deinem eigenen Tab laufen. Weder ein Server noch ein KI-Modell ist beteiligt, und sie funktioniert auch ohne Netzwerk.',
      },
    ],
    keywords: [
      'json reparieren',
      'json fixer',
      'fix json',
      'json repair',
      'ungültiges json reparieren',
      'json fehler beheben',
      'json reparieren online',
    ],
  },

  'json-diff': {
    name: 'JSON Vergleich',
    tagline: 'Sehen, was sich zwischen zwei Dokumenten wirklich geändert hat',
    does: [
      'Struktureller Vergleich',
      'Ignoriert Schlüsselreihenfolge',
      'Ordnet Array-Elemente per id zu',
      'Nebeneinander',
    ],
    title: 'JSON Diff — zwei Dokumente visuell vergleichen',
    description:
      'Kostenloser JSON-Vergleich. Zwei Dokumente nebeneinander, mit farbkodierten Hinzufügungen, Entfernungen und Änderungen. Läuft im Browser.',
    overview:
      'Ein JSON-Vergleich, in dem du bearbeiten kannst. Die beiden Dokumente stehen als lebende Editoren nebeneinander, mit dem Unterschied dazwischen gezeichnet: Rot markiert, was nur JSON 1 hat, Grün, was nur JSON 2 hat, und die Pfeile in der Naht kopieren einen Block in beide Richtungen — du kannst das Paar also beim Lesen angleichen. Keine Seite ist die Vorlage. Und weil das Urteil strukturell statt textuell ist, zählen umsortierte Schlüssel und andere Einrückung nie als Änderung.',
    faqs: [
      {
        q: 'Was ist der Unterschied zwischen einem JSON-Diff und einem Text-Diff?',
        a: 'Ein Text-Diff vergleicht Zeichen, sodass das Neuformatieren einer Datei oder das Umsortieren ihrer Schlüssel als Hunderte von Änderungen erscheint. Dieses Werkzeug parst zuerst beide Dokumente und vergleicht Werte, sodass nur Unterschiede gemeldet werden, die ändern, was das JSON bedeutet.',
      },
      {
        q: 'Wie werden Arrays verglichen?',
        a: 'Elemente werden über ihre Identität zugeordnet, wo es eine gibt — ein Feld id, key, uuid oder name. Das Einfügen eines Elements am Anfang meldet deshalb eine einzige Hinzufügung, statt jedes nachfolgende Element neu zu schreiben, und Elemente, die sich nur verschoben haben, werden als Verschiebungen gemeldet.',
      },
      {
        q: 'Beeinflussen Schlüsselreihenfolge oder Formatierung das Ergebnis?',
        a: 'Nein. Schlüsselreihenfolge, Einrückung und Leerraum am Zeilenende werden ignoriert. Zwei Dokumente, die sich nur in der Formatierung unterscheiden, gelten als identisch.',
      },
      {
        q: 'Werden die beiden Dokumente irgendwohin hochgeladen?',
        a: 'Nein. Beide werden in einem Web Worker innerhalb dieses Tabs geparst und verglichen. Es wird nichts an einen Server gesendet, und darauf kommt es an, wenn du zwei Produktions-Payloads vergleichst.',
      },
    ],
    keywords: [
      'json diff',
      'json vergleichen',
      'json vergleich online',
      'json unterschiede',
      'zwei json dateien vergleichen',
      'json diff online kostenlos',
    ],
  },

  'json-csv': {
    name: 'JSON CSV Konverter',
    tagline: 'JSON in CSV umwandeln, oder CSV in JSON',
    does: ['Beide Richtungen', 'Verschachteltes wird flach', 'Exakte Zahlen', 'Komma, Semikolon oder Tab'],
    title: 'JSON in CSV umwandeln, und CSV in JSON',
    description:
      'JSON kostenlos online in CSV umwandeln und zurück. Verschachtelte Objekte werden flach, lange Zahlen und führende Nullen bleiben. Läuft im Browser.',
    overview:
      'Ein Konverter, der in beide Richtungen arbeitet und deine Daten nicht stillschweigend verändert. Aus JSON wird eine Tabelle mit einer Zeile je Objekt, aus einer CSV-Datei eine Liste von Objekten. Lange IDs behalten jede Ziffer, führende Nullen bleiben stehen, und was umbenannt oder übersprungen werden musste, steht beim Ergebnis. Die Umwandlung läuft in diesem Tab, das Dokument wird also nie hochgeladen.',
    faqs: [
      {
        q: 'Wie wird verschachteltes JSON zu CSV?',
        a: 'Verschachtelte Objekte werden zu Spalten mit Punkt: Aus {"customer": {"city": "Paris"}} wird die Spalte customer.city. Eine Liste innerhalb einer Zeile steht als JSON in einer Zelle. Jeder Schlüssel, der in irgendeinem Objekt vorkommt, bekommt eine Spalte, in der Reihenfolge des ersten Auftretens.',
      },
      {
        q: 'Werden lange Zahlen oder führende Nullen verändert?',
        a: 'Nein. Zahlen aus JSON werden Ziffer für Ziffer übernommen. Aus CSV wird eine Spalte nur dann zu Zahlen, wenn jede gefüllte Zelle eine Zahl ist, die sich genau gleich zurückschreiben lässt. Eine Spalte mit 007, +91, 1.50, 1e5 oder einer für JavaScript zu großen Ganzzahl bleibt Text. Die Typerkennung lässt sich auch ausschalten.',
      },
      {
        q: 'Was geht bei der Umwandlung verloren?',
        a: 'CSV kann nicht angeben, welchen Typ ein Wert hat. Null, eine leere Zeichenkette und ein fehlender Schlüssel werden alle zu einer leeren Zelle, und der Text "5" sieht aus wie die Zahl 5. Zurück in JSON bleiben Spalten mit Punkt flache Schlüssel wie customer.city, und Listen bleiben Text.',
      },
      {
        q: 'Was passiert mit einer unordentlichen CSV-Datei?',
        a: 'Bei zu kurzen Zeilen fehlen die entsprechenden Schlüssel, überzählige Zellen bekommen eigene Spalten. Doppelte oder leere Spaltennamen werden ersetzt, leere Zeilen übersprungen. All das wird über dem Ergebnis gemeldet. Eine Zelle, deren Anführungszeichen nie geschlossen wird, ist ein Fehler und wird mit Zeile und Spalte angezeigt.',
      },
      {
        q: 'Kann ich die CSV-Datei gefahrlos in Excel oder einer anderen Tabellenkalkulation öffnen?',
        a: 'Eine Zelle, die mit =, +, - oder @ beginnt, kann als Formel ausgeführt werden. Der Konverter meldet solchen Text, und „Formeln entschärfen“ setzt einen Apostroph davor. Excel rundet außerdem Zahlen ab 16 Stellen und entfernt führende Nullen, wenn es eine CSV-Datei direkt öffnet. Importiere die Datei stattdessen, wähle UTF-8 und stelle diese Spalten auf Text.',
      },
      {
        q: 'Werden meine Daten hochgeladen?',
        a: 'Nein. Die Umwandlung ist JavaScript, das in einem Web Worker in deinem eigenen Tab läuft. Es ist kein Server beteiligt, und sie funktioniert auch ohne Netzwerk.',
      },
    ],
    keywords: [
      'json in csv umwandeln',
      'csv in json umwandeln',
      'json zu csv',
      'csv zu json',
      'json to csv',
      'json csv konverter',
    ],
  },

  'json-typescript': {
    name: 'JSON TypeScript Konverter',
    tagline: 'Aus einem JSON-Dokument TypeScript-Typen machen',
    does: ['Interfaces oder Typen', 'Optionale Schlüssel', 'Unions und null', 'Gleiche Formen nur einmal'],
    title: 'JSON in TypeScript umwandeln — Interfaces',
    description:
      'JSON kostenlos online in TypeScript umwandeln: Interfaces oder Typen mit optionalen Schlüsseln, Unions und lesbaren Namen. Läuft im Browser.',
    overview:
      'Füge ein JSON-Dokument ein, etwa eine API-Antwort, und du bekommst beim Tippen die passenden TypeScript-Deklarationen. Jedes verschachtelte Objekt erhält einen benannten Typ, Objekte in einer Liste werden zu einem zusammengeführt, und ein Schlüssel, den nur einige haben, wird als optional markiert. Die Typen sagen, was das Dokument zeigt, und nicht mehr. Sie entstehen in diesem Tab, das Dokument wird also nie hochgeladen.',
    faqs: [
      {
        q: 'Woran erkennt er, dass ein Schlüssel optional ist?',
        a: 'Er vergleicht Objekte an derselben Stelle, etwa die Einträge einer Liste. Fehlt mindestens einem davon ein Schlüssel, den ein anderes hat, bekommt der Schlüssel ein Fragezeichen. Bei nur einem Objekt gibt es nichts zu vergleichen, also ist jeder Schlüssel erforderlich. Ein längeres Beispiel ergibt bessere Typen.',
      },
      {
        q: 'Was passiert mit null, leeren Listen und leeren Objekten?',
        a: 'Ein Wert, der manchmal null ist, wird zu einer Union wie string | null, und einer, der immer null ist, bekommt den Typ null. Aus einer leeren Liste wird unknown[] und aus einem leeren Objekt Record<string, unknown>, denn das Dokument verrät nicht, was sie enthalten würden. Ergänze das von Hand oder füge ein Beispiel ein, in dem sie gefüllt sind.',
      },
      {
        q: 'Wie werden die Typen benannt?',
        a: 'Nach dem Schlüssel, unter dem sie stehen, in PascalCase. Einträge einer Liste stehen im Singular, soweit englische Regeln ihn hergeben: endpoints enthält einen Endpoint. Zwei Objekte mit denselben Schlüsseln und Typen teilen sich eine Deklaration, billingAddress und shippingAddress werden also beide zu Address. Ist ein Name vergeben oder in TypeScript schon belegt, wie Date oder Record, kommt der Name des Elternobjekts davor oder eine Zahl dahinter.',
      },
      {
        q: 'Was können mir die Typen nicht sagen?',
        a: 'Alles, was ein einzelnes Dokument nicht zeigt. Datumsangaben sind in JSON Zeichenketten und bleiben string, ein Statusfeld wird zu string statt zu einer Liste erlaubter Werte, und ein Objekt, das als Nachschlagetabelle dient, wird Schlüssel für Schlüssel ausgeschrieben statt als Record. Außerdem prüfen Typen nichts, während dein Programm läuft. Um Dokumente zu prüfen, nimm ein JSON Schema und den Validator.',
      },
      {
        q: 'Soll ich interface oder type wählen?',
        a: 'Um JSON zu beschreiben, leisten beide fast dasselbe. Ein Interface lässt sich erweitern und führt zu etwas klareren Fehlermeldungen. Ein Typalias kann nicht versehentlich an anderer Stelle ergänzt werden und lässt sich dort übergeben, wo Record<string, unknown> erwartet wird. Wenn dein Projekt schon eines davon nutzt, nimm dieses.',
      },
      {
        q: 'Wird mein JSON hochgeladen?',
        a: 'Nein. Die Typen erzeugt JavaScript, das in einem Web Worker in deinem eigenen Tab läuft. Es ist weder ein Server noch ein KI-Modell beteiligt, und es funktioniert auch ohne Netzwerk.',
      },
    ],
    keywords: [
      'json in typescript umwandeln',
      'json zu typescript',
      'json to typescript',
      'typescript interface aus json',
      'json to ts',
      'typescript typen generieren',
    ],
  },

  'json-share': {
    name: 'JSON teilen',
    tagline: 'JSON in einen Link verwandeln, auf Wunsch mit Passphrase',
    does: ['Nichts wird hochgeladen', 'Passphrase möglich', 'Ablaufdatum möglich', 'Funktioniert offline'],
    title: 'JSON teilen — ein Dokument als Link senden',
    description:
      'JSON als Link teilen, kostenlos und ohne Upload. Auf Wunsch mit Passphrase und Ablaufdatum. Läuft vollständig in deinem Browser.',
    overview:
      'Füge dein JSON ein, drücke „Link erstellen“ und schicke den Link an die Person, die es braucht. Das Dokument steckt im Link selbst, es wird also nichts hochgeladen. Ist es vertraulich, füge eine Passphrase hinzu und, wenn du möchtest, ein Ablaufdatum.',
    faqs: [
      {
        q: 'Wird mein JSON auf einem Server gespeichert?',
        a: 'Nein. Das Dokument wird in den Link selbst gepackt, und der Browser der Person, die ihn öffnet, packt es dort wieder aus. Es kommt nie bei uns an, also haben wir nichts zu speichern. Du kannst die Internetverbindung trennen und trotzdem einen Link erstellen.',
      },
      {
        q: 'Was macht die Passphrase?',
        a: 'Sie verschließt das Dokument, bevor es in den Link kommt. Wer es lesen will, muss dieselbe Passphrase eingeben. Ohne sie kann jeder das Dokument lesen, der den Link bekommt. Wer den Link hat, kann beliebig oft raten, deshalb ist eine längere Passphrase sicherer: Drei oder vier Wörter ohne Zusammenhang eignen sich gut.',
      },
      {
        q: 'Was passiert, wenn ein Link abläuft?',
        a: 'Diese Seite öffnet ihn nicht mehr, auch nicht mit der richtigen Passphrase. Der Link wird nicht gelöscht, und das Datum wird mit der Uhr auf dem Gerät der lesenden Person verglichen. Wer die Passphrase kennt und es darauf anlegt, kann das also umgehen. Wenn du ein Passwort oder einen Schlüssel geteilt hast, ändere ihn danach.',
      },
      {
        q: 'Kann ich einen Link nach dem Senden zurückziehen?',
        a: 'Nein. Wir haben keine Kopie, also gibt es bei uns nichts abzuschalten. Wer das Dokument öffnet, kann es außerdem kopieren. Wenn ein Link später nicht mehr funktionieren soll, lege vor dem Erstellen ein Ablaufdatum fest.',
      },
      {
        q: 'Speichert diese Seite mein JSON?',
        a: 'Was du eingibst, bleibt in diesem Browser, damit es beim Neuladen nicht verloren geht. Drücke „Leeren“, um es zu entfernen. Einen Link, den du öffnest, vergisst diese Seite, wenn du den Tab schließt, und Passphrasen speichert sie nie. Im Verlauf deines Browsers kann der Link aber trotzdem stehen bleiben. Hat der Link keine Passphrase, könnte ihn jeder, der diesen Browser benutzt, wieder öffnen. Lösche ihn deshalb an einem gemeinsam genutzten Computer aus dem Verlauf.',
      },
    ],
    keywords: [
      'json teilen',
      'json online teilen',
      'json als link senden',
      'json link erstellen',
      'json mit passwort schützen',
      'share json',
      'json teilen ohne upload',
    ],
  },
  'jwt-decoder': {
    name: 'JWT Decoder',
    tagline: 'Die Claims eines Tokens lesen — und seine Signatur beweisen',
    does: [
      'Header und Payload',
      'Ablauf in Klartext',
      'Signaturprüfung',
      'Secret oder Public Key',
    ],
    title: 'JWT Decoder — dekodieren und verifizieren',
    description:
      'Kostenloser JWT-Decoder. Header, Payload und Ablaufzeit eines JSON Web Tokens lesen und seine Signatur verifizieren. Token und Schlüssel verlassen den Browser nie.',
    overview:
      'Ein JWT-Decoder, der ein Token in seine drei Teile zerlegt, Header und Payload dekodiert und jeden Claim in Klartext auflistet — Ablauf, „nicht vor“ und Ausstellungszeit als echte Daten statt als Sekunden seit 1970. Access Tokens und ID Tokens eines OAuth-2.0- oder OpenID-Connect-Anbieters sind ebenfalls JWTs und lassen sich hier genauso lesen. Er verifiziert auch die Signatur: Füge das gemeinsame Secret für ein HS-Verfahren oder einen öffentlichen Schlüssel für RS, PS oder ES ein, und die Prüfung läuft über die WebCrypto deines eigenen Browsers. Weder Token noch Schlüssel werden je hochgeladen, und der Schlüssel wird nicht einmal in diesem Browser gespeichert.',
    faqs: [
      {
        q: 'Ist es sicher, ein echtes JWT in diesen Decoder einzufügen?',
        a: 'Ja. Das Token wird von JavaScript in deinem eigenen Tab dekodiert, und es gibt kein Backend, an das es gehen könnte — trenne die Netzwerkverbindung, und der Decoder arbeitet weiter. Bei JWTs zählt das mehr als bei fast allen anderen Daten: Ein Token ist eine aktive Zugangsberechtigung, und wer es auf einer Seite einfügt, die es an einen Server schickt, gibt alles preis, was es gewährt.',
      },
      {
        q: 'Kann er ein Access Token, ein ID Token oder ein Bearer Token dekodieren?',
        a: 'Meistens ja — diese Namen sagen, wofür ein Token da ist, nicht, wie es aufgebaut ist. OAuth 2.0 und OpenID Connect definieren kein eigenes Format, daher sind die Access Tokens und ID Tokens der meisten Anbieter gewöhnliche JWTs und lassen sich hier wie jedes andere dekodieren. Ein Bearer-Präfix, das du aus einem Authorization-Header mitkopiert hast, wird automatisch entfernt, ebenso umschließende Anführungszeichen und verirrte Zeilenumbrüche. Refresh Tokens sind die übliche Ausnahme — siehe die nächste Frage.',
      },
      {
        q: 'Mein Access Token lässt sich nicht dekodieren. Was ist los?',
        a: 'Höchstwahrscheinlich ist es ein opakes Token und kein JWT. Nichts in OAuth 2.0 verlangt, dass der Client ein Access Token lesen kann, und viele Anbieter geben eine zufällige Kennung aus, die nur für den Aussteller etwas bedeutet; er löst sie über einen Token-Introspection-Endpunkt auf. Die Form ist der schnelle Test: Ein JWT besteht aus drei base64url-Segmenten, getrennt durch Punkte, und beginnt fast immer mit eyJ. Enthält deines keine Punkte, stecken darin keine Claims, und kein Decoder kann sie erfinden. Refresh Tokens und opake Session-Tokens verhalten sich absichtlich genauso — sie sind dazu da, vorgezeigt zu werden, nicht untersucht.',
      },
      {
        q: 'Heißt dekodiert auch gültig?',
        a: 'Nein, und der Unterschied ist wesentlich. Header und Payload sind base64url-kodiert, nicht verschlüsselt — wer das Token hat, kann sie lesen. Deshalb gehört in ein JWT nie ein Geheimnis. Erst die Prüfung der Signatur gegen den richtigen Schlüssel sagt dir, dass das Token echt und unverändert ist und dass man seinen Claims trauen kann.',
      },
      {
        q: 'Welche Signaturverfahren kann er prüfen?',
        a: 'HS256, HS384 und HS512 mit einem gemeinsamen Secret sowie RS256/384/512, PS256/384/512 und ES256/384/512 mit einem öffentlichen Schlüssel als PEM-Block, einzelnem JWK oder ganzem JWKS — dann wählt die kid des Tokens den passenden Schlüssel aus. Die Prüfung nutzt die eingebaute WebCrypto des Browsers, es wird also kein Schlüsselmaterial irgendwohin gesendet.',
      },
      {
        q: 'Wird mein Signaturschlüssel oder Secret gespeichert?',
        a: 'Nein. Die meisten Werkzeuge hier sichern deine Eingabe im localStorage, damit ein Neuladen die Arbeit nicht verliert; der Prüfschlüssel ist davon bewusst ausgenommen. Er bleibt im Arbeitsspeicher, wird für die Prüfung benutzt und ist fort, sobald du die Seite verlässt.',
      },
      {
        q: 'Warum wird mein Token als abgelaufen angezeigt?',
        a: 'Der exp-Claim ist ein NumericDate — Sekunden seit 1970 — und der Decoder zeigt ihn als echtes Datum samt der Angabe, wie lange er schon vorbei ist. Ein abgelaufenes Token ist die häufigste Ursache für ein plötzliches 401 von einer API, die eben noch funktionierte. Ein nbf-Claim in der Zukunft bewirkt dasselbe am anderen Ende.',
      },
    ],
    keywords: [
      'jwt decoder',
      'jwt dekodieren',
      'jwt signatur prüfen',
      'json web token decoder',
      'jwt token anzeigen',
      'jwt decoder online kostenlos',
      'jwt dekodieren ohne upload',
    ],
  },

  'jwt-encoder': {
    name: 'JWT Encoder',
    tagline: 'Ein Token aus Claims bauen — und wirklich signieren',
    does: ['Header und Payload', 'HS / RS / PS / ES', 'Ablauf-Presets', 'Signiert mit WebCrypto'],
    title: 'JWT Encoder — Token bauen und signieren',
    description:
      'Kostenloser JWT Encoder. Baue ein JSON Web Token aus eigenen Claims und signiere es mit HS, RS, PS oder ES. Der Schlüssel verlässt den Browser nie.',
    overview:
      'Ein JWT Encoder, der ein echt signiertes Token erzeugt statt einer Base64-Attrappe. Schreibe Header und Payload als JSON, wähle einen Algorithmus und füge das gemeinsame Secret für ein HS-Verfahren oder einen privaten PKCS#8-Schlüssel für RS, PS oder ES ein — die Signatur berechnet die WebCrypto deines eigenen Browsers. Ablauf, Ausstellzeit und „nicht vor“ lassen sich per Preset stempeln, sodass du nie wieder einen Epoch-Wert von Hand umrechnest.',
    faqs: [
      {
        q: 'Ist es sicher, einen Signaturschlüssel hier einzufügen?',
        a: 'Der Schlüssel wird in deinem eigenen Tab benutzt und verworfen — nie gespeichert, und es gibt kein Backend, das ihn empfangen könnte. Dennoch: Ein Signaturschlüssel ist das gefährlichste Geheimnis in jedem System mit JWTs, denn wer ihn hat, kann Tokens erzeugen, die deine Dienste akzeptieren. Für einen Produktionsschlüssel bleibt es die bessere Gewohnheit, Tokens in der eigenen Umgebung zu erzeugen; dieses Werkzeug ist für Entwicklung, Tests und Lernen gedacht.',
      },
      {
        q: 'Mit welchen Algorithmen kann es signieren?',
        a: 'HS256, HS384 und HS512 mit einem gemeinsamen Secret sowie RS256/384/512, PS256/384/512 und ES256/384/512 mit einem privaten Schlüssel als PKCS#8-PEM-Block oder privatem JWK. Es erzeugt auch das ungesicherte `alg: none`-Token, deutlich als beweislos gekennzeichnet — denn so prüfst du, dass dein Verifizierer es ablehnt.',
      },
      {
        q: 'Warum wird mein kurzes Secret abgelehnt?',
        a: 'RFC 7518 verlangt einen HMAC-Schlüssel, der mindestens so lang ist wie der Hash: 32 Byte für HS256, 48 für HS384, 64 für HS512. Browser signieren bereitwillig mit einem Secret aus vier Zeichen, und das entstehende Token lässt sich offline in Sekunden knacken. Der Encoder blockiert das standardmäßig und lässt dich es übergehen, denn ein schwaches Token nachzubauen ist manchmal genau die Aufgabe.',
      },
      {
        q: 'Kann es den Algorithmus in meinem Header überschreiben?',
        a: 'Es schreibt `alg` immer aus dem gewählten Algorithmus, und das mit Absicht. Ein Header, der einen Algorithmus behauptet, während die Signatur mit einem anderen erzeugt wurde, ist kein Token, sondern der Ausgangspunkt der bekanntesten JWT-Schwachstelle. Jedes andere Header-Feld — `kid`, `cty`, beliebige eigene — bleibt genau so, wie du es geschrieben hast.',
      },
      {
        q: 'Wie setze ich die Ablaufzeit?',
        a: 'Drück eines der Ablauf-Presets, und `iat`, `exp` und auf Wunsch `nbf` werden als NumericDate-Sekunden in den Payload gestempelt, alle aus demselben Moment, sodass sie nicht um eine Sekunde auseinanderliegen können. Du kannst die Zahlen auch selbst eintippen; die Presets sind keine Pflicht.',
      },
    ],
    keywords: [
      'jwt encoder',
      'jwt generator',
      'jwt erstellen',
      'jwt signieren online',
      'json web token generator',
      'jwt token generator online',
      'jwt hs256 signieren online',
    ],
  },

  'text-counter': {
    name: 'Textzähler',
    tagline: 'Wörter, Zeichen, Sätze und Absätze auf einmal',
    does: ['Wörter und Zeichen', 'Sätze und Absätze', 'Lesedauer', 'Worthäufigkeit'],
    title: 'Wortzähler — Wörter zählen, Zeichen, Sätze',
    description:
      'Kostenloser Wort- und Zeichenzähler. Wie viele Wörter, Zeichen, Sätze und Absätze — gezählt beim Tippen, mit Lesedauer. Läuft in deinem Browser.',
    overview:
      'Ein Wortzähler, der alles gleichzeitig zählt — Wörter, Zeichen mit und ohne Leerzeichen, Sätze, Absätze, Zeilen und UTF-8-Bytes — und sich beim Tippen aktualisiert. Er schätzt außerdem Lese- und Sprechdauer, verfolgt die Grenzen, gegen die tatsächlich geschrieben wird, und listet die am häufigsten genutzten Wörter. Gezählt wird mit der Unicode-Textsegmentierung des Browsers, sodass Japanisch und Chinesisch nach Wörtern gezählt werden statt als ein einziges riesiges Wort zu erscheinen, und Wörter mit Apostroph werden nicht in zwei geteilt.',
    faqs: [
      {
        q: 'Wie zählt es Wörter auf Japanisch oder Chinesisch?',
        a: 'Richtig — was die meisten Wortzähler nicht tun. Japanisch und Chinesisch setzen keine Leerzeichen zwischen Wörter, also meldet eine Zählung per Leerzeichen-Trennung einen ganzen Absatz als ein Wort. Dieses Werkzeug nutzt die im Browser eingebaute Unicode-Textsegmentierung, die weiß, wo Wörter in jeder Schrift wirklich enden, und misst die Lesedauer für CJK in Zeichen statt in Wörtern pro Minute.',
      },
      {
        q: 'Was zählt als Satz oder als Absatz?',
        a: 'Ein Satz wird nach den Unicode-Regeln zur Satztrennung bestimmt, sodass „Dr. Smith fuhr gestern nach Washington D.C.“ ein Satz ist und nicht drei, und der ideografische Punkt erkannt wird. Ein Absatz ist ein durch eine Leerzeile getrennter Block; enthält der Text gar keine Leerzeilen, zählt jede nicht leere Zeile als einer.',
      },
      {
        q: 'Wie wird die Lesedauer berechnet?',
        a: 'Mit 238 Wörtern pro Minute für alphabetischen Text — dem Median für stilles Lesen allgemeiner Prosa durch Erwachsene — und 400 Zeichen pro Minute für CJK. Die Sprechdauer nutzt die langsameren Werte, die ein Vortragender tatsächlich schafft, rund 140 Wörter pro Minute. Das sind Schätzungen, keine Messungen: dichte Fachtexte laufen langsamer als ein Roman.',
      },
      {
        q: 'Wird mein Text irgendwohin hochgeladen?',
        a: 'Nein. Gezählt wird von JavaScript in deinem eigenen Tab, in einem Web Worker, damit ein langes Dokument die Seite nicht einfriert. Trenne die Netzwerkverbindung, und es läuft weiter. Bei einem Textzähler zählt das mehr, als es klingt, denn was Leute zählen, sind meist Entwürfe, Bewerbungen und unveröffentlichte Texte.',
      },
      {
        q: 'Zeigt es die Zeichenzahl für Twitter oder eine Meta-Beschreibung?',
        a: 'Ja. Das Limit-Panel verfolgt die Grenzen, gegen die meist geschrieben wird — ein Beitrag mit 280 Zeichen, eine SMS mit 160, ein Seitentitel mit 60 und eine Meta-Beschreibung mit 155 — und zeigt, wie viel Platz jeweils bleibt. Die beiden SEO-Werte sind Näherungen, denn Google kürzt nach der dargestellten Breite, nicht nach der Zeichenzahl.',
      },
    ],
    keywords: [
      'wörter zählen',
      'wörterzähler',
      'worte zählen',
      'wie viele wörter',
      'zeichen zählen',
      'wortzähler online',
      'zeichenzähler',
      'sätze zählen',
      'wörter und zeichen zählen kostenlos',
      'lesezeit berechnen',
    ],
  },

  'text-formatter': {
    name: 'Textformatierer',
    tagline: 'Das Chaos aus fremdem Text herausholen',
    does: [
      'Zusatzleerzeichen entfernen',
      'Doppelte Zeilen löschen',
      'Schreibung ändern',
      'Zeichensetzung ordnen',
    ],
    title: 'Textformatierer — unordentlichen Text säubern',
    description:
      'Kostenloser Textformatierer und -reiniger. Entferne Zusatzleerzeichen und doppelte Zeilen, ändere die Schreibung und ordne die Zeichensetzung. Im Browser.',
    overview:
      'Ein Textformatierer, den du steuerst, statt eines, der für dich entscheidet. Jede Operation ist ein Schalter — mehrfache Leerzeichen zusammenfassen, Leerzeichen am Zeilenende entfernen, doppelte oder leere Zeilen löschen, Zeilen sortieren, in Groß-, Klein-, Titel- oder Satzschreibung umwandeln und die Zeichensetzung aufräumen. Nichts läuft, bevor du es einschaltest, und das Werkzeug meldet genau, was jeder Schalter verändert hat — das Ergebnis ist damit etwas zum Annehmen statt zum Nachlesen.',
    faqs: [
      {
        q: 'Kann es Grammatik korrigieren?',
        a: 'Nein, und es sagt das, statt so zu tun. Echte Grammatikkorrektur — Kongruenz, Zeitform, Artikelwahl — braucht entweder einen Server oder ein WebAssembly-Sprachmodell, und diese Seite hat kein Backend und eine Content-Security-Policy, die WebAssembly nicht erlaubt. Stattdessen erledigt es die mechanische Ebene, die meist gemeint ist: wiederholte Wörter, fehlende Leerzeichen nach Satzzeichen, Leerzeichen davor, gerade Anführungszeichen und Großschreibung. Das ist Typografie, wo die richtige Antwort eine Regel ist und kein Urteil.',
      },
      {
        q: 'Was behält „doppelte Zeilen entfernen“?',
        a: 'Das erste Vorkommen jeder Zeile an ihrer ursprünglichen Position, wobei die ganze Zeile exakt verglichen wird. Leerzeilen werden nie dedupliziert, denn sie trennen die Absätze, und sie zusammenzufassen würde das Dokument unbemerkt zu einem einzigen Block umfließen lassen.',
      },
      {
        q: 'Wie geht die Titelschreibung mit Abkürzungen um?',
        a: 'Sie lässt sie in Ruhe. Jedes Wort mit einem Großbuchstaben nach dem ersten — JSON, iPhone, McCarthy — bleibt unangetastet, denn es kleinzuschreiben, um den Anfangsbuchstaben neu großzuschreiben, würde aus JSON ein Json machen. Englische Füllwörter wie „of“ und „the“ bleiben nur auf der englischen Version der Seite klein; hier wird jedes Wort großgeschrieben, weil diese Liste fürs Deutsche nicht taugt.',
      },
      {
        q: 'Zerstört es meinen Code, URLs oder Dezimalzahlen?',
        a: 'Die Regeln zur Zeichensetzung sind genau dafür geschrieben, das zu vermeiden. Nach einem Komma oder Doppelpunkt, dem eine Ziffer folgt, wird nie ein Leerzeichen eingefügt, sodass 1,5 und 12:30 überleben. Ein Punkt erhält nur zwischen einer Kleinbuchstabenfolge und einem Großbuchstaben ein Leerzeichen, was e.g., Node.js, 3.14 und utildock.dev unberührt lässt. Die Regel für typografische Anführungszeichen überspringt alles in Backticks.',
      },
      {
        q: 'Wird mein Text irgendwohin gesendet?',
        a: 'Nein. Jede Umformung läuft in einem Web Worker in deinem eigenen Tab, und es gibt keinen Server von uns, der den Text empfangen könnte. Es funktioniert auch bei getrennter Netzwerkverbindung.',
      },
    ],
    keywords: [
      'text formatieren',
      'leerzeichen entfernen',
      'doppelte zeilen entfernen',
      'text bereinigen online',
      'groß und kleinschreibung ändern',
      'leerzeilen entfernen online',
      'zeilen alphabetisch sortieren',
    ],
  },

  base64: {
    name: 'Base64 kodieren / dekodieren',
    tagline: 'Text oder eine Datei in Base64 umwandeln — oder zurück',
    does: [
      'Text und Dateien',
      'Standard und URL-sicher',
      'Data-URIs',
      'Genaue Fehlerposition',
    ],
    title: 'Base64 kodieren und dekodieren — online',
    description: 'Base64 kostenlos online kodieren und dekodieren, für Text und Dateien. Mit UTF-8, URL-sicherem Base64 und data:-URIs. Läuft im Browser.',
    overview: 'Ein Base64-Konverter für Text und Dateien, in beide Richtungen. Umlaute, Emojis und jede Schrift kommen unversehrt an, eine fehlerhafte Eingabe wird mit Zeile und Spalte gemeldet, und ein Ergebnis, das kein Text ist, bekommst du als Datei statt als Zeichensalat. Die Umwandlung läuft in diesem Tab, es wird also nichts hochgeladen.',
    faqs: [
      {
        q: 'Ist Base64 eine Verschlüsselung?',
        a: 'Nein. Es schreibt dieselben Daten mit 64 unproblematischen Zeichen, und jeder kann das ohne Schlüssel rückgängig machen. Ein Passwort in einem Authorization-Header vom Typ Basic ist so gut wie lesbar. Nimm Base64, um Daten durch Systeme zu bringen, die nur Text annehmen, nie um sie zu verbergen.',
      },
      {
        q: 'Was unterscheidet Standard-Base64 von URL-sicherem Base64?',
        a: 'Zwei Zeichen. Das Standardalphabet enthält + und /, die in einer URL eine eigene Bedeutung haben. Das URL-sichere nimmt stattdessen - und _ und lässt das = am Ende oft weg. Beim Dekodieren werden beide gelesen, ohne dass du etwas einstellen musst.',
      },
      {
        q: 'Was wird beim Dekodieren akzeptiert?',
        a: 'Beide Alphabete, fehlendes Padding, Leerzeichen und Zeilenumbrüche. Dazu data:-URIs, PEM-Blöcke wie Zertifikate und ein Wert, der mit seinem Präfix Basic kopiert wurde. Alles andere ist ein Fehler, mit Zeile und Spalte. Unbekannte Zeichen werden nicht übersprungen, denn dann wäre das Ergebnis unbemerkt falsch.',
      },
      {
        q: 'Warum wird mein Ergebnis nicht angezeigt?',
        a: 'Weil es kein UTF-8-Text ist. Es kann ein Bild sein, ein Archiv, verschlüsselte Daten oder Text in einer älteren Kodierung wie Latin-1. Als Text wäre das Zeichensalat. Deshalb bekommst du die Größe und einen Download mit den exakten Bytes.',
      },
      {
        q: 'Wie groß darf eine Datei sein?',
        a: 'Bis zu 100 MB. Die Arbeit läuft in einem Web Worker, die Seite bleibt also bedienbar, und ein langes Ergebnis wird nur teilweise angezeigt. Base64 ist etwa ein Drittel größer als das Original, eine data:-URI lohnt sich daher nur für kleine Dateien.',
      },
      {
        q: 'Wird meine Eingabe hochgeladen oder gespeichert?',
        a: 'Weder noch. Die Umwandlung ist JavaScript in deinem eigenen Tab und funktioniert auch ohne Netzwerk. Weil Base64 oft Zugangsdaten enthält, wird die Eingabe auch nicht in diesem Browser gespeichert: Beim Neuladen der Seite ist sie weg. Nur die Schalter werden gemerkt.',
      },
    ],
    keywords: [
      'base64 kodieren',
      'base64 dekodieren',
      'base64 decode',
      'base64 encode',
      'base64 decoder online',
      'datei in base64 umwandeln',
      'bild in base64',
    ],
  },

  'url-encoder': {
    name: 'URL kodieren / dekodieren',
    tagline: 'Einen Wert oder eine URL prozentkodieren — oder dekodieren',
    does: [
      'Komponente oder ganze URL',
      '+ als Leerzeichen',
      'Genaue Fehlerposition',
      'Query-Parameter als Liste',
    ],
    title: 'URL kodieren und dekodieren — online',
    description: 'URLs kostenlos online kodieren und dekodieren. Einen Wert oder die ganze URL umwandeln und die Query-Parameter lesen. Läuft im Browser.',
    overview: 'Ein Werkzeug zum Kodieren und Dekodieren von URLs, das die übliche Frage klar stellt: Geht es um einen einzelnen Wert oder um die ganze URL? Es folgt den eingebauten Funktionen von JavaScript, zeigt, wo eine fehlerhafte %-Sequenz steht, und listet die Query-Parameter einer URL lesbar auf. Die Umwandlung läuft in diesem Tab, es wird also nichts hochgeladen.',
    faqs: [
      {
        q: 'encodeURI oder encodeURIComponent?',
        a: 'Für einen Wert, der in eine URL kommt, nimm Komponente. Das arbeitet wie encodeURIComponent und maskiert auch &, = und /, sodass der Wert die URL nicht zerlegen kann. Für eine komplette URL, die nur Leerzeichen oder Umlaute enthält, nimm Ganze URL. Das arbeitet wie encodeURI und lässt diese Zeichen stehen.',
      },
      {
        q: 'Schreibt man ein Leerzeichen als %20 oder als +?',
        a: '%20 ist überall in einer URL richtig. Ein + bedeutet nur in Formulardaten ein Leerzeichen, wozu die meisten Query-Strings gehören. In einem Pfad ist es ein gewöhnliches Pluszeichen. Schalte „+ als Leerzeichen“ ein, wenn du mit Formulardaten arbeitest. Ein echtes Pluszeichen wird dann zu %2B.',
      },
      {
        q: 'Warum lässt sich mein Text nicht dekodieren?',
        a: 'Entweder folgen auf ein % keine zwei Hexadezimalziffern, wie in „100% sicher“, oder die Sequenzen sind kein UTF-8. %E9 zum Beispiel ist ein é in der alten Kodierung Latin-1, UTF-8 schreibt %C3%A9. Das Werkzeug nennt Zeile und Spalte der ersten Stelle.',
      },
      {
        q: 'Warum steht %2520 in meiner URL?',
        a: 'Sie wurde zweimal kodiert. Aus einem Leerzeichen wurde %20, und dann wurde das % selbst zu %25. Dekodiere zweimal, um das Leerzeichen zurückzubekommen. Kodierst du Text, der schon Sequenzen enthält, weist das Werkzeug darauf hin.',
      },
      {
        q: 'Wird meine URL hochgeladen oder gespeichert?',
        a: 'Weder noch. Die Umwandlung ist JavaScript in deinem eigenen Tab, und die URL wird nie aufgerufen. Weil Query-Strings oft Tokens enthalten, wird die Eingabe auch nicht in diesem Browser gespeichert: Beim Neuladen der Seite ist sie weg. Nur die Schalter werden gemerkt.',
      },
    ],
    keywords: [
      'url kodieren',
      'url dekodieren',
      'url encode',
      'url decode',
      'url decoder online',
      'prozentkodierung',
      'query string parameter auslesen',
    ],
  },
};
