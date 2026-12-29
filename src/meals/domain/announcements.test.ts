import { describe, expect, it } from 'vitest'
import { InvalidQuantity } from '../../shared/domain/quantity'
import {
  categoriesListHeading,
  categoryAddedAnnouncement,
  categoryCreatedAnnouncement,
  categoryDeletedAnnouncement,
  categoryDeletionNote,
  categoryRowLabel,
  categorySavedAnnouncement,
  categoryRemovedAnnouncement,
  invalidMealMessage,
  hidingLabel,
  leftoversPlannedAnnouncement,
  mealFailureMessage,
  mealHidingAnnouncement,
  mealNameLabel,
  mealItemAddedAnnouncement,
  mealCategoriesHeading,
  mealItemsHeading,
  mealDeletedAnnouncement,
  mealItemRemovedAnnouncement,
  mealSavedAnnouncement,
  mealsHeading,
  mealFilterAnnouncement,
  mealFilterName,
  mainMealTimeExplanation,
  mainMealTimeHeading,
  mainMealTimeRuleName,
  ruleScopeName,
  rollingRulesHeading,
  ruleSwitchName,
  switchableRuleExplanation,
  switchableRuleName,
  planDateHeading,
  planDateMark,
  planDateName,
  periodAppliedAnnouncement,
  periodDaysPhrase,
  periodStartAnnouncement,
  dayShownAnnouncement,
  dayViewShownAnnouncement,
  fixedSlotText,
  mealTimeShownAnnouncement,
  filterResetAnnouncement,
  shownMealsCount,
  mealSuggestionsLabel,
  mealTimeName,
  mealWithoutItemsAnnouncement,
  lessSupplyLabel,
  moreSupplyLabel,
  noMatchingMealAnnouncement,
  allMealsRolledAnnouncement,
  planEditableAnnouncement,
  planFixedAnnouncement,
  randomMealLabel,
  replacedKindAnnouncement,
  clearSlotLabel,
  slotClearedAnnouncement,
  slotFieldLabel,
  slotName,
  slotPlannedAnnouncement,
  stageButtonLabel,
  transferButtonLabel,
  suppliesHeading,
  supplyAddedAnnouncement,
  supplyChangedAnnouncement,
  supplyFilterAnnouncement,
  supplyFilterResetAnnouncement,
  supplyRemovedAnnouncement,
  weekdayAbbreviation,
  weekdayName,
  weekPlanHeading,
  weekPlanClearedAnnouncement,
  weekPlanShuffledAnnouncement,
  weekPlanTransferAnnouncement,
  weekViewShownAnnouncement,
} from './announcements'
import { CatalogCategoryAlreadyTaken } from './mealCategory'
import { InvalidMeal, type MealItem, type NewMeal } from './meal'
import { CategoryAlreadyTaken } from './mealCategory'
import { InvalidSupply, type InvalidSupplyReason } from './supply'
import { toPlanDate, WEEKDAYS } from './planDate'
import { MEAL_TIMES, type PlanSlot } from './weekPlan'
import { EDITING_STAGE, FIXED_STAGE, transferredStage } from './weekPlanStage'

const mincedMeat: MealItem = {
  name: 'Hackfleisch',
  quantity: { amount: 500, unit: 'g' },
}

const MONDAY = toPlanDate('2026-09-21')
const FRIDAY = toPlanDate('2026-09-25')

const mondayBreakfast: PlanSlot = { date: MONDAY, time: 'breakfast' }
const mondayLunch: PlanSlot = { date: MONDAY, time: 'lunch' }
const mondaySnack: PlanSlot = { date: MONDAY, time: 'snack' }
const mondayDinner: PlanSlot = { date: MONDAY, time: 'dinner' }

const bolognese: NewMeal = {
  name: 'Spaghetti Bolognese',
  items: [],
  ingredientNotes: '',
  recipe: '',
  categories: [],
  hidden: false,
  kind: 'mainMeal',
  leftovers: false,
}

describe('mealsHeading', () => {
  it('says that no meal is known yet', () => {
    expect(mealsHeading([])).toBe('Gerichte, keine')
  })

  it('counts the known meals', () => {
    expect(mealsHeading([bolognese, bolognese])).toBe('Gerichte, 2')
  })

  it('names the hidden meals in brackets', () => {
    expect(
      mealsHeading([bolognese, { ...bolognese, hidden: true }, bolognese]),
    ).toBe('Gerichte, 3 (1 ausgeblendet)')
  })

  it('counts every meal when all are hidden', () => {
    const hiddenBolognese = { ...bolognese, hidden: true }
    expect(mealsHeading([hiddenBolognese, hiddenBolognese])).toBe(
      'Gerichte, 2 (2 ausgeblendet)',
    )
  })

  it('counts the shown meals out of all meals', () => {
    expect(mealsHeading([bolognese, bolognese], 5)).toBe('Gerichte, 2 von 5')
  })

  it('names the hidden meals among the shown ones', () => {
    const hiddenBolognese = { ...bolognese, hidden: true }
    expect(mealsHeading([bolognese, hiddenBolognese], 5)).toBe(
      'Gerichte, 2 von 5 (1 ausgeblendet)',
    )
  })

  it('says out of how many even when every meal is shown', () => {
    expect(mealsHeading([bolognese, bolognese], 2)).toBe('Gerichte, 2 von 2')
  })
})

describe('shownMealsCount', () => {
  it('counts the meals without a filter', () => {
    expect(shownMealsCount(12, null)).toBe('12')
  })

  it('counts the shown meals out of all meals', () => {
    expect(shownMealsCount(4, 12)).toBe('4 / 12')
  })
})

