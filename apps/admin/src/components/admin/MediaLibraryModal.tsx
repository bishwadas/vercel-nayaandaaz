'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Upload,
  Search,
  Image as ImageIcon,
  Video,
  FileText,
  Plus,
  Folder as FolderIcon,
  Check,
  Loader2,
  Play,
  FileCode,
  Calendar,
  HardDrive,
  Maximize2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FolderPlus,
} from 'lucide-react';
import { MediaItem } from '@/types';

export interface MediaLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMedia?: (media: MediaItem) => void;
  selectButtonText?: string;
  isEmbedded?: boolean;
  allowedTypes?: ('image' | 'video' | 'document')[];
  title?: string;
}

type MediaFilterCategory = 'all' | 'image' | 'video' | 'document';

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  if (i === 0) return `${bytes} Bytes`;
  const val = parseFloat((bytes / Math.pow(k, i)).toFixed(i === 1 ? 0 : 1));
  return `${val} ${sizes[i]}`;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return 'Recently';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function getMediaCategory(item: MediaItem): 'image' | 'video' | 'document' {
  const mime = (item.mimeType || '').toLowerCase();
  const name = (item.fileName || item.title || '').toLowerCase();

  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|svg|avif)$/i.test(name)) {
    return 'image';
  }
  if (mime.startsWith('video/') || /\.(mp4|webm|mov|mkv)$/i.test(name)) {
    return 'video';
  }
  return 'document';
}

