import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Filter,
  ExternalLink,
  FileText,
  Calendar,
  MapPin,
  CheckCircle,
  AlertCircle,
  Tag,
  ArrowRight,
} from 'lucide-react';
import { researchLibraryData, ResearchItem } from '../data/researchData';

export const ResearchPage: React.FC = () => {
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const typesList = [
    'All',
    'Research Papers',
    'News and Conservation Reports',
    'Government Data and Official Updates',
  ];

  const categoriesList = [
    'All',
    'Human–Wildlife Conflict',
    'Railway Collisions',
    'Habitat & Corridors',
    'Poaching & Illegal Trade',
    'Veterinary Response',
    'AI & Monitoring Technology',
  ];

  const filteredItems = useMemo(() => {
    return researchLibraryData.filter((item) => {
      // Filter by type
      if (selectedType !== 'All' && item.type !== selectedType) {
        return false;
      }
      // Filter by category
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(query);
        const matchSummary = item.summary.toLowerCase().includes(query);
        const matchSource = item.source.toLowerCase().includes(query);
        const matchScope = item.geographicScope.toLowerCase().includes(query);
        const matchAuthor = item.authorsOrAgency?.toLowerCase().includes(query);
        if (!matchTitle && !matchSummary && !matchSource && !matchScope && !matchAuthor) {
          return false;
        }
      }
      return true;
    });
  }, [selectedType, selectedCategory, searchQuery]);

  const getActionLabel = (type: string) => {
    if (type === 'Research Papers') return 'Read Paper';
    if (type === 'Government Data and Official Updates') return 'View Official Record';
    return 'Read Report';
  };

  return (
    <div className="min-h-screen bg-[#06130F] text-[#F2F7F3] pt-28 pb-24 font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0D2118] border border-[#16382C] text-[#00D6A2] text-xs font-mono tracking-widest uppercase mb-4">
            <BookOpen className="w-3.5 h-3.5 text-[#00D6A2]" />
            <span>CONSERVATION RESEARCH REPOSITORY</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#F2F7F3] mb-4">
            Research, Evidence & Field Intelligence
          </h1>

          <p className="text-base sm:text-lg text-[#A8B9B0] leading-relaxed">
            A verified research portal exploring peer-reviewed studies, government records, and field data informing wildlife protection, conflict mitigation, and conservation technology.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="rounded-2xl bg-[#0A1B14] border border-[#16382C] p-6 sm:p-7 mb-10 space-y-6 shadow-xl">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#71877B] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keywords, author, species, location, or journal..."
              className="w-full pl-11 pr-16 py-3 rounded-xl bg-[#06130F] border border-[#16382C] text-sm text-[#F2F7F3] placeholder-[#71877B] focus:outline-none focus:border-[#00D6A2] focus:ring-1 focus:ring-[#00D6A2] transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-[#71877B] hover:text-[#00D6A2] transition"
              >
                Clear
              </button>
            )}
          </div>

          {/* Type Tabs */}
          <div>
            <span className="block text-[11px] font-mono uppercase text-[#71877B] mb-2.5 tracking-wider">
              Content Type:
            </span>
            <div className="flex flex-wrap gap-2">
              {typesList.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition cursor-pointer border ${
                    selectedType === type
                      ? 'bg-[#00D6A2] text-[#06130F] font-bold border-[#00D6A2] shadow-sm'
                      : 'bg-[#0D2118] text-[#A8B9B0] hover:text-white border-[#16382C] hover:border-[#00D6A2]/40'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div>
            <span className="block text-[11px] font-mono uppercase text-[#71877B] mb-2.5 tracking-wider">
              Research Category:
            </span>
            <div className="flex flex-wrap gap-2">
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition cursor-pointer border ${
                    selectedCategory === cat
                      ? 'bg-[#10291F] text-[#00D6A2] font-bold border-[#00D6A2]'
                      : 'bg-[#0D2118] text-[#71877B] hover:text-[#A8B9B0] border-[#16382C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Counter & Reset */}
        <div className="flex items-center justify-between text-xs font-mono text-[#71877B] mb-6 px-1">
          <span>
            SHOWING {filteredItems.length} OF {researchLibraryData.length} VERIFIED PUBLICATIONS
          </span>
          {(selectedType !== 'All' || selectedCategory !== 'All' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedType('All');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="text-[#00D6A2] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Publication Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl bg-[#0A1B14] border border-[#16382C] p-12 text-center max-w-md mx-auto space-y-4">
            <AlertCircle className="w-10 h-10 text-[#00D6A2] mx-auto opacity-70" />
            <h3 className="text-base font-bold text-[#F2F7F3]">No Matching Publications Found</h3>
            <p className="text-xs text-[#A8B9B0] leading-relaxed">
              Try adjusting your search terms or resetting the active content-type and category filters.
            </p>
            <button
              onClick={() => {
                setSelectedType('All');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#00D6A2] text-[#06130F] font-bold text-xs cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl bg-[#0D2118] border border-[#16382C] hover:border-[#00D6A2]/50 transition-all p-6 flex flex-col justify-between space-y-4 group shadow-xl"
              >
                <div>
                  {/* Category & Date Pill */}
                  <div className="flex items-center justify-between text-[10px] font-mono mb-3">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#0A1B14] border border-[#16382C] text-[#00D6A2] uppercase font-semibold">
                      {item.category}
                    </span>
                    <span className="text-[#71877B]">{item.date}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-[#F2F7F3] group-hover:text-[#00D6A2] transition-colors leading-snug mb-2.5">
                    {item.title}
                  </h3>

                  {/* Authors / Source */}
                  <div className="text-xs font-mono text-[#71877B] mb-3">
                    {item.authorsOrAgency && (
                      <span className="block text-[#A8B9B0] mb-0.5">{item.authorsOrAgency}</span>
                    )}
                    <span className="italic text-[#71877B]">{item.source}</span>
                  </div>

                  {/* Geographic Scope */}
                  <div className="flex items-center space-x-1.5 text-[11px] font-mono text-[#71877B] mb-3.5 pb-2.5 border-b border-[#16382C]">
                    <MapPin className="w-3.5 h-3.5 text-[#00D6A2] shrink-0" />
                    <span className="truncate">{item.geographicScope}</span>
                  </div>

                  {/* Summary */}
                  <p className="text-xs text-[#A8B9B0] leading-relaxed mb-4">
                    {item.summary}
                  </p>

                  {/* Key Points */}
                  <div className="space-y-1.5 pt-1">
                    {item.findingsOrKeyPoints.map((pt, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-[11px] text-[#A8B9B0]">
                        <span className="text-[#00D6A2] shrink-0 font-bold">•</span>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-4 border-t border-[#16382C] flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#71877B] uppercase">
                    {item.type}
                  </span>
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 text-xs font-mono font-semibold text-[#00D6A2] hover:underline"
                  >
                    <span>{getActionLabel(item.type)}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResearchPage;