describe('mealFilterName', () => {
  it('names each kind', () => {
    expect(mealFilterName({ by: 'kind', kind: 'mainMeal' })).toBe(
      'Hauptgericht',
    )
    expect(mealFilterName({ by: 'kind', kind: 'breakfast' })).toBe('Frühstück')
    expect(mealFilterName({ by: 'kind', kind: 'snack' })).toBe('Snack')
  })

  it('names the category', () => {
    expect(mealFilterName({ by: 'category', category: 'Suppe' })).toBe('Suppe')
  })
})

describe('mainMealTimeRuleName', () => {
  it('names each rule for the time of the main meal', () => {
    expect(mainMealTimeRuleName('lunchOrDinner')).toBe('Mittags oder abends')
    expect(mainMealTimeRuleName('lunch')).toBe('Nur mittags')
    expect(mainMealTimeRuleName('dinner')).toBe('Nur abends')
  })
})

describe('rollingRulesHeading', () => {
  it('names the page of the rules', () => {
    expect(rollingRulesHeading()).toBe('Regeln')
  })
})

describe('mainMealTimeHeading', () => {
  it('names the rule for the time of the main meal', () => {
    expect(mainMealTimeHeading()).toBe('Hauptgericht')
  })
})

describe('mainMealTimeExplanation', () => {
  it('explains the rule for the time of the main meal', () => {
    expect(mainMealTimeExplanation()).toBe(
      'Genau ein Hauptgericht pro Tag, zu dieser Tageszeit.',
    )
  })
})

describe('switchableRuleName', () => {
  it('names every rule', () => {
    expect(switchableRuleName('categories')).toBe('Kategorien')
    expect(switchableRuleName('leftovers')).toBe('Reste')
    expect(switchableRuleName('repeatingBreakfastAndSnack')).toBe(
      'Frühstück und Snack wiederholen',
    )
    expect(switchableRuleName('variety')).toBe('Abwechslung')
    expect(switchableRuleName('otherMeal')).toBe('Anderes Gericht')
    expect(switchableRuleName('alreadyRolled')).toBe(
      'Schon gewürfelte Gerichte',
    )
    expect(switchableRuleName('supplies')).toBe('Vorrat')
  })
})

describe('switchableRuleExplanation', () => {
  it('explains every rule', () => {
    expect(switchableRuleExplanation('categories')).toBe(
      'Hauptgerichte und Gerichte ohne Art mit gleicher Kategorie kommen nicht an zwei Tagen hintereinander.',
    )
    expect(switchableRuleExplanation('leftovers')).toBe(
      'Ein Gericht mit Resten kommt am nächsten Tag noch einmal. Von Hand: steht es an zwei Tagen hintereinander, ist der zweite Reste.',
    )
    expect(switchableRuleExplanation('repeatingBreakfastAndSnack')).toBe(
      'Frühstück und Snack bleiben gern wie am Vortag.',
    )
    expect(switchableRuleExplanation('variety')).toBe(
      'Bevorzugt Gerichte, die im Plan noch selten vorkommen.',
    )
    expect(switchableRuleExplanation('otherMeal')).toBe(
      'Neu würfeln bringt ein anderes Gericht als das bisherige.',
    )
    expect(switchableRuleExplanation('alreadyRolled')).toBe(
      'Neu würfeln bringt erst alle anderen passenden Gerichte, bevor eines wiederkommt. Gilt je Platz, bis der Plan festgelegt wird.',
    )
    expect(switchableRuleExplanation('supplies')).toBe(
      '„Auf die Einkaufsliste“ zieht die Gerichte aus dem Vorrat ab.',
    )
  })
})

describe('ruleScopeName', () => {
  it('names each place a rule works in', () => {
    expect(ruleScopeName('singleMeal')).toBe('Einzelgericht')
    expect(ruleScopeName('wholePlan')).toBe('Gesamtplan')
    expect(ruleScopeName('manualChoice')).toBe('Von Hand')
    expect(ruleScopeName('transfer')).toBe('Auf die Einkaufsliste')
  })
})

describe('ruleSwitchName', () => {
  it('names the rule and the place it works in', () => {
    expect(ruleSwitchName({ rule: 'leftovers', scope: 'singleMeal' })).toBe(
      'Reste, Einzelgericht',
    )
    expect(ruleSwitchName({ rule: 'leftovers', scope: 'wholePlan' })).toBe(
      'Reste, Gesamtplan',
    )
    expect(ruleSwitchName({ rule: 'leftovers', scope: 'manualChoice' })).toBe(
      'Reste, Von Hand',
    )
    expect(ruleSwitchName({ rule: 'supplies', scope: 'transfer' })).toBe(
      'Vorrat, Auf die Einkaufsliste',
    )
    expect(ruleSwitchName({ rule: 'alreadyRolled', scope: 'singleMeal' })).toBe(
      'Schon gewürfelte Gerichte, Einzelgericht',
    )
  })
})

describe('mealFilterAnnouncement', () => {
  const soups = { by: 'category', category: 'Suppe' } as const

  it('names the category with the shown meals out of all meals', () => {
    expect(mealFilterAnnouncement(soups, 4, 12)).toBe(
      'Suppe, 4 von 12 Gerichten.',
    )
  })

  it('speaks of a single meal', () => {
    expect(mealFilterAnnouncement(soups, 1, 1)).toBe('Suppe, 1 von 1 Gericht.')
  })

  it('names the kind with the shown meals out of all meals', () => {
    expect(
      mealFilterAnnouncement({ by: 'kind', kind: 'breakfast' }, 3, 12),
    ).toBe('Frühstück, 3 von 12 Gerichten.')
  })
})

