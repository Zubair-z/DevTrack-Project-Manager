import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Sidebar from '../components/Sidebar';
import { 
  ChevronLeft, 
  MessageSquare, 
  Send, 
  User, 
  Clock,
  Loader2,
  Calendar,
  Flag,
  CheckCircle2,
  Circle
} from 'lucide-react';

const TaskDetails = () => {
  const { projectId, taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTaskAndComments();
  }, [taskId]);

  const fetchTaskAndComments = async () => {
    try {
      const taskRes = await api.get(`/tasks/${taskId}`);
      setTask(taskRes.data);
      
      const commentsRes = await api.get(`/tasks/${taskId}/comments/`);
      setComments(commentsRes.data);
    } catch (error) {
      console.error('Error fetching task/comments:', error);
      if (error.response?.status === 404) navigate(`/project/${projectId}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setIsSubmitting(true);
    try {
      await api.post(`/tasks/${taskId}/comments/`, { content: newComment });
      setNewComment('');
      fetchTaskAndComments();
    } catch (error) {
      alert('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPriorityColor = (p) => {
    switch(p) {
      case 'high': return 'text-red-600 bg-red-50 border-red-100';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'low': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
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
          to={`/project/${projectId}`} 
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-8 font-bold transition-all group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Project
        </Link>

        <div className="max-w-4xl mx-auto space-y-8">
           {/* Task Header */}
           <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-100">
              <div className="flex justify-between items-start mb-6">
                 <div>
                    <div className="flex items-center gap-3 mb-4">
                       <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${getPriorityColor(task?.priority)}`}>
                          {task?.priority} Priority
                       </span>
                       <span className="px-3 py-1 rounded-full text-[10px] bg-blue-50 text-blue-600 border border-blue-100 font-black uppercase tracking-widest shadow-sm">
                          {task?.status.replace('_', ' ')}
                       </span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tighter mb-4">{task?.title}</h1>
                 </div>
                 <div className={task?.status === 'done' ? 'text-emerald-500' : 'text-slate-200'}>
                    <CheckCircle2 className="w-12 h-12" />
                 </div>
              </div>
              
              <p className="text-slate-600 font-medium text-lg leading-relaxed mb-8 border-l-4 border-slate-100 pl-6 py-2">
                 {task?.description || 'No description provided for this task.'}
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-slate-50">
                 <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Due Date</p>
                    <div className="flex items-center gap-2 text-slate-700 font-bold">
                       <Calendar className="w-4 h-4 text-blue-500" />
                       <span>{task?.due_date ? new Date(task.due_date).toLocaleDateString() : 'None'}</span>
                    </div>
                 </div>
                 <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assignee ID</p>
                    <div className="flex items-center gap-2 text-slate-700 font-bold">
                       <User className="w-4 h-4 text-purple-500" />
                       <span>{task?.assignee_id || 'Unassigned'}</span>
                    </div>
                 </div>
              </div>
           </div>

           {/* Comments Section */}
           <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-100">
              <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                 <MessageSquare className="w-6 h-6 text-blue-500" />
                 Comments
                 <span className="text-sm font-black text-slate-300 ml-2">{comments.length}</span>
              </h2>

              <div className="space-y-8 mb-10">
                 {comments.length === 0 ? (
                    <div className="py-12 text-center flex flex-col items-center border-2 border-dashed border-slate-50 rounded-2xl">
                       <MessageSquare className="w-12 h-12 text-slate-100 mb-4" />
                       <p className="text-slate-400 font-bold">No comments yet. Start the conversation!</p>
                    </div>
                 ) : (
                    comments.map((comment) => (
                       <div key={comment.id} className="flex gap-4 group">
                          <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold uppercase shrink-0 shadow-sm border border-blue-100">
                             {comment.author_id}
                          </div>
                          <div className="flex-1">
                             <div className="flex items-center gap-3 mb-1">
                                <span className="font-bold text-slate-800">User {comment.author_id}</span>
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-1">
                                   <Clock className="w-3 h-3" />
                                   {new Date(comment.created_at).toLocaleString()}
                                </span>
                             </div>
                             <div className="bg-slate-50 rounded-2xl rounded-tl-none p-4 text-slate-700 font-medium leading-relaxed border border-slate-100">
                                {comment.content}
                             </div>
                          </div>
                       </div>
                    ))
                 )}
              </div>

              <form onSubmit={handleAddComment} className="relative pt-6 border-t border-slate-50">
                 <textarea
                    rows="3"
                    className="w-full px-6 py-5 rounded-3xl border-2 border-slate-100 focus:border-blue-500 focus:outline-none transition-all font-medium resize-none bg-slate-50/50"
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                 ></textarea>
                 <button
                    type="submit"
                    disabled={isSubmitting || !newComment.trim()}
                    className="absolute bottom-10 right-4 p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all active:scale-95"
                 >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                 </button>
              </form>
           </div>
        </div>
      </main>
    </div>
  );
};

export default TaskDetails;
