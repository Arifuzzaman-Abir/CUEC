import React, { useState, useEffect } from 'react';
import {
  Bell,
  Plus,
  Edit3,
  Trash2,
  Pin,
  X,
  CheckCircle2,
  AlertTriangle,
  Calendar
} from 'lucide-react';
import { Announcement, ClubCategory, ClubSubsector } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { api } from '../../services/api.ts';

interface ControllerNoticePanelProps {
  clubId: ClubCategory;
  announcements: Announcement[];
  onAnnouncementCreated?: (ann: Announcement) => void;
  onAnnouncementUpdated?: (ann: Announcement) => void;
  onAnnouncementDeleted?: (id: string) => void;
  onRefreshData?: () => void;
}

const CLUB_WINGS: Record<ClubCategory, { slug: ClubSubsector; label: string }[]> = {
  computer_club: [
    { slug: 'programming', label: 'Programming Club' },
    { slug: 'cyber_security', label: 'Cyber Security Wing' },
    { slug: 'research', label: 'Research & Innovation Wing' }
  ],
  events_and_clubs: [
    { slug: 'sports', label: 'Sports Club' },
    { slug: 'cultural', label: 'Cultural Club' },
    { slug: 'tour', label: 'Tour & Picnic Club' }
  ]
};

export const ControllerNoticePanel: React.FC<ControllerNoticePanelProps> = ({
  clubId,
  announcements,
  onAnnouncementCreated,
  onAnnouncementUpdated,
  onAnnouncementDeleted,
  onRefreshData
}) => {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<'urgent' | 'important' | 'general' | 'competition'>('general');
  const [category, setCategory] = useState('Official Circular');
  const [wingSlug, setWingSlug] = useState<ClubSubsector | 'all'>('all');
  const [attachmentName, setAttachmentName] = useState('');
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 4000);
    return () => clearTimeout(t);
  }, [statusMessage]);

  useEffect(() => {
    if (!errorMessage) return;
    const t = setTimeout(() => setErrorMessage(null), 4500);
    return () => clearTimeout(t);
  }, [errorMessage]);

  const clubLabel = clubId === 'computer_club' ? 'Computer Club (CUCC)' : 'Events & Clubs (CUEC)';
  const clubWings = CLUB_WINGS[clubId] || [];
  const clubAnnouncements = announcements.filter((a) => a.clubId === clubId);

  const openCreateModal = () => {
    setEditingNoticeId(null);
    setTitle('');
    setContent('');
    setPriority('general');
    setCategory('Official Circular');
    setWingSlug('all');
    setAttachmentName('');
    setPinned(false);
    setModalOpen(true);
  };

  const openEditModal = (ann: Announcement) => {
    setEditingNoticeId(ann.id);
    setTitle(ann.title);
    setContent(ann.content);
    setPriority(ann.priority || 'general');
    setCategory(ann.category || 'Official Circular');
    setWingSlug((ann.wingSlug as ClubSubsector | 'all') || 'all');
    setAttachmentName(ann.attachmentName || '');
    setPinned(Boolean(ann.pinned));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setErrorMessage('Notice title and content are required.');
      return;
    }

    setBusy(true);
    const payload: Partial<Announcement> = {
      title: title.trim(),
      content: content.trim(),
      priority,
      category: category.trim() || 'Official Circular',
      clubId,
      wingSlug,
      attachmentName: attachmentName.trim() || undefined,
      pinned,
      authorName: user?.name
    };

    try {
      if (editingNoticeId) {
        const res = await api.updateAnnouncement(editingNoticeId, payload, user?.id);
        if (res.success && res.announcement) {
          onAnnouncementUpdated?.(res.announcement);
          setStatusMessage(`Updated ${clubLabel} notice "${res.announcement.title}".`);
          setModalOpen(false);
          onRefreshData?.();
        } else {
          setErrorMessage(res.message || 'Could not update notice.');
        }
      } else {
        const res = await api.createAnnouncement(payload, user?.id);
        if (res.success && res.announcement) {
          onAnnouncementCreated?.(res.announcement);
          setStatusMessage(`Published new notice for ${clubLabel}.`);
          setModalOpen(false);
          onRefreshData?.();
        } else {
          setErrorMessage(res.message || 'Could not publish notice.');
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Network error saving notice.');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePin = async (ann: Announcement) => {
    setBusy(true);
    try {
      const res = await api.updateAnnouncement(ann.id, { pinned: !ann.pinned }, user?.id);
      if (res.success && res.announcement) {
        onAnnouncementUpdated?.(res.announcement);
        setStatusMessage(res.announcement.pinned ? 'Notice pinned to top.' : 'Notice unpinned.');
        onRefreshData?.();
      } else {
        setErrorMessage(res.message || 'Could not update pin state.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not update pin state.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (ann: Announcement) => {
    setBusy(true);
    try {
      const res = await api.deleteAnnouncement(ann.id, user?.id);
      if (res.success) {
        onAnnouncementDeleted?.(ann.id);
        setStatusMessage(`Removed notice "${ann.title}".`);
        onRefreshData?.();
      } else {
        setErrorMessage(res.message || 'Could not delete notice.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not delete notice.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-10">
      <div className="rounded-2xl bg-white dark:bg-[#141520] border border-neutral-200 dark:border-[#2D1B22] p-6 shadow-xs space-y-5">
        {statusMessage && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
          <div>
            <h3 className="text-lg font-bold font-heading text-neutral-900 dark:text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#D40000]" />
              <span>{clubLabel} Notices ({clubAnnouncements.length})</span>
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Publish, edit, pin, or delete circulars exclusively for {clubLabel}.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-[#D40000] hover:bg-red-800 text-white text-xs font-bold shadow-xs inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Post {clubId === 'computer_club' ? 'CUCC' : 'CUEC'} Notice</span>
          </button>
        </div>

        {clubAnnouncements.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
            No notices published for {clubLabel} yet.
          </div>
        ) : (
          <div className="space-y-3">
            {clubAnnouncements.map((ann) => (
              <div
                key={ann.id}
                className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#191A28] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase text-[#D40000] dark:text-red-400">
                    {ann.pinned && <span>Pinned •</span>}
                    <span>{ann.priority}</span>
                    <span>•</span>
                    <span>{ann.category}</span>
                    {ann.wingSlug && ann.wingSlug !== 'all' && (
                      <span className="px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/70 text-[10px]">
                        {ann.wingSlug.replace('_', ' ')}
                      </span>
                    )}
                    <span className="text-neutral-500 font-mono inline-flex items-center gap-1 ml-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(ann.publishedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-neutral-900 dark:text-white">
                    {ann.title}
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 line-clamp-2">
                    {ann.content}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTogglePin(ann)}
                    className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pin className={`w-3.5 h-3.5 ${ann.pinned ? 'text-[#D40000]' : ''}`} />
                    <span>{ann.pinned ? 'Unpin' : 'Pin'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openEditModal(ann)}
                    className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(ann)}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#151622] border border-neutral-200 dark:border-[#382026] rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#D40000] to-[#600000] p-5 text-white flex items-center justify-between">
              <div>
                <h4 className="text-lg font-extrabold font-heading">
                  {editingNoticeId ? `Edit ${clubLabel} Notice` : `Post ${clubLabel} Notice`}
                </h4>
                <p className="text-[11px] text-red-100">
                  Restricted to {clubLabel} only.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-1">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter circular title..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#10111A] text-neutral-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#10111A] text-neutral-900 dark:text-white"
                  >
                    <option value="general">General Notice</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent Circular</option>
                    <option value="competition">Contest / Audition</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Target Wing
                  </label>
                  <select
                    value={wingSlug}
                    onChange={(e) => setWingSlug(e.target.value as ClubSubsector | 'all')}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#10111A] text-neutral-900 dark:text-white"
                  >
                    <option value="all">All {clubId === 'computer_club' ? 'CUCC' : 'CUEC'} Wings</option>
                    {clubWings.map((w) => (
                      <option key={w.slug} value={w.slug}>
                        {w.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#10111A] text-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-1">
                  Notice Content *
                </label>
                <textarea
                  required
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write official circular details..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#10111A] text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Attachment Filename (Optional)
                </label>
                <input
                  type="text"
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                  placeholder="Circular_Schedule.pdf"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#10111A] text-neutral-900 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                />
                <span>Pin this notice to the top of the Notice Board</span>
              </label>

              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-[#D40000] hover:bg-red-800 text-white text-xs font-bold cursor-pointer"
                >
                  {busy ? 'Saving...' : editingNoticeId ? 'Save Changes' : 'Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