describe('filterResetAnnouncement', () => {
  it('counts every meal', () => {
    expect(filterResetAnnouncement(12)).toBe(
      'Filter zurückgesetzt, 12 Gerichte.',
    )
  })

  it('speaks of a single meal', () => {
    expect(filterResetAnnouncement(1)).toBe('Filter zurückgesetzt, 1 Gericht.')
  })
})

describe('mealCategoriesHeading', () => {
  it('says that the meal carries no category yet', () => {
    expect(mealCategoriesHeading(0)).toBe('Kategorien, keine')
  })

  it('counts the categories of the meal', () => {
    expect(mealCategoriesHeading(2)).toBe('Kategorien, 2')
  })
})

describe('categoryAddedAnnouncement', () => {
  it('names the category that was taken over', () => {
    expect(categoryAddedAnnouncement('Nudelgericht')).toBe(
      'Nudelgericht als Kategorie übernommen.',
    )
  })
})

describe('categoryRemovedAnnouncement', () => {
  it('says that no category is left', () => {
    expect(categoryRemovedAnnouncement('Nudelgericht', 0)).toBe(
      'Nudelgericht entfernt, keine Kategorien mehr.',
    )
  })

  it('counts a single remaining category', () => {
    expect(categoryRemovedAnnouncement('Nudelgericht', 1)).toBe(
      'Nudelgericht entfernt, noch 1 Kategorie.',
    )
  })

  it('counts the remaining categories', () => {
    expect(categoryRemovedAnnouncement('Nudelgericht', 3)).toBe(
      'Nudelgericht entfernt, noch 3 Kategorien.',
    )
  })
})

describe('categoriesListHeading', () => {
  it('says that no category is known yet', () => {
    expect(categoriesListHeading(0)).toBe('Gerichtskategorien, keine')
  })

  it('counts the known categories', () => {
    expect(categoriesListHeading(3)).toBe('Gerichtskategorien, 3')
  })
})

describe('categoryRowLabel', () => {
  it('names the category with the number of its meals', () => {
    expect(categoryRowLabel({ name: 'Nudelgericht', mealCount: 5 })).toBe(
      'Nudelgericht, 5',
    )
  })
})

describe('categoryDeletionNote', () => {
  it('names a single meal', () => {
    expect(categoryDeletionNote(1)).toBe(
      'Die Kategorie wird aus 1 Gericht entfernt. Die Gerichte selbst bleiben erhalten.',
    )
  })

  it('counts the meals', () => {
    expect(categoryDeletionNote(5)).toBe(
      'Die Kategorie wird aus 5 Gerichten entfernt. Die Gerichte selbst bleiben erhalten.',
    )
  })
})

describe('categoryDeletedAnnouncement', () => {
  it('says that no category is left', () => {
    expect(categoryDeletedAnnouncement('Nudelgericht', 0)).toBe(
      'Nudelgericht gelöscht, keine Kategorien mehr.',
    )
  })

  it('counts a single remaining category', () => {
    expect(categoryDeletedAnnouncement('Nudelgericht', 1)).toBe(
      'Nudelgericht gelöscht, noch 1 Kategorie.',
    )
  })

  it('counts the remaining categories', () => {
    expect(categoryDeletedAnnouncement('Nudelgericht', 2)).toBe(
      'Nudelgericht gelöscht, noch 2 Kategorien.',
    )
  })
})

describe('categorySavedAnnouncement', () => {
  it('names the saved category', () => {
    expect(categorySavedAnnouncement('Nudelgericht')).toBe(
      'Nudelgericht gespeichert.',
    )
  })
})

describe('mealItemsHeading', () => {
  it('says that the meal carries no item yet', () => {
    expect(mealItemsHeading(0)).toBe('Einkaufs-Artikel, keine')
  })

  it('counts the items of the meal', () => {
    expect(mealItemsHeading(3)).toBe('Einkaufs-Artikel, 3')
  })
})

describe('invalidMealMessage', () => {
  it('asks for a name', () => {
    expect(invalidMealMessage('nameMissing')).toBe(
      'Bitte einen Namen eingeben.',
    )
  })

  it('reports a name that is too long', () => {
    expect(invalidMealMessage('nameTooLong')).toBe('Der Name ist zu lang.')
  })

  it('reports a text that is too long', () => {
    expect(invalidMealMessage('textTooLong')).toBe('Der Text ist zu lang.')
  })
})

describe('mealFailureMessage', () => {
  it('resolves an invalid meal', () => {
    expect(mealFailureMessage(new InvalidMeal('nameMissing'))).toBe(
      'Bitte einen Namen eingeben.',
    )
  })

  it('resolves an unreadable quantity', () => {
    expect(mealFailureMessage(new InvalidQuantity('amountNotANumber'))).toBe(
      'Die Menge muss eine Zahl sein.',
    )
  })

  it('names the category the meal already carries', () => {
    expect(mealFailureMessage(new CategoryAlreadyTaken('Nudelgericht'))).toBe(
      'Nudelgericht ist schon eingetragen.',
    )
  })

  it('resolves every way a supply can be invalid', () => {
    const reasons: readonly InvalidSupplyReason[] = [
      'mealUnknown',
      'countNotANumber',
      'countNotWhole',
      'countNotPositive',
      'countTooLarge',
    ]

    reasons.forEach((reason) => {
      expect(mealFailureMessage(new InvalidSupply(reason))).not.toBe('')
      expect(mealFailureMessage(new InvalidSupply(reason))).not.toBeNull()
    })
  })

  it('names the meal that is unknown to the supplies', () => {
    expect(mealFailureMessage(new InvalidSupply('mealUnknown'))).toBe(
      'Dieses Gericht gibt es nicht.',
    )
  })

  it('reports a count between two whole numbers', () => {
    expect(mealFailureMessage(new InvalidSupply('countNotWhole'))).toBe(
      'Die Anzahl muss eine ganze Zahl sein.',
    )
  })

  it('reports a count that is too large', () => {
    expect(mealFailureMessage(new InvalidSupply('countTooLarge'))).toBe(
      'Die Anzahl ist zu groß.',
    )
  })

  it('leaves anything else to the caller', () => {
    expect(mealFailureMessage(new Error('etwas anderes'))).toBeNull()
  })
})

