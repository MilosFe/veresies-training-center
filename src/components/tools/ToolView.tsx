import type { ToolId } from "@/content/types";
import { BodyMapTool } from "./BodyMapTool";
import { BodyScanLauncher } from "./BodyScanLauncher";
import { BodyScanTool } from "./BodyScanTool";
import { ContextMapTool } from "./ContextMapTool";
import { ListOfChangesTool } from "./ListOfChangesTool";
import { ResponseMapTool } from "./ResponseMapTool";
import { RootMapTool } from "./RootMapTool";

export const tools: { id: ToolId; title: string; text: string }[] = [
  {
    id: "body-scan",
    title: "Body Scan",
    text: "Notice what your body is experiencing here and now.",
  },
  {
    id: "body-map",
    title: "Body Map",
    text: "See where and how your body reacts, drawn from your scans.",
  },
  {
    id: "context-map",
    title: "Context Map",
    text: "See what tends to be happening when your body reacts.",
  },
  {
    id: "root-map",
    title: "Root Map",
    text: "Break a stressful situation into parts you can and cannot influence.",
  },
  {
    id: "list-of-changes",
    title: "My List of Changes",
    text: "What you don’t want, what you want, and what you need.",
  },
  {
    id: "response-map",
    title: "Response Map",
    text: "Trace how you respond to a situation, step by step.",
  },
  {
    id: "response-map-reframe",
    title: "Response Map: a different perspective",
    text: "Explore another way to see the same fact.",
  },
];

/** Shows a tool. Inside an activity the Body Scan opens in a side panel. */
export function ToolView({
  tool,
  inActivity = false,
}: {
  tool: ToolId;
  inActivity?: boolean;
}) {
  switch (tool) {
    case "body-scan":
      return inActivity ? <BodyScanLauncher /> : <BodyScanTool />;
    case "body-map":
      return <BodyMapTool />;
    case "context-map":
      return <ContextMapTool />;
    case "root-map":
      return <RootMapTool />;
    case "list-of-changes":
      return <ListOfChangesTool />;
    case "response-map":
      return <ResponseMapTool />;
    case "response-map-reframe":
      return <ResponseMapTool reframe />;
  }
}
