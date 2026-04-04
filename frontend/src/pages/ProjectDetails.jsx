import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import Sidebar from '../components/Sidebar';
import { 
  ChevronLeft, 
  Plus, 
  Filter, 
  MoreHorizontal, 
  Calendar, 
  Flag,
  CheckSquare,
  Clock,
  AlertCircle,
  MessageSquare,
  Edit2,
  Trash2,
  Loader2,
  CheckCircle2,
  Circle
} from 'lucide-react';

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({ 
    title: '', 
    description: '', 
    status: 'todo', 
    priority: 'medium',
    due_date: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProjectAndTasks();
  }, [projectId, filterStatus]);

  const fetchProjectAndTasks = async () => {
    try {
      const projectRes = await api.get(`/projects/${projectId}`);
      setProject(projectRes.data);
      
      const tasksRes = await api.get(`/projects/${projectId}/tasks/`, {
         params: filterStatus !== 'all' ? { status: filterStatus } : {}
      });
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 404) navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskAction = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, newTask);
      } else {
        await api.post(`/projects/${projectId}/tasks/`, newTask);
      }
      setShowTaskModal(false);
      setEditingTask(null);
      setNewTask({ title: '', description: '', status: 'todo', priority: 'medium', due_date: '' });
      fetchProjectAndTasks();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to save task');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchProjectAndTasks();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to delete task');
    }
  };

  const updateTaskStatus = async (task, newStatus) => {
    try {
      await api.put(`/tasks/${task.id}`, { status: newStatus });
      fetchProjectAndTasks();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getPriorityColor = (p) => {
    switch(p) {
      case 'high': return 'bg-red-50 text-red-600 border-red-100';
      case 'medium': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'low': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  if (loading) return (
     <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
     </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Link 
          to="/" 
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-8 font-bold transition-all group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tighter mb-2">{project?.name}</h1>
            <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-2xl">{project?.description}</p>
          </div>
          <button
            onClick={() => { setEditingTask(null); setShowTaskModal(true); }}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-4 rounded-2xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-[0.98] transition-all"
          >
            <Plus className="w-5 h-5" />
            Add New Task
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex flex-wrap justify-between items-center gap-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
             <div className="flex items-center gap-6">
                <h2 className="text-xl font-bold text-slate-800">Tasks</h2>
                <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
                  {['all', 'todo', 'in_progress', 'done'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilterStatus(s)}
                      className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                        filterStatus === s 
                          ? 'bg-white text-blue-600 shadow-sm' 
                          : 'text-slate-500 hover:bg-white/50'
                      }`}
                    >
                      {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
             </div>
             <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                {tasks.length} {tasks.length === 1 ? 'Task' : 'Tasks'}
             </div>
          </div>

          <div className="divide-y divide-slate-50">
            {tasks.length === 0 ? (
              <div className="p-20 text-center flex flex-col items-center">
                 <CheckSquare className="w-16 h-16 text-slate-100 mb-4" />
                 <p className="text-slate-400 font-bold text-lg">No tasks found in this category.</p>
              </div>
            ) : (
              tasks.map((task) => (
                <div 
                  key={task.id} 
                  className="p-6 hover:bg-slate-50 transition-colors group flex items-start gap-4"
                >
                  <button 
                    onClick={() => updateTaskStatus(task, task.status === 'done' ? 'todo' : 'done')}
                    className={`mt-1.5 transition-colors ${task.status === 'done' ? 'text-emerald-500' : 'text-slate-300 hover:text-blue-500'}`}
                  >
                    {task.status === 'done' ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                  </button>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                       <h3 className={`text-lg font-bold ${task.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                         {task.title}
                       </h3>
                       <div className="flex items-center gap-4">
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-sm ${getPriorityColor(task.priority)}`}>
                             {task.priority}
                          </span>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button
                               onClick={() => { setEditingTask(task); setNewTask(task); setShowTaskModal(true); }}
                               className="p-2 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
                             >
                                <Edit2 className="w-4 h-4" />
                             </button>
                             <button
                               onClick={() => handleDeleteTask(task.id)}
                               className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                             >
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </div>
                    </div>
                    
                    <p className="text-slate-500 mb-4 max-w-3xl line-clamp-2 leading-relaxed font-medium">{task.description}</p>
                    
                    <div className="flex items-center gap-6 mt-2">
                       <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                          <Calendar className="w-4 h-4" />
                          <span>{task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date'}</span>
                       </div>
                       <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                          <Clock className="w-4 h-4" />
                          <span className={task.status === 'in_progress' ? 'text-blue-600' : ''}>
                             {task.status.replace('_', ' ')}
                          </span>
                       </div>
                       <Link 
                          to={`/project/${projectId}/tasks/${task.id}`}
                          className="flex items-center gap-2 text-slate-400 hover:text-blue-600 text-xs font-bold uppercase tracking-wider transition-colors ml-auto translate-y-0 hover:-translate-y-0.5"
                       >
                          <MessageSquare className="w-4 h-4" />
                          <span>Comments</span>
                       </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Task Modal */}
        {showTaskModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-2xl p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
               <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tighter">
                    {editingTask ? 'Edit Task' : 'Create New Task'}
                  </h2>
                  <button onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-slate-600">
                    <Trash2 className="w-6 h-6 rotate-45" /> {/* Close button hack */}
                  </button>
               </div>
               
               <form onSubmit={handleTaskAction} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Task Title</label>
                        <input
                          type="text"
                          required
                          className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:outline-none transition-all font-bold text-lg"
                          placeholder="e.g. Design System Overhaul"
                          value={newTask.title}
                          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                        />
                     </div>
                     <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Description</label>
                        <textarea
                          rows="3"
                          className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:outline-none transition-all font-medium"
                          placeholder="What needs to be done?"
                          value={newTask.description}
                          onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                        ></textarea>
                     </div>
                     <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Status</label>
                        <select
                          className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:outline-none bg-white font-bold"
                          value={newTask.status}
                          onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Priority</label>
                        <select
                          className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:outline-none bg-white font-bold"
                          value={newTask.priority}
                          onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                     </div>
                     <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Due Date</label>
                        <input
                          type="date"
                          className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 focus:outline-none bg-white font-bold"
                          value={newTask.due_date}
                          onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                        />
                     </div>
                  </div>
                  
                  <div className="flex gap-4 pt-6">
                     <button
                        type="button"
                        onClick={() => setShowTaskModal(false)}
                        className="flex-1 py-4 px-6 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                     >
                        Cancel
                     </button>
                     <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-2 py-4 px-10 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 flex items-center justify-center gap-2 hover:bg-blue-700 transition-all"
                     >
                        {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : editingTask ? 'Update Task' : 'Create Task'}
                     </button>
                  </div>
               </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProjectDetails;
