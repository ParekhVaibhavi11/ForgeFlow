import React, { useState } from 'react';
import { woApi } from '../../api/domainApis';
import toast from 'react-hot-toast';
import { X, Send, AlertTriangle, Clock } from 'lucide-react';

export const WOCommentThread = ({ workOrder, onClose, onCommentAdded }) => {
  const [commentText, setCommentText] = useState('');
  const [type, setType] = useState('COMMENT');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmitting(true);
    try {
      const res = await woApi.addComment(workOrder.id, { comment: commentText, type });
      if (res.success) {
        toast.success('Comment logged');
        setCommentText('');
        if (onCommentAdded) onCommentAdded();
      }
    } catch (err) {
      toast.error('Failed to log comment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose}></div>

      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white border-l border-slate-200 text-slate-900 flex flex-col justify-between shadow-xl">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">{workOrder.operationName}</h3>
              <p className="text-xs text-slate-500 font-mono">{workOrder.mo?.orderNumber} — Comments & Issues</p>
            </div>
            <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Comments List */}
          <div className="p-5 flex-1 overflow-y-auto space-y-3">
            {workOrder.comments && workOrder.comments.length > 0 ? (
              workOrder.comments.map((c) => (
                <div key={c.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{c.user?.name || 'Operator'}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-xs text-slate-700">{c.comment}</p>
                  {c.type && c.type !== 'COMMENT' && (
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${c.type === 'ISSUE' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-purple-50 text-purple-700 border border-purple-200'}`}>
                      {c.type === 'ISSUE' ? <AlertTriangle className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                      {c.type}
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-12 italic">No comments or issues logged yet.</p>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setType('COMMENT')}
                className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors ${type === 'COMMENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
              >
                Note
              </button>
              <button
                type="button"
                onClick={() => setType('ISSUE')}
                className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors ${type === 'ISSUE' ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
              >
                Issue
              </button>
              <button
                type="button"
                onClick={() => setType('DELAY')}
                className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors ${type === 'DELAY' ? 'bg-purple-50 text-purple-700 border-purple-300' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
              >
                Delay
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Log a comment or shopfloor issue..."
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
              <button
                type="submit"
                disabled={submitting}
                className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
