import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Eye,
  ImagePlus,
  KeyRound,
  Loader2,
  LogOut,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { MarkdownRenderer } from '../../components/ui/MarkdownRenderer';
import { WritingCoverVisual } from '../../components/ui/WritingCoverVisual';
import { getApiBaseUrl, invalidatePostsCache } from '../../content/adapters/contentClient';
import { notifyPortfolioContentUpdated } from '../../content/usePortfolioContent';
import type {
  GuestbookEntry,
  Post,
  Profile,
  Project,
  TimelineEntry,
} from '../../content/schema';
import { Button, Chip } from '../../ui';
import { CHAT_SHAPES, SHAPE_KEYS, type ChatShapeKey } from '../../ui/chatMoodShapes';
import { COVER_PRESETS, parsePresetSrc } from '../../components/ui/coverPresets';
import { ProjectVisual } from '../../components/ui/ProjectVisual';
import { ImageUploadField } from './ImageUploadField';
import {
  AdminAuthError,
  approveAdminGuestbook,
  createAdminPost,
  createAdminProject,
  createAdminTimeline,
  deleteAdminGuestbook,
  deleteAdminPost,
  deleteAdminProject,
  deleteAdminTimeline,
  fetchAdminSnapshot,
  pinAdminGuestbook,
  saveAdminProfile,
  updateAdminGuestbook,
  updateAdminPost,
  updateAdminProject,
  updateAdminTimeline,
  uploadAdminImage,
} from './adminClient';

const SESSION_TOKEN_KEY = 'codecap-admin-token';
const SESSION_API_URL_KEY = 'codecap-admin-api-url';
const SESSION_SNAPSHOT_KEY = 'codecap-admin-snapshot-v1';

type AdminTab = 'profile' | 'projects' | 'timeline' | 'posts' | 'guestbook';

