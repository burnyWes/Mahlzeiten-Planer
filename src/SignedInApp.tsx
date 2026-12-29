import { useState } from 'react'
import type { MealCategoriesClient } from './meals/api/mealCategoriesClient'
import type { MealsClient } from './meals/api/mealsClient'
import type { SuppliesClient } from './meals/api/suppliesClient'
import type { WeekPlanClient } from './meals/api/weekPlanClient'
import {
  mealWithoutItemsAnnouncement,
  weekPlanTransferAnnouncement,
} from './meals/domain/announcements'
import {
  mealsByItemName,
  normalizeMealName,
  unitsOfMeals,
  withItemRenamed,
  withoutItem,
  type Meal,
  type MealId,
} from './meals/domain/meal'
import type { RandomSource } from './meals/domain/randomPlanning'
import { withoutPortions } from './meals/domain/supply'
import { planDateOf, type PlanDate } from './meals/domain/planDate'
import { shownDayIn, weekOf } from './meals/domain/planPeriod'
import {
  mealsWithoutItems,
  suppliedMealCount,
  type MealTime,
  type WeekPlanTransfer,
} from './meals/domain/weekPlan'
import type { WeekPlanView } from './meals/domain/weekPlanView'
import { CategoriesArea } from './meals/ui/CategoriesArea'
import { MealsArea } from './meals/ui/MealsArea'
import { RollingRulesPage } from './meals/ui/RollingRulesPage'
import { SuppliesArea } from './meals/ui/SuppliesArea'
import { useMealCategories } from './meals/ui/useMealCategories'
import { useMeals } from './meals/ui/useMeals'
import { useSupplies } from './meals/ui/useSupplies'
import { useWeekPlan } from './meals/ui/useWeekPlan'
import { WeekPlanArea } from './meals/ui/WeekPlanArea'
import type { Appearance } from './shared/appearance/useAppearance'
import type { Clock } from './shared/domain/clock'
import { CalendarIcon } from './shared/ui/CalendarIcon'
import { ChecklistIcon } from './shared/ui/ChecklistIcon'
import { NavigationBar, type Area } from './shared/ui/NavigationBar'
import { PlateIcon } from './shared/ui/PlateIcon'
import { SettingsIcon } from './shared/ui/SettingsIcon'
import { SettingsPage, type SettingsEntry } from './shared/ui/SettingsPage'
import { SnowflakeIcon } from './shared/ui/SnowflakeIcon'
import type { ItemCategoriesClient } from './shopping/api/itemCategoriesClient'
import type { KnownItemsClient } from './shopping/api/knownItemsClient'
import type { KnownUnitsClient } from './shopping/api/knownUnitsClient'
import type { ShoppingListClient } from './shopping/api/shoppingListClient'
import { additionsAnnouncement } from './shopping/domain/announcements'
import { canonicalName } from './shopping/domain/catalogEntry'
import { suggestItemCategories } from './shopping/domain/itemCategory'
import {
  isKnownName,
  suggestNames,
  withNamesInUse,
  type MealUsingItem,
} from './shopping/domain/knownItem'
import {
  canonicalUnit,
  suggestUnits,
  withUnitsInUse,
} from './shopping/domain/knownUnit'
import type { NewShoppingItem } from './shopping/domain/shoppingItem'
import { ItemCategoriesArea } from './shopping/ui/ItemCategoriesArea'
import { KnownItemsArea } from './shopping/ui/KnownItemsArea'
import { KnownUnitsArea } from './shopping/ui/KnownUnitsArea'
import { ShoppingArea } from './shopping/ui/ShoppingArea'
import { useItemCategories } from './shopping/ui/useItemCategories'
import { useKnownItems } from './shopping/ui/useKnownItems'
import { useKnownUnits } from './shopping/ui/useKnownUnits'
import { useShoppingList } from './shopping/ui/useShoppingList'

