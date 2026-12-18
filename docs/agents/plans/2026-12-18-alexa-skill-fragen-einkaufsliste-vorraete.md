---
date: 2026-12-18T12:53:26.036169+00:00
git_commit: 421ecb0b5e26b8a8d284f2de2df4f60f4f11e109
branch: main
story: MZP-049
topic: "Alexa-Skill: Fragen stellen, Einkaufsliste und Vorräte ändern"
tags: [plan, alexa, aws-lambda, firestore, meals, shopping, supplies]
status: ready
---

# PLAN: MZP-049 — Alexa-Skill: Fragen stellen, Einkaufsliste und Vorräte ändern

Ein eigener Alexa-Skill "Mahlzeitenplaner" beantwortet auf den Echos des Haushalts
Fragen zu Wochenplan, Einkaufsliste und Vorräten, setzt Artikel auf die Einkaufsliste
und ändert Vorräte. Er läuft auf AWS Lambda und soll im Haushaltsgebrauch 0 € kosten.

Alle fachlichen Entscheidungen stammen aus der Befragung vom 2026-12-18. Grundlage ist
`docs/agents/research/2026-12-18-zugriff-auf-mahlzeitenplaner.md`.

## Akzeptanzkriterien

### Allgemein

- Der Skill heißt "Mahlzeitenplaner" und läuft auf allen Echos, die auf das Amazon-Konto
  des Entwicklerkontos registriert sind. Er wird nicht veröffentlicht.
- "Alexa, frage Mahlzeitenplaner, …" beantwortet eine Frage und endet. Nach "Alexa,
  öffne Mahlzeitenplaner" bleibt der Skill offen, bis "Stopp" oder keine Antwort kommt.
- Schlägt etwas fehl: "Das hat gerade nicht geklappt. Versuch es bitte gleich noch
  einmal." Eine Änderung wird nie als erledigt angesagt, bevor Firestore sie bestätigt.
- "Heute" richtet sich nach der Zeitzone `Europe/Berlin`.

### Wochenplan erfragen

- "Was gibt es morgen Abend?" → "Morgen Abend gibt es Linsensuppe." Ohne Tag gilt heute.
- "Was gibt es morgen?" nennt alle belegten Plätze des Tages in der Reihenfolge
  Frühstück, Mittagessen, Snack, Abendessen.
- Ein als Reste markierter Platz: "Morgen Abend gibt es Reste von Linsensuppe."
- Nichts eingetragen: "Für morgen Abend ist nichts geplant."
- Tag außerhalb des Planzeitraums: "Für Freitag gibt es noch keinen Plan."
- Nennt jemand keinen einzelnen Tag ("diese Woche"): "Frag mich bitte nach einem
  bestimmten Tag."

### Einkaufsliste

- "Steht Milch auf der Liste?" → "Ja, 2 Liter Milch." bzw. "Nein, Milch steht nicht auf
  der Liste." Offene Einträge gleichen Namens mit verschiedenen Einheiten werden alle
  genannt. Abgehakte Artikel zählen nicht.
- Gibt es nur ähnliche offene Artikel: "Nein, aber Hafermilch steht drauf."
- "Setz zwei Liter Milch auf die Liste" → "2 Liter Milch stehen auf der Liste."
- Steht der Artikel mit gleicher Einheit schon offen drauf, wird addiert: "Milch stand
  schon drauf, jetzt sind es 3 Liter."
- Bei anderer Einheit entsteht wie in der App ein zweiter Eintrag: "2 Liter Milch
  stehen auf der Liste. Achtung, Milch steht dort schon mit einer anderen Einheit."
- Schreibweisen richten sich nach den bekannten Artikeln und Einheiten. Gesprochene
  Einheiten werden zu denen der App: Liter → `l`, Milliliter → `ml`, Gramm → `g`,
  Kilo und Kilogramm → `kg`, Packung → `Pck.`.
- Unbekannte Artikel werden ohne Rückfrage angelegt.

### Vorräte