describe('suppliesHeading', () => {
  it('says that nothing is kept in store yet', () => {
    expect(suppliesHeading(0)).toBe('Vorräte, keine')
  })

  it('counts the supplies', () => {
    expect(suppliesHeading(3)).toBe('Vorräte, 3')
  })

  it('counts the filtered supplies out of all supplies', () => {
    expect(suppliesHeading(2, 5)).toBe('Vorräte, 2 von 5')
  })
})

describe('supplyFilterAnnouncement', () => {
  it('names the chosen category and counts the supplies', () => {
    expect(
      supplyFilterAnnouncement(
        { by: 'category', category: 'Vegetarisch' },
        2,
        5,
      ),
    ).toBe('Vegetarisch, 2 von 5 Vorräten.')
  })

  it('names the chosen kind and counts a single supply', () => {
    expect(supplyFilterAnnouncement({ by: 'kind', kind: 'snack' }, 1, 1)).toBe(
      'Snack, 1 von 1 Vorrat.',
    )
  })
})

describe('supplyFilterResetAnnouncement', () => {
  it('counts every supply', () => {
    expect(supplyFilterResetAnnouncement(5)).toBe(
      'Filter zurückgesetzt, 5 Vorräte.',
    )
  })

  it('counts a single supply', () => {
    expect(supplyFilterResetAnnouncement(1)).toBe(
      'Filter zurückgesetzt, 1 Vorrat.',
    )
  })
})

describe('supplyAddedAnnouncement', () => {
  it('names the count of a supply that was not kept before', () => {
    expect(supplyAddedAnnouncement(bolognese, 2, 2)).toBe(
      'Spaghetti Bolognese, 2.',
    )
  })

  it('names the growth and the new total of a supply that was kept', () => {
    expect(supplyAddedAnnouncement(bolognese, 2, 5)).toBe(
      'Spaghetti Bolognese, 2 dazu, jetzt 5.',
    )
  })
})

describe('mealItemAddedAnnouncement', () => {
  it('confirms the item with its quantity', () => {
    expect(mealItemAddedAnnouncement(mincedMeat)).toBe(
      'Hackfleisch, 500 g als Artikel übernommen.',
    )
  })
})

describe('mealItemRemovedAnnouncement', () => {
  it('counts the items that are left', () => {
    expect(mealItemRemovedAnnouncement(mincedMeat, 2)).toBe(
      'Hackfleisch entfernt, noch 2 Artikel.',
    )
  })

  it('speaks of a single item in the singular', () => {
    expect(mealItemRemovedAnnouncement(mincedMeat, 1)).toBe(
      'Hackfleisch entfernt, noch 1 Artikel.',
    )
  })

  it('says that nothing is left', () => {
    expect(mealItemRemovedAnnouncement(mincedMeat, 0)).toBe(
      'Hackfleisch entfernt, keine Artikel mehr.',
    )
  })
})

describe('mealSavedAnnouncement', () => {
  it('confirms the meal by its name', () => {
    expect(mealSavedAnnouncement(bolognese)).toBe(
      'Spaghetti Bolognese gespeichert.',
    )
  })
})

describe('replacedKindAnnouncement', () => {
  it('names the main meal mark that a breakfast took away', () => {
    expect(replacedKindAnnouncement('mainMeal', 'breakfast')).toBe(
      'Hauptgericht abgewählt.',
    )
  })

  it('names the breakfast mark that a main meal took away', () => {
    expect(replacedKindAnnouncement('breakfast', 'mainMeal')).toBe(
      'Frühstück abgewählt.',
    )
  })

  it('names the main meal mark that a snack took away', () => {
    expect(replacedKindAnnouncement('mainMeal', 'snack')).toBe(
      'Hauptgericht abgewählt.',
    )
  })

  it('names the breakfast mark that a snack took away', () => {
    expect(replacedKindAnnouncement('breakfast', 'snack')).toBe(
      'Frühstück abgewählt.',
    )
  })

  it('names the snack mark that another kind took away', () => {
    expect(replacedKindAnnouncement('snack', 'mainMeal')).toBe(
      'Snack abgewählt.',
    )
    expect(replacedKindAnnouncement('snack', 'breakfast')).toBe(
      'Snack abgewählt.',
    )
  })

  it('says nothing when a mark is only taken away', () => {
    expect(replacedKindAnnouncement('mainMeal', 'none')).toBeNull()
    expect(replacedKindAnnouncement('breakfast', 'none')).toBeNull()
    expect(replacedKindAnnouncement('snack', 'none')).toBeNull()
  })

  it('says nothing when a meal had no mark before', () => {
    expect(replacedKindAnnouncement('none', 'mainMeal')).toBeNull()
    expect(replacedKindAnnouncement('none', 'breakfast')).toBeNull()
    expect(replacedKindAnnouncement('none', 'snack')).toBeNull()
  })

  it('says nothing when the kind stayed the same', () => {
    expect(replacedKindAnnouncement('mainMeal', 'mainMeal')).toBeNull()
    expect(replacedKindAnnouncement('breakfast', 'breakfast')).toBeNull()
    expect(replacedKindAnnouncement('snack', 'snack')).toBeNull()
    expect(replacedKindAnnouncement('none', 'none')).toBeNull()
  })
})

