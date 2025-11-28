import React, { useState, useEffect, useRef } from 'react';
import { Note } from '../types';
import { Trash2, Edit2, Check, Bot, BrainCircuit } from 'lucide-react';

interface NoteCardProps {
  note: Note;
  onUpdate: (id: string, newContent: string) => void;
  onDelete: (id: string) => void;
  onToggleEdit: (id: string) => void;
  isActive: boolean;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onUpdate, onDelete, onToggleEdit, isActive }) => {
  const [localContent, setLocalContent] = useState(note.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setLocalContent(note.content);
  }, [note.content]);

  useEffect(() => {
    if (note.isEditing && textareaRef.current) {
      textareaRef.current.focus();
      // Adjust height
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [note.isEditing]);

  const handleSave = () => {
    onUpdate(note.id, localContent);
    onToggleEdit(note.id);
  };

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('es-ES', { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    }).format(new Date(ts));
  };

  return (
    <div 
      className={`
        relative mb-4 p-4 rounded-lg shadow-sm transition-all duration-300 border-l-4
        ${isActive ? 'scale-105 shadow-md z-10' : 'opacity-90 hover:opacity-100'}
        ${note.type === 'ai' 
          ? 'bg-indigo-50 border-indigo-400 text-indigo-900' 
          : 'bg-[#fffdf5] border-yellow-400 text-slate-800'}
      `}
    >
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded ${note.type === 'ai' ? 'bg-indigo-200' : 'bg-yellow-200'}`}>
            Línea {note.lineStart}
          </span>
          {note.type === 'ai' && <Bot size={14} className="text-indigo-600" />}
        </div>
        <div className="flex gap-2">
           {!note.isEditing ? (
             <>
                <button onClick={() => onToggleEdit(note.id)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => onDelete(note.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                  <Trash2 size={14} />
                </button>
             </>
           ) : (
             <button onClick={handleSave} className="text-green-600 hover:text-green-700 transition-colors">
                <Check size={16} />
             </button>
           )}
        </div>
      </div>

      {note.isEditing ? (
        <textarea
          ref={textareaRef}
          value={localContent}
          onChange={(e) => {
             setLocalContent(e.target.value);
             e.target.style.height = 'auto';
             e.target.style.height = e.target.scrollHeight + 'px';
          }}
          className="w-full bg-transparent border-b border-dashed border-slate-300 focus:outline-none focus:border-slate-500 resize-none text-sm font-serif leading-relaxed"
          rows={3}
        />
      ) : (
        <div className="text-sm font-serif leading-relaxed whitespace-pre-wrap">
          {note.content}
        </div>
      )}

      <div className="mt-3 pt-2 border-t border-black/5 flex justify-between items-center text-[10px] text-slate-400 uppercase tracking-wider font-sans">
        <span>{formatDate(note.createdAt)}</span>
        {note.type === 'ai' ? <span>Asistente Otto</span> : <span>Nota Personal</span>}
      </div>
    </div>
  );
};