- "Wie viele Portionen Linsensuppe haben wir noch?" → "Ihr habt noch 4 Portionen
  Linsensuppe." "Haben wir noch Linsensuppe im Haus?" wird gleich beantwortet, mit
  "Ja," bzw. "Nein," davor.
- Kein Vorrat: "Es gibt keine Vorräte von Linsensuppe."
- Unbekanntes Gericht: "Mehl kenne ich nicht als Gericht. Vorräte gibt es nur für
  Gerichte." Es wird nichts angelegt.
- "Leg drei Portionen Linsensuppe in den Vorrat" legt an oder addiert: "Ihr habt jetzt
  7 Portionen Linsensuppe." Ohne Zahl gilt eine Portion.
- Über 99 Portionen wird nichts geändert: "Mehr als 99 Portionen gehen nicht. Ihr habt
  98."
- "Nimm eine Portion Linsensuppe raus" → "Ihr habt noch 3 Portionen Linsensuppe."
- Nach der letzten Portion, **ohne** Rückfrage: "Das war die letzte Portion. Es gibt
  jetzt keine Vorräte mehr von Linsensuppe."
- Mehr entnommen als da war: "Es waren nur 2 Portionen da. Es gibt jetzt keine Vorräte
  mehr von Linsensuppe."

### Gerichtnamen verstehen

- Groß- und Kleinschreibung, Leerzeichen und Bindestriche sind egal: "Linsen Suppe"
  trifft "Linsensuppe" ohne Rückfrage.
- Ein ähnlicher Name: "Meinst du Linsensuppe?" "Ja" führt aus, "Nein" → "Okay, ich habe
  nichts geändert."
- Mehrere (höchstens drei): "Meinst du Linsensuppe oder Linsencurry?" Geantwortet wird
  mit dem Namen.
- Ausgeblendete Gerichte sind ebenfalls ansprechbar.

### Kosten und Sicherheit

- Die Lambda-Funktion hat keine Function URL und kein API Gateway. Nur Alexa mit der
  eigenen Skill-ID darf sie aufrufen.
- Im Repo stehen weder Zugangsdaten noch Gerichte, Artikel oder AWS-Kontonummer.
- Eine Kostenwarnung ab 1 US-Dollar im Monat ist aktiv (AWS rechnet in US-Dollar).

### Anleitung zur Einrichtung

Der Nutzer ist sehbehindert und findet sich auf Webseiten oft schlecht zurecht. Die
Anleitung muss sich deshalb ohne Suchen auf der Seite abarbeiten lassen. Er arbeitet mit
Bildschirmvergrößerung und Screenreader und bedient Webseiten mit der Maus:

- Die Lage wird so beschrieben, dass sie auch in einem vergrößerten Ausschnitt hilft: vom
  Seitenrand oder von der Überschrift aus, samt Hinweis, ob gescrollt werden muss.
- Zu schwer auffindbaren Elementen steht der Suchtext für Strg+F dabei.
- Erscheint etwas außerhalb des gerade betrachteten Ausschnitts (Dialog, Meldung am
  oberen Rand, neuer Tab), wird das vorher angekündigt.

- Jeder Schritt enthält genau eine Handlung: anklicken, eintragen oder auswählen.
- Jeder Abschnitt beginnt mit dem direkten Link zur Seite statt mit einem Weg durch Menüs.
- Knöpfe, Links und Felder stehen mit ihrer genauen Beschriftung da, dazu Art des
  Elements, Überschrift darüber und Lage auf der Seite. Farben, Symbole oder "siehe Bild"
  sind nie die einzige Beschreibung; Bildschirmfotos gibt es nicht.
- Einzutragende Werte stehen einzeln in einem eigenen Block zum Kopieren.
- Nach jeder Handlung steht, woran man den Erfolg erkennt, etwa an der neuen Überschrift.
  Wo Fehler üblich sind, steht daneben, was dann zu tun ist.
