// Saved data for the tools other than the Body Scan.
import { createUserStore } from "./user-store";

export type RootMap = {
  id: string;
  createdAt: string;
  situation: string;
  /** Text of each box, keyed by its place in the tree: "1", "1.2", "1.2.1". */
  nodes: Record<string, string>;
  /** For the end boxes: can this be changed or influenced? */
  influence: Record<string, "can" | "cannot">;
};
export const rootMaps = createUserStore<RootMap[]>("vtc.rootMaps.v1", []);

export type ResponseMap = {
  id: string;
  createdAt: string;
  situation: string;
  fact: string;
  interpretation: string;
  body: string;
  emotions: string;
  impulse: string;
  action: string;
  next: string;
  // The second column, filled in from Activity 10 on.
  patterns: string[];
  altInterpretation: string;
  altEmotionBody: string;
  altImpulse: string;
  altAction: string;
  altResult: string;
};
export const responseMaps = createUserStore<ResponseMap[]>(
  "vtc.responseMaps.v1",
  [],
);

export type ChangeItem = { id: string; text: string; priority?: string };
export type ListOfChanges = {
  dontWant: ChangeItem[];
  want: ChangeItem[];
  need: ChangeItem[];
};
export const listOfChanges = createUserStore<ListOfChanges>(
  "vtc.listOfChanges.v1",
  { dontWant: [], want: [], need: [] },
);

export const newId = () => crypto.randomUUID();
export const nowIso = () => new Date().toISOString();