const AREAS = [
  { id: 'shopping', label: 'Einkaufsliste', icon: <ChecklistIcon /> },
  { id: 'weekPlan', label: 'Wochenplan', icon: <CalendarIcon /> },
  { id: 'meals', label: 'Gerichte', icon: <PlateIcon /> },
  { id: 'supplies', label: 'Vorräte', icon: <SnowflakeIcon /> },
  { id: 'settings', label: 'Einstellungen', icon: <SettingsIcon /> },
] as const satisfies readonly Area<string>[]

type AreaId = (typeof AREAS)[number]['id']

const ROLLING_RULES_ENTRY = 'rollingRules'
const KNOWN_ITEMS_ENTRY = 'knownItems'
const ITEM_CATEGORIES_ENTRY = 'itemCategories'
const CATEGORIES_ENTRY = 'categories'
const KNOWN_UNITS_ENTRY = 'knownUnits'

function shoppingItemsOf(meals: readonly Meal[]): readonly NewShoppingItem[] {
  const createdAt = Date.now()
  return meals.flatMap((meal) =>
    meal.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      createdAt,
    })),
  )
}

type SignedInAppProps = {
  createShoppingListClient: (
    onWriteFailure: (message: string) => void,
  ) => ShoppingListClient
  createMealsClient: (onWriteFailure: (message: string) => void) => MealsClient
  createMealCategoriesClient: (
    onWriteFailure: (message: string) => void,
  ) => MealCategoriesClient
  createWeekPlanClient: (
    onWriteFailure: (message: string) => void,
  ) => WeekPlanClient
  createSuppliesClient: (
    onWriteFailure: (message: string) => void,
  ) => SuppliesClient
  createKnownItemsClient: () => KnownItemsClient
  createKnownUnitsClient: () => KnownUnitsClient
  createItemCategoriesClient: () => ItemCategoriesClient
  appearance: Appearance
  announce: (text: string) => void
  random?: RandomSource
  clock?: Clock
}