- Felder, die leer oder unverändert bleiben, werden ausdrücklich genannt.
- Schritte, die Geld kosten oder schwer rückgängig zu machen sind, sind im Text als
  "Achtung" gekennzeichnet.
- Jeder Abschnitt nennt vorab, was man bereithalten muss, und endet an einer Stelle, an
  der man unterbrechen kann. Die Schritte sind durchnummeriert ("Schritt 3.4"), damit man
  bei Rückfragen die Nummer nennen kann.
- Die Anleitung ist reiner Text mit klaren Überschriften, ohne Tabellen.

### Bewusste Grenzen

- Wochenplan ändern: eigener Folgeplan. Abhaken, Löschen und Vorlesen der ganzen Liste
  gehören nicht dazu.
- Ein Satz enthält einen Artikel. "Milch und Brot" wird **ein** Artikel, die Ansage
  macht das hörbar.
- Mengen sind ganze Zahlen. Statt "ein halbes Kilo" sagt man "500 Gramm".
- Ohne Skillnamen landet "setz Milch auf die Einkaufsliste" auf Amazons eigener Liste.
- Wer in Hörweite eines Echos ist, kann den Skill benutzen.

## Wesentliche Entscheidungen und Abwägungen

1. **AWS Lambda in `eu-west-1` (Irland), direkt im Bezahlplan.**
   - Warum: Alexa-hosted Skills lassen sich seit dem 2026-12-08 nicht mehr anlegen. Der
     Gratis-Plan von AWS endet nach 6 Monaten mit einer Kontosperre. Amazon empfiehlt
     Irland für europäische Skills.
   - Auswirkung: Zahlungsmittel nötig. 1 Mio. Aufrufe und 400.000 GB-Sekunden im Monat
     sind frei; 3.000 Anfragen mit je 1 s und 512 MB brauchen 1.500 GB-Sekunden. Eine
     harte Kostengrenze gibt es nicht, nur die Warnung.
2. **Ordner `alexa/` im App-Repo.**
   - Warum: App und Skill schreiben dieselben Dokumente, deren Aufbau die Security Rules
     nicht prüfen. Regeln und Dokumentformate dürfen nur einmal existieren.
   - Auswirkung: `alexa/` ist wie `SignedInApp.tsx` eine Kompositionswurzel und darf
     `meals` und `shopping` kennen, nicht umgekehrt.
3. **Dokumentformate werden aus den Firestore-Adaptern herausgelöst.**
   - Warum: Die Adapter importieren `firebase/firestore` mit Live-Abfragen. Der Skill
     braucht nur das Lesen und Schreiben der Formate.
   - Auswirkung: reine Umformungsdateien `*Document.ts` mit ausschließlich
     `import type` aus Firebase. Das Verhalten der App ändert sich nicht.
4. **`firebase/firestore/lite` mit dem Haushaltskonto statt Admin SDK.**
   - Warum: Die Security Rules gelten weiter, ein Admin-Schlüssel umginge sie. Lite
     spart Startzeit und kann `runTransaction` und `increment`.
   - Auswirkung: E-Mail und Passwort liegen als SecureString im Parameter Store. Nach
     einem Passwortwechsel müssen sie dort nachgezogen werden.
5. **Bestehende Mengen und Vorräte werden in Transaktionen geändert.**
   - Warum: Die App schreibt absolute Stände. Lesen und Schreiben ohne Transaktion
     könnte eine gleichzeitige Änderung überschreiben.
   - Auswirkung: Die Ports nehmen eine Domänenfunktion entgegen, die in der Transaktion
     auf dem frischen Stand rechnet.
6. **Kein `ask-sdk`.**
   - Warum: `ask-sdk-core` wurde zuletzt 2023 veröffentlicht. Gebraucht werden wenige
     Felder der Anfrage und eine kleine Antwort.
   - Auswirkung: eigene schmale Typen in `alexa/infrastructure/alexaMessages.ts`.
