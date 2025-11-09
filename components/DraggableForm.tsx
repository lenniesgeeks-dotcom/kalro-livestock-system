import { ReactNode, useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { X, Maximize2, Minimize2, GripVertical } from 'lucide-react';
import { Button } from './ui/button';

interface DraggableFormProps {
  trigger: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  defaultWidth?: number;
  defaultHeight?: number;
}

export default function DraggableForm({ 
  trigger, 
  title, 
  description, 
  children, 
  footer,
  defaultWidth = 800,
  defaultHeight = 600
}: DraggableFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: defaultWidth, height: defaultHeight });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  
  const formRef = useRef<HTMLDivElement>(null);

  // Handle opening the form - center it on screen
  const handleOpen = () => {
    const centerX = (window.innerWidth - defaultWidth) / 2;
    const centerY = (window.innerHeight - defaultHeight) / 2;
    setPosition({ x: Math.max(0, centerX), y: Math.max(0, centerY) });
    setIsOpen(true);
  };

  // Handle drag start
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMaximized) return;
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  // Handle resize start
  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMaximized) return;
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height
    });
  };

  // Handle mouse move for dragging and resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && !isMaximized) {
        const newX = e.clientX - dragStart.x;
        const newY = e.clientY - dragStart.y;
        
        // Keep window within viewport bounds
        const maxX = window.innerWidth - size.width;
        const maxY = window.innerHeight - 100; // Keep some of the window visible
        
        setPosition({
          x: Math.max(0, Math.min(newX, maxX)),
          y: Math.max(0, Math.min(newY, maxY))
        });
      }
      
      if (isResizing && !isMaximized) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        
        const newWidth = Math.max(400, resizeStart.width + deltaX);
        const newHeight = Math.max(300, resizeStart.height + deltaY);
        
        setSize({ width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragStart, position, size, isMaximized, resizeStart]);

  // Handle maximize/restore
  const handleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  if (!isOpen) {
    return (
      <div onClick={handleOpen}>
        {trigger}
      </div>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/20 z-40"
        onClick={() => setIsOpen(false)}
      />
      
      {/* Draggable Form Window */}
      <div
        ref={formRef}
        className="fixed z-50 shadow-2xl rounded-lg overflow-hidden bg-white"
        style={{
          left: isMaximized ? 0 : position.x,
          top: isMaximized ? 0 : position.y,
          width: isMaximized ? '100vw' : size.width,
          height: isMaximized ? '100vh' : size.height,
          cursor: isDragging ? 'grabbing' : 'default',
          transition: isMaximized ? 'all 0.2s ease-in-out' : 'none'
        }}
      >
        {/* Header - Draggable */}
        <div
          className="bg-green-700 text-white px-4 py-3 flex items-center justify-between cursor-grab active:cursor-grabbing border-b border-green-800"
          onMouseDown={handleMouseDown}
        >
          <div className="flex items-center gap-3 flex-1">
            <GripVertical className="h-5 w-5 opacity-60" />
            <div className="flex-1">
              <h3 className="font-semibold">{title}</h3>
              {description && (
                <p className="text-green-100 text-xs mt-0.5">{description}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-white hover:bg-green-600"
              onClick={handleMaximize}
            >
              {isMaximized ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-white hover:bg-green-600"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div 
          className="overflow-y-auto bg-stone-50"
          style={{ 
            height: footer ? 'calc(100% - 120px)' : 'calc(100% - 60px)'
          }}
        >
          <div className="p-6">
            {children}
          </div>
        </div>

        {/* Footer */}
        {footer && (
          <div className="border-t border-stone-200 bg-white px-6 py-3">
            {footer}
          </div>
        )}

        {/* Resize Handle */}
        {!isMaximized && (
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-green-700 opacity-50 hover:opacity-100"
            style={{
              clipPath: 'polygon(100% 0, 100% 100%, 0 100%)'
            }}
            onMouseDown={handleResizeStart}
          />
        )}
      </div>
    </>
  );
}