export const MediaLibraryModal: React.FC<MediaLibraryModalProps> = ({
  isOpen,
  onClose,
  onSelectMedia,
  selectButtonText = 'Insert Image',
  isEmbedded = false,
  allowedTypes,
  title = 'Media Library',
}) => {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  // Filters & Search
  const [activeCategory, setActiveCategory] = useState<MediaFilterCategory>('all');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Upload state
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgressMsg, setUploadProgressMsg] = useState<string>('');
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Metadata editing state
  const [altText, setAltText] = useState<string>('');
  const [titleInput, setTitleInput] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSavingMetadata, setIsSavingMetadata] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Responsive mobile drawer for details
  const [showMobileDetails, setShowMobileDetails] = useState<boolean>(false);

  // Fetch Media Items on Open
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const fetchMedia = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/media');
        if (!res.ok) throw new Error('Failed to fetch media');
        const data = await res.json();
        if (isMounted && Array.isArray(data)) {
          setMediaList(data);
          // Pre-select first item if available and none selected
          if (!selectedItem && data.length > 0) {
            setSelectedItem(data[0]);
          }
        }
      } catch (err) {
        console.warn('Media fetch error, using empty state:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchMedia();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Sync edit form when selectedItem changes
  useEffect(() => {
    if (selectedItem) {
      setAltText(selectedItem.altText || '');
      setTitleInput(selectedItem.title || selectedItem.fileName || '');
      setCaption(selectedItem.caption || '');
      setDescription(selectedItem.description || '');
      setSaveSuccessMsg('');
    } else {
      setAltText('');
      setTitleInput('');
      setCaption('');
      setDescription('');
    }
  }, [selectedItem?.id]);

  // Derive categories and folders counts
  const counts = useMemo(() => {
    let images = 0;
    let videos = 0;
    let documents = 0;
    const folderSet = new Set<string>();

    mediaList.forEach((item) => {
      const cat = getMediaCategory(item);
      if (cat === 'image') images++;
      else if (cat === 'video') videos++;
      else if (cat === 'document') documents++;

      if (item.folder) {
        folderSet.add(item.folder);
      }
    });

    return {
      all: mediaList.length,
      image: images,
      video: videos,
      document: documents,
      folders: Array.from(folderSet),
    };
  }, [mediaList]);

  // Filtered Media List
  const filteredMedia = useMemo(() => {
    return mediaList.filter((item) => {
      // 1. Allowed Types Prop
      if (allowedTypes && allowedTypes.length > 0) {
        const cat = getMediaCategory(item);
        if (!allowedTypes.includes(cat)) return false;
      }

      // 2. Left Sidebar Category
      if (activeCategory !== 'all') {
        const cat = getMediaCategory(item);
        if (cat !== activeCategory) return false;
      }

      // 3. Folder Filter
      if (selectedFolder !== 'all') {
        const itemFolder = item.folder || 'Uncategorized';
        if (itemFolder.toLowerCase() !== selectedFolder.toLowerCase()) {
          return false;
        }
      }

      // 4. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = (item.fileName || '').toLowerCase().includes(q);
        const matchesTitle = (item.title || '').toLowerCase().includes(q);
        const matchesAlt = (item.altText || '').toLowerCase().includes(q);
        const matchesDesc = (item.description || '').toLowerCase().includes(q);
        return matchesName || matchesTitle || matchesAlt || matchesDesc;
      }

      return true;
    });
  }, [mediaList, allowedTypes, activeCategory, selectedFolder, searchQuery]);

  // Handle Upload
  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgressMsg(`Uploading ${files.length} file${files.length > 1 ? 's' : ''}...`);

    const uploadedItems: MediaItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', file.name.replace(/\.[^/.]+$/, ''));
        formData.append('folder', selectedFolder !== 'all' ? selectedFolder : 'Uncategorized');

        const res = await fetch('/api/media/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.media) {
          uploadedItems.push(data.media);
        } else if (res.ok && data.url) {
          uploadedItems.push({
            id: `med_${Date.now()}_${i}`,
            title: file.name.replace(/\.[^/.]+$/, ''),
            fileName: file.name,
            url: data.url,
            thumbnailUrl: data.url,
            mimeType: file.type || 'image/jpeg',
            fileSize: file.size,
            uploadedBy: 'usr_admin',
            createdAt: new Date().toISOString(),
          });
        } else {
          console.warn('Upload file warning:', data.error);
        }
      } catch (err) {
        console.error('Error uploading file:', err);
      }
    }

    if (uploadedItems.length > 0) {
      setMediaList((prev) => [...uploadedItems, ...prev]);
      setSelectedItem(uploadedItems[0]);
      setShowMobileDetails(true);
      setSaveSuccessMsg('Upload completed successfully!');
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    }

    setIsUploading(false);
    setUploadProgressMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFiles(e.dataTransfer.files);
    }
  };

  // Debounced/Explicit Metadata Saving
  const handleSaveMetadata = async () => {
    if (!selectedItem) return;

    setIsSavingMetadata(true);
    setSaveSuccessMsg('');

    try {
      const updatePayload = {
        title: titleInput,
        altText,
        caption,
        description,
      };

      const res = await fetch(`/api/media/${encodeURIComponent(selectedItem.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload),
      });

      if (!res.ok) {
        throw new Error('Failed to update media');
      }

      // Update local state immediately
      setMediaList((prev) =>
        prev.map((item) =>
          item.id === selectedItem.id
            ? { ...item, ...updatePayload }
            : item
        )
      );

      setSelectedItem((prev) => (prev ? { ...prev, ...updatePayload } : null));
      setSaveSuccessMsg('All changes saved');
      setTimeout(() => setSaveSuccessMsg(''), 3000);
    } catch (err) {
      console.error('Save metadata failed:', err);
    } finally {
      setIsSavingMetadata(false);
    }
  };

  // Handle Media Deletion
  const handleDeleteMedia = async () => {
    if (!selectedItem) return;
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete "${selectedItem.fileName || selectedItem.title}"?`
    );
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/media/${encodeURIComponent(selectedItem.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete media');

      setMediaList((prev) => prev.filter((m) => m.id !== selectedItem.id));
      setSelectedItem(null);
      setShowMobileDetails(false);
    } catch (err) {
      console.error('Delete error:', err);
      alert('Could not delete media item.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Selection Confirmation
  const handleConfirmSelect = () => {
    if (!selectedItem) return;
    if (onSelectMedia) {
      onSelectMedia(selectedItem);
    }
    onClose();
  };

  if (!isOpen) return null;

  const content = (
    <div className="flex flex-col h-full w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-stone-200">
      {/* ---------------------------------------------------- */}
      {/* 1. MODAL HEADER                                      */}
      {/* ---------------------------------------------------- */}
      <header className="shrink-0 h-16 px-6 border-b border-stone-200 flex items-center justify-between bg-white z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center font-bold">
            <ImageIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 leading-tight">
              {title}
            </h2>
            <p className="text-xs text-stone-400">
              Manage, upload, and organize assets with SEO metadata
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Hidden File Picker Input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*,application/pdf"
            onChange={(e) => handleUploadFiles(e.target.files)}
            className="hidden"
          />

          {/* Upload Files Primary Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-pink-600 hover:bg-pink-700 active:scale-95 text-white text-xs sm:text-sm font-semibold rounded-xl transition shadow-xs cursor-pointer disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{isUploading ? uploadProgressMsg || 'Uploading...' : 'Upload Files'}</span>
          </button>

          {!isEmbedded && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition cursor-pointer"
              title="Close Media Library"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* ---------------------------------------------------- */}
      {/* 2. THREE-COLUMN BODY (Sidebar, Grid, Details)        */}
      {/* ---------------------------------------------------- */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* ================================================== */}
        {/* LEFT SIDEBAR: ONLY MEDIA TYPE NAVIGATION           */}
        {/* ================================================== */}
        <aside className="w-56 shrink-0 border-r border-stone-200 bg-stone-50/50 flex flex-col justify-between py-4 px-3 overflow-y-auto hidden md:flex">
          <div className="space-y-6">
            {/* Primary Media Types */}
            <div className="space-y-1">
              <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Media Types
              </span>

              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSelectedFolder('all');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeCategory === 'all' && selectedFolder === 'all'
                    ? 'bg-pink-50 text-pink-700 font-bold'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <HardDrive className="w-4 h-4" />
                  <span>All Media</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-200/70 text-stone-700 font-medium">
                  {counts.all}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveCategory('image');
                  setSelectedFolder('all');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeCategory === 'image'
                    ? 'bg-pink-50 text-pink-700 font-bold'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4" />
                  <span>Images</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-200/70 text-stone-700 font-medium">
                  {counts.image}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveCategory('video');
                  setSelectedFolder('all');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeCategory === 'video'
                    ? 'bg-pink-50 text-pink-700 font-bold'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Video className="w-4 h-4" />
                  <span>Videos</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-200/70 text-stone-700 font-medium">
                  {counts.video}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveCategory('document');
                  setSelectedFolder('all');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeCategory === 'document'
                    ? 'bg-pink-50 text-pink-700 font-bold'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4" />
                  <span>Documents</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-200/70 text-stone-700 font-medium">
                  {counts.document}
                </span>
              </button>
            </div>

            {/* Folders Section */}
            <div className="space-y-1">
              <div className="flex items-center justify-between px-3 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Folders
                </span>
              </div>

              {['Travel', 'Food & Wine', 'Wellness', 'Style', 'Uncategorized'].map((fName) => {
                const isSelected = selectedFolder.toLowerCase() === fName.toLowerCase();
                return (
                  <button
                    key={fName}
                    type="button"
                    onClick={() => {
                      setSelectedFolder(fName);
                      setActiveCategory('all');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? 'bg-pink-50 text-pink-700 font-bold'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FolderIcon
                        className={`w-3.5 h-3.5 ${isSelected ? 'text-pink-600' : 'text-stone-400'}`}
                      />
                      <span>{fName}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar Footer Hint */}
          <div className="p-3 bg-white rounded-xl border border-stone-200/70 text-[11px] text-stone-400">
            <p className="font-semibold text-stone-600 mb-0.5">Quick Tip</p>
            Double click any asset to instantly select and insert it.
          </div>
        </aside>

        {/* ================================================== */}
        {/* CENTER AREA: SEARCH & RESPONSIVE MEDIA GRID        */}
        {/* ================================================== */}
        <section
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="flex-1 flex flex-col bg-white overflow-hidden relative"
        >
          {/* Drag Overlay */}
          {isDraggingOver && (
            <div className="absolute inset-0 z-30 bg-pink-600/10 backdrop-blur-xs border-2 border-dashed border-pink-500 rounded-xl flex flex-col items-center justify-center pointer-events-none">
              <Upload className="w-10 h-10 text-pink-600 animate-bounce mb-2" />
              <p className="text-sm font-bold text-pink-700">Drop files anywhere to upload</p>
            </div>
          )}

          {/* Search bar & active filter display */}
          <div className="shrink-0 p-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search media by filename, title, alt text..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:outline-pink-600 focus:ring-1 focus:ring-pink-600 text-stone-800 placeholder-stone-400 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Category Pill Bar (Only visible on small screens since left sidebar is hidden) */}
            <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {(['all', 'image', 'video', 'document'] as MediaFilterCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-pink-600 text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            <div className="text-xs text-stone-400 font-medium">
              Showing <span className="font-bold text-stone-700">{filteredMedia.length}</span> items
            </div>
          </div>

          {/* Media Grid Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {isLoading ? (
              <div className="h-64 flex flex-col items-center justify-center text-stone-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-pink-600" />
                <p className="text-xs font-medium">Loading media assets...</p>
              </div>
            ) : filteredMedia.length === 0 ? (
              <div className="h-80 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-stone-200 rounded-2xl">
                <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center text-stone-400 mb-3">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-stone-700 mb-1">No media files found</h4>
                <p className="text-xs text-stone-400 max-w-xs mb-4">
                  {searchQuery
                    ? `No assets matched your search "${searchQuery}".`
                    : 'Upload images, videos, or documents to populate your library.'}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-xl transition cursor-pointer flex items-center gap-2"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Files Now</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {filteredMedia.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  const cat = getMediaCategory(item);
                  const displaySize = formatBytes(item.fileSize);
                  const displayName = item.fileName || item.title || 'Untitled';

                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSelectedItem(item);
                        setShowMobileDetails(true);
                      }}
                      onDoubleClick={() => {
                        setSelectedItem(item);
                        if (onSelectMedia) {
                          onSelectMedia(item);
                          onClose();
                        }
                      }}
                      className={`group relative rounded-xl overflow-hidden border cursor-pointer transition duration-150 flex flex-col bg-white ${
                        isSelected
                          ? 'border-pink-600 ring-2 ring-pink-500/30 shadow-md'
                          : 'border-stone-200 hover:border-stone-300 hover:shadow-xs'
                      }`}
                    >
                      {/* Thumbnail Container */}
                      <div className="relative aspect-4/3 w-full bg-stone-100 flex items-center justify-center overflow-hidden">
                        {cat === 'image' && item.url ? (
                          <img
                            src={item.thumbnailUrl || item.url}
                            alt={item.altText || item.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : cat === 'video' ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-stone-900 text-white relative">
                            {item.thumbnailUrl && item.thumbnailUrl !== item.url ? (
                              <img
                                src={item.thumbnailUrl}
                                alt={item.title}
                                className="w-full h-full object-cover opacity-60"
                              />
                            ) : null}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center border border-white/40">
                                <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                              </div>
                            </div>
                            {item.duration && (
                              <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white">
                                {item.duration}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-stone-50 text-stone-500 p-4">
                            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mb-1 shadow-2xs">
                              <FileText className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                              PDF DOCUMENT
                            </span>
                          </div>
                        )}

                        {/* Selected Indicator Checkmark */}
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-pink-600 text-white flex items-center justify-center shadow-md">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      {/* Card Information: Filename + Filesize */}
                      <div className="p-2.5 flex flex-col justify-between bg-white border-t border-stone-100">
                        <span
                          className="text-xs font-semibold text-stone-800 truncate"
                          title={displayName}
                        >
                          {displayName}
                        </span>
                        <span className="text-[11px] font-medium text-stone-400 mt-0.5">
                          {displaySize}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================================================== */}
        {/* RIGHT PANEL: MEDIA DETAILS & EDITABLE SEO FIELDS   */}
        {/* ================================================== */}
        <aside
          className={`w-80 shrink-0 border-l border-stone-200 bg-stone-50/40 flex flex-col overflow-y-auto ${
            showMobileDetails ? 'fixed inset-0 z-40 bg-white md:static md:flex' : 'hidden md:flex'
          }`}
        >
          {/* Header for details panel */}
          <div className="shrink-0 p-4 border-b border-stone-200 flex items-center justify-between bg-white">
            <h3 className="text-xs sm:text-sm font-bold text-stone-900 uppercase tracking-wider">
              Media Details
            </h3>

            {/* Mobile close details button */}
            <button
              type="button"
              onClick={() => setShowMobileDetails(false)}
              className="md:hidden p-1 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {selectedItem ? (
            <div className="p-4 space-y-5 flex-1">
              {/* Preview Thumbnail */}
              <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-100 aspect-16/10 flex items-center justify-center relative">
                {getMediaCategory(selectedItem) === 'image' && selectedItem.url ? (
                  <img
                    src={selectedItem.url}
                    alt={selectedItem.altText || selectedItem.title}
                    className="w-full h-full object-contain"
                  />
                ) : getMediaCategory(selectedItem) === 'video' ? (
                  <div className="w-full h-full bg-stone-900 flex items-center justify-center">
                    <video
                      src={selectedItem.url}
                      controls
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-4">
                    <FileText className="w-10 h-10 text-red-500 mb-2" />
                    <a
                      href={selectedItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-pink-600 underline font-semibold"
                    >
                      Open Document
                    </a>
                  </div>
                )}
              </div>

              {/* Readonly Metadata Overview */}
              <div className="space-y-1.5 text-xs border-b border-stone-200 pb-4">
                <div className="flex justify-between items-center text-stone-500">
                  <span>File Name:</span>
                  <span
                    className="font-medium text-stone-800 truncate max-w-[170px]"
                    title={selectedItem.fileName}
                  >
                    {selectedItem.fileName || selectedItem.title}
                  </span>
                </div>
                <div className="flex justify-between items-center text-stone-500">
                  <span>Uploaded:</span>
                  <span className="font-medium text-stone-800">
                    {formatDate(selectedItem.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-stone-500">
                  <span>File Size:</span>
                  <span className="font-medium text-stone-800">
                    {formatBytes(selectedItem.fileSize)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-stone-500">
                  <span>File Type:</span>
                  <span className="font-medium text-stone-800 uppercase text-[11px]">
                    {selectedItem.mimeType || 'IMAGE'}
                  </span>
                </div>
                {selectedItem.width && selectedItem.height && (
                  <div className="flex justify-between items-center text-stone-500">
                    <span>Dimensions:</span>
                    <span className="font-medium text-stone-800">
                      {selectedItem.width} × {selectedItem.height} px
                    </span>
                  </div>
                )}
              </div>

              {/* Editable SEO Metadata Form */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    SEO & Metadata
                  </span>
                  {saveSuccessMsg ? (
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {saveSuccessMsg}
                    </span>
                  ) : isSavingMetadata ? (
                    <span className="text-[11px] text-stone-400 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Saving...
                    </span>
                  ) : null}
                </div>

                {/* Alt Text */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-stone-700">Alt Text</label>
                    <span className="text-[10px] text-stone-400">For accessibility & SEO</span>
                  </div>
                  <input
                    type="text"
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                    onBlur={handleSaveMetadata}
                    placeholder="Describe image for search & screen readers..."
                    className="w-full text-xs px-3 py-2 bg-white border border-stone-200 rounded-lg focus:outline-pink-600 text-stone-800"
                  />
                </div>

                {/* Title */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Title</label>
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    onBlur={handleSaveMetadata}
                    placeholder="Asset title..."
                    className="w-full text-xs px-3 py-2 bg-white border border-stone-200 rounded-lg focus:outline-pink-600 text-stone-800"
                  />
                </div>

                {/* Caption */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Caption</label>
                  <textarea
                    rows={2}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    onBlur={handleSaveMetadata}
                    placeholder="Display caption shown below media..."
                    className="w-full text-xs px-3 py-2 bg-white border border-stone-200 rounded-lg focus:outline-pink-600 text-stone-800 resize-none"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onBlur={handleSaveMetadata}
                    placeholder="Detailed explanation of this media item..."
                    className="w-full text-xs px-3 py-2 bg-white border border-stone-200 rounded-lg focus:outline-pink-600 text-stone-800 resize-none"
                  />
                </div>

                {/* Save button explicitly */}
                <button
                  type="button"
                  onClick={handleSaveMetadata}
                  disabled={isSavingMetadata}
                  className="w-full py-1.5 px-3 bg-stone-100 hover:bg-stone-200 active:bg-stone-300 text-stone-700 text-xs font-semibold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isSavingMetadata && <Loader2 className="w-3 h-3 animate-spin" />}
                  <span>Save Metadata</span>
                </button>
              </div>

              {/* Delete Action */}
              <div className="pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={handleDeleteMedia}
                  disabled={isDeleting}
                  className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>Delete Permanently</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-stone-400">
              <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-xs font-medium text-stone-600 mb-0.5">No Media Selected</p>
              <p className="text-[11px] text-stone-400">
                Select an item in the gallery to view details and customize SEO fields.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 3. MODAL FOOTER BAR                                  */}
      {/* ---------------------------------------------------- */}
      <footer className="shrink-0 h-16 px-6 border-t border-stone-200 flex items-center justify-between bg-stone-50/60 z-20">
        <div className="text-xs text-stone-500 font-medium">
          {selectedItem ? (
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>
                Selected:{' '}
                <strong className="text-stone-800">
                  {selectedItem.fileName || selectedItem.title}
                </strong>{' '}
                ({formatBytes(selectedItem.fileSize)})
              </span>
            </span>
          ) : (
            <span className="text-stone-400">No media selected</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isEmbedded && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
          )}

          <button
            type="button"
            onClick={handleConfirmSelect}
            disabled={!selectedItem}
            className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-pink-600 hover:bg-pink-700 active:scale-95 rounded-xl shadow-xs transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{selectButtonText}</span>
          </button>
        </div>
      </footer>
    </div>
  );

  if (isEmbedded) {
    return <div className="w-full h-[780px]">{content}</div>;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Media Library Modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="w-full max-w-6xl h-[88vh] max-h-[850px] relative">
        {content}
      </div>
    </div>
  );
};
export default MediaLibraryModal;