export function SignedInApp({
  createShoppingListClient,
  createMealsClient,
  createMealCategoriesClient,
  createWeekPlanClient,
  createSuppliesClient,
  createKnownItemsClient,
  createKnownUnitsClient,
  createItemCategoriesClient,
  appearance,
  announce,
  random = Math.random,
  clock = () => new Date(),
}: SignedInAppProps) {
  const [shoppingListClient] = useState(() =>
    createShoppingListClient(announce),
  )
  const [mealsClient] = useState(() => createMealsClient(announce))
  const [weekPlanClient] = useState(() => createWeekPlanClient(announce))
  const [suppliesClient] = useState(() => createSuppliesClient(announce))
  const [knownItemsClient] = useState(createKnownItemsClient)
  const knownItems = useKnownItems(knownItemsClient)
  const [knownUnitsClient] = useState(createKnownUnitsClient)
  const knownUnits = useKnownUnits(knownUnitsClient, mealsClient.unitsOnServer)
  const [itemCategoriesClient] = useState(createItemCategoriesClient)
  const itemCategories = useItemCategories(itemCategoriesClient)
  const shoppingList = useShoppingList(
    shoppingListClient,
    knownItemsClient,
    knownItems.knownItems,
    knownUnitsClient,
    knownUnits.knownUnits,
    itemCategories.catalog,
    knownItems.loaded && itemCategories.loaded,
  )
  const meals = useMeals(mealsClient)
  const [mealCategoriesClient] = useState(() =>
    createMealCategoriesClient(announce),
  )
  const mealCategories = useMealCategories(mealCategoriesClient)
  const today = planDateOf(clock())
  const weekPlanning = useWeekPlan(weekPlanClient, weekOf(today))
  const supplies = useSupplies(suppliesClient)
  const [activeArea, setActiveArea] = useState<AreaId>('shopping')
  const [chosenDay, setChosenDay] = useState<PlanDate | null>(null)
  const [shownView, setShownView] = useState<WeekPlanView>('day')
  const [shownTime, setShownTime] = useState<MealTime>('lunch')
  const [settingsEntry, setSettingsEntry] = useState<string | null>(null)
  const mealsByItem = mealsByItemName(meals.meals)

  function addMealToShoppingList(meal: Meal) {
    if (meal.items.length === 0) {
      announce(mealWithoutItemsAnnouncement(meal))
      return
    }
    const summary = shoppingList.addItems(shoppingItemsOf([meal]))
    announce(`${meal.name}, ${additionsAnnouncement(summary)}`)
  }

  function addWeekPlanToShoppingList(transfer: WeekPlanTransfer) {
    const items = shoppingItemsOf(transfer.mealsToBuy)
    const additions =
      items.length === 0
        ? ''
        : additionsAnnouncement(shoppingList.addItems(items))
    if (transfer.takesSupplies)
      for (const spent of transfer.spentSupplies)
        supplies.changeSupply(spent.mealId, (supply) =>
          withoutPortions(supply, spent.count),
        )
    announce(
      weekPlanTransferAnnouncement(
        additions,
        mealsWithoutItems(transfer.mealsToBuy),
        suppliedMealCount(transfer),
        transfer.takesSupplies,
      ),
    )
  }

  function mealsUsingItem(name: string): readonly MealUsingItem[] {
    return (mealsByItem.get(normalizeMealName(name)) ?? []).map((meal) => ({
      mealId: meal.id,
      mealName: meal.name,
    }))
  }

  function removeItemFromMeal(mealId: MealId, name: string) {
    const meal = meals.meals.find((one) => one.id === mealId)
    if (meal !== undefined) meals.changeMeal(mealId, withoutItem(meal, name))
  }

  function renameItemInMeals(from: string, to: string): number {
    const changed = withItemRenamed(meals.meals, from, to)
    meals.changeMeals(changed)
    return changed.length
  }

  function suggestKnownNames(typed: string, alsoInUse: readonly string[]) {
    const mealItemNames = meals.meals.flatMap((meal) =>
      meal.items.map((item) => item.name),
    )
    return suggestNames(
      withNamesInUse(knownItems.knownItems, [...mealItemNames, ...alsoInUse]),
      typed,
    )
  }

  function suggestKnownUnits(typed: string, alsoInUse: readonly string[]) {
    return suggestUnits(
      withUnitsInUse(knownUnits.knownUnits, [
        ...unitsOfMeals(meals.meals),
        ...alsoInUse,
      ]),
      typed,
    )
  }

  function rememberItemsOfMeal(
    names: readonly string[],
    units: readonly string[],
  ) {
    const usedAt = Date.now()
    for (const name of names)
      knownItemsClient.recordUse(
        canonicalName(knownItems.knownItems, name),
        usedAt,
      )
    for (const unit of units) knownUnitsClient.recordUse(unit, usedAt)
  }

  const settingsEntries: readonly SettingsEntry[] = [
    {
      kind: 'toggle',
      id: 'invertedColors',
      label: 'Farben invertieren',
      enabled: appearance.invertedColors,
      onToggle: appearance.toggleInvertedColors,
    },
    { kind: 'page', id: ROLLING_RULES_ENTRY, label: 'Regeln' },
    { kind: 'page', id: KNOWN_ITEMS_ENTRY, label: 'Artikel' },
    { kind: 'page', id: ITEM_CATEGORIES_ENTRY, label: 'Artikelkategorien' },
    { kind: 'page', id: KNOWN_UNITS_ENTRY, label: 'Einheiten' },
    { kind: 'page', id: CATEGORIES_ENTRY, label: 'Gerichtskategorien' },
  ]

  const navigation = (
    <NavigationBar
      areas={AREAS}
      activeArea={activeArea}
      onSelectArea={setActiveArea}
    />
  )

  if (activeArea === 'settings' && settingsEntry === ROLLING_RULES_ENTRY)
    return (
      <RollingRulesPage
        rollingRules={weekPlanning.rollingRules}
        onChooseMainMealTime={weekPlanning.changeMainMealTimeRule}
        onSwitchRule={weekPlanning.switchRule}
        onBack={() => setSettingsEntry(null)}
      />
    )

  if (activeArea === 'settings' && settingsEntry === KNOWN_ITEMS_ENTRY)
    return (
      <KnownItemsArea
        knownItems={knownItems}
        itemCategories={itemCategories}
        mealsUsingItem={mealsUsingItem}
        onRemoveItemFromMeal={removeItemFromMeal}
        onKnownItemRenamed={renameItemInMeals}
        announce={announce}
        onBack={() => setSettingsEntry(null)}
      />
    )

  if (activeArea === 'settings' && settingsEntry === ITEM_CATEGORIES_ENTRY)
    return (
      <ItemCategoriesArea
        itemCategories={itemCategories}
        knownItems={knownItems.knownItems}
        announce={announce}
        onBack={() => setSettingsEntry(null)}
      />
    )

  if (activeArea === 'settings' && settingsEntry === CATEGORIES_ENTRY)
    return (
      <CategoriesArea
        meals={meals}
        mealCategories={mealCategories}
        announce={announce}
        onBack={() => setSettingsEntry(null)}
      />
    )

  if (activeArea === 'settings' && settingsEntry === KNOWN_UNITS_ENTRY)
    return (
      <KnownUnitsArea
        knownUnits={knownUnits}
        announce={announce}
        onBack={() => setSettingsEntry(null)}
      />
    )

  if (activeArea === 'settings')
    return (
      <SettingsPage
        navigation={navigation}
        entries={settingsEntries}
        onOpenEntry={setSettingsEntry}
      />
    )

  if (activeArea === 'weekPlan')
    return (
      <WeekPlanArea
        meals={meals.meals}
        weekPlanning={weekPlanning}
        supplies={supplies.supplies}
        shownDay={shownDayIn(weekPlanning.plan.period, chosenDay, today)}
        onShowDay={setChosenDay}
        shownView={shownView}
        onShowView={setShownView}
        shownTime={shownTime}
        onShowTime={setShownTime}
        navigation={navigation}
        announce={announce}
        random={random}
        onAddToShoppingList={addWeekPlanToShoppingList}
        onPeriodApplied={() => setChosenDay(null)}
        today={today}
      />
    )

  if (activeArea === 'supplies')
    return (
      <SuppliesArea
        meals={meals.meals}
        supplies={supplies}
        announce={announce}
        navigation={navigation}
      />
    )

  if (activeArea === 'meals')
    return (
      <MealsArea
        meals={meals}
        catalogCategories={mealCategories.names}
        announce={announce}
        navigation={navigation}
        onAddToShoppingList={addMealToShoppingList}
        onMealDeleted={supplies.removeSupply}
        suggestNames={suggestKnownNames}
        suggestUnits={suggestKnownUnits}
        canonicalUnit={(typed) => canonicalUnit(knownUnits.knownUnits, typed)}
        onItemsUsed={rememberItemsOfMeal}
      />
    )

  return (
    <ShoppingArea
      shoppingList={shoppingList}
      categoryChoice={{
        isKnownName: (name) => isKnownName(knownItems.knownItems, name),
        suggestCategories: (typed) =>
          suggestItemCategories(itemCategories.catalog, typed),
        planCategoryAssignment: itemCategories.planCategoryAssignment,
        applyCategoryAssignment: itemCategories.applyCategoryAssignment,
      }}
      announce={announce}
      navigation={navigation}
      suggestNames={(typed) => suggestKnownNames(typed, [])}
      suggestUnits={(typed) => suggestKnownUnits(typed, [])}
    />
  )
}
