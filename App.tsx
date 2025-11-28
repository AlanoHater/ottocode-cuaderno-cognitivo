import React, { useState, useEffect } from 'react';
import { Book, Plus, Sparkles, Save, Download, Trash2, Cpu, Info, BrainCircuit } from 'lucide-react';
import { CodeEditor } from './components/CodeEditor';
import { NoteCard } from './components/NoteCard';
import { explainCodeBlock } from './services/geminiService';
import { Note } from './types';

// Initial Demo Data
const INITIAL_CODE = `function fibonacci(n) {
  if (n <= 1) return n;
  
  let prev = 0;
  let curr = 1;
  
  for (let i = 2; i <= n; i++) {
    let temp = curr;
    curr = prev + curr;
    prev = temp;
  }
  
  return curr;
}

// Ejemplo de uso:
console.log(fibonacci(10));`;

const INITIAL_NOTES: Note[] = [
  {
    id: '1',
    lineStart: 2,
    lineEnd: 2,
    content: "Caso base de la recursión (o iteración en este caso). Si es 0 o 1, retorna el mismo valor.",
    createdAt: Date.now(),
    type: 'manual',
    isEditing: false
  }
];

export default function App() {
  const [code, setCode] = useState(INITIAL_CODE);
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedCode = localStorage.getItem('otto_code');
    const savedNotes = localStorage.getItem('otto_notes');
    if (savedCode) setCode(savedCode);
    if (savedNotes) setNotes(JSON.parse(savedNotes));
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('otto_code', code);
    localStorage.setItem('otto_notes', JSON.stringify(notes));
  }, [code, notes]);

  const handleLineClick = (lineNum: number) => {
    setActiveLine(lineNum === activeLine ? null : lineNum);
  };

  const addNote = (lineNum: number, type: 'manual' | 'ai' = 'manual', content: string = '') => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      lineStart: lineNum,
      lineEnd: lineNum,
      content: content,
      createdAt: Date.now(),
      type: type,
      isEditing: type === 'manual', // Auto edit if manual
    };
    setNotes(prev => [...prev, newNote]);
    // Force active line to this new note
    setActiveLine(lineNum);
  };

  const handleAskAI = async (lineNum: number) => {
    const lines = code.split('\n');
    const targetLine = lines[lineNum - 1];
    
    if (!targetLine || targetLine.trim() === '') {
      alert("Selecciona una línea con código para analizar.");
      return;
    }

    setIsAiLoading(true);
    try {
      const explanation = await explainCodeBlock(targetLine, code);
      addNote(lineNum, 'ai', explanation);
    } catch (e) {
      console.error(e);
      alert("Error consultando a Otto (AI).");
    } finally {
      setIsAiLoading(false);
    }
  };

  const updateNote = (id: string, newContent: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, content: newContent } : n));
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const toggleEditNote = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isEditing: !n.isEditing } : n));
  };

  const clearAll = () => {
    if(confirm("¿Borrar todo (código y notas)?")) {
      setCode('');
      setNotes([]);
    }
  };

  // Filter notes to show primarily those related to active line, or all if none selected
  // Actually, standard behavior for "Notebook": Show all, but scroll to active?
  // Let's sort them by line number.
  const sortedNotes = [...notes].sort((a, b) => a.lineStart - b.lineStart);

  return (
    <div className="flex flex-col h-screen text-slate-800 font-sans">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
            <Book size={18} />
          </div>
          <div>
            <h1 className="font-serif font-bold text-lg text-slate-900 leading-none">OttoCode</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">Cuaderno de Cognición Extendida</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
           <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-800 rounded-full text-xs">
              <Info size={14} />
              <span>Haz clic en un número de línea para anotar</span>
           </div>
           <button onClick={clearAll} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Borrar todo">
             <Trash2 size={18} />
           </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left: Code Editor */}
        <div className="flex-1 relative border-r border-slate-200">
          <CodeEditor 
            code={code} 
            onChange={setCode} 
            onLineClick={handleLineClick}
            activeLine={activeLine}
            notesLines={notes.map(n => n.lineStart)}
          />
          
          {/* Context Menu for Line Action (Floats near active line or bottom right if generic) */}
          {activeLine && (
            <div className="absolute bottom-6 right-6 bg-white p-1 rounded-lg shadow-xl border border-slate-200 flex flex-col gap-1 animate-in fade-in slide-in-from-bottom-2 z-30">
               <div className="px-3 py-2 border-b border-slate-100 text-xs font-semibold text-slate-500">
                  Línea {activeLine}
               </div>
               <button 
                onClick={() => addNote(activeLine, 'manual')}
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded text-left transition-colors"
               >
                 <Plus size={16} className="text-yellow-600"/>
                 <span>Añadir Nota</span>
               </button>
               <button 
                onClick={() => handleAskAI(activeLine)}
                disabled={isAiLoading}
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded text-left transition-colors"
               >
                 {isAiLoading ? <Cpu size={16} className="animate-spin text-indigo-600"/> : <Sparkles size={16} className="text-indigo-600"/>}
                 <span>Preguntar a Otto (IA)</span>
               </button>
            </div>
          )}
        </div>

        {/* Right: The Notebook (Cognitive Extension) */}
        <div className="w-1/3 min-w-[320px] bg-paper-bg flex flex-col h-full shadow-[inset_4px_0_10px_-4px_rgba(0,0,0,0.1)]">
          <div className="p-4 border-b border-paper-line flex justify-between items-center bg-white/50 backdrop-blur-sm sticky top-0 z-10">
            <h2 className="font-serif font-bold text-slate-700 flex items-center gap-2">
              <BrainCircuit size={18} className="text-slate-400"/>
              Mis Notas
            </h2>
            <span className="text-xs font-mono text-slate-400">{notes.length} anotaciones</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2 relative">
            {notes.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400 text-center p-6 border-2 border-dashed border-slate-200 rounded-xl m-4">
                <Book size={48} className="mb-4 opacity-20" />
                <p className="font-serif italic text-lg mb-2">"La tinta más pálida es mejor que la memoria más retentiva."</p>
                <p className="text-sm">Selecciona una línea de código para empezar a externalizar tu pensamiento.</p>
              </div>
            ) : (
              sortedNotes.map(note => (
                <div key={note.id} id={`note-${note.lineStart}`}>
                  <NoteCard
                    note={note}
                    onUpdate={updateNote}
                    onDelete={deleteNote}
                    onToggleEdit={toggleEditNote}
                    isActive={activeLine === note.lineStart}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}