export interface PresetItem {
  text: string;
  dur: number;
}
export interface PresetCategory {
  category: string;
  tag: string;
  items: PresetItem[];
}

export const PROMPT_PRESETS: PresetCategory[] = [
  {
    category: "Cinematic",
    tag: "cine",
    items: [
      { text: "chugging steam train pulling into station with low horn", dur: 7 },
      { text: "distant thunder rolling over wet asphalt", dur: 8 },
      { text: "cathedral door slamming shut, dust falling", dur: 4 },
      { text: "spaceship landing thrusters, hydraulic hiss", dur: 6 },
      { text: "sword unsheathed slowly, metal ring decay", dur: 3 },
    ],
  },
  {
    category: "Foley",
    tag: "foley",
    items: [
      { text: "footsteps on gravel, slow pace, hesitant", dur: 5 },
      { text: "pouring water into ceramic mug", dur: 4 },
      { text: "crumpling a piece of newspaper close to mic", dur: 3 },
      { text: "cloth rustle, denim shifting on wood", dur: 3 },
    ],
  },
  {
    category: "Ambience",
    tag: "amb",
    items: [
      { text: "rainforest dawn chorus, distant howler monkeys", dur: 12 },
      { text: "subway platform, faraway train approaching", dur: 10 },
      { text: "cafe interior with light chatter and espresso machine", dur: 15 },
      { text: "wind through dry corn stalks, intermittent gusts", dur: 9 },
    ],
  },
  {
    category: "UI / Game",
    tag: "ui",
    items: [
      { text: "crystalline notification chime, two notes", dur: 2 },
      { text: "arcade coin pickup, bright and pixelated", dur: 1 },
      { text: "menu hover, soft synth pluck", dur: 1 },
      { text: "level complete fanfare, four-note brass", dur: 3 },
    ],
  },
  {
    category: "Creature",
    tag: "crt",
    items: [
      { text: "low guttural growl from large beast, wet throat", dur: 4 },
      { text: "insect wings beating rapidly, close to mic", dur: 3 },
      { text: "whale call, deep low frequency, long decay", dur: 9 },
    ],
  },
];
