---
date: 2026-12-18T12:09:30.313011+00:00
git_commit: 421ecb0b5e26b8a8d284f2de2df4f60f4f11e109
branch: main
topic: "Was kann die App unter ../Mahlzeitenplaner, und wie kann ein Alexa-Skill auf Mahlzeiten, Einkaufsliste und Vorräte zugreifen?"
tags: [research, codebase, mahlzeitenplaner, firestore, firebase-auth, alexa]
status: complete
---

# Untersuchung: Zugriff auf den Mahlzeitenplaner

Untersuchter Stand der App: Commit
`421ecb0b5e26b8a8d284f2de2df4f60f4f11e109`. Gelesen wurde nur der Code; auf die echte Datenbank wurde nicht zugegriffen.

## Fragestellung

Was kann die App, und wie kann ein Alexa-Skill auf Mahlzeiten, Einkaufsliste und Vorräte
zugreifen? Schwerpunkte: Schnittstelle, Erreichbarkeit aus dem Internet, Anmeldung.

## Zusammenfassung

Die App ist eine PWA (TypeScript, React), die auf GitHub Pages ausgeliefert wird. Sie hat
**kein eigenes Backend und keine eigene API**. Der Browser spricht direkt mit Cloud
Firestore im Firebase-Projekt `mahlzeiten-planer-ecd26`. Die Fachregeln laufen im Browser.

Firestore ist ein aus dem Internet erreichbarer Cloud-Dienst. Die Security Rules lassen
genau ein Konto zu, das gemeinsame Haushaltskonto mit E-Mail und Passwort.

```
  Browser (PWA) -- Anmeldung --> Firebase Auth
       |
       +-- lesen/schreiben ----> Cloud Firestore
           Fachregeln hier       prüft nur: ist es das Haushaltskonto?
```

```
firestore.rules                    Zugriffsregeln
src/SignedInApp.tsx                verbindet meals und shopping
src/shared/auth/                   Firebase-Anbindung, Anmeldung
src/shared/domain/quantity.ts      Mengen
src/meals/api/firestore*.ts        Dokumentformate Gerichte, Wochenplan, Vorräte
src/meals/domain/                  Regeln dazu
src/shopping/api/firestore*.ts     Dokumentformate Einkaufsliste, Kataloge
src/shopping/domain/               Regeln dazu
```

## Detaillierte Befunde

### Anmeldung und Zugriffsschutz

- Anmeldung mit `signInWithEmailAndPassword` (`src/shared/auth/firebaseAuthClient.ts:27`).
- Die Regeln vergleichen `request.auth.uid` mit einer fest eingetragenen UID
  (`firestore.rules:5-7`). Alle nicht genannten Sammlungen sind gesperrt
  (`firestore.rules:41-43`).
- Die Regeln prüfen weder Aufbau noch Werte der geschriebenen Dokumente.
- Die Regeln werden von Hand ausgerollt, nicht durch den Workflow (`README.md`).
- Laut `README.md` soll die Selbstregistrierung abgeschaltet sein; `docs/notes.txt` führt
  das als erledigt.

### Datenbestand in Firestore

| Pfad | Inhalt |
|---|---|
| `items/{id}` | `name`, `quantity` (`{amount, unit}` oder `null`), `createdAt`, `checkedOffAt` (Millisekunden oder `null`) |
| `meals/{id}` | `name`, `items[]`, `ingredientNotes`, `recipe`, `categories[]`, `hidden`, `mainMeal`, `breakfast`, `snack`, `leftovers` |
| `supplies/{mealId}` | `count`; die Dokument-ID ist die ID des Gerichts |
| `weekPlan/datedMeals` | `start`, `days`, `plan[datum][mahlzeit] = mealId oder null`, `leftovers[]` |
| `weekPlan/mealStage` | `mode` (`editing` oder `reading`), bei `reading` zusätzlich `coveredSlots` |
| `weekPlan/rollingRules` | Regeln der Zufallsauswahl |
| `knownItems/{id}` | bekannte Artikel: `name`, `lastUsedAt`, `timesUsed`, `categoryId` |
| `units/{id}` | bekannte Einheiten: `name`, `lastUsedAt`, `timesUsed` |
| `itemCategories`, `mealCategories` | Kategorien |

### Wochenplan

- Vier Plätze je Kalendertag: `breakfast`, `lunch`, `snack`, `dinner`
  (`src/meals/domain/weekPlan.ts:14`). Jeder Platz hält höchstens ein Gericht.
- Es gibt genau einen Plan mit einem Zeitraum von 1 bis 10 Tagen
  (`src/meals/domain/planPeriod.ts:9-10`). Außerhalb des Zeitraums lässt sich nichts
  eintragen (`weekPlan.ts:130`).
- Der Plan verweist per ID auf Gerichte. Freitext ist nicht vorgesehen.
- Jede Änderung schreibt das **gesamte** Plandokument neu
  (`firestoreWeekPlanClient.ts:213-217`).
- Ein festgelegter Plan (`reading`) zeigt in der Oberfläche keine Auswahl mehr
  (`src/meals/ui/WeekPlanRow.tsx:44`). Diese Sperre besteht nur in der Oberfläche.
- Ein Platz kann als Reste des Vortags markiert sein (`leftoverSlots`). Beim Ändern oder
  Leeren eines Platzes fallen seine Markierung und die des Folgetags weg
  (`weekPlan.ts:125-142`).
- Beim Auswählen eines Gerichts läuft `chosenInto`
  (`src/meals/domain/leftovers.ts:92-116`). Steht dasselbe Gericht am Vor- oder Folgetag
  auf demselben Platz, kann es den späteren Tag als Reste markieren.