7. **Gerichte und Artikel kommen als Beispielwerte ins Sprachmodell.**
   - Warum: Eigene Slot-Typen geben auch andere Werte zurück, erkennen gelistete aber
     besser. `AMAZON.SearchQuery` lässt sich nicht mit einer Menge kombinieren, und
     Dynamic Entities wirken erst nach der ersten Antwort.
   - Auswirkung: Ein lokales Skript erzeugt das Modell in eine ignorierte Datei, der
     Nutzer lädt sie in der Alexa-Konsole hoch. Neue Gerichte funktionieren meist auch
     ohne neues Modell.
8. **Ausliefern vom eigenen PC.**
   - Warum: So braucht das öffentliche GitHub-Repo keinen AWS-Zugang.
   - Auswirkung: Ein eigener IAM-Nutzer darf nur diese eine Funktion aktualisieren.
     Das Skript prüft vorher die AWS-Kontonummer, damit nie ein anderes auf dem PC
     eingerichtetes AWS-Konto getroffen wird.

9. **AWS wird über eine CloudFormation-Vorlage eingerichtet.**
   - Warum: Die AWS-Konsole ist unübersichtlich. Eine hochgeladene Datei ersetzt viele
     einzelne Formulare und vermeidet Fehler bei den Rechten.
   - Auswirkung: Die Vorlage legt Funktion (mit Platzhalter-Code), Rolle, Alexa-Auslöser
     mit Skill-ID, Protokolle mit 14 Tagen Aufbewahrung, Kostenwarnung und den
     IAM-Nutzer für die Auslieferung an. Von Hand bleiben das Konto, die
     Zwei-Faktor-Anmeldung, die beiden SecureString-Parameter (CloudFormation kann diese
     Art nicht anlegen) und der Zugriffsschlüssel, der sonst in den Ausgaben stünde.
     Zum Entfernen genügt es, den Stack und danach diese Reste zu löschen.

## Ausgangslage

Die App ist eine PWA ohne Backend. Alle Regeln laufen im Browser:

- `src/meals/domain/supply.ts` - `combinedSupply`, `withoutPortions`, `MAXIMUM_COUNT`
- `src/meals/domain/weekPlan.ts` - `MEAL_TIMES`, `shownMealIn`, `isLeftoverIn`
- `src/shopping/domain/addition.ts` - `planAddition`
- `src/shopping/ui/useShoppingList.ts:168-224` - Ablauf des Hinzufügens, im React-Hook
- `src/*/api/firestore*.ts` - Dokumentformate, fest mit den Live-Adaptern verbunden

## Zielbild

```
Echo --> Alexa --> Lambda (alexa/)
                     infrastructure/  Anfrage lesen, Antwort bauen, Firestore lite
                          |
                     application/     ein Use Case je Absicht
                          |
                     domain/          Namen finden, Einheiten, Ansagen, Ports
                          |
          src/meals/domain   src/shopping/domain   src/shared/domain

Firestore <-- dieselben Dokumente --> PWA (aktualisiert sich live)
```

Ablauf mit Rückfrage:

```
"Nimm eine Portion Linsen Suppe mit Wurst raus"
   -> kein genauer Treffer, ein ähnlicher
   -> "Meinst du Linsensuppe?"      Vorhaben liegt in den Sitzungsattributen
"Ja"
   -> Transaktion auf supplies/{id}
   -> "Ihr habt noch 3 Portionen Linsensuppe."
```

## Abstraktionen und Wiederverwendung

- `src/meals/api`
  - `mealDocument.ts`, `supplyDocument.ts`, `weekPlanDocument.ts` - neu, aus den
    `firestore*Client.ts` herausgelöst (`toMeal`, `toSupply`, `toWeekPlan` usw.)
- `src/shopping/api`
  - `shoppingItemDocument.ts`, `knownItemDocument.ts`, `knownUnitDocument.ts` - neu
