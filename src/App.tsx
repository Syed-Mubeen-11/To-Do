import { useEffect, useState } from 'react';
import { insforge } from './lib/insforge';
import { Todo, TodoItem } from './components/TodoItem';
import { PlusCircle, Loader2 } from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser } from '@insforge/react';
import { AIChat } from './components/AIChat';

function App() {
  const { user, isLoaded: isAuthLoaded } = useUser();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchTodos(user.id);
    }
  }, [user]);

  const fetchTodos = async (userId: string) => {
    setIsLoading(true);
    const { data, error } = await insforge.database
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setTodos(data as Todo[]);
    }
    setIsLoading(false);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !user) return;

    setIsAdding(true);
    const title = newTaskTitle.trim();
    // Optimistic UI update could go here, but let's just show a loader on the button
    const { data, error } = await insforge.database
      .from('todos')
      .insert({ title, user_id: user.id })
      .select();

    if (!error && data) {
      setTodos([data[0] as Todo, ...todos]);
      setNewTaskTitle('');
    }
    setIsAdding(false);
  };

  const handleToggleTask = async (id: string, currentStatus: boolean) => {
    if (!user) return;
    setUpdatingId(id);

    // Optimistic Update
    setTodos(todos.map(t => t.id === id ? { ...t, is_completed: !currentStatus } : t));

    const { error } = await insforge.database
      .from('todos')
      .update({ is_completed: !currentStatus })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      // Revert on error
      setTodos(todos.map(t => t.id === id ? { ...t, is_completed: currentStatus } : t));
    }
    setUpdatingId(null);
  };

  const handleDeleteTask = async (id: string) => {
    if (!user) return;
    setUpdatingId(id);

    // Optimistic Update
    const previousTodos = [...todos];
    setTodos(todos.filter(t => t.id !== id));

    const { error } = await insforge.database
      .from('todos')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      // Revert on error
      setTodos(previousTodos);
    }
    setUpdatingId(null);
  };

  if (!isAuthLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Loader2 className="animate-spin text-primary w-12 h-12" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 min-h-screen flex flex-col items-center">
      <SignedOut>
        <div className="flex-1 flex flex-col items-center justify-center animate-slide-down text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
            Achieve <span className="text-gradient">More.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-lg mb-12">
            Sign in to start managing your daily tasks effectively and privately.
          </p>
          <div className="flex gap-4">
            <SignInButton />
            <SignUpButton />
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        <div className="w-full flex justify-end mb-8 animate-slide-down">
          <UserButton />
        </div>

        {/* Header section */}
        <div className="w-full mb-12 text-center space-y-4 animate-slide-down">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
            Achieve <span className="text-gradient">More.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Welcome back, {user?.email?.split('@')[0]}! Let's get things done.
          </p>
        </div>

        {/* Input Section */}
        <div className="w-full glass-card p-2 md:p-3 rounded-2xl mb-10 animate-slide-down" style={{ animationDelay: '100ms' }}>
          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              placeholder="What needs to be done?"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full glass-input px-5 py-4 rounded-xl text-lg font-medium"
              disabled={isAdding}
            />
            <button
              type="submit"
              disabled={isAdding || !newTaskTitle.trim()}
              className="bg-primary hover:bg-indigo-500 text-white rounded-xl px-6 py-4 transition-all duration-300 flex items-center gap-2 font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed border-none"
            >
              {isAdding ? <Loader2 className="animate-spin" size={24} /> : <PlusCircle size={24} />}
              <span className="hidden sm:inline">Add</span>
            </button>
          </form>
        </div>

        {/* Todo List */}
        <div className="w-full space-y-3">
          {isLoading ? (
            <div className="flex justify-center items-center py-20 text-muted-foreground animate-pulse">
              <Loader2 className="animate-spin w-8 h-8 mr-3" />
              <span className="text-xl">Loading tasks...</span>
            </div>
          ) : todos.length === 0 ? (
            <div className="text-center py-20 glass-card rounded-2xl animate-slide-down" style={{ animationDelay: '200ms' }}>
              <p className="text-2xl font-semibold mb-2 text-foreground/80">All caught up! 🎉</p>
              <p className="text-muted-foreground">Take a break, or add a new task above.</p>
            </div>
          ) : (
            todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggleTask}
                onDelete={handleDeleteTask}
                isUpdating={updatingId === todo.id}
              />
            ))
          )}
        </div>

        <AIChat />
      </SignedIn>
    </div>
  );
}

export default App;