- Das heutige Datum stammt aus der lokalen Zeit des Geräts (`planDate.ts:56-60`).

### Einkaufsliste

- Offen ist ein Artikel mit `checkedOffAt == null`. Abgehakte Artikel bleiben gespeichert.
- Hinzufügen läuft in dieser Reihenfolge (`src/shopping/ui/useShoppingList.ts:168-224`):
  1. Schreibweise an bekannte Artikel und Einheiten angleichen.
  2. Offenen Artikel gleichen Namens suchen, ohne Groß-/Kleinschreibung.
  3. Passt die Einheit, wird die Menge addiert; sonst entsteht ein zweiter Eintrag
     (`src/shopping/domain/addition.ts:24-38`).
  4. Nutzung in `knownItems` und `units` zählen.
- Eine fehlende Menge zählt beim Addieren als 1 ohne Einheit (`quantity.ts`).
- Namen haben 1 bis 100 Zeichen (`shoppingItem.ts:40-48`).

### Vorräte

- Ein Vorrat ist eine **Anzahl Portionen eines angelegten Gerichts**, kein beliebiger
  Artikel (`src/meals/domain/supply.ts:4-7`). Ein unbekanntes Gericht wird abgewiesen
  (`supply.ts:81-88`).
- Ganze Zahlen von 1 bis 99. Ein erneutes Anlegen addiert (`supply.ts:94-99`).
- Wird die letzte Portion entnommen, wird das Dokument gelöscht.
- Geschrieben wird der absolute Stand, kein Zähler-Inkrement
  (`firestoreSuppliesClient.ts:47-51`).
- Der Wochenplan bucht Vorräte beim Übertragen auf die Einkaufsliste ab, sofern die
  entsprechende Regel eingeschaltet ist (`SignedInApp.tsx:185-204`).

### Gerichte

- Ein Gericht hat Name, Zutatenartikel, Notizen, Rezept, Kategorien und eine Art.
- Die Suche nach Namen verlangt Gleichheit nach Vereinheitlichung von Leerzeichen und
  Groß-/Kleinschreibung (`src/meals/domain/meal.ts:125-136`).
- Beim Löschen eines Gerichts wird auch dessen Vorrat entfernt (`SignedInApp.tsx:379`).

### Gewünschte Funktionen und vorhandene Daten

| Wunsch aus `docs/notes.txt` | Grundlage in der App |
|---|---|
| Mahlzeiten planen, ändern, löschen | `weekPlan/datedMeals`, dazu `meals` für die Namen |
| Mahlzeiten anzeigen, heutiges Abendessen erfragen | dieselben Dokumente |
| Artikel erfragen oder auf die Liste setzen | `items`, `knownItems`, `units` |
| Portionen eines Vorrats erfragen, Vorräte ändern | `supplies`, dazu `meals` für die Namen |
| „Haben wir Vorrat Y im Haus?“ | beantwortbar, sofern Y ein angelegtes Gericht ist |

### Technisch mögliche Zugangswege

Keiner davon ist heute in der App eingerichtet.

| Weg | Zugangsdaten | Wirkung der Security Rules |
|---|---|---|
| Firebase Web-SDK mit Haushaltskonto | E-Mail und Passwort des Haushalts | gelten unverändert |
| Firebase Admin SDK | Dienstkonto des Google-Cloud-Projekts | [werden umgangen](https://firebase.google.com/docs/firestore/security/get-started), Rechte regelt IAM |

### Rahmenbedingungen auf Alexa-Seite

- Ein Skill nutzt als Endpunkt eine AWS Lambda oder einen HTTPS-Dienst.
- Ein Skill im Entwicklungsstand läuft auf Echo-Geräten, die mit derselben E-Mail-Adresse
  wie das Amazon-Entwicklerkonto registriert sind; die Gerätesprache muss zu einer
  Skill-Sprache passen
  ([Amazon](https://www.developer.amazon.com/en-US/docs/alexa/custom-skills/test-and-debug-a-custom-skill.html)).

## Fundstellen

- `firestore.rules:5-43` - Zugriffsregeln
- `src/shared/auth/firebase.ts:14-50` - Firebase-Start, auch für den Emulator
- `src/meals/api/firestoreWeekPlanClient.ts:71-99` - Format des Wochenplans
- `src/meals/api/firestoreMealsClient.ts:54-84` - Format der Gerichte
- `src/meals/api/firestoreSuppliesClient.ts:18-56` - Format der Vorräte
- `src/shopping/api/firestoreShoppingListClient.ts:31-115` - Format der Einkaufsliste
- `src/shopping/domain/catalogEntry.ts:21-26` - Bildung der Katalog-IDs
- `src/SignedInApp.tsx:176-204` - Übertragung auf die Einkaufsliste

## Architektur im Bestand

- Zwei Kontexte, `shopping` und `meals`, die einander nicht kennen. `SignedInApp.tsx`
  verbindet sie.
- Je Kontext `domain` (reine Funktionen), `api` (Port, Firestore-Adapter, In-Memory-Fake)
  und `ui`.
- Die Dateien unter `domain` importieren weder React noch Firebase, sind aber Teil der App
  und nicht als eigenes Paket veröffentlicht.
- Die App hält Firestore per Live-Abfrage synchron. Änderungen von anderer Seite
  erscheinen dadurch in geöffneten Browsern.
- Für Tests gibt es eine Konfiguration der Firebase-Emulatoren (`firebase.json`).

## Offene Fragen

- Besteht bereits ein Amazon-Entwicklerkonto, und sind die Echo-Geräte darauf registriert?
- Besteht ein AWS-Konto?
- Sollen Vorräte auch Dinge umfassen, die kein Gericht sind?
- Stimmen die ausgerollten Security Rules mit der Datei im Repository überein?