function readSession(key: string): string {
  try {
    return window.sessionStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function writeSession(key: string, val: string): void {
  try {
    if (val) window.sessionStorage.setItem(key, val);
    else window.sessionStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

const INPUT_CLASS =
  'w-full rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] px-3.5 py-2 font-mono-data text-xs sm:text-sm text-ink placeholder:text-ink-soft focus:border-neo-yellow focus:outline-none';

const TECH_OPTIONS = [
  'React',
  'TypeScript',
  'JavaScript',
  'Python',
  'Node.js',
  'MongoDB',
  'Express',
  'Tailwind CSS',
  'LangGraph',
  'LangChain',
  'FastAPI',
  'PostgreSQL',
  'C',
  'C++',
  'Redux Toolkit',
  'Appwrite',
  'Vite',
  'Next.js',
  'Docker',
  'Git',
  'Markdown',
] as const;

export function AdminPanel() {
  const [token, setToken] = useState<string>(() => readSession(SESSION_TOKEN_KEY));
  const [apiUrl, setApiUrl] = useState<string>(() => {
    const saved = readSession(SESSION_API_URL_KEY);
    const isLocalHost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const isSavedLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(saved.trim());
    if (saved && (isLocalHost || !isSavedLocal)) return saved;
    return getApiBaseUrl();
  });
  const [tokenDraft, setTokenDraft] = useState('');
  const [tab, setTab] = useState<AdminTab>('profile');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [savedProfileJson, setSavedProfileJson] = useState('');
  const [profileHighlightsText, setProfileHighlightsText] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>([]);

  // Active editors
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [projectStackText, setProjectStackText] = useState('');

  const [editingTimeline, setEditingTimeline] = useState<TimelineEntry | null>(null);
  const [isNewTimeline, setIsNewTimeline] = useState(false);

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const [postTagsText, setPostTagsText] = useState('');
  const [postEditorMode, setPostEditorMode] = useState<'write' | 'card' | 'reading'>('write');
  const [postFilter, setPostFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [uploadingMarkdownImage, setUploadingMarkdownImage] = useState(false);
  const markdownTextareaRef = useRef<HTMLTextAreaElement>(null);
  const markdownFileInputRef = useRef<HTMLInputElement>(null);

  const [guestbookFilter, setGuestbookFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [editingGuestbook, setEditingGuestbook] = useState<GuestbookEntry | null>(null);
  const [confirmDeleteGuestbookId, setConfirmDeleteGuestbookId] = useState<string | null>(null);
  const [aboutPreviewMode, setAboutPreviewMode] = useState<'write' | 'preview'>('write');

  const handleAuthFailure = useCallback((err: unknown) => {
    if (err instanceof AdminAuthError) {
      writeSession(SESSION_TOKEN_KEY, '');
      setToken('');
      setBanner({ kind: 'err', text: err.message });
      return true;
    }
    const msg = err instanceof Error ? err.message : 'Request failed.';
    setBanner({ kind: 'err', text: msg });
    return false;
  }, []);

  const loadAll = useCallback(
    async (activeToken: string, activeApiUrl: string) => {
      if (!activeToken) return;
      let hasCached = false;
      const cachedRaw = readSession(SESSION_SNAPSHOT_KEY);
      if (cachedRaw) {
        try {
          const cached = JSON.parse(cachedRaw) as Awaited<ReturnType<typeof fetchAdminSnapshot>>;
          setProfile(cached.content.profile);
          setSavedProfileJson(JSON.stringify(cached.content.profile));
          setProfileHighlightsText((cached.content.profile.highlights ?? []).join(', '));
          setProjects(cached.content.projects);
          setTimeline(cached.content.timeline);
          setPosts(cached.posts);
          setGuestbook(cached.guestbook);
          hasCached = true;
        } catch {
          // ignore corrupt cache
        }
      }
      if (!hasCached) setLoading(true);
      setBanner(null);
      try {
        const snap = await fetchAdminSnapshot(activeToken, activeApiUrl);
        writeSession(SESSION_SNAPSHOT_KEY, JSON.stringify(snap));
        setProfile(snap.content.profile);
        setSavedProfileJson(JSON.stringify(snap.content.profile));
        setProfileHighlightsText((snap.content.profile.highlights ?? []).join(', '));
        setProjects(snap.content.projects);
        setTimeline(snap.content.timeline);
        setPosts(snap.posts);
        setGuestbook(snap.guestbook);
      } catch (err) {
        handleAuthFailure(err);
      } finally {
        setLoading(false);
      }
    },
    [handleAuthFailure],
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    void fetchAdminSnapshot(token, apiUrl)
      .then((snap) => {
        if (!active) return;
        setProfile(snap.content.profile);
        setSavedProfileJson(JSON.stringify(snap.content.profile));
        setProfileHighlightsText((snap.content.profile.highlights ?? []).join(', '));
        setProjects(snap.content.projects);
        setTimeline(snap.content.timeline);
        setPosts(snap.posts);
        setGuestbook(snap.guestbook);
      })
      .catch((err) => {
        if (active) handleAuthFailure(err);
      });
    return () => {
      active = false;
    };
  }, [token, apiUrl, handleAuthFailure]);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const cleanedToken = tokenDraft.trim();
    const cleanedUrl = apiUrl.trim().replace(/\/+$/, '');
    if (!cleanedToken) return;
    writeSession(SESSION_TOKEN_KEY, cleanedToken);
    writeSession(SESSION_API_URL_KEY, cleanedUrl);
    setApiUrl(cleanedUrl);
    setToken(cleanedToken);
    setTokenDraft('');
    setBanner(null);
  };

  const handleLogout = () => {
    writeSession(SESSION_TOKEN_KEY, '');
    setToken('');
    setBanner(null);
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md py-10">
        <form
          onSubmit={handleLogin}
          className="p-7 sm:p-8 rounded-[32px] bg-[#121620] border-2 border-neo-yellow shadow-[6px_6px_0_#FFD43B] space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-neo-yellow text-[#0B0D12] border-2 border-[#050608]">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl text-ink">CMS Admin Gate</h1>
              <p className="font-mono-data text-[11px] text-ink-soft">
                Stored in sessionStorage only
              </p>
            </div>
          </div>

          {banner && (
            <div
              role="alert"
              className="rounded-xl border-2 border-neo-pink bg-[#1E1018] px-3.5 py-2 font-mono-data text-xs text-neo-pink"
            >
              {banner.text}
            </div>
          )}

          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="font-mono-data text-xs text-ink-soft">API Base URL</span>
              <input
                type="url"
                required
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://127.0.0.1:8000"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block space-y-1">
              <span className="font-mono-data text-xs text-ink-soft">ADMIN_TOKEN</span>
              <input
                type="password"
                required
                value={tokenDraft}
                onChange={(e) => setTokenDraft(e.target.value)}
                placeholder="Enter Bearer token…"
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <Button type="submit" variant="yellow" size="md" className="w-full">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Unlock CMS
          </Button>
        </form>
      </div>
    );
  }

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setBanner(null);
    const payload: Profile = {
      ...profile,
      highlights: profileHighlightsText
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean),
    };
    try {
      const saved = await saveAdminProfile(token, payload, apiUrl);
      setProfile(saved);
      setSavedProfileJson(JSON.stringify(saved));
      setProfileHighlightsText((saved.highlights ?? []).join(', '));
      notifyPortfolioContentUpdated();
      setBanner({ kind: 'ok', text: 'Profile updated.' });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const current = projects[index];
    const swap = projects[targetIdx];
    if (!current || !swap) return;
    setSaving(true);
    setBanner(null);
    try {
      const curOrder = current.sortOrder ?? index + 1;
      const swapOrder = swap.sortOrder ?? targetIdx + 1;
      const nextCurOrder = curOrder === swapOrder ? targetIdx + 1 : swapOrder;
      const nextSwapOrder = curOrder === swapOrder ? index + 1 : curOrder;
      await Promise.all([
        updateAdminProject(token, current.slug, { ...current, sortOrder: nextCurOrder }, apiUrl),
        updateAdminProject(token, swap.slug, { ...swap, sortOrder: nextSwapOrder }, apiUrl),
      ]);
      await loadAll(token, apiUrl);
      notifyPortfolioContentUpdated();
      setBanner({ kind: 'ok', text: `Reordered '${current.title}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleProjectFeatured = async (p: Project) => {
    const nextFeatured = !p.featuredOnHome;
    const otherFeaturedCount = projects.filter(
      (item) => item.featuredOnHome && item.slug !== p.slug,
    ).length;
    if (nextFeatured && otherFeaturedCount >= 3) {
      setBanner({
        kind: 'err',
        text: 'Maximum 3 projects can be featured on Home (/). Unfeature one first.',
      });
      return;
    }
    setSaving(true);
    setBanner(null);
    try {
      await updateAdminProject(
        token,
        p.slug,
        { ...p, featuredOnHome: nextFeatured },
        apiUrl,
      );
      await loadAll(token, apiUrl);
      notifyPortfolioContentUpdated();
      setBanner({
        kind: 'ok',
        text: nextFeatured
          ? `'${p.title}' is now featured on Home (${otherFeaturedCount + 1}/3).`
          : `Removed '${p.title}' from Home (/) featured.`,
      });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleMoveTimeline = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= timeline.length) return;
    const current = timeline[index];
    const swap = timeline[targetIdx];
    if (!current || !swap) return;
    setSaving(true);
    setBanner(null);
    try {
      const curOrder = current.sortOrder ?? index + 1;
      const swapOrder = swap.sortOrder ?? targetIdx + 1;
      const nextCurOrder = curOrder === swapOrder ? targetIdx + 1 : swapOrder;
      const nextSwapOrder = curOrder === swapOrder ? index + 1 : curOrder;
      await Promise.all([
        updateAdminTimeline(token, current.id, { ...current, sortOrder: nextCurOrder }, apiUrl),
        updateAdminTimeline(token, swap.id, { ...swap, sortOrder: nextSwapOrder }, apiUrl),
      ]);
      await loadAll(token, apiUrl);
      notifyPortfolioContentUpdated();
      setBanner({ kind: 'ok', text: `Reordered '${current.title}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleInsertMarkdownImage = async (file: File | undefined) => {
    if (!file || !editingPost) return;
    setUploadingMarkdownImage(true);
    setBanner(null);
    try {
      const res = await uploadAdminImage(token, file, apiUrl);
      const alt = file.name.replace(/\.[^.]+$/, '') || 'image';
      const snippet = `![${alt}](${res.url})`;
      const textarea = markdownTextareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart ?? editingPost.bodyMarkdown.length;
        const end = textarea.selectionEnd ?? start;
        const before = editingPost.bodyMarkdown.slice(0, start);
        const after = editingPost.bodyMarkdown.slice(end);
        setEditingPost({ ...editingPost, bodyMarkdown: `${before}${snippet}${after}` });
      } else {
        setEditingPost({
          ...editingPost,
          bodyMarkdown: `${editingPost.bodyMarkdown}\n\n${snippet}`,
        });
      }
      setBanner({ kind: 'ok', text: `Uploaded & inserted '${res.filename}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setUploadingMarkdownImage(false);
      if (markdownFileInputRef.current) {
        markdownFileInputRef.current.value = '';
      }
    }
  };

  const openNewProject = () => {
    setIsNewProject(true);
    setProjectStackText('React, TypeScript');
    setEditingProject({
      slug: '',
      title: '',
      oneLiner: '',
      role: 'Creator',
      period: '2026',
      status: 'live',
      stack: ['React', 'TypeScript'],
      problem: 'Describe the core problem.',
      decisions: [{ choice: 'Primary choice', rejected: 'Alternative', why: 'Reasoning.' }],
      hardPart: 'Hardest engineering challenge.',
      links: {},
      media: [],
      layout: 'spread',
      askPrompts: ['Tell me about this project'],
    });
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setSaving(true);
    setBanner(null);
    const payload: Project = {
      ...editingProject,
      stack: projectStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (isNewProject) {
        await createAdminProject(token, payload, apiUrl);
      } else {
        await updateAdminProject(token, payload.slug, payload, apiUrl);
      }
      setEditingProject(null);
      await loadAll(token, apiUrl);
      notifyPortfolioContentUpdated();
      setBanner({ kind: 'ok', text: `Saved project '${payload.title}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (slug: string) => {
    setSaving(true);
    setBanner(null);
    try {
      await deleteAdminProject(token, slug, apiUrl);
      await loadAll(token, apiUrl);
      notifyPortfolioContentUpdated();
      setBanner({ kind: 'ok', text: `Deleted project '${slug}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const openNewTimeline = () => {
    setIsNewTimeline(true);
    setEditingTimeline({
      id: '',
      title: '',
      period: '2026',
      whatChanged: '',
    });
  };

  const handleSaveTimeline = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTimeline) return;
    setSaving(true);
    setBanner(null);
    try {
      if (isNewTimeline) {
        await createAdminTimeline(token, editingTimeline, apiUrl);
      } else {
        await updateAdminTimeline(token, editingTimeline.id, editingTimeline, apiUrl);
      }
      setEditingTimeline(null);
      await loadAll(token, apiUrl);
      notifyPortfolioContentUpdated();
      setBanner({ kind: 'ok', text: `Saved milestone '${editingTimeline.title}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTimeline = async (id: string) => {
    setSaving(true);
    setBanner(null);
    try {
      await deleteAdminTimeline(token, id, apiUrl);
      await loadAll(token, apiUrl);
      notifyPortfolioContentUpdated();
      setBanner({ kind: 'ok', text: `Deleted milestone '${id}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const openNewPost = () => {
    setIsNewPost(true);
    setPostTagsText('Engineering, Architecture');
    setEditingPost({
      slug: '',
      title: '',
      summary: '',
      publishedAt: new Date().toISOString().slice(0, 10),
      tags: ['Engineering'],
      bodyMarkdown: '## Overview\n\nWrite your engineering note in Markdown.',
      published: false,
    });
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setSaving(true);
    setBanner(null);
    const payload: Post = {
      ...editingPost,
      tags: postTagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (isNewPost) {
        await createAdminPost(token, payload, apiUrl);
      } else {
        await updateAdminPost(token, payload.slug, payload, apiUrl);
      }
      setEditingPost(null);
      invalidatePostsCache();
      await loadAll(token, apiUrl);
      setBanner({ kind: 'ok', text: `Saved post '${payload.title}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (slug: string) => {
    setSaving(true);
    setBanner(null);
    try {
      await deleteAdminPost(token, slug, apiUrl);
      invalidatePostsCache();
      await loadAll(token, apiUrl);
      setBanner({ kind: 'ok', text: `Deleted post '${slug}'.` });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleApproveGuestbook = async (id: string, approved: boolean) => {
    setSaving(true);
    setBanner(null);
    try {
      await approveAdminGuestbook(token, id, approved, apiUrl);
      await loadAll(token, apiUrl);
      setBanner({
        kind: 'ok',
        text: approved ? 'Guestbook entry approved.' : 'Guestbook entry hidden.',
      });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGuestbookEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingGuestbook) return;
    setSaving(true);
    setBanner(null);
    try {
      await updateAdminGuestbook(
        token,
        editingGuestbook.id,
        {
          author: editingGuestbook.author,
          roleOrOrg: editingGuestbook.roleOrOrg,
          message: editingGuestbook.message,
          approved: editingGuestbook.approved,
          pinned: Boolean(editingGuestbook.pinned),
        },
        apiUrl,
      );
      setEditingGuestbook(null);
      await loadAll(token, apiUrl);
      setBanner({ kind: 'ok', text: 'Guestbook entry updated.' });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handlePinGuestbook = async (id: string, pinned: boolean) => {
    setSaving(true);
    setBanner(null);
    try {
      await pinAdminGuestbook(token, id, pinned, apiUrl);
      await loadAll(token, apiUrl);
      setBanner({
        kind: 'ok',
        text: pinned ? 'Guestbook entry pinned to top.' : 'Guestbook entry unpinned.',
      });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGuestbook = async (id: string) => {
    setSaving(true);
    setBanner(null);
    try {
      await deleteAdminGuestbook(token, id, apiUrl);
      setConfirmDeleteGuestbookId(null);
      await loadAll(token, apiUrl);
      setBanner({ kind: 'ok', text: 'Guestbook entry deleted.' });
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setSaving(false);
    }
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'projects', label: `Projects (${projects.length})` },
    { id: 'timeline', label: `Timeline (${timeline.length})` },
    { id: 'posts', label: `Writing (${posts.length})` },
    { id: 'guestbook', label: `Guestbook (${guestbook.length})` },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#2E3444] pb-6">
        <div>
          <div className="font-mono-data text-xs text-neo-yellow font-bold">
            ADMIN // CMS CONTROL PLANE
          </div>
          <h1 className="font-display text-3xl text-ink mt-1">Portfolio CMS</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-[var(--r-control)] border-2 border-[#2E3444] bg-[#141923] font-mono-data text-xs font-bold text-neo-cyan hover:border-neo-cyan transition-colors"
          >
            View Live
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Button
            type="button"
            size="sm"
            variant="neu"
            disabled={loading}
            onClick={() => void loadAll(token, apiUrl)}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button type="button" size="sm" variant="pink" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </header>

      {banner && (
        <div
          role="status"
          className={`rounded-2xl border-2 px-4 py-3 font-mono-data text-xs font-bold ${
            banner.kind === 'ok'
              ? 'border-neo-lime bg-[#112017] text-neo-lime'
              : 'border-neo-pink bg-[#1E1018] text-neo-pink'
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full border-2 font-mono-data text-xs font-bold cursor-pointer transition-all ${
              tab === t.id
                ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] shadow-[3px_3px_0_#050608]'
                : 'bg-[#121620] text-ink-soft border-[#2E3444] hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && profile && (() => {
        const currentProfileDraft: Profile = {
          ...profile,
          highlights: profileHighlightsText
            .split(',')
            .map((h) => h.trim())
            .filter(Boolean),
        };
        const hasUnsavedProfile =
          savedProfileJson !== '' && JSON.stringify(currentProfileDraft) !== savedProfileJson;

        return (
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className="p-6 sm:p-8 rounded-[28px] bg-[#121620] border-2 border-neo-cyan shadow-[5px_5px_0_#22D3EE] space-y-7"
          >
            {/* 01 // Identity */}
            <fieldset className="space-y-4">
              <legend className="font-mono-data text-xs font-bold uppercase tracking-wider text-neo-yellow">
                01 // Identity
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(
                  [
                    ['name', 'Name'],
                    ['availability', 'Availability'],
                    ['gradYear', 'Graduation Year'],
                    ['location', 'Location'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block space-y-1">
                    <span className="font-mono-data text-xs text-ink-soft">{label}</span>
                    <input
                      type="text"
                      required={key !== 'location'}
                      value={profile[key] ?? ''}
                      onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                      placeholder={key === 'location' ? 'Gaya, Bihar · India' : undefined}
                      className={INPUT_CLASS}
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Role Line</span>
                  <input
                    type="text"
                    required
                    value={profile.roleLine}
                    onChange={(e) => setProfile({ ...profile, roleLine: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Current Focus</span>
                  <input
                    type="text"
                    required
                    value={profile.currentFocus}
                    onChange={(e) => setProfile({ ...profile, currentFocus: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <ImageUploadField
                label="Profile Photo (optional — shows custom SVG avatar if blank)"
                value={profile.avatarUrl ?? ''}
                token={token}
                apiUrlOverride={apiUrl}
                onAuthError={() => {
                  writeSession(SESSION_TOKEN_KEY, '');
                  setToken('');
                }}
                onChange={(url) =>
                  setProfile({ ...profile, avatarUrl: url || undefined })
                }
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">
                    Portrait Top Badge (2–3 words, e.g. NPTEL GOLD · 90%)
                  </span>
                  <input
                    type="text"
                    value={profile.portraitBadge ?? ''}
                    onChange={(e) =>
                      setProfile({ ...profile, portraitBadge: e.target.value || undefined })
                    }
                    placeholder="NPTEL GOLD · 90%"
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">
                    Today&apos;s Mood / Status (1–3 words, e.g. SHIPPING FAST)
                  </span>
                  <input
                    type="text"
                    value={profile.dailyMood ?? ''}
                    onChange={(e) =>
                      setProfile({ ...profile, dailyMood: e.target.value || undefined })
                    }
                    placeholder="OPEN FOR WORK"
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            </fieldset>

            {/* 02 // Links */}
            <fieldset className="space-y-4 pt-5 border-t border-[#2E3444]">
              <legend className="font-mono-data text-xs font-bold uppercase tracking-wider text-neo-cyan">
                02 // Links
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    ['email', 'Email', true, 'you@example.com'],
                    ['githubUrl', 'GitHub URL', true, 'https://github.com/...'],
                    ['linkedinUrl', 'LinkedIn URL', true, 'https://linkedin.com/in/...'],
                    ['twitterUrl', 'X (Twitter) URL', false, 'https://x.com/...'],
                    ['instagramUrl', 'Instagram URL', false, 'https://instagram.com/...'],
                    ['resumeUrl', 'Resume URL', true, '/resume.pdf'],
                  ] as const
                ).map(([key, label, isRequired, placeholder]) => (
                  <label key={key} className="block space-y-1">
                    <span className="font-mono-data text-xs text-ink-soft">{label}</span>
                    <input
                      type="text"
                      required={isRequired}
                      value={profile[key] ?? ''}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          [key]: isRequired ? e.target.value : e.target.value || undefined,
                        })
                      }
                      placeholder={placeholder}
                      className={INPUT_CLASS}
                    />
                  </label>
                ))}
              </div>
            </fieldset>

            {/* 03 // About & Highlights */}
            <fieldset className="space-y-4 pt-5 border-t border-[#2E3444]">
              <legend className="font-mono-data text-xs font-bold uppercase tracking-wider text-neo-lime">
                03 // About &amp; Highlights
              </legend>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-data text-xs text-ink-soft">
                    About Me / Bio (Markdown supported)
                  </span>
                  <div
                    role="group"
                    aria-label="About Me editor mode"
                    className="inline-flex rounded-lg border-2 border-[#2E3444] bg-[#0B0E14] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setAboutPreviewMode('write')}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-mono-data text-[11px] font-bold cursor-pointer ${
                        aboutPreviewMode === 'write'
                          ? 'bg-neo-yellow text-[#0B0D12]'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setAboutPreviewMode('preview')}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-mono-data text-[11px] font-bold cursor-pointer ${
                        aboutPreviewMode === 'preview'
                          ? 'bg-neo-cyan text-[#0B0D12]'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Preview
                    </button>
                  </div>
                </div>
                {aboutPreviewMode === 'write' ? (
                  <textarea
                    rows={4}
                    value={profile.aboutBio ?? ''}
                    onChange={(e) => setProfile({ ...profile, aboutBio: e.target.value })}
                    placeholder="Share your engineering story in Markdown (supports **bold**, lists, `code`, links)…"
                    className={INPUT_CLASS}
                  />
                ) : (
                  <div className="min-h-[112px] rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] p-4">
                    <MarkdownRenderer
                      markdown={
                        profile.aboutBio ||
                        'Nothing written yet — switch to **Write** to add your Markdown bio.'
                      }
                    />
                  </div>
                )}
              </div>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">
                  Highlight Badges (comma-separated, e.g. 26 REPOS, NPTEL GOLD 90%)
                </span>
                <input
                  type="text"
                  value={profileHighlightsText}
                  onChange={(e) => setProfileHighlightsText(e.target.value)}
                  placeholder="26 REPOS, NPTEL GOLD 90%, IIT ROPAR INTERN"
                  className={INPUT_CLASS}
                />
              </label>
            </fieldset>

            {/* 04 // Hero & Footer Copy */}
            <fieldset className="space-y-4 pt-5 border-t border-[#2E3444]">
              <legend className="font-mono-data text-xs font-bold uppercase tracking-wider text-neo-pink">
                04 // Hero &amp; Footer Copy
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Hero Headline</span>
                  <input
                    type="text"
                    value={profile.heroHeadline ?? ''}
                    onChange={(e) => setProfile({ ...profile, heroHeadline: e.target.value })}
                    placeholder="Satyam Pandey"
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">
                    Footer Availability Pill
                  </span>
                  <input
                    type="text"
                    value={profile.footerAvailability ?? ''}
                    onChange={(e) =>
                      setProfile({ ...profile, footerAvailability: e.target.value })
                    }
                    placeholder="OPEN FOR 2026/2028 ROLES"
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">Hero One-Liner</span>
                <textarea
                  rows={2}
                  required
                  value={profile.oneLiner}
                  onChange={(e) => setProfile({ ...profile, oneLiner: e.target.value })}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">Footer Tagline</span>
                <input
                  type="text"
                  value={profile.footerTagline ?? ''}
                  onChange={(e) => setProfile({ ...profile, footerTagline: e.target.value })}
                  placeholder="Crafted with curiosity, caffeine & clean architecture."
                  className={INPUT_CLASS}
                />
              </label>
            </fieldset>

            {/* Sticky Save Bar */}
            <div
              className={`sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 transition-all ${
                hasUnsavedProfile
                  ? 'border-neo-yellow bg-[#171C28] shadow-[4px_4px_0_#FFD43B]'
                  : 'border-[#2E3444] bg-[#0B0E14]/95'
              }`}
            >
              <span className="font-mono-data text-xs">
                {hasUnsavedProfile ? (
                  <span className="text-neo-yellow font-bold">
                    Unsaved profile changes
                  </span>
                ) : (
                  <span className="text-ink-soft">All profile changes synced</span>
                )}
              </span>
              <Button type="submit" variant="yellow" size="md" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving…' : 'Save Profile'}
              </Button>
            </div>
          </form>
        );
      })()}

      {/* Projects Tab */}
      {tab === 'projects' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#121620] border border-[#2E3444] px-4 py-3">
            <div className="font-mono-data text-xs text-ink-soft">
              <span className="font-bold text-neo-yellow">
                Featured on Home (/): {projects.filter((p) => p.featuredOnHome).length} / 3
              </span>
              <span className="ml-2 text-[11px]">
                · Max 3 featured projects can appear on /. Click{' '}
                <strong className="text-ink">★ ON HOME</strong> or use{' '}
                <strong className="text-ink">↑ / ↓</strong> to reorder.
              </span>
            </div>
            <Button type="button" variant="lime" size="sm" onClick={openNewProject}>
              <Plus className="h-3.5 w-3.5" />
              New Project
            </Button>
          </div>

          {editingProject && (
            <form
              onSubmit={(e) => void handleSaveProject(e)}
              className="p-6 rounded-2xl bg-[#141923] border-2 border-neo-yellow space-y-4"
            >
              <h2 className="font-display text-xl text-ink">
                {isNewProject ? 'Create Project' : `Edit ${editingProject.slug}`}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Slug</span>
                  <input
                    type="text"
                    required
                    disabled={!isNewProject}
                    value={editingProject.slug}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, slug: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Title</span>
                  <input
                    type="text"
                    required
                    value={editingProject.title}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, title: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Role</span>
                  <input
                    type="text"
                    required
                    value={editingProject.role}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, role: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Period</span>
                  <input
                    type="text"
                    required
                    value={editingProject.period}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, period: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">One-liner</span>
                <input
                  type="text"
                  required
                  value={editingProject.oneLiner}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, oneLiner: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">
                  Description (optional — detailed overview shown on /work &amp; Inspect)
                </span>
                <textarea
                  rows={3}
                  value={editingProject.description ?? ''}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      description: e.target.value || undefined,
                    })
                  }
                  placeholder="Write a fuller description of what this project does and why you built it…"
                  className={INPUT_CLASS}
                />
              </label>
              {(() => {
                const selectedTechs = projectStackText
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const selectedSet = new Set(selectedTechs.map((t) => t.toLowerCase()));
                const toggleTech = (tech: string) => {
                  const exists = selectedTechs.some(
                    (t) => t.toLowerCase() === tech.toLowerCase(),
                  );
                  const next = exists
                    ? selectedTechs.filter((t) => t.toLowerCase() !== tech.toLowerCase())
                    : [...selectedTechs, tech];
                  setProjectStackText(next.join(', '));
                };
                return (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-data text-xs text-ink-soft">
                        Tech Stack (click to multi-select or type custom)
                      </span>
                      <span className="font-mono-data text-[10px] text-neo-cyan font-bold">
                        {selectedTechs.length} tech{selectedTechs.length === 1 ? '' : 's'} selected
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Multi-select tech stack">
                      {TECH_OPTIONS.map((tech) => {
                        const active = selectedSet.has(tech.toLowerCase());
                        return (
                          <button
                            key={tech}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleTech(tech)}
                            className={`px-2.5 py-1 rounded-full border font-mono-data text-[10px] font-bold cursor-pointer transition-all ${
                              active
                                ? 'bg-neo-lime text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                                : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-cyan'
                            }`}
                          >
                            {active ? `✓ ${tech}` : `+ ${tech}`}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      required
                      value={projectStackText}
                      onChange={(e) => setProjectStackText(e.target.value)}
                      placeholder="React, TypeScript, CustomTech"
                      aria-label="Stack (comma-separated)"
                      className={INPUT_CLASS}
                    />
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-3">
                  <ImageUploadField
                    label="Project Image (upload, paste URL, or pick preset below)"
                    value={editingProject.media[0]?.src ?? ''}
                    token={token}
                    apiUrlOverride={apiUrl}
                    onAuthError={() => {
                      writeSession(SESSION_TOKEN_KEY, '');
                      setToken('');
                    }}
                    onChange={(src) =>
                      setEditingProject({
                        ...editingProject,
                        media: src.trim()
                          ? [
                              {
                                src,
                                alt:
                                  editingProject.media[0]?.alt ||
                                  `${editingProject.title} preview`,
                              },
                            ]
                          : [],
                      })
                    }
                  />

                  <div className="space-y-1.5">
                    <span className="block font-mono-data text-[11px] text-ink-soft">
                      Or select Predefined Cover Art
                    </span>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Predefined project cover art">
                      {COVER_PRESETS.map((preset) => {
                        const active = parsePresetSrc(editingProject.media[0]?.src) === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setEditingProject({
                                ...editingProject,
                                media: [
                                  {
                                    src: `preset:${preset.id}`,
                                    alt: `${editingProject.title || 'Project'} ${preset.label}`,
                                  },
                                ],
                              })
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-full border font-mono-data text-[10px] font-bold cursor-pointer transition-all ${
                              active
                                ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                                : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-yellow'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: preset.accent }}
                            />
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="block font-mono-data text-xs text-ink-soft">
                      Category (AI auto-selects Diagram &amp; AI Flow)
                    </span>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Project category">
                      {(
                        [
                          [undefined, 'Auto'],
                          ['ai', 'AI'],
                          ['full-stack', 'Full-Stack'],
                          ['frontend', 'Frontend'],
                          ['backend', 'Backend'],
                        ] as const
                      ).map(([catKey, label]) => {
                        const active = (editingProject.category ?? undefined) === catKey;
                        return (
                          <button
                            key={label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              const currentMediaSrc = editingProject.media[0]?.src?.trim() ?? '';
                              const canSwapPreset =
                                !currentMediaSrc || currentMediaSrc.startsWith('preset:');
                              let nextLayout = editingProject.layout;
                              let nextMedia = editingProject.media;

                              if (catKey === 'ai') {
                                nextLayout = 'diagram';
                                if (canSwapPreset) {
                                  nextMedia = [
                                    {
                                      src: 'preset:ai-graph',
                                      alt: `${editingProject.title || 'AI'} AI Flow`,
                                    },
                                  ];
                                }
                              } else if (catKey === 'backend') {
                                nextLayout = 'ledger';
                                if (canSwapPreset) {
                                  nextMedia = [
                                    {
                                      src: 'preset:pipeline',
                                      alt: `${editingProject.title || 'Backend'} API Stack`,
                                    },
                                  ];
                                }
                              } else if (catKey === 'frontend' || catKey === 'full-stack') {
                                nextLayout = 'spread';
                                if (canSwapPreset) {
                                  nextMedia = [
                                    {
                                      src: 'preset:browser',
                                      alt: `${editingProject.title || 'App'} Window`,
                                    },
                                  ];
                                }
                              }

                              setEditingProject({
                                ...editingProject,
                                category: catKey,
                                layout: nextLayout,
                                media: nextMedia,
                              });
                            }}
                            className={`px-2.5 h-7 rounded-full border-2 font-mono-data text-[10px] font-bold cursor-pointer transition-all ${
                              active
                                ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                                : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-cyan'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="font-mono-data text-xs text-ink-soft">Layout &amp; Status</span>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editingProject.layout}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            layout: e.target.value as Project['layout'],
                          })
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="spread">spread</option>
                        <option value="diagram">diagram</option>
                        <option value="ledger">ledger</option>
                      </select>
                      <select
                        value={editingProject.status}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            status: e.target.value as Project['status'],
                          })
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="live">live</option>
                        <option value="in-progress">in-progress</option>
                        <option value="archived">archived</option>
                      </select>
                    </div>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="font-mono-data text-xs text-ink-soft">
                        Badge / Eyebrow
                      </span>
                      <input
                        type="text"
                        value={editingProject.eyebrow ?? ''}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, eyebrow: e.target.value })
                        }
                        placeholder="01 // LIVE APP"
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-mono-data text-xs text-ink-soft">Sort Order</span>
                      <input
                        type="number"
                        value={editingProject.sortOrder ?? 0}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            sortOrder: Number.parseInt(e.target.value, 10) || 0,
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>

                  <label className="inline-flex items-center gap-2 font-mono-data text-xs text-ink cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProject.featuredOnHome)}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          featuredOnHome: e.target.checked,
                        })
                      }
                    />
                    Featured on Home (/)
                  </label>

                  <div className="space-y-1.5 pt-1">
                    <span className="block font-mono-data text-xs text-ink-soft">
                      Project Card Shape (on /work)
                    </span>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select project card shape">
                      <button
                        type="button"
                        aria-pressed={!editingProject.cardShape || editingProject.cardShape === 'default'}
                        onClick={() =>
                          setEditingProject({ ...editingProject, cardShape: 'default' })
                        }
                        className={`px-2.5 h-7 rounded-lg border-2 font-mono-data text-[10px] font-bold cursor-pointer transition-all ${
                          !editingProject.cardShape || editingProject.cardShape === 'default'
                            ? 'bg-neo-yellow text-[#0B0D12] border-[#050608]'
                            : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-yellow'
                        }`}
                      >
                        Default
                      </button>
                      <button
                        type="button"
                        aria-pressed={editingProject.cardShape === 'special'}
                        onClick={() =>
                          setEditingProject({ ...editingProject, cardShape: 'special' })
                        }
                        className={`px-2.5 h-7 rounded-full border-2 font-mono-data text-[10px] font-extrabold cursor-pointer transition-all ${
                          editingProject.cardShape === 'special'
                            ? 'bg-neo-pink text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#FFD43B]'
                            : 'bg-[#080B10] text-neo-pink border-neo-pink/60 hover:border-neo-pink'
                        }`}
                      >
                        ★ Special
                      </button>
                      {SHAPE_KEYS.map((shapeKey) => {
                        const spec = CHAT_SHAPES[shapeKey];
                        const active = editingProject.cardShape === shapeKey;
                        return (
                          <button
                            key={shapeKey}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setEditingProject({ ...editingProject, cardShape: shapeKey })
                            }
                            className={`inline-flex items-center gap-1 px-2 h-7 rounded-lg border-2 font-mono-data text-[10px] cursor-pointer transition-all ${
                              active
                                ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] font-extrabold'
                                : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-cyan'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-2.5 w-3.5 border border-current ${spec.previewClass}`}
                            />
                            {spec.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Live URL (optional)</span>
                  <input
                    type="url"
                    value={editingProject.links.live ?? ''}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        links: { ...editingProject.links, live: e.target.value || undefined },
                      })
                    }
                    placeholder="https://…"
                    className={INPUT_CLASS}
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">GitHub Repo URL (optional)</span>
                  <input
                    type="url"
                    value={editingProject.links.repo ?? ''}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        links: { ...editingProject.links, repo: e.target.value || undefined },
                      })
                    }
                    placeholder="https://github.com/…"
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Problem</span>
                  <textarea
                    rows={2}
                    required
                    value={editingProject.problem}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, problem: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Hardest Part</span>
                  <textarea
                    rows={2}
                    required
                    value={editingProject.hardPart}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, hardPart: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
              {/* Live Project Card Preview */}
              {(() => {
                const previewStack = projectStackText
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const previewProject: Project = {
                  ...editingProject,
                  title: editingProject.title || 'Untitled Project',
                  oneLiner: editingProject.oneLiner || 'Project summary preview…',
                  stack: previewStack.length > 0 ? previewStack : ['React'],
                };
                const shapeClass =
                  previewProject.cardShape === 'special'
                    ? 'rounded-tl-[48px] rounded-br-[48px] rounded-tr-[16px] rounded-bl-[16px] border-neo-pink shadow-[6px_6px_0_#FFD43B]'
                    : previewProject.cardShape && previewProject.cardShape !== 'default'
                      ? CHAT_SHAPES[previewProject.cardShape as ChatShapeKey]?.cardClass ??
                        'rounded-2xl border-[#2E3444]'
                      : 'rounded-[32px] border-neo-cyan shadow-[5px_5px_0_#22D3EE]';

                return (
                  <div className="space-y-2 pt-2 border-t border-[#2E3444]">
                    <div className="font-mono-data text-[11px] font-bold text-neo-cyan">
                      LIVE CARD PREVIEW (how it will look on /work)
                    </div>
                    <div className="max-w-sm">
                      <div className={`relative border-2 bg-[#0f131d] p-5 space-y-3 ${shapeClass}`}>
                        <div className="flex items-center justify-between gap-2 font-mono-data text-[10px]">
                          <span className="px-2 py-0.5 rounded-full bg-neo-yellow text-[#0B0D12] font-black">
                            {previewProject.eyebrow || 'PREVIEW'}
                          </span>
                          <span className="text-slate-400">{previewProject.period}</span>
                        </div>
                        <div className="font-display text-xl text-ink">{previewProject.title}</div>
                        <ProjectVisual project={previewProject} />
                        <p className="text-xs text-slate-300">{previewProject.oneLiner}</p>
                        {previewProject.description && (
                          <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3">
                            {previewProject.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {previewProject.stack.slice(0, 4).map((t) => (
                            <Chip key={t}>{t}</Chip>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="flex gap-2">
                <Button type="submit" variant="yellow" size="sm" disabled={saving}>
                  <Save className="h-3.5 w-3.5" />
                  Save
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingProject(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((p, idx) => (
              <div
                key={p.slug}
                className="p-5 rounded-2xl bg-[#121620] border-2 border-[#2E3444] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[11px] text-ink-soft">
                    <span>{p.eyebrow || p.slug}</span>
                    <span>{p.period}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Chip tone={p.status === 'live' ? 'lime' : 'marigold'}>{p.status}</Chip>
                    <Chip tone="cobalt">{p.layout}</Chip>
                    {p.featuredOnHome && <Chip tone="coral">HOME</Chip>}
                  </div>
                  <h3 className="font-display text-xl text-ink">{p.title}</h3>
                  <p className="text-sm text-ink-soft">{p.oneLiner}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={
                        saving ||
                        (!p.featuredOnHome &&
                          projects.filter((item) => item.featuredOnHome).length >= 3)
                      }
                      onClick={() => void handleToggleProjectFeatured(p)}
                      aria-pressed={Boolean(p.featuredOnHome)}
                      className={`px-2.5 py-1 rounded-full border-2 font-mono-data text-[10px] font-black cursor-pointer transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                        p.featuredOnHome
                          ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                          : 'bg-[#0B0E14] text-ink-soft border-[#2E3444] hover:border-neo-yellow hover:text-neo-yellow'
                      }`}
                      title="Toggle whether this project is featured on the Home page (max 3)"
                    >
                      {p.featuredOnHome
                        ? '★ ON HOME'
                        : projects.filter((item) => item.featuredOnHome).length >= 3
                          ? 'MAX 3 SELECTED'
                          : '☆ FEATURE ON HOME'}
                    </button>
                    <Button
                      type="button"
                      size="sm"
                      variant="neu"
                      onClick={() => {
                        setIsNewProject(false);
                        setEditingProject(p);
                        setProjectStackText(p.stack.join(', '));
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="pink"
                      onClick={() => void handleDeleteProject(p.slug)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={saving || idx === 0}
                      onClick={() => void handleMoveProject(idx, -1)}
                      aria-label={`Move ${p.title} up`}
                      className="p-1.5 rounded-lg border border-[#2E3444] bg-[#0B0E14] text-ink-soft hover:text-neo-yellow disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={saving || idx === projects.length - 1}
                      onClick={() => void handleMoveProject(idx, 1)}
                      aria-label={`Move ${p.title} down`}
                      className="p-1.5 rounded-lg border border-[#2E3444] bg-[#0B0E14] text-ink-soft hover:text-neo-yellow disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline Tab */}
      {tab === 'timeline' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button type="button" variant="lime" size="sm" onClick={openNewTimeline}>
              <Plus className="h-3.5 w-3.5" />
              New Milestone
            </Button>
          </div>

          {editingTimeline && (
            <form
              onSubmit={(e) => void handleSaveTimeline(e)}
              className="p-6 rounded-2xl bg-[#141923] border-2 border-neo-yellow space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">ID</span>
                  <input
                    type="text"
                    required
                    disabled={!isNewTimeline}
                    value={editingTimeline.id}
                    onChange={(e) =>
                      setEditingTimeline({ ...editingTimeline, id: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Title</span>
                  <input
                    type="text"
                    required
                    value={editingTimeline.title}
                    onChange={(e) =>
                      setEditingTimeline({ ...editingTimeline, title: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Period</span>
                  <input
                    type="text"
                    required
                    value={editingTimeline.period}
                    onChange={(e) =>
                      setEditingTimeline({ ...editingTimeline, period: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">
                    Short Label (for Home strip)
                  </span>
                  <input
                    type="text"
                    value={editingTimeline.shortLabel ?? ''}
                    onChange={(e) =>
                      setEditingTimeline({ ...editingTimeline, shortLabel: e.target.value })
                    }
                    placeholder="e.g. IIT ROPAR AI AGENTS"
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Sort Order</span>
                  <input
                    type="number"
                    value={editingTimeline.sortOrder ?? 0}
                    onChange={(e) =>
                      setEditingTimeline({
                        ...editingTimeline,
                        sortOrder: Number.parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 font-mono-data text-xs text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingTimeline.showOnHome ?? true}
                      onChange={(e) =>
                        setEditingTimeline({ ...editingTimeline, showOnHome: e.target.checked })
                      }
                    />
                    Show on Home strip
                  </label>
                </div>
              </div>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">What changed</span>
                <textarea
                  rows={2}
                  required
                  value={editingTimeline.whatChanged}
                  onChange={(e) =>
                    setEditingTimeline({
                      ...editingTimeline,
                      whatChanged: e.target.value,
                    })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <div className="flex gap-2">
                <Button type="submit" variant="yellow" size="sm" disabled={saving}>
                  <Save className="h-3.5 w-3.5" />
                  Save
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingTimeline(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {timeline.map((t, idx) => (
              <div
                key={t.id}
                className="p-5 rounded-2xl bg-[#121620] border-2 border-[#2E3444] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 font-mono-data text-xs text-neo-cyan font-bold">
                    <span>
                      {t.period} · {t.id}
                    </span>
                    {t.showOnHome !== false && <Chip tone="lime">HOME</Chip>}
                    {t.shortLabel && (
                      <span className="text-neo-yellow">[{t.shortLabel}]</span>
                    )}
                  </div>
                  <h3 className="font-display text-lg text-ink">{t.title}</h3>
                  <p className="text-sm text-ink-soft">{t.whatChanged}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving || idx === 0}
                    onClick={() => void handleMoveTimeline(idx, -1)}
                    aria-label={`Move ${t.title} up`}
                    className="p-1.5 rounded-lg border border-[#2E3444] bg-[#0B0E14] text-ink-soft hover:text-neo-yellow disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving || idx === timeline.length - 1}
                    onClick={() => void handleMoveTimeline(idx, 1)}
                    aria-label={`Move ${t.title} down`}
                    className="p-1.5 rounded-lg border border-[#2E3444] bg-[#0B0E14] text-ink-soft hover:text-neo-yellow disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="neu"
                    onClick={() => {
                      setIsNewTimeline(false);
                      setEditingTimeline(t);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="pink"
                    onClick={() => void handleDeleteTimeline(t.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Writing Tab */}
      {tab === 'posts' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button type="button" variant="lime" size="sm" onClick={openNewPost}>
              <Plus className="h-3.5 w-3.5" />
              New Post
            </Button>
          </div>

          {editingPost && (
            <form
              onSubmit={(e) => void handleSavePost(e)}
              className="p-6 rounded-2xl bg-[#141923] border-2 border-neo-yellow space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Slug</span>
                  <input
                    type="text"
                    required
                    disabled={!isNewPost}
                    value={editingPost.slug}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, slug: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">Published At</span>
                  <input
                    type="text"
                    required
                    value={editingPost.publishedAt}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, publishedAt: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono-data text-xs text-ink-soft">
                    Tags (comma-separated)
                  </span>
                  <input
                    type="text"
                    value={postTagsText}
                    onChange={(e) => setPostTagsText(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">Title</span>
                <input
                  type="text"
                  required
                  value={editingPost.title}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, title: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono-data text-xs text-ink-soft">Summary</span>
                <input
                  type="text"
                  required
                  value={editingPost.summary}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, summary: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ImageUploadField
                  label="Cover Image (optional)"
                  value={editingPost.coverImage ?? ''}
                  token={token}
                  apiUrlOverride={apiUrl}
                  onAuthError={() => {
                    writeSession(SESSION_TOKEN_KEY, '');
                    setToken('');
                  }}
                  onChange={(url) =>
                    setEditingPost({ ...editingPost, coverImage: url || undefined })
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 content-start">
                  <label className="block space-y-1">
                    <span className="font-mono-data text-xs text-ink-soft">
                      Blog Section / Cover
                    </span>
                    <select
                      value={editingPost.category ?? 'auto'}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          category: e.target.value as Post['category'],
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="auto">Auto (Lightbulb if none)</option>
                      <option value="ai">AI</option>
                      <option value="tech">Tech</option>
                      <option value="gate">GATE</option>
                      <option value="achievement">Achievement</option>
                      <option value="fun">Fun</option>
                      <option value="build">Build Log</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono-data text-xs text-ink-soft">
                      Dispatch Accent
                    </span>
                    <select
                      value={editingPost.accentColor ?? 'yellow'}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          accentColor: e.target.value as 'yellow' | 'cyan' | 'pink',
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="yellow">yellow</option>
                      <option value="cyan">cyan</option>
                      <option value="pink">pink</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono-data text-xs text-ink-soft">
                      Read Time Override
                    </span>
                    <input
                      type="text"
                      value={editingPost.readTimeOverride ?? ''}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          readTimeOverride: e.target.value || undefined,
                        })
                      }
                      placeholder="e.g. 4M READ"
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-data text-xs text-ink-soft">Markdown Body</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={markdownFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => void handleInsertMarkdownImage(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      disabled={uploadingMarkdownImage}
                      onClick={() => markdownFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-neo-cyan bg-neo-cyan/15 px-2.5 py-1 font-mono-data text-[11px] font-bold text-neo-cyan hover:bg-neo-cyan/25 disabled:opacity-50 cursor-pointer"
                    >
                      {uploadingMarkdownImage ? (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="h-3 w-3" aria-hidden="true" />
                      )}
                      {uploadingMarkdownImage ? 'Uploading…' : 'Upload & Insert Image'}
                    </button>
                    <div
                      role="group"
                      aria-label="Markdown editor mode"
                      className="inline-flex rounded-lg border-2 border-[#2E3444] bg-[#0B0E14] p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setPostEditorMode('write')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono-data text-[11px] font-bold cursor-pointer ${
                          postEditorMode === 'write'
                            ? 'bg-neo-yellow text-[#0B0D12]'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setPostEditorMode('card')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono-data text-[11px] font-bold cursor-pointer ${
                          postEditorMode === 'card'
                            ? 'bg-neo-pink text-[#0B0D12]'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        Card Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => setPostEditorMode('reading')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono-data text-[11px] font-bold cursor-pointer ${
                          postEditorMode === 'reading'
                            ? 'bg-neo-cyan text-[#0B0D12]'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        Reading Preview
                      </button>
                    </div>
                  </div>
                </div>

                {postEditorMode === 'write' ? (
                  <textarea
                    ref={markdownTextareaRef}
                    rows={7}
                    required
                    value={editingPost.bodyMarkdown}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, bodyMarkdown: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                ) : postEditorMode === 'card' ? (
                  (() => {
                    const accent = editingPost.accentColor ?? 'yellow';
                    const accentBorder =
                      accent === 'cyan'
                        ? 'border-neo-cyan shadow-[5px_5px_0_#22D3EE]'
                        : accent === 'pink'
                          ? 'border-neo-pink shadow-[5px_5px_0_#FF4D8D]'
                          : 'border-neo-yellow shadow-[5px_5px_0_#FFD43B]';
                    const badgeBg =
                      accent === 'cyan'
                        ? 'bg-neo-cyan'
                        : accent === 'pink'
                          ? 'bg-neo-pink'
                          : 'bg-neo-yellow';
                    const previewTags = postTagsText
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean);
                    return (
                      <div className="p-4 rounded-2xl border border-[#2E3444] bg-[#080B10]">
                        <div className="max-w-xl mx-auto">
                          <div
                            className={`relative rounded-[30px] rounded-tl-md border-2 bg-[#0f131d] p-6 space-y-4 ${accentBorder}`}
                          >
                            <span
                              className={`absolute -top-3.5 -left-3 h-8 w-8 rounded-full border-2 border-[#050608] flex items-center justify-center font-mono-data text-[10px] font-black text-[#0B0D12] -rotate-6 ${badgeBg}`}
                            >
                              SP
                            </span>
                            <div className="flex items-center justify-between text-[11px] font-mono-data text-slate-400">
                              <span>@Satyam543p · {editingPost.publishedAt || 'Draft'}</span>
                              <span className="px-2 py-0.5 rounded-full border border-[#2E3444] bg-[#080B10] text-[10px]">
                                {editingPost.readTimeOverride || '2M READ'}
                              </span>
                            </div>
                            <h3 className="font-display text-2xl text-ink">
                              {editingPost.title || 'Untitled Dispatch'}
                            </h3>
                            <WritingCoverVisual
                              post={{
                                title: editingPost.title || 'Untitled Dispatch',
                                tags: previewTags,
                                coverImage: editingPost.coverImage,
                                bodyMarkdown: editingPost.bodyMarkdown,
                                category: editingPost.category,
                              }}
                              compact
                            />
                            <p className="text-sm text-slate-300">
                              {editingPost.summary || 'Short dispatch summary…'}
                            </p>
                            {previewTags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {previewTags.map((t) => (
                                  <Chip key={t}>#{t}</Chip>
                                ))}
                              </div>
                            )}
                            <div className="flex justify-end pt-1">
                              <span
                                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border-2 border-[#050608] font-mono-data text-xs font-extrabold text-[#0B0D12] ${badgeBg}`}
                              >
                                Unfold essay ↗
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="rounded-[28px] rounded-tl-md border-2 border-neo-yellow bg-[#0f131d] p-6 sm:p-8 space-y-6">
                    <div className="space-y-2 border-b border-[#2E3444] pb-4">
                      <div className="font-mono-data text-xs font-bold text-neo-yellow">
                        ESSAY // {editingPost.readTimeOverride || '2 MIN READ'}
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl text-ink">
                        {editingPost.title || 'Untitled Essay'}
                      </h3>
                      <p className="text-sm text-slate-300">
                        {editingPost.summary || 'Essay summary…'}
                      </p>
                    </div>
                    {editingPost.coverImage && (
                      <img
                        src={editingPost.coverImage}
                        alt={editingPost.title || 'Essay cover'}
                        className="max-h-72 w-full rounded-2xl object-cover border-2 border-[#2E3444]"
                      />
                    )}
                    <div className="min-h-[168px] rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] p-4 sm:p-5">
                      <MarkdownRenderer markdown={editingPost.bodyMarkdown} />
                    </div>
                  </div>
                )}
              </div>
              <label className="inline-flex items-center gap-2 font-mono-data text-xs text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPost.published}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, published: e.target.checked })
                  }
                />
                Published (visible on /writing)
              </label>
              <div className="flex gap-2">
                <Button type="submit" variant="yellow" size="sm" disabled={saving}>
                  <Save className="h-3.5 w-3.5" />
                  Save Post
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingPost(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {(() => {
            const draftCount = posts.filter((p) => !p.published).length;
            const pubCount = posts.filter((p) => p.published).length;
            const visiblePosts = posts.filter((p) => {
              if (postFilter === 'draft') return !p.published;
              if (postFilter === 'published') return p.published;
              return true;
            });

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter posts">
                  {(
                    [
                      ['all', `All (${posts.length})`],
                      ['published', `Published (${pubCount})`],
                      ['draft', `Draft (${draftCount})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={postFilter === key}
                      onClick={() => setPostFilter(key)}
                      className={`px-3.5 py-1.5 rounded-full border-2 font-mono-data text-xs font-bold cursor-pointer transition-all ${
                        postFilter === key
                          ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                          : 'bg-[#121620] text-ink-soft border-[#2E3444] hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {visiblePosts.map((post) => (
                    <div
                      key={post.slug}
                      className="p-5 rounded-2xl bg-[#121620] border-2 border-[#2E3444] flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <Chip tone={post.published ? 'lime' : 'marigold'}>
                            {post.published ? 'PUBLISHED' : 'DRAFT'}
                          </Chip>
                          {post.accentColor && <Chip tone="cobalt">{post.accentColor}</Chip>}
                          <span className="font-mono-data text-xs text-ink-soft">
                            {post.publishedAt}
                          </span>
                        </div>
                        <h3 className="font-display text-lg text-ink">{post.title}</h3>
                        <p className="text-sm text-ink-soft">{post.summary}</p>
                      </div>
                              <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="neu"
                          onClick={() => {
                            setIsNewPost(false);
                            setEditingPost(post);
                            setPostTagsText(post.tags.join(', '));
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="pink"
                          onClick={() => void handleDeletePost(post.slug)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Guestbook Moderation Tab */}
      {tab === 'guestbook' && (() => {
        const pendingCount = guestbook.filter((g) => !g.approved).length;
        const approvedCount = guestbook.filter((g) => g.approved).length;
        const visibleEntries = guestbook.filter((g) => {
          if (guestbookFilter === 'pending') return !g.approved;
          if (guestbookFilter === 'approved') return g.approved;
          return true;
        });
        const isCreatorEntry = (g: GuestbookEntry) =>
          Boolean(g.pinned) || g.author.trim().toLowerCase().includes('satyam');
        const creatorEntries = visibleEntries.filter(isCreatorEntry);
        const visitorEntries = visibleEntries.filter((g) => !isCreatorEntry(g));

        const renderGuestbookCard = (g: GuestbookEntry) => {
          const isConfirmingDelete = confirmDeleteGuestbookId === g.id;
          return (
            <div
              key={g.id}
              className={`p-5 rounded-2xl bg-[#121620] border-2 flex flex-wrap items-center justify-between gap-4 ${
                g.pinned ? 'border-neo-yellow' : 'border-[#2E3444]'
              }`}
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone={g.approved ? 'lime' : 'marigold'}>
                    {g.approved ? 'APPROVED' : 'PENDING'}
                  </Chip>
                  {g.pinned && <Chip tone="marigold">PINNED</Chip>}
                  <span className="font-mono-data text-xs text-neo-cyan font-bold">
                    {g.author}
                    {g.roleOrOrg ? ` · ${g.roleOrOrg}` : ''}
                  </span>
                </div>
                <p className="font-mono-data text-xs text-ink">{g.message}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={g.pinned ? 'yellow' : 'neu'}
                  disabled={saving}
                  onClick={() => void handlePinGuestbook(g.id, !g.pinned)}
                >
                  {g.pinned ? (
                    <PinOff className="h-3.5 w-3.5" />
                  ) : (
                    <Pin className="h-3.5 w-3.5" />
                  )}
                  {g.pinned ? 'Unpin' : 'Pin'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="neu"
                  disabled={saving}
                  onClick={() => setEditingGuestbook(g)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={g.approved ? 'neu' : 'lime'}
                  disabled={saving}
                  onClick={() => void handleApproveGuestbook(g.id, !g.approved)}
                >
                  <Check className="h-3.5 w-3.5" />
                  {g.approved ? 'Hide' : 'Approve'}
                </Button>
                {isConfirmingDelete ? (
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="pink"
                      disabled={saving}
                      onClick={() => void handleDeleteGuestbook(g.id)}
                    >
                      Confirm Delete
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={saving}
                      onClick={() => setConfirmDeleteGuestbookId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="pink"
                    disabled={saving}
                    onClick={() => setConfirmDeleteGuestbookId(g.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                )}
              </div>
            </div>
          );
        };

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter guestbook entries">
              {(
                [
                  ['all', `All (${guestbook.length})`],
                  ['pending', `Pending (${pendingCount})`],
                  ['approved', `Approved (${approvedCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={guestbookFilter === key}
                  onClick={() => setGuestbookFilter(key)}
                  className={`px-3.5 py-1.5 rounded-full border-2 font-mono-data text-xs font-bold cursor-pointer transition-all ${
                    guestbookFilter === key
                      ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                      : 'bg-[#121620] text-ink-soft border-[#2E3444] hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {editingGuestbook && (
              <form
                onSubmit={(e) => void handleSaveGuestbookEdit(e)}
                className="p-5 rounded-2xl bg-[#141923] border-2 border-neo-yellow space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base text-neo-yellow">
                    Edit Guestbook Entry #{editingGuestbook.id}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingGuestbook(null)}
                    aria-label="Close guestbook editor"
                    className="p-1 rounded-lg text-ink-soft hover:text-ink cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={editingGuestbook.author}
                    onChange={(e) =>
                      setEditingGuestbook({ ...editingGuestbook, author: e.target.value })
                    }
                    placeholder="Author name"
                    aria-label="Edit author name"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={editingGuestbook.roleOrOrg ?? ''}
                    onChange={(e) =>
                      setEditingGuestbook({
                        ...editingGuestbook,
                        roleOrOrg: e.target.value || undefined,
                      })
                    }
                    placeholder="Handle / role (optional)"
                    aria-label="Edit handle or role"
                    className={INPUT_CLASS}
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  maxLength={400}
                  value={editingGuestbook.message}
                  onChange={(e) =>
                    setEditingGuestbook({ ...editingGuestbook, message: e.target.value })
                  }
                  aria-label="Edit message"
                  className={INPUT_CLASS}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 font-mono-data text-xs text-ink">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingGuestbook.approved}
                        onChange={(e) =>
                          setEditingGuestbook({ ...editingGuestbook, approved: e.target.checked })
                        }
                      />
                      Approved
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingGuestbook.pinned)}
                        onChange={(e) =>
                          setEditingGuestbook({ ...editingGuestbook, pinned: e.target.checked })
                        }
                      />
                      Pinned to top
                    </label>
                  </div>
                      <div className="flex gap-2">
                    <Button type="submit" size="sm" variant="yellow" disabled={saving}>
                      <Save className="h-3.5 w-3.5" />
                      Save Changes
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingGuestbook(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
            )}

            {visibleEntries.length === 0 ? (
              <p className="font-mono-data text-sm text-ink-soft">
                No {guestbookFilter === 'all' ? '' : `${guestbookFilter} `}guestbook entries.
              </p>
            ) : (
              <div className="space-y-6">
                {creatorEntries.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 font-mono-data text-xs font-bold uppercase tracking-wider text-neo-yellow">
                      <Pin className="h-3.5 w-3.5" />
                      <span>Creator / Pinned Comments ({creatorEntries.length})</span>
                    </div>
                    <div className="space-y-3">
                      {creatorEntries.map(renderGuestbookCard)}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center gap-2 font-mono-data text-xs font-bold uppercase tracking-wider text-neo-cyan">
                    <span>Visitor Comments ({visitorEntries.length})</span>
                  </div>
                  {visitorEntries.length === 0 ? (
                    <p className="font-mono-data text-xs text-ink-soft">
                      No visitor comments in this filter.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {visitorEntries.map(renderGuestbookCard)}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
