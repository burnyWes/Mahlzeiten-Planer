---
date: 2026-12-29T19:59:50.494070+00:00
git_commit: c9431fc3086bebf7b71542d68f7ce5575f133889
branch: main
story: MZP-050
topic: "Zeitraum: Spinner für Startdatum und Tage, Knöpfe Heute und Morgen"
tags: [plan, meals, week-plan, period, spinner, voiceover]
status: ready
---

# PLAN: MZP-050 — Zeitraum: Spinner für Startdatum und Tage, Knöpfe Heute und Morgen

Auf der Seite „Zeitraum“ des Wochenplans ersetzen Spinner wie bei der Menge die
Stepper-Knöpfe. Dazu kommen die Knöpfe „Heute“ und „Morgen“ für das Startdatum.

## Akzeptanzkriterien

- [ ] Das Startdatum ist ein Spinner wie bei der Menge: „Di. 29.12.“ im Spinner, ▲ und ▼ übereinander rechts daneben.
- [ ] VoiceOver liest „Startdatum, Dienstag, 29. Dezember“. Pfeil hoch/▲ ist ein Tag später, Pfeil runter/▼ ein Tag früher. Das Datum ist nicht begrenzt.
- [ ] Die Anzahl der Tage ist ein Spinner nach demselben Muster, 1 bis 10, an den Grenzen passiert nichts. VoiceOver liest „Anzahl Tage, 7 Tage“.
- [ ] Die Spinner sagen nichts mehr selbst an.
- [ ] „Heute“ und „Morgen“ stehen nebeneinander unter dem Datums-Spinner, in der Gruppe „Startdatum“. Sie sind nie ausgegraut.
- [ ] Ein Tippen auf einen der Knöpfe setzt das Startdatum und sagt „Startdatum Dienstag, 29. Dezember“ an.
- [ ] Reihenfolge: Startdatum-Spinner, Heute, Morgen, Anzahl-Tage-Spinner, Übernehmen.
- [ ] Erst „Übernehmen“ speichert, „Zurück zum Wochenplan“ verwirft wie bisher.

## Wesentliche Entscheidungen

1. **Spinner wie bei der Menge (Variante A):** neuer Baustein `ValueSpinner` in `src/shared/ui`, auf Basis von `SpinButton`.
   - Warum: gleiche Bedienung wie bei der Menge, ein VoiceOver-Element.
   - Auswirkung: `Stepper` bleibt für `ShoppingItemRow` und `SupplyListRow` erhalten.
2. **Optionale Grenzen in `SpinButton`:** Ohne `minimum`/`maximum` fehlen `aria-valuemin`/`aria-valuemax`.
   - Warum: Das Startdatum bleibt unbegrenzt.
   - Korrektur nach Test auf dem iPhone: Der Datums-Spinner bekommt als `value` die fortlaufende Tagesnummer (`dayNumberOf`) statt `null`. Ohne sich ändernden `aria-valuenow` schickt WebKit die Pfeiltaste ein zweites Mal (`alterRangeValue`), ein Wischer sprang zwei Tage.
3. **Ansagen:** Die Spinner sagen nichts selbst an. „Heute“/„Morgen“ sagen `periodStartAnnouncement` an.
   - Warum: keine doppelte Ansage. Bei den Knöpfen bleibt der Fokus auf dem Knopf.
4. **„Heute“ durchreichen:** `SignedInApp` → `WeekPlanArea` (neue Eigenschaft `today`) → `PeriodPage`. Neu in der Fachlogik: `withStart(period, date)`.

## Ausgangslage / Zielbild

```
Vorher                          Nachher
Startdatum                      Startdatum
[−] So. 20.09. [+]              ┌───────────┬───┐
                                │ Di. 29.12.│ ▲ │
Anzahl Tage                     │           ├───┤
[−] 7 [+]                       │           │ ▼ │
                                └───────────┴───┘
[Übernehmen]                    [ Heute ] [ Morgen ]
                                Anzahl Tage
                                ┌───────────┬───┐
                                │     7     │ ▲ │
                                │           ├───┤
                                │           │ ▼ │
                                └───────────┴───┘
                                [Übernehmen]
```

Heute bauen `PeriodPage.tsx:57-84` mit `Stepper` und eigenen Ansagen (`:37-47`) die Seite. `today` gibt es nur in `SignedInApp.tsx:166`.

## Umsetzung

### Phase 1: Spinner für Startdatum und Anzahl Tage

Abhängigkeiten: keine

