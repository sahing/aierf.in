'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Image as ImageIcon, 
  Upload, 
  Sparkles, 
  Check, 
  X, 
  ExternalLink, 
  Eye, 
  Trash2, 
  Layers, 
  Building2, 
  GraduationCap, 
  FileCheck,
  CloudUpload,
  Info,
  ShieldCheck
} from 'lucide-react';
import { 
  CloudinaryMediaItem, 
  getStoredCloudinaryMedia, 
  saveCloudinaryMediaItem, 
  deleteCloudinaryMediaItem,
  buildCloudinaryUrl
} from '../lib/cloudinary';
import { getAdminSession } from '../lib/authStorage';

export default function CloudinaryGallery() {
  const [mediaItems, setMediaItems] = useState<CloudinaryMediaItem[]>(() => getStoredCloudinaryMedia());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeLightboxItem, setActiveLightboxItem] = useState<CloudinaryMediaItem | null>(null);

  // Upload Form State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CloudinaryMediaItem['category']>('campus');
  const [caption, setCaption] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setIsAdminLoggedIn(!!getAdminSession());
      setMediaItems(getStoredCloudinaryMedia());
    });
  }, []);

  const refreshMedia = () => {
    setMediaItems(getStoredCloudinaryMedia());
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImageInput(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageInput) {
      setUploadStatus({ type: 'error', text: 'Please select an image file or provide a valid image URL.' });
      return;
    }

    setIsUploading(true);
    setUploadStatus(null);

    try {
      const res = await fetch('/app/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: imageInput, folder: 'angel_institute_media' }),
      });

      const data = await res.json();

      if (data.success && data.url) {
        const newItem = saveCloudinaryMediaItem({
          title: title || 'Campus Media Asset',
          category,
          url: data.url,
          publicId: data.public_id,
          caption: caption || `High resolution campus image asset (${category})`,
        });

        refreshMedia();
        setUploadStatus({
          type: 'success',
          text: data.message || 'Image uploaded & published to media gallery successfully!',
        });

        setTimeout(() => {
          setUploadModalOpen(false);
          setTitle('');
          setCaption('');
          setImageInput('');
          setUploadStatus(null);
        }, 1200);
      } else {
        setUploadStatus({ type: 'error', text: data.error || 'Failed to upload image asset' });
      }
    } catch (err: any) {
      setUploadStatus({ type: 'error', text: 'Error connecting to media upload server.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this media asset?')) {
      deleteCloudinaryMediaItem(id);
      refreshMedia();
    }
  };

  const filteredItems = selectedCategory === 'all' 
    ? mediaItems 
    : mediaItems.filter(item => item.category === selectedCategory);

  const categories = [
    { id: 'all', label: 'All Media', icon: Layers },
    { id: 'campus', label: 'Campus & Infrastructure', icon: Building2 },
    { id: 'labs', label: 'Practical Skill Labs', icon: Sparkles },
    { id: 'universities', label: 'University Convocation', icon: GraduationCap },
    { id: 'events', label: 'Student Seminars', icon: ImageIcon },
    { id: 'certificates', label: 'Govt Recognition', icon: FileCheck },
  ];

  return (
    <section id="gallery" className="py-16 md:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 space-y-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-900 border border-blue-200/80 px-3 py-1 rounded-full text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5 text-blue-700" />
              <span>Institutional Facilities & Campus Media</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              Campus Facilities & Infrastructure Gallery
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Explore high-resolution photographs of Angel Institute academic buildings, clinical medical simulation labs, central digital libraries, and annual university convocation ceremonies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setUploadModalOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-3 rounded-xl shadow-xs transition-all flex items-center gap-2 border border-slate-800"
            >
              <Upload className="w-4 h-4 text-amber-300" />
              <span>Upload Media Asset</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-slate-900 text-amber-300 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                <IconComponent className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
                {cat.id === 'all' && (
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded-full">
                    {mediaItems.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Media Grid Showcase */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                onClick={() => setActiveLightboxItem(item)}
                className="group bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between relative"
              >
                <div className="relative aspect-4/3 overflow-hidden bg-slate-900">
                  <img
                    src={buildCloudinaryUrl(item.url, { width: 600, quality: 'auto' })}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <span className="text-white text-xs font-bold flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-amber-400" />
                      <span>View Full Image</span>
                    </span>
                  </div>

                  <span className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md text-slate-200 text-[10px] font-medium px-2.5 py-1 rounded-full border border-slate-800 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    Verified Asset
                  </span>

                  {isAdminLoggedIn && (
                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      className="absolute top-3 right-3 p-1.5 rounded-lg bg-rose-600/90 text-white hover:bg-rose-700 transition-colors shadow-xs"
                      title="Delete Media Asset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-blue-700 transition-colors">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {item.caption}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Uploaded {item.uploadedAt}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredItems.length === 0 && (
          <div className="bg-slate-50 rounded-2xl p-12 text-center border border-dashed border-slate-300 space-y-3">
            <ImageIcon className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No media assets in this category</h3>
            <p className="text-xs text-slate-500">Upload an image using the button above to populate this media gallery.</p>
          </div>
        )}

      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeLightboxItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setActiveLightboxItem(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden max-w-4xl w-full text-white relative shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Institutional Media Asset
                  </span>
                </div>
                <button
                  onClick={() => setActiveLightboxItem(null)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-h-[70vh] overflow-hidden bg-black flex items-center justify-center">
                <img
                  src={buildCloudinaryUrl(activeLightboxItem.url, { width: 1200, quality: 'auto' })}
                  alt={activeLightboxItem.title}
                  className="max-h-[70vh] w-auto object-contain"
                />
              </div>

              <div className="p-6 space-y-2 bg-slate-900">
                <h3 className="text-lg font-bold text-white">{activeLightboxItem.title}</h3>
                {activeLightboxItem.caption && (
                  <p className="text-xs text-slate-300 leading-relaxed">{activeLightboxItem.caption}</p>
                )}
                <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800">
                  <span>Category: <strong className="text-amber-300 capitalize">{activeLightboxItem.category}</strong></span>
                  <span>Date: {activeLightboxItem.uploadedAt}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Image Modal */}
      <AnimatePresence>
        {uploadModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl p-6 md:p-8 max-w-lg w-full text-white shadow-2xl relative space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center">
                    <CloudUpload className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">Upload Media Asset</h3>
                    <p className="text-[11px] text-slate-400">Add Campus & Infrastructure Photos to Vault</p>
                  </div>
                </div>
                <button
                  onClick={() => setUploadModalOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {uploadStatus && (
                <div
                  className={`p-3 rounded-xl border text-xs ${
                    uploadStatus.type === 'success'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  }`}
                >
                  {uploadStatus.text}
                </div>
              )}

              <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Asset Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nursing Clinical Simulation Laboratory"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-slate-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-hidden focus:border-slate-500"
                  >
                    <option value="campus">Campus & Infrastructure</option>
                    <option value="labs">Practical Skill Labs</option>
                    <option value="universities">University Convocation</option>
                    <option value="events">Student Seminars</option>
                    <option value="certificates">Govt Recognition & Certificates</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Caption / Description</label>
                  <textarea
                    rows={2}
                    placeholder="Brief description of this photo or document..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-slate-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Select Image File or URL *</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-slate-300 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-700 file:text-white hover:file:bg-slate-600 cursor-pointer"
                  />

                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Or URL:</span>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/... or https://..."
                      value={imageInput.startsWith('data:') ? '' : imageInput}
                      onChange={(e) => setImageInput(e.target.value)}
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-[11px] text-white placeholder-slate-500"
                    />
                  </div>
                </div>

                {imageInput && (
                  <div className="bg-slate-800/80 p-2 rounded-xl border border-slate-700 flex items-center gap-3">
                    <img src={imageInput} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
                    <span className="text-[11px] text-emerald-400 font-bold">Image ready for publishing</span>
                  </div>
                )}

                <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80 text-[11px] text-slate-400 flex items-start gap-2">
                  <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    High-definition media assets are stored securely in database vault and accessible across all devices.
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2.5 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    {isUploading ? (
                      <span>Uploading...</span>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-amber-300" />
                        <span>Publish Asset</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
}