describe('hidingLabel', () => {
  it('offers to hide a meal that is visible', () => {
    expect(hidingLabel(false)).toBe('Ausblenden')
  })

  it('offers to show a meal that is hidden', () => {
    expect(hidingLabel(true)).toBe('Einblenden')
  })
})

describe('mealNameLabel', () => {
  it('names a visible meal by its name alone', () => {
    expect(mealNameLabel(bolognese)).toBe('Spaghetti Bolognese')
  })

  it('tells that a hidden meal is hidden', () => {
    expect(mealNameLabel({ ...bolognese, hidden: true })).toBe(
      'Spaghetti Bolognese, ausgeblendet',
    )
  })
})

describe('mealHidingAnnouncement', () => {
  it('confirms that the meal was hidden', () => {
    expect(mealHidingAnnouncement(bolognese, true)).toBe(
      'Spaghetti Bolognese ausgeblendet.',
    )
  })

  it('confirms that the meal was shown again', () => {
    expect(mealHidingAnnouncement(bolognese, false)).toBe(
      'Spaghetti Bolognese eingeblendet.',
    )
  })
})

describe('mealDeletedAnnouncement', () => {
  it('counts the meals that are left', () => {
    expect(mealDeletedAnnouncement(bolognese, 2)).toBe(
      'Spaghetti Bolognese gelöscht, noch 2 Gerichte.',
    )
  })

  it('speaks of a single meal in the singular', () => {
    expect(mealDeletedAnnouncement(bolognese, 1)).toBe(
      'Spaghetti Bolognese gelöscht, noch 1 Gericht.',
    )
  })

  it('says that no meal is left', () => {
    expect(mealDeletedAnnouncement(bolognese, 0)).toBe(
      'Spaghetti Bolognese gelöscht, keine Gerichte mehr.',
    )
  })
})

describe('mealWithoutItemsAnnouncement', () => {
  it('reports that there is nothing to transfer', () => {
    expect(mealWithoutItemsAnnouncement(bolognese)).toBe(
      'Spaghetti Bolognese hat keine Einkaufs-Artikel.',
    )
  })
})

describe('weekdayName', () => {
  it('names every weekday in full', () => {
    expect(WEEKDAYS.map(weekdayName)).toEqual([
      'Montag',
      'Dienstag',
      'Mittwoch',
      'Donnerstag',
      'Freitag',
      'Samstag',
      'Sonntag',
    ])
  })
})

describe('weekdayAbbreviation', () => {
  it('shortens every weekday to two letters and a dot', () => {
    expect(WEEKDAYS.map(weekdayAbbreviation)).toEqual([
      'Mo.',
      'Di.',
      'Mi.',
      'Do.',
      'Fr.',
      'Sa.',
      'So.',
    ])
  })
})

describe('mealTimeName', () => {
  it('names every meal time', () => {
    expect(MEAL_TIMES.map(mealTimeName)).toEqual([
      'Frühstück',
      'Mittagessen',
      'Snack',
      'Abendessen',
    ])
  })
})

describe('planDateName', () => {
  it('names the weekday, the day and the month in full', () => {
    expect(planDateName(FRIDAY)).toBe('Freitag, 25. September')
  })

  it('names every month', () => {
    expect(
      Array.from(
        { length: 12 },
        (_, month) =>
          planDateName(
            toPlanDate(`2026-${String(month + 1).padStart(2, '0')}-01`),
          ).split(' ')[2],
      ),
    ).toEqual([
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
    ])
  })

  it('writes a day of the month without a leading zero', () => {
    expect(planDateName(toPlanDate('2026-10-04'))).toBe('Sonntag, 4. Oktober')
  })
})

describe('planDateHeading', () => {
  it('shortens the weekday and writes day and month with two digits', () => {
    expect(planDateHeading(FRIDAY)).toBe('Fr. 25.09.')
    expect(planDateHeading(toPlanDate('2026-10-04'))).toBe('So. 04.10.')
  })
})

describe('planDateMark', () => {
  it('shortens the weekday and writes the day of the month with two digits', () => {
    expect(planDateMark(FRIDAY)).toBe('Fr. 25.')
    expect(planDateMark(toPlanDate('2026-10-04'))).toBe('So. 04.')
  })
})

describe('dayShownAnnouncement', () => {
  it('names the day that is shown now', () => {
    expect(dayShownAnnouncement(toPlanDate('2026-09-26'))).toBe(
      'Samstag, 26. September.',
    )
  })
})

