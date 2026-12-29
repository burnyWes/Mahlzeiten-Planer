import {
  InvalidQuantity,
  invalidQuantityMessage,
} from '../../shared/domain/quantity'
import {
  countHiddenMeals,
  formatMealItem,
  InvalidMeal,
  type ChosenMealKind,
  type InvalidMealReason,
  type MealItem,
  type MealKind,
  type NewMeal,
} from './meal'
import {
  CatalogCategoryAlreadyTaken,
  CategoryAlreadyTaken,
  type CategoryOverview,
} from './mealCategory'
import type { MealFilter } from './mealFilter'
import type {
  MainMealTimeRule,
  RuleInScope,
  RuleScope,
  SwitchableRule,
} from './rollingRules'
import { InvalidSupply, type InvalidSupplyReason } from './supply'
import {
  dayOfMonth,
  monthOf,
  weekdayOf,
  type PlanDate,
  type Weekday,
} from './planDate'
import { lastDateOf, type PlanPeriod } from './planPeriod'
import type { MealTime, PlanSlot } from './weekPlan'
import type { SlotNaming } from './weekPlanView'
import {
  isFixed,
  isTransferred,
  type SlotMark,
  type WeekPlanStage,
} from './weekPlanStage'

const messagesByReason: Record<InvalidMealReason, string> = {
  nameMissing: 'Bitte einen Namen eingeben.',
  nameTooLong: 'Der Name ist zu lang.',
  textTooLong: 'Der Text ist zu lang.',
}

const messagesBySupplyReason: Record<InvalidSupplyReason, string> = {
  mealUnknown: 'Dieses Gericht gibt es nicht.',
  countNotANumber: 'Die Anzahl muss eine Zahl sein.',
  countNotWhole: 'Die Anzahl muss eine ganze Zahl sein.',
  countNotPositive: 'Die Anzahl muss größer als null sein.',
  countTooLarge: 'Die Anzahl ist zu groß.',
}

export function invalidMealMessage(reason: InvalidMealReason): string {
  return messagesByReason[reason]
}

export function invalidSupplyMessage(reason: InvalidSupplyReason): string {
  return messagesBySupplyReason[reason]
}

export function mealFailureMessage(error: unknown): string | null {
  if (error instanceof InvalidMeal) return invalidMealMessage(error.reason)
  if (error instanceof InvalidSupply) return invalidSupplyMessage(error.reason)
  if (error instanceof CatalogCategoryAlreadyTaken)
    return `Die Kategorie ${error.category} gibt es schon.`
  if (error instanceof CategoryAlreadyTaken)
    return `${error.category} ist schon eingetragen.`
  if (error instanceof InvalidQuantity)
    return invalidQuantityMessage(error.reason)
  return null
}

export function mealsHeading(
  meals: readonly NewMeal[],
  filteredFromCount: number | null = null,
): string {
  if (meals.length === 0) return 'Gerichte, keine'
  const count =
    filteredFromCount === null
      ? `${meals.length}`
      : `${meals.length} von ${filteredFromCount}`
  const hiddenCount = countHiddenMeals(meals)
  return hiddenCount === 0
    ? `Gerichte, ${count}`
    : `Gerichte, ${count} (${hiddenCount} ausgeblendet)`
}

export function shownMealsCount(
  shownCount: number,
  filteredFromCount: number | null,
): string {
  return filteredFromCount === null
    ? `${shownCount}`
    : `${shownCount} / ${filteredFromCount}`
}

export function mealFilterName(filter: MealFilter): string {
  return filter.by === 'kind' ? mealKindNames[filter.kind] : filter.category
}

const mainMealTimeRuleNames: Record<MainMealTimeRule, string> = {
  lunchOrDinner: 'Mittags oder abends',
  lunch: 'Nur mittags',
  dinner: 'Nur abends',
}

export function mainMealTimeRuleName(rule: MainMealTimeRule): string {
  return mainMealTimeRuleNames[rule]
}

export function rollingRulesHeading(): string {
  return 'Regeln'
}

export function mainMealTimeHeading(): string {
  return 'Hauptgericht'
}

export function mainMealTimeExplanation(): string {
  return 'Genau ein Hauptgericht pro Tag, zu dieser Tageszeit.'
}

