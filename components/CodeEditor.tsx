import React, { useRef, useState, useEffect } from 'react';

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  onLineClick: (lineNumber: number) => void;
  activeLine: number | null;
  notesLines: number[]; // Lines that have notes
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange, onLineClick, activeLine, notesLines }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    setLines(code.split('\n'));
  }, [code]);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    // Sync scrolling if we had a separate highlighter div, 
    // but here we keep it simple for the line gutter.
    const gutter = document.getElementById('line-gutter');
    if (gutter) {
      gutter.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const value = e.currentTarget.value;
      
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);
      
      // Restore cursor needs timeout to work after render in some cases, 
      // but simple approach works for small controlled inputs
      setTimeout(() => {
        if (textareaRef.current) {
            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  // Simple syntax highlighting simulator (just keywords for visual flair)
  // In a real app we'd use PrismJS, but for this specific constraint ensuring 
  // alignment between text and visuals without external CSS files, 
  // we will keep the text raw but styled cleanly.
  
  return (
    <div className="relative flex h-full font-mono text-sm bg-editor-bg text-editor-fg overflow-hidden">
      {/* Line Numbers Gutter */}
      <div 
        id="line-gutter"
        className="w-12 flex-shrink-0 bg-editor-bg border-r border-editor-line text-right select-none pt-4 pb-4 overflow-hidden text-editor-gutter"
      >
        {lines.map((_, i) => {
            const lineNum = i + 1;
            const hasNote = notesLines.includes(lineNum);
            const isActive = activeLine === lineNum;
            
            return (
            <div 
                key={i} 
                onClick={() => onLineClick(lineNum)}
                className={`
                    h-6 pr-3 cursor-pointer transition-colors flex justify-end items-center gap-1 group
                    ${isActive ? 'bg-blue-900/30 text-white font-bold' : 'hover:text-white'}
                `}
            >
                {hasNote && <div className="w-1.5 h-1.5 rounded-full bg-paper-accent shadow-[0_0_5px_rgba(245,158,11,0.8)]"></div>}
                {lineNum}
            </div>
            );
        })}
      </div>

      {/* Text Area */}
      <textarea
        ref={textareaRef}
        value={code}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        className="flex-1 h-full bg-transparent border-none resize-none p-0 pl-3 pt-4 pb-4 outline-none leading-6 text-gray-300 font-mono whitespace-pre"
        style={{ lineHeight: '1.5rem' }} // Match h-6 (24px)
      />
    </div>
  );
};
