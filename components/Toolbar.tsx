"use client";

import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import {
  Pencil,
  Eraser,
  Square,
  Circle,
  Minus,
  MousePointer2,
  Type,
  Image,
  Download,
  Trash2,
  ArrowRight,
} from "lucide-react";
import type { Tool } from "@/types/canvas";

interface ToolbarProps {
  tool: Tool;
  setTool: (tool: Tool) => void;
  color: string;
  setColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  onClear: () => void;
  onExport: () => void;
}

export default function Toolbar({
  tool,
  setTool,
  color,
  setColor,
  strokeWidth,
  setStrokeWidth,
  onClear,
  onExport,
}: ToolbarProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);

  const tools: { name: Tool; icon: any; label: string }[] = [
    { name: "select", icon: MousePointer2, label: "Select" },
    { name: "pen", icon: Pencil, label: "Pen" },
    { name: "eraser", icon: Eraser, label: "Eraser" },
    { name: "line", icon: Minus, label: "Line" },
    { name: "arrow", icon: ArrowRight, label: "Arrow" },
    { name: "rectangle", icon: Square, label: "Rectangle" },
    { name: "circle", icon: Circle, label: "Circle" },
    { name: "ellipse", icon: Circle, label: "Ellipse" },
    { name: "text", icon: Type, label: "Text" },
    { name: "image", icon: Image, label: "Image" },
  ];

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
      <div className="bg-white/95 backdrop-blur rounded-xl shadow-xl p-3 flex items-center gap-2">
        {/* Tools */}
        <div className="flex gap-1 pr-2 border-r border-gray-200">
          {tools.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.name}
                onClick={() => setTool(t.name)}
                className={`p-2.5 rounded-lg transition-all hover:bg-gray-100 ${
                  tool === t.name
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "text-gray-700"
                }`}
                title={t.label}
              >
                <Icon size={20} />
              </button>
            );
          })}
        </div>

        {/* Color Picker */}
        <div className="relative pl-2 pr-2 border-r border-gray-200">
          <button
            onClick={() => setShowColorPicker(!showColorPicker)}
            className="w-10 h-10 rounded-lg border-2 border-gray-300 shadow-sm hover:border-gray-400 transition-all"
            style={{ backgroundColor: color }}
            title="Color"
          />
          {showColorPicker && (
            <div className="absolute top-full mt-2 left-0 z-20">
              <div
                className="fixed inset-0"
                onClick={() => setShowColorPicker(false)}
              />
              <div className="relative bg-white p-3 rounded-lg shadow-xl">
                <HexColorPicker color={color} onChange={setColor} />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="mt-2 w-full px-2 py-1 text-sm border border-gray-300 rounded text-center font-mono"
                  placeholder="#000000"
                />
              </div>
            </div>
          )}
        </div>

        {/* Stroke Width */}
        <div className="flex items-center gap-2 pl-2 pr-2 border-r border-gray-200">
          <label className="text-sm text-gray-600">Size:</label>
          <input
            type="range"
            min="1"
            max="20"
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="w-24"
          />
          <span className="text-sm text-gray-700 w-6">{strokeWidth}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-1 pl-2">
          <button
            onClick={onExport}
            className="p-2.5 rounded-lg text-green-600 hover:bg-green-50 transition-all"
            title="Export as PNG"
          >
            <Download size={20} />
          </button>
          <button
            onClick={onClear}
            className="p-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-all"
            title="Clear Canvas"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