const switchableRuleNames: Record<SwitchableRule, string> = {
  categories: 'Kategorien',
  leftovers: 'Reste',
  repeatingBreakfastAndSnack: 'Frühstück und Snack wiederholen',
  variety: 'Abwechslung',
  otherMeal: 'Anderes Gericht',
  alreadyRolled: 'Schon gewürfelte Gerichte',
  supplies: 'Vorrat',
}

const switchableRuleExplanations: Record<SwitchableRule, string> = {
  categories:
    'Hauptgerichte und Gerichte ohne Art mit gleicher Kategorie kommen nicht an zwei Tagen hintereinander.',
  leftovers:
    'Ein Gericht mit Resten kommt am nächsten Tag noch einmal. Von Hand: steht es an zwei Tagen hintereinander, ist der zweite Reste.',
  repeatingBreakfastAndSnack: 'Frühstück und Snack bleiben gern wie am Vortag.',
  variety: 'Bevorzugt Gerichte, die im Plan noch selten vorkommen.',
  otherMeal: 'Neu würfeln bringt ein anderes Gericht als das bisherige.',
  alreadyRolled:
    'Neu würfeln bringt erst alle anderen passenden Gerichte, bevor eines wiederkommt. Gilt je Platz, bis der Plan festgelegt wird.',
  supplies: '„Auf die Einkaufsliste“ zieht die Gerichte aus dem Vorrat ab.',
}

const ruleScopeNames: Record<RuleScope, string> = {
  singleMeal: 'Einzelgericht',
  wholePlan: 'Gesamtplan',
  manualChoice: 'Von Hand',
  transfer: 'Auf die Einkaufsliste',
}

export function switchableRuleName(rule: SwitchableRule): string {
  return switchableRuleNames[rule]
}

export function switchableRuleExplanation(rule: SwitchableRule): string {
  return switchableRuleExplanations[rule]
}

export function ruleScopeName(scope: RuleScope): string {
  return ruleScopeNames[scope]
}

export function ruleSwitchName({ rule, scope }: RuleInScope): string {
  return `${switchableRuleName(rule)}, ${ruleScopeName(scope)}`
}

export function mealFilterAnnouncement(
  filter: MealFilter,
  shownCount: number,
  totalCount: number,
): string {
  return `${mealFilterName(filter)}, ${shownCount} von ${mealCountPhrase(totalCount)}.`
}

function mealTotalPhrase(mealCount: number): string {
  return mealCount === 1 ? '1 Gericht' : `${mealCount} Gerichte`
}

export function filterResetAnnouncement(totalCount: number): string {
  return `Filter zurückgesetzt, ${mealTotalPhrase(totalCount)}.`
}

export function mealItemsHeading(itemCount: number): string {
  return itemCount === 0
    ? 'Einkaufs-Artikel, keine'
    : `Einkaufs-Artikel, ${itemCount}`
}

export function mealItemAddedAnnouncement(item: MealItem): string {
  return `${formatMealItem(item)} als Artikel übernommen.`
}

function remainingItemPhrase(remainingItems: number): string {
  if (remainingItems === 0) return 'keine Artikel mehr'
  return `noch ${remainingItems} Artikel`
}

export function mealItemRemovedAnnouncement(
  item: MealItem,
  remainingItems: number,
): string {
  return `${item.name} entfernt, ${remainingItemPhrase(remainingItems)}.`
}

export function mealCategoriesHeading(categoryCount: number): string {
  return categoryCount === 0
    ? 'Kategorien, keine'
    : `Kategorien, ${categoryCount}`
}

export function categoryAddedAnnouncement(category: string): string {
  return `${category} als Kategorie übernommen.`
}

function remainingCategoryPhrase(remainingCategories: number): string {
  if (remainingCategories === 0) return 'keine Kategorien mehr'
  return remainingCategories === 1
    ? 'noch 1 Kategorie'
    : `noch ${remainingCategories} Kategorien`
}

export function categoryRemovedAnnouncement(
  category: string,
  remainingCategories: number,
): string {
  return `${category} entfernt, ${remainingCategoryPhrase(remainingCategories)}.`
}

