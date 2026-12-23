/** Labels for PRODUCT_TYPES (packages/shared-types), in display order. */
export const PRODUCT_TYPE_LABELS: Record<string, string> = {
  produce: "Овочі й фрукти",
  meat_fish: "М'ясо й риба",
  dairy_eggs: "Молочне та яйця",
  bakery: "Хліб і випічка",
  grocery: "Бакалія",
  sweets_snacks: "Солодощі й снеки",
  drinks: "Напої",
  alcohol: "Алкоголь",
  frozen: "Заморожене",
  household: "Побутова хімія",
  personal_care: "Догляд і гігієна",
  baby: "Дитяче",
  pets: "Для тварин",
  toys: "Іграшки",
  clothing: "Одяг і взуття",
  home_holiday: "Дім і свята",
  other: "Інше",
};

const ORDER = Object.keys(PRODUCT_TYPE_LABELS);

export const byTypeOrder = (a: string, b: string) =>
  ORDER.indexOf(a) - ORDER.indexOf(b);
