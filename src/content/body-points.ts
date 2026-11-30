// Points on the body image (public/images/stress-reset/body-figure.png), as
// percentages of its width and height. Points of one area belong together.
// `added` marks a point the original image does not show.
export const bodyPoints: {
  area: string;
  x: number;
  y: number;
  added?: boolean;
}[] = [
  { area: "Head", x: 49.5, y: 6.8 },
  { area: "Jaw", x: 49.5, y: 11.6, added: true },
  { area: "Throat", x: 49.5, y: 16.5 },
  { area: "Shoulders", x: 31, y: 22 },
  { area: "Shoulders", x: 68, y: 22 },
  { area: "Chest", x: 49.5, y: 25.5 },
  { area: "Arms", x: 25.5, y: 37 },
  { area: "Arms", x: 73.5, y: 37 },
  { area: "Arms", x: 21.5, y: 47.3 },
  { area: "Arms", x: 77.5, y: 47.3 },
  { area: "Stomach", x: 49.5, y: 36.5 },
  { area: "Pelvis", x: 49.5, y: 47 },
  { area: "Legs", x: 39, y: 60.5 },
  { area: "Legs", x: 59.5, y: 60.5 },
  { area: "Legs", x: 37, y: 72 },
  { area: "Legs", x: 61.5, y: 72 },
  { area: "Legs", x: 35, y: 89 },
  { area: "Legs", x: 63.5, y: 89 },
];

// One colour per sensation group, used by the Body Map.
export const sensationColors: Record<string, string> = {
  Tension: "#c0392b",
  Pain: "#8e44ad",
  Temperature: "#e67e22",
  Tingling: "#2e86c1",
  Fatigue: "#7f8c8d",
  Activation: "#d4ac0d",
  Breathing: "#27ae60",
  Other: "#34495e",
};
