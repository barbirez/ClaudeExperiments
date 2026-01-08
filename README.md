# Infinite Canvas App

A powerful, feature-rich infinite canvas drawing application built with Next.js, React, and Konva. Draw, create shapes, add text and images on an endless canvas with smooth pan and zoom functionality.

## Features

### Drawing Tools
- **Pen Tool**: Freehand drawing with customizable colors and stroke widths
- **Eraser**: Remove unwanted strokes and elements
- **Select Tool**: Move and reposition elements on the canvas

### Shapes
- **Rectangle**: Draw filled or outlined rectangles
- **Circle**: Create perfect circles with drag-to-size
- **Ellipse**: Draw ellipses with custom dimensions
- **Line**: Draw straight lines between two points
- **Arrow**: Add directional arrows

### Text & Images
- **Text Tool**: Add text annotations with custom positioning
- **Image Upload**: Import and place images on your canvas

### Canvas Features
- **Infinite Pan & Zoom**: Navigate unlimited canvas space with smooth scrolling and zooming
  - Zoom: Use mouse wheel to zoom in/out
  - Pan: Hold Ctrl+Click or use middle mouse button to pan around
- **Color Picker**: Choose any color with the built-in HEX color picker
- **Adjustable Stroke Width**: Control line thickness from 1-20px
- **Auto-save**: Your work is automatically saved to browser localStorage
- **Export**: Download your canvas as a PNG image
- **Clear Canvas**: Start fresh with one click

## Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **React Konva** - High-performance canvas rendering
- **Tailwind CSS** - Utility-first styling
- **react-colorful** - Lightweight color picker
- **lucide-react** - Beautiful icon library

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ClaudeExperiments
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Usage Guide

### Basic Drawing
1. Select the **Pen** tool from the toolbar
2. Choose your desired color by clicking the color swatch
3. Adjust the stroke width using the size slider
4. Click and drag on the canvas to draw

### Adding Shapes
1. Select any shape tool (Rectangle, Circle, Ellipse, Line, Arrow)
2. Choose your fill color
3. Click and drag to create the shape
4. Use the **Select** tool to move shapes after creation

### Adding Text
1. Click the **Text** tool
2. Click anywhere on the canvas
3. Enter your text in the prompt
4. Use the **Select** tool to reposition text

### Adding Images
1. Click the **Image** tool
2. Select an image file from your computer
3. The image will appear on the canvas
4. Use the **Select** tool to reposition

### Navigation
- **Zoom In/Out**: Scroll with mouse wheel
- **Pan**: Hold Ctrl and click-drag, or use middle mouse button
- **Reset View**: Clear canvas to reset zoom and position

### Saving & Exporting
- Your canvas automatically saves to localStorage
- Click the **Download** button to export as PNG
- Click the **Trash** button to clear the entire canvas

## Project Structure

```
ClaudeExperiments/
├── app/
│   ├── globals.css       # Global styles and Tailwind directives
│   ├── layout.tsx        # Root layout component
│   └── page.tsx          # Home page
├── components/
│   ├── InfiniteCanvas.tsx # Main canvas component with all drawing logic
│   └── Toolbar.tsx        # Toolbar with tools and controls
├── types/
│   └── canvas.ts          # TypeScript type definitions
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