export function categoriesListHeading(categoryCount: number): string {
  return categoryCount === 0
    ? 'Gerichtskategorien, keine'
    : `Gerichtskategorien, ${categoryCount}`
}

export function categoryRowLabel(category: CategoryOverview): string {
  return `${category.name}, ${category.mealCount}`
}

function mealCountPhrase(mealCount: number): string {
  return mealCount === 1 ? '1 Gericht' : `${mealCount} Gerichten`
}

export function categoryDeletionNote(mealCount: number): string {
  return `Die Kategorie wird aus ${mealCountPhrase(mealCount)} entfernt. Die Gerichte selbst bleiben erhalten.`
}

export function categoryDeletedAnnouncement(
  category: string,
  remainingCategories: number,
): string {
  return `${category} gelöscht, ${remainingCategoryPhrase(remainingCategories)}.`
}

export function categorySavedAnnouncement(category: string): string {
  return `${category} gespeichert.`
}

export function mealSavedAnnouncement(meal: NewMeal): string {
  return `${meal.name} gespeichert.`
}

const mealKindNames: Record<ChosenMealKind, string> = {
  mainMeal: 'Hauptgericht',
  breakfast: 'Frühstück',
  snack: 'Snack',
}

export function replacedKindAnnouncement(
  previous: MealKind,
  next: MealKind,
): string | null {
  if (previous === 'none' || next === 'none' || previous === next) return null
  return `${mealKindNames[previous]} abgewählt.`
}

export function hidingLabel(hidden: boolean): string {
  return hidden ? 'Einblenden' : 'Ausblenden'
}

export function mealNameLabel(meal: NewMeal): string {
  return meal.hidden ? `${meal.name}, ausgeblendet` : meal.name
}

export function mealHidingAnnouncement(meal: NewMeal, hidden: boolean): string {
  return hidden ? `${meal.name} ausgeblendet.` : `${meal.name} eingeblendet.`
}

function remainingMealPhrase(remainingMeals: number): string {
  if (remainingMeals === 0) return 'keine Gerichte mehr'
  return remainingMeals === 1
    ? 'noch 1 Gericht'
    : `noch ${remainingMeals} Gerichte`
}

export function mealDeletedAnnouncement(
  meal: NewMeal,
  remainingMeals: number,
): string {
  return `${meal.name} gelöscht, ${remainingMealPhrase(remainingMeals)}.`
}

export function mealWithoutItemsAnnouncement(meal: NewMeal): string {
  return `${meal.name} hat keine Einkaufs-Artikel.`
}

const weekdayNames: Record<Weekday, string> = {
  monday: 'Montag',
  tuesday: 'Dienstag',
  wednesday: 'Mittwoch',
  thursday: 'Donnerstag',
  friday: 'Freitag',
  saturday: 'Samstag',
  sunday: 'Sonntag',
}

export function weekdayName(day: Weekday): string {
  return weekdayNames[day]
}

export function weekdayAbbreviation(day: Weekday): string {
  return `${weekdayName(day).slice(0, 2)}.`
}

const monthNames: readonly string[] = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
]

function twoDigits(value: number): string {
  return String(value).padStart(2, '0')
}

export function planDateName(date: PlanDate): string {
  return `${weekdayName(weekdayOf(date))}, ${dayOfMonth(date)}. ${monthNames[monthOf(date) - 1]}`
}

export function planDateMark(date: PlanDate): string {
  return `${weekdayAbbreviation(weekdayOf(date))} ${twoDigits(dayOfMonth(date))}.`
}

export function planDateHeading(date: PlanDate): string {
  return `${planDateMark(date)}${twoDigits(monthOf(date))}.`
}

export function periodDaysPhrase(days: number): string {
  return days === 1 ? '1 Tag' : `${days} Tage`
}

function periodRangePhrase(period: PlanPeriod): string {
  const first = planDateName(period.start)
  return period.days === 1
    ? first
    : `${first} bis ${planDateName(lastDateOf(period))}`
}

export function periodAppliedAnnouncement(period: PlanPeriod): string {
  return `Zeitraum ${periodRangePhrase(period)}, ${periodDaysPhrase(period.days)}.`
}

export function periodStartAnnouncement(date: PlanDate): string {
  return `Startdatum ${planDateName(date)}`
}

