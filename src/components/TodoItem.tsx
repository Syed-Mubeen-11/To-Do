import React from 'react';
import { Trash2, CheckCircle2, Circle } from 'lucide-react';

export interface Todo {
    id: string;
    title: string;
    is_completed: boolean;
    created_at: string;
}

interface TodoItemProps {
    todo: Todo;
    onToggle: (id: string, currentStatus: boolean) => void;
    onDelete: (id: string) => void;
    isUpdating: boolean;
}

export const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggle, onDelete, isUpdating }) => {
    return (
        <div
            className={`glass-card p-4 rounded-xl flex items-center justify-between gap-4 transition-all duration-300 animate-slide-down ${todo.is_completed ? 'opacity-50 grayscale-[50%]' : 'hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-primary/30'
                } ${isUpdating ? 'animate-pulse pointer-events-none' : ''}`}
        >
            <button
                onClick={() => onToggle(todo.id, todo.is_completed)}
                className="flex-shrink-0 text-primary hover:text-indigo-400 transition-colors bg-transparent border-none p-1 focus:ring-0 focus-visible:outline-none"
                aria-label={todo.is_completed ? "Mark as incomplete" : "Mark as complete"}
            >
                {todo.is_completed ? (
                    <CheckCircle2 size={24} className="fill-primary/20" />
                ) : (
                    <Circle size={24} />
                )}
            </button>

            <div className={`flex-grow font-medium transition-all duration-300 ${todo.is_completed ? 'line-through text-muted-foreground' : 'text-foreground'
                }`}>
                {todo.title}
            </div>

            <button
                onClick={() => onDelete(todo.id)}
                className="flex-shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 p-2 rounded-lg transition-all focus:ring-0 focus-visible:outline-none border-none bg-transparent"
                aria-label="Delete task"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
};
