'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Check, Trash2, Plus, Circle, CheckCircle2, ListTodo } from 'lucide-react';
import { Todo, FilterType } from '@/types/todo';

const STORAGE_KEY = 'todo-app-data';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [isLoaded, setIsLoaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load todos from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setTodos(parsed);
      }
    } catch (e) {
      console.error('Failed to load todos:', e);
    }
    setIsLoaded(true);
  }, []);

  // Save todos to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
      } catch (e) {
        console.error('Failed to save todos:', e);
      }
    }
  }, [todos, isLoaded]);

  const addTodo = useCallback(() => {
    const text = inputValue.trim();
    if (!text) return;

    const newTodo: Todo = {
      id: generateId(),
      text,
      completed: false,
      createdAt: Date.now(),
    };

    setTodos(prev => [newTodo, ...prev]);
    setInputValue('');
    inputRef.current?.focus();
  }, [inputValue]);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(todo => !todo.completed));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTodo();
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter(todo => !todo.completed).length;
  const completedCount = todos.filter(todo => todo.completed).length;

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center">
        <div className="animate-pulse text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-4 pb-safe">
      <div className="max-w-lg mx-auto pt-8 pb-20">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4">
            <ListTodo className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">My Tasks</h1>
          <p className="text-white/70 mt-1">
            {activeCount === 0
              ? 'All done! Great job!'
              : `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`}
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl shadow-purple-900/20 p-2 mb-6">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add a new task..."
              className="flex-1 px-4 py-3 bg-transparent text-gray-800 placeholder-gray-400 outline-none text-lg"
              autoComplete="off"
              autoCorrect="on"
              autoCapitalize="sentences"
            />
            <button
              onClick={addTodo}
              disabled={!inputValue.trim()}
              className="w-12 h-12 flex items-center justify-center bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:active:scale-100 shadow-lg shadow-purple-500/30"
              aria-label="Add task"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-1 mb-4 flex">
          {(['all', 'active', 'completed'] as FilterType[]).map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                filter === filterType
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {filterType}
              {filterType === 'active' && activeCount > 0 && (
                <span className="ml-1.5 text-xs opacity-70">({activeCount})</span>
              )}
              {filterType === 'completed' && completedCount > 0 && (
                <span className="ml-1.5 text-xs opacity-70">({completedCount})</span>
              )}
            </button>
          ))}
        </div>

        {/* Todo List */}
        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-full mb-4">
                {filter === 'completed' ? (
                  <CheckCircle2 className="w-8 h-8 text-white/50" />
                ) : (
                  <Circle className="w-8 h-8 text-white/50" />
                )}
              </div>
              <p className="text-white/60 text-lg">
                {filter === 'all' && 'No tasks yet'}
                {filter === 'active' && 'No active tasks'}
                {filter === 'completed' && 'No completed tasks'}
              </p>
              {filter === 'all' && (
                <p className="text-white/40 text-sm mt-1">Add one above to get started!</p>
              )}
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`group bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg shadow-purple-900/10 p-4 flex items-center gap-3 transition-all duration-300 ${
                  todo.completed ? 'opacity-70' : ''
                }`}
              >
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                    todo.completed
                      ? 'bg-gradient-to-r from-green-400 to-emerald-500 border-transparent'
                      : 'border-gray-300 hover:border-purple-400'
                  }`}
                  aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
                >
                  {todo.completed && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                </button>
                <span
                  className={`flex-1 text-gray-800 transition-all duration-200 ${
                    todo.completed ? 'line-through text-gray-400' : ''
                  }`}
                >
                  {todo.text}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="flex-shrink-0 w-9 h-9 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 opacity-0 group-hover:opacity-100 sm:opacity-100"
                  aria-label="Delete task"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Clear Completed Button */}
        {completedCount > 0 && (
          <div className="mt-6 text-center">
            <button
              onClick={clearCompleted}
              className="px-6 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-all duration-200 active:scale-95"
            >
              Clear {completedCount} completed task{completedCount !== 1 ? 's' : ''}
            </button>
          </div>
        )}
      </div>

      {/* Safe area padding for iOS */}
      <div className="h-safe-area-inset-bottom" />
    </div>
  );
}