export function dayShownAnnouncement(date: PlanDate): string {
  return `${planDateName(date)}.`
}

const mealTimeNames: Record<MealTime, string> = {
  breakfast: 'Frühstück',
  lunch: 'Mittagessen',
  snack: 'Snack',
  dinner: 'Abendessen',
}

export function mealTimeName(time: MealTime): string {
  return mealTimeNames[time]
}

function plannedMealsPhrase(plannedMeals: number, slotCount: number): string {
  return plannedMeals === 0
    ? `keine von ${slotCount}`
    : `${plannedMeals} von ${slotCount}`
}

export function weekPlanHeading(
  plannedMeals: number,
  slotCount: number,
  stage: WeekPlanStage,
): string {
  const heading = `Wochenplan, ${plannedMealsPhrase(plannedMeals, slotCount)}`
  if (isTransferred(stage)) return `${heading}, festgelegt, übertragen`
  return isFixed(stage) ? `${heading}, festgelegt` : heading
}

export function planFixedAnnouncement(
  plannedMeals: number,
  slotCount: number,
): string {
  return `Plan festgelegt, ${plannedMealsPhrase(plannedMeals, slotCount)} Gerichten geplant.`
}

export function planEditableAnnouncement(): string {
  return 'Plan wieder bearbeitbar.'
}

export function stageButtonLabel(stage: WeekPlanStage): string {
  return isFixed(stage) ? 'Plan bearbeiten' : 'Plan festlegen'
}

export function transferButtonLabel(stage: WeekPlanStage): string {
  return isTransferred(stage)
    ? 'Schon auf der Einkaufsliste'
    : 'Auf die Einkaufsliste'
}

export function slotName(slot: PlanSlot, naming: SlotNaming): string {
  return naming === 'time' ? mealTimeName(slot.time) : planDateName(slot.date)
}

const slotMarkNames: Record<Exclude<SlotMark, null>, string> = {
  supply: 'im Vorrat',
  leftovers: 'Reste',
}

function withSlotMark(text: string, mark: SlotMark): string {
  return mark === null ? text : `${text}, ${slotMarkNames[mark]}`
}

export function fixedSlotText(
  slot: PlanSlot,
  naming: SlotNaming,
  meal: NewMeal | null,
  mark: SlotMark,
): string {
  if (meal === null) return `${slotName(slot, naming)}, nichts geplant`
  return withSlotMark(`${slotName(slot, naming)}, ${meal.name}`, mark)
}

export function randomMealLabel(slot: PlanSlot, naming: SlotNaming): string {
  return `Zufallsgericht für ${slotName(slot, naming)}`
}

export function clearSlotLabel(slot: PlanSlot, naming: SlotNaming): string {
  return `${slotName(slot, naming)} leeren`
}

export function slotClearedAnnouncement(
  slot: PlanSlot,
  naming: SlotNaming,
): string {
  return `${slotName(slot, naming)}, nichts geplant.`
}

export function slotFieldLabel(
  slot: PlanSlot,
  naming: SlotNaming,
  mark: SlotMark,
): string {
  return withSlotMark(slotName(slot, naming), mark)
}

export function slotPlannedAnnouncement(
  slot: PlanSlot,
  naming: SlotNaming,
  meal: NewMeal,
  mark: SlotMark,
): string {
  return `${withSlotMark(`${slotName(slot, naming)}, ${meal.name}`, mark)}.`
}

export function leftoversPlannedAnnouncement(
  slot: PlanSlot,
  meal: NewMeal,
): string {
  return `${planDateName(slot.date)}, ${mealTimeName(slot.time)}, Reste von ${meal.name}.`
}

export function weekViewShownAnnouncement(time: MealTime): string {
  return `Wochenansicht, ${mealTimeName(time)}.`
}

export function mealTimeShownAnnouncement(time: MealTime): string {
  return `${mealTimeName(time)}.`
}

export function dayViewShownAnnouncement(date: PlanDate): string {
  return `Tagesansicht, ${planDateName(date)}.`
}

export function weekPlanShuffledAnnouncement(
  plannedMeals: number,
  slotCount: number,
): string {
  return `Wochenplan neu gewürfelt, ${plannedMealsPhrase(plannedMeals, slotCount)} Gerichten.`
}

