import React from 'react';
import { 
  Search, Filter, X, ArrowUpDown, Tag, 
  RotateCcw, SlidersHorizontal, CheckCircle2, Clock, Mail, XCircle 
} from 'lucide-react';
import { LeadStats } from '../types';

export type SearchScope = 'all' | 'name' | 'email' | 'message';
export type SortOption = 'newest' | 'oldest' | 'name_asc' | 'name_desc' | 'budget_desc';

interface LeadFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchScope: SearchScope;
  onSearchScopeChange: (scope: SearchScope) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  budgetFilter: string;
  onBudgetFilterChange: (budget: string) => void;
  sortBy: SortOption;
  onSortByChange: (sort: SortOption) => void;
  stats: LeadStats;
  totalFilteredCount: number;
  totalUnfilteredCount: number;
  onResetFilters: () => void;
}

export const LeadFilters: React.FC<LeadFiltersProps> = ({
  searchQuery,
  onSearchChange,
  searchScope,
  onSearchScopeChange,
  statusFilter,
  onStatusFilterChange,
  budgetFilter,
  onBudgetFilterChange,
  sortBy,
  onSortByChange,
  stats,
  totalFilteredCount,
  totalUnfilteredCount,
  onResetFilters,
}) => {
  const isFilterActive = 
    searchQuery.trim() !== '' || 
    statusFilter !== 'All' || 
    budgetFilter !== 'All' || 
    searchScope !== 'all' ||
    sortBy !== 'newest';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm space-y-4 transition-colors duration-200">
      {/* Top Controls Row */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Search Bar Group */}
        <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Main Text Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={
                searchScope === 'name' ? 'Search by client name...' :
                searchScope === 'email' ? 'Search by email address...' :
                searchScope === 'message' ? 'Search message content...' :
                'Search name, email, or message...'
              }
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-9 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              id="admin-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-0.5 cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Target Field Selector */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider hidden sm:inline">In:</span>
            <select
              value={searchScope}
              onChange={(e) => onSearchScopeChange(e.target.value as SearchScope)}
              className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer py-1"
              id="admin-search-scope-select"
            >
              <option value="all" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Fields</option>
              <option value="name" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Name Only</option>
              <option value="email" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Email Only</option>
              <option value="message" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Message Content</option>
            </select>
          </div>
        </div>

        {/* Dropdown Filters: Budget & Sort */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Budget Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs">
            <Tag className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">Budget:</span>
            <select
              value={budgetFilter}
              onChange={(e) => onBudgetFilterChange(e.target.value)}
              className="bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer text-xs"
              id="admin-budget-filter-select"
            >
              <option value="All" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Budgets</option>
              <option value="$1,000 - $5,000" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">$1,000 - $5,000</option>
              <option value="$5,000 - $15,000" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">$5,000 - $15,000</option>
              <option value="$15,000 - $50,000" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">$15,000 - $50,000</option>
              <option value="$50,000+" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">$50,000+</option>
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as SortOption)}
              className="bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer text-xs"
              id="admin-sort-select"
            >
              <option value="newest" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Newest First</option>
              <option value="oldest" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Oldest First</option>
              <option value="name_asc" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Name (A-Z)</option>
              <option value="name_desc" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Name (Z-A)</option>
              <option value="budget_desc" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Highest Budget</option>
            </select>
          </div>

          {/* Reset Button */}
          {isFilterActive && (
            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
              title="Reset all search & filter criteria"
              id="admin-reset-filters-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Category Quick Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-1 hidden sm:inline">
            Status Category:
          </span>

          <button
            onClick={() => onStatusFilterChange('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'All'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            id="filter-chip-all"
          >
            <span>All Category</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'All' ? 'bg-slate-700 dark:bg-slate-300 text-slate-200 dark:text-slate-800' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
              {stats.total || 0}
            </span>
          </button>

          <button
            onClick={() => onStatusFilterChange('New')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'New'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-100 dark:border-blue-900/80'
            }`}
            id="filter-chip-new"
          >
            <Clock className="w-3 h-3" />
            <span>New</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'New' ? 'bg-blue-700 text-blue-100' : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'}`}>
              {stats.newCount || 0}
            </span>
          </button>

          <button
            onClick={() => onStatusFilterChange('Contacted')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'Contacted'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-100 dark:border-amber-900/80'
            }`}
            id="filter-chip-contacted"
          >
            <Mail className="w-3 h-3" />
            <span>Contacted</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'Contacted' ? 'bg-amber-700 text-amber-100' : 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'}`}>
              {stats.contactedCount || 0}
            </span>
          </button>

          <button
            onClick={() => onStatusFilterChange('Closed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'Closed'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-100 dark:border-emerald-900/80'
            }`}
            id="filter-chip-closed"
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>Closed (Won)</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'Closed' ? 'bg-emerald-700 text-emerald-100' : 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'}`}>
              {stats.closedCount || 0}
            </span>
          </button>

          <button
            onClick={() => onStatusFilterChange('Lost')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'Lost'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-100 dark:border-rose-900/80'
            }`}
            id="filter-chip-lost"
          >
            <XCircle className="w-3 h-3" />
            <span>Lost</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'Lost' ? 'bg-rose-700 text-rose-100' : 'bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-200'}`}>
              {stats.lostCount || 0}
            </span>
          </button>
        </div>

        {/* Results Count Badge */}
        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>
            Showing <strong className="text-slate-900 dark:text-slate-100 font-bold">{totalFilteredCount}</strong> of {totalUnfilteredCount} lead records
          </span>
        </div>
      </div>

      {/* Active Filter Tags Row */}
      {isFilterActive && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Active Filters:
          </span>

          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium">
              <span>Search: "{searchQuery}"</span>
              {searchScope !== 'all' && <span className="opacity-75">({searchScope})</span>}
              <button 
                onClick={() => onSearchChange('')} 
                className="hover:text-blue-900 dark:hover:text-blue-100 cursor-pointer ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {statusFilter !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium">
              <span>Status: {statusFilter}</span>
              <button 
                onClick={() => onStatusFilterChange('All')} 
                className="hover:text-slate-900 dark:hover:text-white cursor-pointer ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {budgetFilter !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-medium">
              <span>Budget: {budgetFilter}</span>
              <button 
                onClick={() => onBudgetFilterChange('All')} 
                className="hover:text-emerald-900 dark:hover:text-emerald-100 cursor-pointer ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {sortBy !== 'newest' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-medium">
              <span>Sort: {sortBy.replace('_', ' ')}</span>
              <button 
                onClick={() => onSortByChange('newest')} 
                className="hover:text-purple-900 dark:hover:text-purple-100 cursor-pointer ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            onClick={onResetFilters}
            className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 underline font-medium cursor-pointer ml-auto"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
};
