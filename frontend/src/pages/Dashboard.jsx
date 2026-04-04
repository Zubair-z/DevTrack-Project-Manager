import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import Sidebar from '../components/Sidebar';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FolderKanban,
  Trash2,
  ExternalLink,
  Loader2
} from 'lucide-react';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', status: 'active' });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects/');
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await api.post('/projects/', newProject);
      setShowCreateModal(false);
      setNewProject({ name: '', description: '', status: 'active' });
      fetchProjects();
    } catch (error) {
      console.error('Error creating project:', error);
      alert(error.response?.data?.detail || 'Failed to create project');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.delete(`/projects/${id}`);
      fetchProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert(error.response?.data?.detail || 'Failed to delete project');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'completed': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'on_hold': return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Project Dashboard</h1>
            <p className="text-slate-500 mt-1 font-medium">Manage and track your ongoing projects</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" />
            Create Project
          </button>
        </header>

        {loading ? (
          <div className="flex justify-center items-center h-64">
             <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-white rounded-3xl p-16 border border-slate-100 shadow-xl shadow-slate-100">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <FolderKanban className="w-10 h-10 text-slate-300" />
             </div>
             <h2 className="text-xl font-bold text-slate-800 mb-2">No projects found</h2>
             <p className="text-slate-500 mb-8 max-w-sm text-center">Get started by creating your first project to organize your tasks and collaborate with your team.</p>
             <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold"
             >
                <Plus className="w-5 h-5" />
                Add Your First Project
             </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div 
                key={project.id} 
                className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-50 p-6 group hover:border-blue-200 transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-sm ${getStatusColor(project.status)}`}>
                    {project.status}
                  </span>
                  <div className="flex gap-1">
                     <button
                        onClick={(e) => { e.preventDefault(); handleDeleteProject(project.id); }}
                        className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                        title="Delete Project"
                     >
                        <Trash2 className="w-4 h-4" />
                     </button>
                  </div>
                </div>
                
                <Link to={`/project/${project.id}`} className="block">
                    <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed font-medium">
                      {project.description || 'No description provided.'}
                    </p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                       <div className="flex -space-x-2">
                           <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-blue-600">JD</div>
                           <div className="w-8 h-8 rounded-full bg-purple-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-purple-600">AS</div>
                           <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-600">+3</div>
                       </div>
                       <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
                          View Details
                        <ExternalLink className="w-3 h-3" />
                       </div>
                    </div>
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Create Project Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 fill-mode-both duration-200">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Create New Project</h2>
              <form onSubmit={handleCreateProject} className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Project Name</label>
                    <input
                      type="text"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                      placeholder="e.g. Marketing Campaign 2024"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Description</label>
                    <textarea
                      rows="3"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                      placeholder="Briefly describe what this project is about..."
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    ></textarea>
                 </div>
                 <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="flex-1 py-3 px-4 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isCreating}
                      className="flex-2 py-3 px-8 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
                    >
                      {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Project'}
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

export default Dashboard;