- `alexa/domain`
  - `householdCalendar.ts` - `todayInHousehold(now)` über `Intl` mit `Europe/Berlin`
  - `spokenName.ts` - `findSpoken(names, spoken)`: genau, ähnlich oder unbekannt
  - `spokenUnit.ts` - gesprochene Einheit ↔ Einheit der App
  - `answers.ts` - alle Ansagetexte
  - `householdPorts.ts` - `WeekPlanReader`, `MealsReader`, `Supplies`, `ShoppingList`,
    `Catalog`
- `alexa/application` - `askForPlannedMeals.ts`, `askForItem.ts`, `askForSupply.ts`,
  `addItem.ts`, `changeSupply.ts`
- `alexa/infrastructure`
  - `handler.ts` - Einstieg der Lambda, prüft die Skill-ID
  - `alexaMessages.ts`, `intentRouting.ts` - Anfrage → Use Case → Antwort
  - `householdSession.ts` - Parameter Store und Anmeldung, zwischen Aufrufen behalten
  - `firestore*.ts` - Adapter der Ports
- `alexa/aws-setup.yaml` - CloudFormation-Vorlage; Eingaben `SkillId` und `WarningEmail`,
  Ausgaben `FunctionArn`, `FunctionName` und `AccountId`
- `alexa/interactionModel/de-DE.template.json` - Absichten und Beispielsätze ohne
  Haushaltsdaten; das erzeugte Modell liegt in `alexa/interactionModel/generated/`
- `alexa/testSupport` - In-Memory-Fakes der Ports

```ts
type Supplies = {
  countOf(mealId: MealId): Promise<number>
  change(
    mealId: MealId,
    changed: (kept: Supply | null) => Supply | null,
  ): Promise<void>
}

type ShoppingList = {
  openItems(): Promise<readonly ShoppingItem[]>
  add(
    item: NewShoppingItem,
    plan: (open: readonly ShoppingItem[]) => AdditionOutcome,
  ): Promise<AdditionOutcome>
}

type SpokenMatch<Named> =
  | { kind: 'exact'; match: Named }
  | { kind: 'similar'; candidates: readonly Named[] }
  | { kind: 'unknown' }
```

`findSpoken` vergleicht zuerst die normalisierten Namen ohne Leerzeichen und
Bindestriche. Sonst gilt als ähnlich, was den anderen Namen enthält (ab 4 Zeichen) oder
nach Levenshtein mindestens zu 75 % übereinstimmt. Die besten drei werden angeboten.

## Logging und Beobachtbarkeit

Eine JSON-Zeile je Anfrage in CloudWatch, Aufbewahrung 14 Tage, ohne Gerichte, Artikel
oder Zugangsdaten:

```
{"intent":"AddItem","outcome":"mergedInto","durationMs":412,"coldStart":false}
{"intent":"ChangeSupply","outcome":"failed","error":"permission-denied","durationMs":233}
```

## Umsetzung

### Phase 1: Durchstich – "Was gibt es heute Abend?"

Abhängigkeiten: keine.

Konten, Absicherung und Auslieferung stehen. Ein echtes Echo beantwortet Fragen nach dem
Wochenplan. Damit sind die größten Unbekannten (Anmeldung aus Lambda, Antwortzeit,
Spracherkennung) als Erstes geklärt.

**Aufgaben**:
- [ ] Als Erstes `docs/alexa-einrichtung.md` schreiben: die Schritte unten einzeln und in
  dieser Reihenfolge, dazu Passwortwechsel, Abschalten und vollständiges Entfernen. Der
  Nutzer kann damit die Konten anlegen, während der Code entsteht. Maßgeblich sind die
  Kriterien unter "Anleitung zur Einrichtung"
- [ ] Beschriftungen vor dem Schreiben an der aktuellen Amazon- und AWS-Dokumentation
  prüfen. Was sich ohne Anmeldung nicht prüfen lässt, in der Anleitung als ungeprüft
  kennzeichnen und beim gemeinsamen Durchgehen berichtigen
- [ ] `toMeal` und `toWeekPlan` samt Hilfsfunktionen und Gegenstücken nach
  `mealDocument.ts` und `weekPlanDocument.ts` verschieben, Adapter darauf umstellen
