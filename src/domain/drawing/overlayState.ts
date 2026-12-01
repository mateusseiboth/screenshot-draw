import { isDrawingTool, type Tool } from "@domain/drawing/tool";

export interface OverlayInput {
  readonly tool: Tool;
  readonly isAvailable: boolean;
}

export interface OverlayState {
  readonly isToolbarVisible: boolean;
  readonly isDrawingVisible: boolean;
  readonly isCapturingPointer: boolean;
}

export const resolveOverlayState = ({ tool, isAvailable }: OverlayInput): OverlayState => ({
  isToolbarVisible: isAvailable,
  isDrawingVisible: isAvailable,
  isCapturingPointer: isAvailable && isDrawingTool(tool),
});
