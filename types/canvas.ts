export type Tool =
  | "select"
  | "pen"
  | "eraser"
  | "rectangle"
  | "circle"
  | "ellipse"
  | "line"
  | "arrow"
  | "text"
  | "image";

export interface Point {
  x: number;
  y: number;
}

export interface DrawingElement {
  id: string;
  type: Tool;
  points?: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  radiusX?: number;
  radiusY?: number;
  text?: string;
  fontSize?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  image?: HTMLImageElement;
  src?: string;
  draggable?: boolean;
}

export interface CanvasState {
  elements: DrawingElement[];
  scale: number;
  position: Point;
}