describe('weekPlanHeading', () => {
  it('says that no meal is planned yet', () => {
    expect(weekPlanHeading(0, 28, EDITING_STAGE)).toBe(
      'Wochenplan, keine von 28',
    )
  })

  it('counts the slots that carry a meal', () => {
    expect(weekPlanHeading(12, 28, EDITING_STAGE)).toBe('Wochenplan, 12 von 28')
  })

  it('adds that the plan is fixed', () => {
    expect(weekPlanHeading(12, 28, FIXED_STAGE)).toBe(
      'Wochenplan, 12 von 28, festgelegt',
    )
  })

  it('adds that the fixed plan was transferred', () => {
    expect(weekPlanHeading(12, 28, transferredStage([mondayLunch]))).toBe(
      'Wochenplan, 12 von 28, festgelegt, übertragen',
    )
  })

  it('counts the slots of the period', () => {
    expect(weekPlanHeading(5, 40, EDITING_STAGE)).toBe('Wochenplan, 5 von 40')
  })

  it('adds that an empty plan is fixed', () => {
    expect(weekPlanHeading(0, 28, FIXED_STAGE)).toBe(
      'Wochenplan, keine von 28, festgelegt',
    )
  })
})

describe('planFixedAnnouncement', () => {
  it('says how many meals are planned', () => {
    expect(planFixedAnnouncement(12, 28)).toBe(
      'Plan festgelegt, 12 von 28 Gerichten geplant.',
    )
  })

  it('says that no meal is planned', () => {
    expect(planFixedAnnouncement(0, 28)).toBe(
      'Plan festgelegt, keine von 28 Gerichten geplant.',
    )
  })
})

describe('planEditableAnnouncement', () => {
  it('says that the plan can be edited again', () => {
    expect(planEditableAnnouncement()).toBe('Plan wieder bearbeitbar.')
  })
})

describe('stageButtonLabel', () => {
  it('offers to fix a plan that is being edited', () => {
    expect(stageButtonLabel(EDITING_STAGE)).toBe('Plan festlegen')
  })

  it('offers to edit a fixed plan', () => {
    expect(stageButtonLabel(FIXED_STAGE)).toBe('Plan bearbeiten')
  })
})

describe('transferButtonLabel', () => {
  it('offers the transfer before it happened', () => {
    expect(transferButtonLabel(FIXED_STAGE)).toBe('Auf die Einkaufsliste')
    expect(transferButtonLabel(EDITING_STAGE)).toBe('Auf die Einkaufsliste')
  })

  it('says that the plan is on the shopping list already', () => {
    expect(transferButtonLabel(transferredStage([]))).toBe(
      'Schon auf der Einkaufsliste',
    )
  })
})

describe('slotName', () => {
  it('names the meal time', () => {
    expect(slotName(mondayBreakfast, 'time')).toBe('Frühstück')
  })

  it('names the day', () => {
    expect(slotName(mondayBreakfast, 'day')).toBe('Montag, 21. September')
  })
})

describe('fixedSlotText', () => {
  it('names the meal time, the meal and the supply', () => {
    expect(fixedSlotText(mondayBreakfast, 'time', bolognese, 'supply')).toBe(
      'Frühstück, Spaghetti Bolognese, im Vorrat',
    )
  })

  it('names the meal time and the meal without a supply', () => {
    expect(fixedSlotText(mondayBreakfast, 'time', bolognese, null)).toBe(
      'Frühstück, Spaghetti Bolognese',
    )
  })

  it('says that nothing is planned for the meal time', () => {
    expect(fixedSlotText(mondaySnack, 'time', null, null)).toBe(
      'Snack, nichts geplant',
    )
  })

  it('says that nothing is planned for the day', () => {
    expect(fixedSlotText(mondaySnack, 'day', null, null)).toBe(
      'Montag, 21. September, nichts geplant',
    )
  })

  it('names the day, the meal and the supply', () => {
    expect(fixedSlotText(mondayLunch, 'day', bolognese, 'supply')).toBe(
      'Montag, 21. September, Spaghetti Bolognese, im Vorrat',
    )
  })

  it('names the meal time, the meal and its leftovers', () => {
    expect(fixedSlotText(mondayDinner, 'time', bolognese, 'leftovers')).toBe(
      'Abendessen, Spaghetti Bolognese, Reste',
    )
  })
})

describe('randomMealLabel', () => {
  it('names the meal time the button rolls for', () => {
    expect(randomMealLabel(mondayBreakfast, 'time')).toBe(
      'Zufallsgericht für Frühstück',
    )
  })

  it('names the day the button rolls for', () => {
    expect(randomMealLabel(mondayBreakfast, 'day')).toBe(
      'Zufallsgericht für Montag, 21. September',
    )
  })
})

describe('clearSlotLabel', () => {
  it('names the meal time the button clears', () => {
    expect(clearSlotLabel(mondayBreakfast, 'time')).toBe('Frühstück leeren')
  })

  it('names the day the button clears', () => {
    expect(clearSlotLabel(mondayBreakfast, 'day')).toBe(
      'Montag, 21. September leeren',
    )
  })
})

describe('slotClearedAnnouncement', () => {
  it('says that nothing is planned for the meal time', () => {
    expect(slotClearedAnnouncement(mondayBreakfast, 'time')).toBe(
      'Frühstück, nichts geplant.',
    )
  })

  it('says that nothing is planned for the day', () => {
    expect(slotClearedAnnouncement(mondayBreakfast, 'day')).toBe(
      'Montag, 21. September, nichts geplant.',
    )
  })
})