**Aufgaben**:
- [x] `src/shared/ui/SpinButton.tsx`: `minimum`/`maximum` optional. Test zuerst in `SpinButton.test.tsx`: ohne Grenzen fehlen `aria-valuemin`/`aria-valuemax`.
- [x] Neu `src/shared/ui/ValueSpinner.tsx`: Props `label`, `shownValue`, `valueText`, `value`, `minimum?`, `maximum?`, `onStep`. Aufbau: `SpinButton` (Klasse `valueSpinner`) mit `<span className="spinnerValue" aria-hidden="true">`, daneben `<span className="spinArrows">` mit `SpinArrow` ▲ (+1) und ▼ (−1). Test `ValueSpinner.test.tsx`: Name, Wert, ▲/▼ rufen `onStep`.
- [x] `src/index.css`: `.valueSpinner` (Zeile, `align-self: flex-start`, Ecken wie `.amountSpinner`), `.spinnerValue` (zentriert, `min-width`, `white-space: nowrap`), `.spinArrows` (Spalte, `gap: 0.25rem`).
- [x] `src/meals/domain/planPeriod.ts`: `withShiftedStart(period, step: AmountStep)` und `withSteppedDays(period, step)` ersetzen `withEarlierStart`/`withLaterStart`/`withFewerDays`/`withMoreDays`. Tests in `planPeriod.test.ts` zuerst; alte Funktionen und `canHaveFewerDays`/`canHaveMoreDays` entfernen, falls ungenutzt.
- [x] `src/meals/ui/PeriodPage.tsx`: beide `Stepper` durch `ValueSpinner` ersetzen. Startdatum: `label="Startdatum"`, `shownValue=planDateHeading`, `valueText=planDateName`, `value={null}`. Tage: `label="Anzahl Tage"`, `shownValue=days`, `valueText=periodDaysPhrase`, `value=days`, Grenzen `MIN_PERIOD_DAYS`/`MAX_PERIOD_DAYS`. Kein `announce` bei Schritten.
- [x] `src/meals/ui/WeekPlanArea.test.tsx`: Helfer `moveStart`/`stepDaysTo`/`shownStart`/`shownPeriodDays` auf Spinner umstellen (Pfeiltasten auf `getByRole('spinbutton', { name })`, Wert über `aria-valuetext`). Tests anpassen: Grenzen 1 bis 10 ohne Ansage, Startdatum verschieben zeigt „So. 20.09.“ und liest „Sonntag, 20. September“, ohne Ansage.

**Automatisierte Verifikation**:
- [x] `npm run test` grün, darunter die neuen Tests für `SpinButton`, `ValueSpinner`, `planPeriod` und `WeekPlanArea`.
- [x] `npm run lint` und `npm run build` laufen durch.

### Phase 2: Knöpfe „Heute“ und „Morgen“

Abhängigkeiten: Phase 1

**Aufgaben**:
- [x] `planPeriod.ts`: `withStart(period, start: PlanDate)` behält `days`. Test zuerst.
- [x] `src/meals/domain/announcements.ts`: `periodStartAnnouncement(date)` → `Startdatum ${planDateName(date)}`. Test zuerst.
- [x] `SignedInApp.tsx`: `today` an `WeekPlanArea` übergeben. `WeekPlanArea.tsx`: Eigenschaft `today: PlanDate`, an `PeriodPage` weiterreichen.
- [x] `PeriodPage.tsx`: Eigenschaft `today`. Unter dem Datums-Spinner, in der Gruppe „Startdatum“: `<div className="pageActions">` (oder eine eigene Zeilenklasse) mit Knöpfen „Heute“ (`withStart(chosen, today)`) und „Morgen“ (`withStart(chosen, daysAfter(today, 1))`), jeweils mit `announce(periodStartAnnouncement(...))`.
- [x] `WeekPlanArea.test.tsx`: `renderWeekPlanArea` reicht ein festes `today` durch. Neue Tests: „Heute“ setzt das Startdatum auf heute und sagt es an, „Morgen“ ebenso. Danach speichert „Übernehmen“ den Zeitraum ab diesem Datum. Ist das Datum schon heute, sagt „Heute“ trotzdem an.

**Automatisierte Verifikation**:
- [x] `npm run test`, `npm run lint` und `npm run build` grün.

**Manuelle Verifikation** (gesammelt am Ende, auf dem iPhone mit VoiceOver):
- [ ] Wischen nach oben/unten auf „Startdatum“ verschiebt um einen Tag, VoiceOver liest das neue Datum genau einmal.
- [ ] „Anzahl Tage“ geht von 1 bis 10, das neue Ergebnis wird genau einmal gelesen.
- [ ] „Heute“ und „Morgen“ setzen das Datum und werden angesagt. Die Reihenfolge stimmt.
- [ ] ▲/▼ per Tippen funktionieren für Sehende. Das Layout passt auch in Farbumkehr.

## Verweise

- `src/meals/ui/PeriodPage.tsx`, `src/shared/ui/SpinButton.tsx`, `src/shared/ui/AmountSpinner.tsx`, `src/shared/ui/SpinArrow.tsx`
- `src/meals/domain/planPeriod.ts`, `src/meals/domain/announcements.ts:355-379`
- `src/SignedInApp.tsx:166`, `src/meals/ui/WeekPlanArea.tsx:247`, `src/meals/ui/WeekPlanArea.test.tsx:392-430`