export function allMealsRolledAnnouncement(): string {
  return 'Alle passenden Gerichte waren schon dran.'
}

export function noMatchingMealAnnouncement(
  slot: PlanSlot,
  naming: SlotNaming,
): string {
  return `${slotName(slot, naming)}, kein passendes Gericht.`
}

export function weekPlanClearedAnnouncement(): string {
  return 'Wochenplan geleert.'
}

function supplyVerb(takesSupplies: boolean): string {
  return takesSupplies ? 'entnommen' : 'gedeckt'
}

function suppliedMealPhrase(
  suppliedMeals: number,
  takesSupplies: boolean,
): string {
  return `${mealTotalPhrase(suppliedMeals)} aus dem Vorrat ${supplyVerb(takesSupplies)}.`
}

function additionsPhrase(additions: string): string {
  return additions === '' ? 'nichts hinzugefügt.' : additions
}

export function weekPlanTransferAnnouncement(
  additions: string,
  mealsWithoutItems: readonly NewMeal[],
  suppliedMeals: number,
  takesSupplies: boolean,
): string {
  const hints = mealsWithoutItems.map(mealWithoutItemsAnnouncement)
  if (suppliedMeals === 0)
    return additions === ''
      ? hints.join(' ')
      : [`Wochenplan, ${additions}`, ...hints].join(' ')
  if (additions === '' && hints.length === 0)
    return `Wochenplan, alle Gerichte aus dem Vorrat ${supplyVerb(takesSupplies)}, nichts hinzugefügt.`
  return [
    `Wochenplan, ${additionsPhrase(additions)}`,
    suppliedMealPhrase(suppliedMeals, takesSupplies),
    ...hints,
  ].join(' ')
}

export function mealSuggestionsLabel(
  slot: PlanSlot,
  naming: SlotNaming,
): string {
  return `Vorschläge für ${slotName(slot, naming)}`
}

export function suppliesHeading(
  supplyCount: number,
  filteredFromCount: number | null = null,
): string {
  if (supplyCount === 0) return 'Vorräte, keine'
  return filteredFromCount === null
    ? `Vorräte, ${supplyCount}`
    : `Vorräte, ${supplyCount} von ${filteredFromCount}`
}

function supplyCountPhrase(supplyCount: number): string {
  return supplyCount === 1 ? '1 Vorrat' : `${supplyCount} Vorräten`
}

function supplyTotalPhrase(supplyCount: number): string {
  return supplyCount === 1 ? '1 Vorrat' : `${supplyCount} Vorräte`
}

export function supplyFilterAnnouncement(
  filter: MealFilter,
  shownCount: number,
  totalCount: number,
): string {
  return `${mealFilterName(filter)}, ${shownCount} von ${supplyCountPhrase(totalCount)}.`
}

export function supplyFilterResetAnnouncement(totalCount: number): string {
  return `Filter zurückgesetzt, ${supplyTotalPhrase(totalCount)}.`
}

export function supplyAddedAnnouncement(
  meal: NewMeal,
  added: number,
  total: number,
): string {
  return added === total
    ? `${meal.name}, ${total}.`
    : `${meal.name}, ${added} dazu, jetzt ${total}.`
}

export function lessSupplyLabel(meal: NewMeal): string {
  return `Weniger, ${meal.name}`
}

export function moreSupplyLabel(meal: NewMeal): string {
  return `Mehr, ${meal.name}`
}

export function supplyChangedAnnouncement(
  meal: NewMeal,
  count: number,
): string {
  return `${meal.name}, ${count}.`
}

function remainingSupplyPhrase(remainingSupplies: number): string {
  if (remainingSupplies === 0) return 'keine Vorräte mehr'
  return remainingSupplies === 1
    ? 'noch 1 Vorrat'
    : `noch ${remainingSupplies} Vorräte`
}

export function supplyRemovedAnnouncement(
  meal: NewMeal,
  remainingSupplies: number,
): string {
  return `${meal.name} entfernt, ${remainingSupplyPhrase(remainingSupplies)}.`
}

export function categoryCreatedAnnouncement(category: string): string {
  return `${category} angelegt.`
}
