import type { Family } from "./words";

/**
 * Number Tower: a building to climb from 0 to a trillion, with "Main Street"
 * (numbers in real life) at street level and "Number Master" on the roof.
 * Every floor is open: the map only suggests what to play next.
 */

export type FloorZone = "tower" | "street";

/** Rule-card text. Wrap words in **double stars** to make them bold. */
export interface FloorRule {
  heading: string;
  /** The example drawn in flip digits: a whole number or literal text ("$12.50"). */
  example: number | string;
  steps: string[];
  /** The example read aloud (also shown under it). */
  say: string;
  tip?: string;
}

export interface NumberFloor {
  id: string;
  /** Floor number on the map; the order of the path. */
  number: number;
  title: string;
  zone: FloorZone;
  /** Color family (thousands teal, millions gold, ...). */
  tone: Family;
  /** Short sample shown in mini flip digits on the map. */
  sample: string;
  rule: FloorRule;
}

export const NUMBER_TOWER_FINAL_ID = "number-master";
export const NUMBER_TOWER_FINAL_BONUS_POINTS = 50;

export const NUMBER_FLOORS: NumberFloor[] = [
  {
    id: "zero-to-99",
    number: 1,
    title: "0 to 99",
    zone: "tower",
    tone: "ones",
    sample: "47",
    rule: {
      heading: "Tens and ones",
      example: 47,
      steps: [
        "Say the tens: **forty**",
        "Add the ones with a hyphen: **forty-seven**",
        "11 to 19 have their own names: **eleven, twelve, thirteen…**",
      ],
      say: "forty-seven",
      tip: "Spell it **forty**, not fourty. But it's **four** and **fourteen**.",
    },
  },
  {
    id: "teens-or-tens",
    number: 2,
    title: "13 or 30?",
    zone: "tower",
    tone: "ones",
    sample: "13·30",
    rule: {
      heading: "-teen or -ty?",
      example: "13 · 30",
      steps: [
        "**thirTEEN**: the strong sound is at the end",
        "**THIRty**: the strong sound is at the start",
        "Listen to the end. A long, strong **-teen** means 13 to 19.",
      ],
      say: "thirteen, thirty",
      tip: "Prices too: **fifteen** dollars is $15. **Fifty** dollars is $50.",
    },
  },
  {
    id: "hundreds",
    number: 3,
    title: "Hundreds",
    zone: "tower",
    tone: "ones",
    sample: "705",
    rule: {
      heading: "Hundreds",
      example: 705,
      steps: [
        "Say the first digit + **hundred**: seven hundred",
        "Then the last two digits: **five**",
        "A zero in the middle? Skip it: 705 = **seven hundred five**",
      ],
      say: "seven hundred five",
      tip: 'No "s": seven **hundred**, not hundreds.',
    },
  },
  {
    id: "thousands",
    number: 4,
    title: "Thousands",
    zone: "tower",
    tone: "thousand",
    sample: "26,400",
    rule: {
      heading: "The first comma is thousand",
      example: 26400,
      steps: [
        "Read the group before the comma: **twenty-six**",
        "Say the comma's name: **thousand**",
        "Read the last group: **four hundred**",
      ],
      say: "twenty-six thousand four hundred",
      tip: 'No "s": 26 **thousand**, not thousands.',
    },
  },
  {
    id: "hundred-thousands",
    number: 5,
    title: "Hundred thousands",
    zone: "tower",
    tone: "thousand",
    sample: "350,000",
    rule: {
      heading: "A big group before the comma",
      example: 350000,
      steps: [
        "Read the whole group before the comma: **three hundred fifty**",
        "Then its name: **thousand**",
        "**000** at the end? Say nothing.",
      ],
      say: "three hundred fifty thousand",
      tip: "350,000 is three hundred fifty **thousand**. Read the group first, then the name.",
    },
  },
  {
    id: "millions",
    number: 6,
    title: "Millions",
    zone: "tower",
    tone: "million",
    sample: "3,450,000",
    rule: {
      heading: "Every comma has a name",
      example: 3450000,
      steps: [
        "Read the group: **three** → say its name: **million**",
        "Next group: **four hundred fifty** → **thousand**",
        "**000**? Say nothing. You're done.",
      ],
      say: "three million four hundred fifty thousand",
      tip: 'No "s": 3 **million** dollars, not 3 millions.',
    },
  },
  {
    id: "billions",
    number: 7,
    title: "Billions",
    zone: "tower",
    tone: "billion",
    sample: "4,200,000,000",
    rule: {
      heading: "Three commas: billion",
      example: 4200000000,
      steps: [
        "Count the commas. Three commas = **billion**",
        "Read the first group + its name: **four billion**",
        "Next group + its name: **two hundred million**",
      ],
      say: "four billion two hundred million",
      tip: "In American English, 1 billion = 1,000 million.",
    },
  },
  {
    id: "trillions",
    number: 8,
    title: "Trillions",
    zone: "tower",
    tone: "trillion",
    sample: "1,500,000,000,000",
    rule: {
      heading: "Four commas: trillion",
      example: 1500000000000,
      steps: [
        "Four commas = **trillion**: **one trillion**",
        "Next group + its name: **five hundred billion**",
        "Every group gets its name. **000** groups get nothing.",
      ],
      say: "one trillion five hundred billion",
      tip: "One group at a time, from left to right.",
    },
  },
  {
    id: "prices",
    number: 9,
    title: "Prices",
    zone: "street",
    tone: "million",
    sample: "$4.99",
    rule: {
      heading: "Dollars and cents",
      example: "$12.50",
      steps: [
        "Dollars first: **twelve dollars**",
        "Then the cents: **and fifty cents**",
        "In a store, people say it short: **twelve fifty**",
      ],
      say: "twelve dollars and fifty cents",
      tip: '$1.00 is one **dollar**. One = no "s".',
    },
  },
  {
    id: "years",
    number: 10,
    title: "Years",
    zone: "street",
    tone: "ones",
    sample: "1999",
    rule: {
      heading: "Split the year in two",
      example: "1999",
      steps: [
        "Split it: **19 | 99**",
        "Say two numbers: **nineteen ninety-nine**",
        "2000 to 2009: **two thousand five**",
      ],
      say: "nineteen ninety-nine",
      tip: "2026 is **twenty twenty-six**. You can also say two thousand twenty-six.",
    },
  },
  {
    id: "dates",
    number: 11,
    title: "Dates",
    zone: "street",
    tone: "thousand",
    sample: "May 22",
    rule: {
      heading: "Dates use order words",
      example: "May 22",
      steps: [
        "Order words: **first, second, third, fourth…**",
        "May 22 = May **twenty-second**",
        "Write it short: **22nd**",
      ],
      say: "May twenty-second",
      tip: "**1st, 2nd, 3rd**, then **th**: 4th, 5th… But 21st, 22nd, 23rd.",
    },
  },
  {
    id: "checks",
    number: 12,
    title: "Write a check",
    zone: "street",
    tone: "million",
    sample: "$1,250",
    rule: {
      heading: "Write the amount in words",
      example: "$1,250.00",
      steps: [
        "Write the dollars in words: **one thousand two hundred fifty**",
        "The cents are already on the check: **and 00/100**",
        'No "and" in the middle of the number.',
      ],
      say: "one thousand two hundred fifty dollars",
      tip: "Checks use words so no one can change the amount.",
    },
  },
];

export const TOWER_FLOORS = NUMBER_FLOORS.filter((f) => f.zone === "tower");
export const STREET_FLOORS = NUMBER_FLOORS.filter((f) => f.zone === "street");

/** Floors that make the course-map item "done": the week is "through trillions". */
export const MAP_GOAL_FLOOR_IDS = ["millions", "billions", "trillions"] as const;

export function getFloor(id: string): NumberFloor | undefined {
  return NUMBER_FLOORS.find((f) => f.id === id);
}

/** Color names used in prompts ("Write the teal group"). */
export const TONE_NAME: Record<Family, string> = {
  ones: "gray",
  thousand: "teal",
  million: "gold",
  billion: "rose",
  trillion: "blue",
};
