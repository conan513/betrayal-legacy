import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { RULES_CATALOG } from '../data/rulesData';
import { BookOpen, Search, X, HelpCircle } from 'lucide-react';

export const RulesModal: React.FC = () => {
  const { showRulesModal, setShowRulesModal } = useGame();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!showRulesModal) return null;

  const categories = ['All', ...new Set(RULES_CATALOG.map(r => r.category))];

  const filteredRules = RULES_CATALOG.filter(rule => {
    const matchesCategory = selectedCategory === 'All' || rule.category === selectedCategory;
    const matchesSearch =
      rule.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.details.some(d => d.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-zinc-700 rounded-2xl max-w-3xl w-full p-6 shadow-2xl text-zinc-100 flex flex-col relative max-h-[90vh] overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => setShowRulesModal(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-4 pb-3 border-b border-zinc-800">
          <div className="flex items-center justify-center gap-2 mb-1">
            <HelpCircle className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-mono font-bold tracking-widest text-amber-400 uppercase">
              Rulebook & Reference
            </span>
          </div>
          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            Rules of the House
          </h2>
          <p className="text-xs text-zinc-400">
            Official rules reference for exploring, trait checks, combat, and legacy mechanics.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search rules (e.g. movement, haunt, stairs, damage, heirloom)..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-1 overflow-x-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-gothic whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? 'bg-amber-800 text-amber-100 border-amber-600 shadow'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:bg-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Rules Accordion / Cards List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
          {filteredRules.length === 0 ? (
            <div className="text-center text-zinc-500 italic py-8">
              No matching rule found. Try searching another term.
            </div>
          ) : (
            filteredRules.map(rule => (
              <div
                key={rule.id}
                className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold font-gothic text-amber-300 text-sm">
                    {rule.title}
                  </h4>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
                    {rule.category}
                  </span>
                </div>

                <p className="text-zinc-200 font-medium leading-relaxed">
                  {rule.summary}
                </p>

                <ul className="list-disc list-inside space-y-1 text-zinc-400 pt-1 border-t border-zinc-900 leading-normal">
                  {rule.details.map((detail, idx) => (
                    <li key={idx}>{detail}</li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