- [ ] `tsconfig.alexa.json` (ohne DOM) anlegen und in `tsconfig.json` referenzieren;
  `vitest.config.ts` um `alexa/**/*.test.ts` im Projekt `unit` ergänzen
- [ ] `eslint.config.js`: `alexa/domain` darf nur `src/*/domain` importieren,
  `alexa/application` zusätzlich `alexa/domain`, `src/**` nie `alexa/**`;
  `test/domainLayerBoundary.test.ts` zuerst um diese Fälle erweitern
- [ ] Test-getrieben `householdCalendar.ts` (Mitternacht, Sommer- und Winterzeit),
  `answers.ts` und `askForPlannedMeals.ts`
- [ ] `householdSession.ts`: Parameter `/mahlzeitenplaner/email` und
  `/mahlzeitenplaner/password` lesen, `signInWithEmailAndPassword`, Ergebnis behalten
- [ ] Firestore-Lite-Adapter für `WeekPlanReader` und `MealsReader`
- [ ] `alexaMessages.ts`, `intentRouting.ts`, `handler.ts`: `LaunchRequest`,
  `AskForPlannedMeals`, Hilfe, Stopp, Abbrechen, Fallback, `SessionEndedRequest`;
  fremde Skill-ID abweisen
- [ ] `de-DE.template.json` mit `AMAZON.DATE` und Slot-Typ `MealTime` (Frühstück/morgens,
  Mittagessen/mittags, Snack/zwischendurch, Abendessen/abends)
- [ ] `alexa/vite.config.ts`: SSR-Build für Node 24 in eine Datei, `@aws-sdk/*` extern;
  Skripte `build:alexa` und `deploy:alexa`. Die Auslieferung prüft Kontonummer und
  Profil `mahlzeitenplaner` aus `.env.alexa.local` (durch `.env.*` ignoriert)
- [ ] `alexa/aws-setup.yaml` schreiben: Funktion (`nodejs24.x`, 512 MB, Zeitlimit 7 s),
  Rolle nur mit Leserecht auf die beiden Parameter und Schreibrecht auf die eigenen
  Protokolle, Auslöser `alexa-appkit.amazon.com` mit Skill-ID, Budget 1 US-Dollar mit
  E-Mail-Warnung, IAM-Nutzer nur mit `lambda:UpdateFunctionCode` auf diese Funktion
- [ ] `test:alexa` mit den Emulatoren für Auth und Firestore, Haushaltskonto wie in
  `e2e/emulatorHousehold.ts`
- [ ] `.github/workflows/deploy.yml`: `paths-ignore: ['alexa/**']`
- [ ] `docs/architektur/05-bausteinsicht.md` und `README.md` um den Skill ergänzen

**Einrichtung durch den Nutzer** (mit der Anleitung):
- [ ] Amazon-Entwicklerkonto mit dem Amazon-Konto der Echos registrieren
- [ ] Skill "Mahlzeitenplaner" anlegen: Deutsch, Modell Custom, eigener Endpunkt; die
  Skill-ID kopieren
- [ ] AWS-Konto im Bezahlplan anlegen, Zwei-Faktor-Anmeldung für das Hauptkonto
  einschalten, keine Zugriffsschlüssel für das Hauptkonto erzeugen
- [ ] Region Irland (`eu-west-1`) einstellen und beide Parameter als SecureString selbst
  in der AWS-Konsole eintragen, nicht über Claude oder die Kommandozeile
- [ ] `alexa/aws-setup.yaml` bei CloudFormation hochladen, Skill-ID und E-Mail-Adresse
  eintragen, das Anlegen von IAM-Ressourcen bestätigen
- [ ] `FunctionArn` aus den Ausgaben im Skill als Endpunkt der Standardregion eintragen
- [ ] Zugriffsschlüssel für den angelegten IAM-Nutzer erzeugen, auf dem PC als AWS-Profil
  `mahlzeitenplaner` einrichten, `AccountId` und `FunctionName` in `.env.alexa.local`
  eintragen
