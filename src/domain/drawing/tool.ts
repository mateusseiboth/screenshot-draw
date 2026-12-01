export const Tool = {
  SELECT: "select",
  PEN: "pen",
  HIGHLIGHTER: "highlighter",
  LINE: "line",
  ARROW: "arrow",
  RECTANGLE: "rectangle",
  ELLIPSE: "ellipse",
  TRIANGLE: "triangle",
} as const;
export type Tool = (typeof Tool)[keyof typeof Tool];

export type DrawingTool = Exclude<Tool, typeof Tool.SELECT>;

export const DRAWING_TOOLS: readonly DrawingTool[] = [
  Tool.PEN,
  Tool.HIGHLIGHTER,
  Tool.LINE,
  Tool.ARROW,
  Tool.RECTANGLE,
  Tool.ELLIPSE,
  Tool.TRIANGLE,
];

export const isDrawingTool = (tool: Tool): tool is DrawingTool => tool !== Tool.SELECT;
