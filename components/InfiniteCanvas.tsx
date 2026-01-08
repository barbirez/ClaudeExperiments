"use client";

import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Line, Rect, Circle, Ellipse, Text as KonvaText, Arrow, Image as KonvaImage } from "react-konva";
import { KonvaEventObject } from "konva/lib/Node";
import type { Tool, DrawingElement, Point } from "@/types/canvas";
import Toolbar from "./Toolbar";

const STORAGE_KEY = "infinite-canvas-data";

export default function InfiniteCanvas() {
  const [tool, setTool] = useState<Tool>("pen");
  const [elements, setElements] = useState<DrawingElement[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentElement, setCurrentElement] = useState<DrawingElement | null>(null);
  const [color, setColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState<Point>({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const stageRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isPanning = useRef(false);
  const lastPointerPosition = useRef<Point>({ x: 0, y: 0 });

  // Set stage size on mount and window resize
  useEffect(() => {
    const updateSize = () => {
      setStageSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setElements(data.elements || []);
        setScale(data.scale || 1);
        setPosition(data.position || { x: 0, y: 0 });
      } catch (e) {
        console.error("Failed to load canvas data:", e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    const saveData = () => {
      const data = {
        elements,
        scale,
        position,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    };

    const timeoutId = setTimeout(saveData, 500);
    return () => clearTimeout(timeoutId);
  }, [elements, scale, position]);

  const getPointerPosition = () => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };

    const pointerPosition = stage.getPointerPosition();
    const transform = stage.getAbsoluteTransform().copy();
    transform.invert();
    return transform.point(pointerPosition);
  };

  const handleMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    if (e.evt.button === 1 || (e.evt.button === 0 && e.evt.ctrlKey)) {
      // Middle mouse or Ctrl+Left click for panning
      isPanning.current = true;
      const stage = stageRef.current;
      const pointerPos = stage.getPointerPosition();
      lastPointerPosition.current = pointerPos;
      return;
    }

    if (tool === "select") {
      const clickedOnEmpty = e.target === e.target.getStage();
      if (clickedOnEmpty) {
        setSelectedId(null);
      }
      return;
    }

    const pos = getPointerPosition();
    setIsDrawing(true);

    const id = `${tool}-${Date.now()}`;
    let newElement: DrawingElement = {
      id,
      type: tool,
      stroke: color,
      fill: tool === "pen" || tool === "eraser" || tool === "line" || tool === "arrow" ? "transparent" : color,
      strokeWidth: tool === "eraser" ? 20 : strokeWidth,
      draggable: false,
    };

    if (tool === "pen" || tool === "eraser") {
      newElement.points = [pos.x, pos.y];
      newElement.stroke = tool === "eraser" ? "#ffffff" : color;
    } else if (tool === "rectangle" || tool === "ellipse") {
      newElement.x = pos.x;
      newElement.y = pos.y;
      newElement.width = 0;
      newElement.height = 0;
    } else if (tool === "circle") {
      newElement.x = pos.x;
      newElement.y = pos.y;
      newElement.radius = 0;
    } else if (tool === "line" || tool === "arrow") {
      newElement.points = [pos.x, pos.y, pos.x, pos.y];
    } else if (tool === "text") {
      const textValue = prompt("Enter text:");
      if (textValue) {
        newElement.x = pos.x;
        newElement.y = pos.y;
        newElement.text = textValue;
        newElement.fontSize = 24;
        newElement.draggable = true;
        setElements([...elements, newElement]);
      }
      setIsDrawing(false);
      return;
    }

    setCurrentElement(newElement);
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    if (isPanning.current) {
      const stage = stageRef.current;
      const pointerPos = stage.getPointerPosition();
      const dx = pointerPos.x - lastPointerPosition.current.x;
      const dy = pointerPos.y - lastPointerPosition.current.y;

      setPosition({
        x: position.x + dx,
        y: position.y + dy,
      });

      lastPointerPosition.current = pointerPos;
      return;
    }

    if (!isDrawing || !currentElement) return;

    const pos = getPointerPosition();

    if (tool === "pen" || tool === "eraser") {
      const newPoints = currentElement.points!.concat([pos.x, pos.y]);
      setCurrentElement({
        ...currentElement,
        points: newPoints,
      });
    } else if (tool === "rectangle" || tool === "ellipse") {
      const width = pos.x - currentElement.x!;
      const height = pos.y - currentElement.y!;
      setCurrentElement({
        ...currentElement,
        width,
        height,
      });
    } else if (tool === "circle") {
      const radius = Math.sqrt(
        Math.pow(pos.x - currentElement.x!, 2) + Math.pow(pos.y - currentElement.y!, 2)
      );
      setCurrentElement({
        ...currentElement,
        radius,
      });
    } else if (tool === "line" || tool === "arrow") {
      const points = [currentElement.points![0], currentElement.points![1], pos.x, pos.y];
      setCurrentElement({
        ...currentElement,
        points,
      });
    }
  };

  const handleMouseUp = () => {
    if (isPanning.current) {
      isPanning.current = false;
      return;
    }

    if (!isDrawing || !currentElement) return;

    setElements([...elements, { ...currentElement, draggable: tool !== "pen" && tool !== "eraser" }]);
    setCurrentElement(null);
    setIsDrawing(false);
  };

  const handleWheel = (e: KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();

    const stage = stageRef.current;
    const oldScale = scale;
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - position.x) / oldScale,
      y: (pointer.y - position.y) / oldScale,
    };

    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = direction > 0 ? oldScale * 1.1 : oldScale / 1.1;

    setScale(newScale);
    setPosition({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const newElement: DrawingElement = {
          id: `image-${Date.now()}`,
          type: "image",
          x: 100,
          y: 100,
          width: img.width,
          height: img.height,
          image: img,
          src: event.target?.result as string,
          draggable: true,
        };
        setElements([...elements, newElement]);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const clearCanvas = () => {
    if (confirm("Are you sure you want to clear the canvas?")) {
      setElements([]);
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  };

  const exportCanvas = () => {
    const uri = stageRef.current?.toDataURL();
    if (!uri) return;

    const link = document.createElement("a");
    link.download = "canvas-export.png";
    link.href = uri;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderElement = (element: DrawingElement) => {
    const isSelected = element.id === selectedId;
    const commonProps = {
      key: element.id,
      draggable: element.draggable && tool === "select",
      onClick: () => tool === "select" && setSelectedId(element.id),
      onDragEnd: (e: any) => {
        const updatedElements = elements.map((el) =>
          el.id === element.id
            ? { ...el, x: e.target.x(), y: e.target.y() }
            : el
        );
        setElements(updatedElements);
      },
      stroke: isSelected ? "#0066ff" : element.stroke,
      strokeWidth: isSelected ? (element.strokeWidth || 2) + 2 : element.strokeWidth,
    };

    switch (element.type) {
      case "pen":
      case "eraser":
        return (
          <Line
            {...commonProps}
            points={element.points}
            stroke={element.stroke}
            strokeWidth={element.strokeWidth}
            tension={0.5}
            lineCap="round"
            lineJoin="round"
            globalCompositeOperation={element.type === "eraser" ? "destination-out" : "source-over"}
          />
        );
      case "rectangle":
        return (
          <Rect
            {...commonProps}
            x={element.x}
            y={element.y}
            width={element.width}
            height={element.height}
            fill={element.fill}
          />
        );
      case "circle":
        return (
          <Circle
            {...commonProps}
            x={element.x}
            y={element.y}
            radius={element.radius}
            fill={element.fill}
          />
        );
      case "ellipse":
        return (
          <Ellipse
            {...commonProps}
            x={element.x}
            y={element.y}
            radiusX={Math.abs(element.width! / 2)}
            radiusY={Math.abs(element.height! / 2)}
            fill={element.fill}
          />
        );
      case "line":
        return (
          <Line
            {...commonProps}
            points={element.points}
            fill={element.fill}
          />
        );
      case "arrow":
        return (
          <Arrow
            {...commonProps}
            points={element.points || []}
            fill={element.fill}
            pointerLength={10}
            pointerWidth={10}
          />
        );
      case "text":
        return (
          <KonvaText
            {...commonProps}
            x={element.x}
            y={element.y}
            text={element.text}
            fontSize={element.fontSize}
            fill={element.stroke}
          />
        );
      case "image":
        if (element.image) {
          return (
            <KonvaImage
              {...commonProps}
              x={element.x}
              y={element.y}
              image={element.image}
              width={element.width}
              height={element.height}
            />
          );
        }
        return null;
      default:
        return null;
    }
  };

  return (
    <div className="relative w-full h-full">
      <Toolbar
        tool={tool}
        setTool={(newTool) => {
          setTool(newTool);
          if (newTool === "image") {
            fileInputRef.current?.click();
          }
        }}
        color={color}
        setColor={setColor}
        strokeWidth={strokeWidth}
        setStrokeWidth={setStrokeWidth}
        onClear={clearCanvas}
        onExport={exportCanvas}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        scaleX={scale}
        scaleY={scale}
        x={position.x}
        y={position.y}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        className="bg-white cursor-crosshair"
      >
        <Layer>
          {elements.map((element) => renderElement(element))}
          {currentElement && renderElement(currentElement)}
        </Layer>
      </Stage>

      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-2 rounded-lg shadow-lg text-sm text-gray-700">
        Zoom: {Math.round(scale * 100)}% | Pan: Hold Ctrl+Click or Middle Mouse
      </div>
    </div>
  );
}