- [ ] Nach `npm run deploy:alexa`: `de-DE.template.json` in der Alexa-Konsole als
  Sprachmodell hochladen und bauen (ab Phase 2 das erzeugte Modell)
- [ ] Im Reiter "Test" den Skill auf "Entwicklung" stellen und in der Alexa-App unter
  den eigenen Skills prüfen, dass er aktiviert ist

**Automatisierte Verifikation**:
- [ ] `npm run test`, `npm run lint`, `npm run format:check` und `npm run build` sind grün
- [ ] `npm run test:alexa`: Wochenplan und Gerichte werden mit geltenden Security Rules
  gelesen; ein fremdes Konto wird abgewiesen
- [ ] `npm run test:e2e` bleibt nach dem Herauslösen der Formate grün
- [ ] Handlertest: Anfrage mit fremder Skill-ID wird abgewiesen
- [ ] `npm run build:alexa` erzeugt das Paket

**Manuelle Verifikation**:
- [ ] Auf einem Echo: Fragen nach heute, morgen, einem Wochentag und einem Tag außerhalb
  des Plans werden richtig beantwortet, auch beim ersten Aufruf nach längerer Pause
- [ ] Die Kostenwarnung steht in der AWS-Konsole, der Stack meldet `CREATE_COMPLETE`

### Phase 2: Einkaufsliste und Vorräte erfragen

Abhängigkeiten: Phase 1.

**Aufgaben**:
- [ ] `supplyDocument.ts` und `shoppingItemDocument.ts` herauslösen
- [ ] Test-getrieben `spokenName.ts`: genau, getrennt gesprochen, ähnlich, mehrere,
  unbekannt, kurze Namen
- [ ] Test-getrieben `askForItem.ts` und `askForSupply.ts` mit In-Memory-Fakes
- [ ] Rückfragen: Vorhaben in den Sitzungsattributen, `AMAZON.YesIntent`,
  `AMAZON.NoIntent` und `ChooseMeal`; Ja oder Nein ohne offenes Vorhaben führt zur Hilfe
- [ ] Lesende Adapter für `Supplies` und `ShoppingList`
- [ ] Skript `model:alexa`: fragt Passwort verdeckt ab, liest Gerichte und bekannte
  Artikel, schreibt das Modell nach `alexa/interactionModel/generated/`; Ordner in
  `.gitignore` aufnehmen, Hochladen in der Anleitung beschreiben

**Automatisierte Verifikation**:
- [ ] `npm run test`, `npm run lint`, `npm run build`, `npm run test:alexa` sind grün
- [ ] Ein Test des Modellskripts belegt: Namen landen nur in der erzeugten Datei,
  Dubletten entfallen
- [ ] `git check-ignore` bestätigt die erzeugte Modelldatei

**Manuelle Verifikation**:
- [ ] Zehn echte Gerichte und fünf Artikel am Echo erfragen; notieren, was falsch
  verstanden wird, und die 75-%-Schwelle bei Bedarf anpassen

### Phase 3: Artikel auf die Einkaufsliste setzen

Abhängigkeiten: Phase 2.

**Aufgaben**:
- [ ] `knownItemDocument.ts` und `knownUnitDocument.ts` herauslösen
- [ ] Test-getrieben `spokenUnit.ts`: vorhandene Einheit des offenen Artikels vor
  bekannter Einheit vor gesprochener Form; Ansage in der gesprochenen Form
- [ ] Test-getrieben `addItem.ts`: `createShoppingItem`, `canonicalName`,
  `withCanonicalUnit` und `planAddition` wiederverwenden
- [ ] Adapter: beim Zusammenführen den offenen Artikel in der Transaktion neu lesen. Ist
  er inzwischen abgehakt oder gelöscht, einmal neu planen
- [ ] Nutzung wie die App mit `increment(1)` in `knownItems` und `units` zählen. Ein
  Fehler dabei macht das Hinzufügen nicht rückgängig und wird nur geloggt
