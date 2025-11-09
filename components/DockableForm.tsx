import { ReactNode, useState, useEffect, useRef } from 'react';
import { X, GripVertical } from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

interface DockableFormProps {
  trigger: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  defaultWidth?: number; // in pixels
  minWidth?: number;
  maxWidth?: number;
}

export default function DockableForm({ 
  trigger, 
  title, 
  description, 
  children, 
  footer,
  defaultWidth = 700,
  minWidth = 400,
  maxWidth = 1200
}: DockableFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [width, setWidth] = useState(defaultWidth);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const resizeStartX = useRef(0);
  const resizeStartWidth = useRef(0);

  // Handle resize start
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    resizeStartX.current = e.clientX;
    resizeStartWidth.current = width;
  };

  // Handle resize move and end
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      
      const delta = resizeStartX.current - e.clientX;
      const newWidth = Math.max(
        minWidth,
        Math.min(maxWidth, resizeStartWidth.current + delta)
      );
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isResizing, minWidth, maxWidth]);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  if (!isOpen) {
    return (
      <div onClick={() => setIsOpen(true)}>
        {trigger}
      </div>
    );
  }

  return (
    <>
      {/* Backdrop - disabled outside clicks */}
      <div 
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
      />
      
      {/* Side Panel */}
      <div
        ref={panelRef}
        className="fixed top-0 right-0 h-full bg-white shadow-2xl z-50 flex transition-transform duration-300 ease-out"
        style={{ 
          width: `${width}px`,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)'
        }}
      >
        {/* Resize Handle */}
        <div
          className={`w-1.5 h-full bg-stone-200 transition-colors cursor-col-resize flex-shrink-0 relative group ${
            isResizing ? '' : ''
          }`}
          style={{ 
            backgroundColor: isResizing ? '#00a652' : undefined 
          }}
          onMouseDown={handleResizeStart}
          onMouseEnter={(e) => {
            if (!isResizing) {
              (e.target as HTMLDivElement).style.backgroundColor = '#00a652';
            }
          }}
          onMouseLeave={(e) => {
            if (!isResizing) {
              (e.target as HTMLDivElement).style.backgroundColor = '';
            }
          }}
        >
          {/* Grip Indicator */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-stone-400 group-hover:bg-white rounded-full p-1.5 shadow-lg">
            <GripVertical className="h-5 w-5 text-white" style={{ color: '#00a652' }} />
          </div>
          
          {/* Resize Tooltip */}
          {isResizing && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -ml-20 text-white px-3 py-1.5 rounded-md text-sm shadow-lg pointer-events-none" style={{ backgroundColor: '#006b37' }}>
              {width}px
            </div>
          )}
        </div>

        {/* Panel Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Sticky Header */}
          <div className="flex-shrink-0 text-white px-6 py-4 border-b shadow-sm" style={{ backgroundColor: '#00a652', borderColor: '#006b37' }}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h2 className="text-white truncate">{title}</h2>
                {description && (
                  <p className="text-green-100 text-sm mt-1">{description}</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-white flex-shrink-0"
                style={{ backgroundColor: 'transparent' }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#006b37';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
                }}
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Scrollable Content Area */}
          <ScrollArea className="flex-1 bg-stone-50">
            <div className="p-6">
              {children}
            </div>
          </ScrollArea>

          {/* Sticky Footer */}
          {footer && (
            <div className="flex-shrink-0 border-t border-stone-200 bg-white px-6 py-4 shadow-sm">
              {footer}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
