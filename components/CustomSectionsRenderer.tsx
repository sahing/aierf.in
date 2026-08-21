'use client';

import React from 'react';
import { CustomSectionItem } from '../lib/storage';
import { Sparkles, ArrowRight, Layers } from 'lucide-react';

interface CustomSectionsRendererProps {
  sections?: CustomSectionItem[];
  onOpenCounselingModal?: (serviceType?: string) => void;
}

export default function CustomSectionsRenderer({
  sections = [],
  onOpenCounselingModal,
}: CustomSectionsRendererProps) {
  const activeSections = sections
    .filter((s) => s.isActive)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (activeSections.length === 0) return null;

  const getBgStyleClass = (bgStyle?: string) => {
    switch (bgStyle) {
      case 'dark':
        return 'bg-slate-900 text-white border-y border-slate-800';
      case 'gradient':
        return 'bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white border-y border-blue-800/50';
      case 'slate':
        return 'bg-slate-100 text-slate-900 border-y border-slate-200';
      case 'light':
      default:
        return 'bg-white text-slate-900 border-y border-slate-200';
    }
  };

  return (
    <div className="space-y-0">
      {activeSections.map((sec) => (
        <section
          key={sec.id}
          id={sec.id}
          className={`py-16 transition-all ${getBgStyleClass(sec.bgStyle)}`}
        >
          <div className="max-w-7xl mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              {sec.badge && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{sec.badge}</span>
                </div>
              )}

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {sec.title}
              </h2>

              {sec.subtitle && (
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
                  {sec.subtitle}
                </p>
              )}

              {/* Rich HTML Content */}
              <div
                className="mt-6 text-left prose prose-sm max-w-none prose-p:leading-relaxed prose-a:text-blue-400 prose-strong:text-amber-300 bg-black/20 p-6 rounded-2xl border border-white/10"
                dangerouslySetInnerHTML={{ __html: sec.contentHtml || '' }}
              />

              {/* Action Button */}
              {sec.buttonText && (
                <div className="pt-6">
                  {sec.buttonUrl?.startsWith('#') || !sec.buttonUrl ? (
                    <button
                      onClick={() => onOpenCounselingModal && onOpenCounselingModal(sec.title)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all"
                    >
                      <span>{sec.buttonText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <a
                      href={sec.buttonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all"
                    >
                      <span>{sec.buttonText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