- [ ] Modell: Absicht `AddItem` mit Menge, Einheit und Artikel in allen Kombinationen

**Automatisierte Verifikation**:
- [ ] `npm run test`, `npm run lint`, `npm run build` sind grün
- [ ] `npm run test:alexa`: zwei gleichzeitige Erhöhungen ergeben die Summe; die
  geschriebenen Dokumente liest der App-Umformer unverändert zurück

**Manuelle Verifikation**:
- [ ] Artikel am Echo hinzufügen: Er erscheint in der geöffneten App, ein zweites Mal
  erhöht die Menge

### Phase 4: Vorräte ändern

Abhängigkeiten: Phase 2.

**Aufgaben**:
- [ ] Test-getrieben `changeSupply.ts` mit `combinedSupply` und `withoutPortions`:
  anlegen, erhöhen, vermindern, letzte Portion, zu viele entnommen, Grenze 99
- [ ] `Supplies.change` als Transaktion; `null` löscht das Dokument
- [ ] Rückfragen aus Phase 2 für beide Absichten nutzen; erst nach "Ja" wird geschrieben
- [ ] Modell: Absichten `AddSupply` und `TakeSupply`
- [ ] `docs/notes.txt`: erledigte Skill-Punkte auf `x` setzen und nach DONE verschieben,
  die Punkte zum Ändern des Wochenplans bleiben stehen

**Automatisierte Verifikation**:
- [ ] `npm run test`, `npm run lint`, `npm run build` sind grün
- [ ] `npm run test:alexa`: gleichzeitige Entnahmen gehen nicht verloren, nach der
  letzten Portion fehlt das Dokument

**Manuelle Verifikation**:
- [ ] Am Echo anlegen, erhöhen und bis zur letzten Portion entnehmen; Ansage ohne
  Rückfrage, die App zeigt jeweils denselben Stand
- [ ] Eine Rückfrage mit "Nein" beantworten: Der Vorrat bleibt gleich
- [ ] Nach einer Woche in der AWS-Abrechnung prüfen, dass keine Kosten entstanden sind

## Notizen zur Umsetzung

- Manuelle Prüfungen werden gesammelt am Ende gemacht. Ausnahme ist der Durchstich aus
  Phase 1, weil alles Weitere darauf aufbaut.
- Reicht die Antwortzeit beim Kaltstart nicht, zuerst den Speicher auf 1024 MB erhöhen.
  Auch das bleibt weit im Freikontingent.
- Noch nicht belegt: wie sich eigene Skills unter Alexa+ in Deutschland verhalten. Der
  Durchstich zeigt es für die vorhandenen Echos.
- Rückweg: den Skill in der Alexa-App deaktivieren, zum vollständigen Entfernen den
  CloudFormation-Stack löschen. Die App ist davon nicht betroffen.

## Verweise

- [Alexa-hosted Skills, Ende der Neuanlage](https://developer.amazon.com/en-US/docs/alexa/ask-overviews/deprecated-features.html)
- [Skill auf AWS Lambda](https://developer.amazon.com/en-US/docs/alexa/custom-skills/host-a-custom-skill-as-an-aws-lambda-function.html)
- [Regeln für Aufrufnamen](https://developer.amazon.com/en-US/docs/alexa/custom-skills/choose-the-invocation-name-for-a-custom-skill.html)
- [Eigene Slot-Typen](https://developer.amazon.com/en-US/docs/alexa/custom-skills/create-and-edit-custom-slot-types.html)
- [Dynamic Entities](https://developer.amazon.com/en-US/docs/alexa/custom-skills/use-dynamic-entities-for-customized-interactions.html)
- [AWS Free Tier](https://aws.amazon.com/free/faqs/), [Lambda-Preise](https://aws.amazon.com/lambda/pricing/), [Parameter Store](https://aws.amazon.com/systems-manager/pricing/)
- [Lambda-Laufzeiten](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html)