describe('slotFieldLabel', () => {
  it('names the meal time of a slot without a supply', () => {
    expect(slotFieldLabel(mondayDinner, 'time', null)).toBe('Abendessen')
  })

  it('adds the supply to the meal time of a covered slot', () => {
    expect(slotFieldLabel(mondayDinner, 'time', 'supply')).toBe(
      'Abendessen, im Vorrat',
    )
  })

  it('names the day of a slot without a supply', () => {
    expect(slotFieldLabel(mondayDinner, 'day', null)).toBe(
      'Montag, 21. September',
    )
  })

  it('adds the supply to the day of a covered slot', () => {
    expect(slotFieldLabel(mondayDinner, 'day', 'supply')).toBe(
      'Montag, 21. September, im Vorrat',
    )
  })

  it('adds the leftovers to the meal time', () => {
    expect(slotFieldLabel(mondayDinner, 'time', 'leftovers')).toBe(
      'Abendessen, Reste',
    )
  })

  it('adds the leftovers to the day', () => {
    expect(slotFieldLabel(mondayDinner, 'day', 'leftovers')).toBe(
      'Montag, 21. September, Reste',
    )
  })
})

describe('slotPlannedAnnouncement', () => {
  it('says which meal landed in which meal time', () => {
    expect(slotPlannedAnnouncement(mondayLunch, 'time', bolognese, null)).toBe(
      'Mittagessen, Spaghetti Bolognese.',
    )
  })

  it('says that the meal of the slot is kept in store', () => {
    expect(
      slotPlannedAnnouncement(mondayLunch, 'time', bolognese, 'supply'),
    ).toBe('Mittagessen, Spaghetti Bolognese, im Vorrat.')
  })

  it('says which meal landed on which day', () => {
    expect(slotPlannedAnnouncement(mondayLunch, 'day', bolognese, null)).toBe(
      'Montag, 21. September, Spaghetti Bolognese.',
    )
  })

  it('says that the meal of the day is kept in store', () => {
    expect(
      slotPlannedAnnouncement(mondayLunch, 'day', bolognese, 'supply'),
    ).toBe('Montag, 21. September, Spaghetti Bolognese, im Vorrat.')
  })
  it('says that the meal of the slot is leftovers', () => {
    expect(
      slotPlannedAnnouncement(mondayDinner, 'time', bolognese, 'leftovers'),
    ).toBe('Abendessen, Spaghetti Bolognese, Reste.')
  })
})

describe('leftoversPlannedAnnouncement', () => {
  it('names the day, the meal time and the meal of the leftovers', () => {
    expect(
      leftoversPlannedAnnouncement(
        { date: toPlanDate('2026-09-22'), time: 'dinner' },
        bolognese,
      ),
    ).toBe(
      'Dienstag, 22. September, Abendessen, Reste von Spaghetti Bolognese.',
    )
  })
})

describe('weekViewShownAnnouncement', () => {
  it('names the view and the meal time it shows', () => {
    expect(weekViewShownAnnouncement('lunch')).toBe(
      'Wochenansicht, Mittagessen.',
    )
  })
})

describe('mealTimeShownAnnouncement', () => {
  it('names the meal time that is shown now', () => {
    expect(mealTimeShownAnnouncement('dinner')).toBe('Abendessen.')
  })
})

describe('dayViewShownAnnouncement', () => {
  it('names the view and the day it shows', () => {
    expect(dayViewShownAnnouncement(FRIDAY)).toBe(
      'Tagesansicht, Freitag, 25. September.',
    )
  })
})

describe('weekPlanShuffledAnnouncement', () => {
  it('counts the slots that were filled', () => {
    expect(weekPlanShuffledAnnouncement(21, 28)).toBe(
      'Wochenplan neu gewürfelt, 21 von 28 Gerichten.',
    )
  })

  it('counts every slot when all were filled', () => {
    expect(weekPlanShuffledAnnouncement(28, 28)).toBe(
      'Wochenplan neu gewürfelt, 28 von 28 Gerichten.',
    )
  })

  it('says that no slot was filled', () => {
    expect(weekPlanShuffledAnnouncement(0, 28)).toBe(
      'Wochenplan neu gewürfelt, keine von 28 Gerichten.',
    )
  })
})

describe('allMealsRolledAnnouncement', () => {
  it('tells that every suiting meal came already', () => {
    expect(allMealsRolledAnnouncement()).toBe(
      'Alle passenden Gerichte waren schon dran.',
    )
  })
})

describe('noMatchingMealAnnouncement', () => {
  it('names the meal time that no meal suits', () => {
    expect(noMatchingMealAnnouncement(mondayBreakfast, 'time')).toBe(
      'Frühstück, kein passendes Gericht.',
    )
  })

  it('names the day that no meal suits', () => {
    expect(noMatchingMealAnnouncement(mondayBreakfast, 'day')).toBe(
      'Montag, 21. September, kein passendes Gericht.',
    )
  })
})

describe('weekPlanClearedAnnouncement', () => {
  it('says that the plan was cleared', () => {
    expect(weekPlanClearedAnnouncement()).toBe('Wochenplan geleert.')
  })
})

describe('weekPlanTransferAnnouncement', () => {
  const soup: NewMeal = {
    name: 'Suppe',
    items: [],
    ingredientNotes: '',
    recipe: '',
    categories: [],
    hidden: false,
    kind: 'mainMeal',
    leftovers: false,
  }

  it('puts the week plan in front of what was added', () => {
    expect(
      weekPlanTransferAnnouncement(
        '14 Artikel hinzugefügt. 3 zusammengefasst.',
        [],
        0,
        true,
      ),
    ).toBe('Wochenplan, 14 Artikel hinzugefügt. 3 zusammengefasst.')
  })

  it('names a planned meal that carries no item', () => {
    expect(
      weekPlanTransferAnnouncement('6 Artikel hinzugefügt.', [soup], 0, true),
    ).toBe(
      'Wochenplan, 6 Artikel hinzugefügt. Suppe hat keine Einkaufs-Artikel.',
    )
  })

  it('says only what is missing when nothing was added', () => {
    expect(weekPlanTransferAnnouncement('', [soup], 0, true)).toBe(
      'Suppe hat keine Einkaufs-Artikel.',
    )
  })

  it('counts the meals that the supply covered', () => {
    expect(
      weekPlanTransferAnnouncement('6 Artikel hinzugefügt.', [], 2, true),
    ).toBe(
      'Wochenplan, 6 Artikel hinzugefügt. 2 Gerichte aus dem Vorrat entnommen.',
    )
  })

  it('speaks of a single covered meal in the singular', () => {
    expect(
      weekPlanTransferAnnouncement('6 Artikel hinzugefügt.', [], 1, true),
    ).toBe(
      'Wochenplan, 6 Artikel hinzugefügt. 1 Gericht aus dem Vorrat entnommen.',
    )
  })

  it('says that the whole week came out of the supply', () => {
    expect(weekPlanTransferAnnouncement('', [], 4, true)).toBe(
      'Wochenplan, alle Gerichte aus dem Vorrat entnommen, nichts hinzugefügt.',
    )
  })

  it('names the week plan first when only a hint is left', () => {
    expect(weekPlanTransferAnnouncement('', [soup], 2, true)).toBe(
      'Wochenplan, nichts hinzugefügt. 2 Gerichte aus dem Vorrat entnommen. Suppe hat keine Einkaufs-Artikel.',
    )
  })

  it('says the supply only covered the meals while it is not taken', () => {
    expect(
      weekPlanTransferAnnouncement('2 Artikel hinzugefügt.', [], 1, false),
    ).toBe(
      'Wochenplan, 2 Artikel hinzugefügt. 1 Gericht aus dem Vorrat gedeckt.',
    )
  })

  it('says the supply covered the whole week while it is not taken', () => {
    expect(weekPlanTransferAnnouncement('', [], 4, false)).toBe(
      'Wochenplan, alle Gerichte aus dem Vorrat gedeckt, nichts hinzugefügt.',
    )
  })

  it('says nothing of the supply while it covered nothing and is not taken', () => {
    expect(
      weekPlanTransferAnnouncement('6 Artikel hinzugefügt.', [], 0, false),
    ).toBe('Wochenplan, 6 Artikel hinzugefügt.')
  })
})

describe('supplyChangedAnnouncement', () => {
  it('names the meal and its new count', () => {
    expect(supplyChangedAnnouncement(bolognese, 5)).toBe(
      'Spaghetti Bolognese, 5.',
    )
  })
})

describe('supplyRemovedAnnouncement', () => {
  it('counts the supplies that are left', () => {
    expect(supplyRemovedAnnouncement(bolognese, 2)).toBe(
      'Spaghetti Bolognese entfernt, noch 2 Vorräte.',
    )
  })

  it('speaks of a single supply in the singular', () => {
    expect(supplyRemovedAnnouncement(bolognese, 1)).toBe(
      'Spaghetti Bolognese entfernt, noch 1 Vorrat.',
    )
  })

  it('says that no supply is left', () => {
    expect(supplyRemovedAnnouncement(bolognese, 0)).toBe(
      'Spaghetti Bolognese entfernt, keine Vorräte mehr.',
    )
  })
})

describe('lessSupplyLabel', () => {
  it('names the meal the button counts down', () => {
    expect(lessSupplyLabel(bolognese)).toBe('Weniger, Spaghetti Bolognese')
  })
})

describe('moreSupplyLabel', () => {
  it('names the meal the button counts up', () => {
    expect(moreSupplyLabel(bolognese)).toBe('Mehr, Spaghetti Bolognese')
  })
})

describe('mealSuggestionsLabel', () => {
  it('names the meal time the suggestions belong to', () => {
    expect(mealSuggestionsLabel(mondaySnack, 'time')).toBe(
      'Vorschläge für Snack',
    )
  })

  it('names the day the suggestions belong to', () => {
    expect(mealSuggestionsLabel(mondaySnack, 'day')).toBe(
      'Vorschläge für Montag, 21. September',
    )
  })
})

describe('periodAppliedAnnouncement', () => {
  it('names the first and the last day and counts the days', () => {
    expect(periodAppliedAnnouncement({ start: FRIDAY, days: 10 })).toBe(
      'Zeitraum Freitag, 25. September bis Sonntag, 4. Oktober, 10 Tage.',
    )
  })

  it('names a single day only once', () => {
    expect(periodAppliedAnnouncement({ start: FRIDAY, days: 1 })).toBe(
      'Zeitraum Freitag, 25. September, 1 Tag.',
    )
  })
})

describe('periodDaysPhrase', () => {
  it('speaks of a single day in the singular', () => {
    expect(periodDaysPhrase(1)).toBe('1 Tag')
  })

  it('speaks of several days in the plural', () => {
    expect(periodDaysPhrase(7)).toBe('7 Tage')
  })
})

describe('meal category catalog', () => {
  it('names a catalog category that is already taken', () => {
    expect(mealFailureMessage(new CatalogCategoryAlreadyTaken('Pasta'))).toBe(
      'Die Kategorie Pasta gibt es schon.',
    )
  })

  it('confirms a created category', () => {
    expect(categoryCreatedAnnouncement('Pasta')).toBe('Pasta angelegt.')
  })
})

describe('periodStartAnnouncement', () => {
  it('names the new start date', () => {
    expect(periodStartAnnouncement(FRIDAY)).toBe(
      'Startdatum Freitag, 25. September',
    )
  })
})
