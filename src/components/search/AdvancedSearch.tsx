import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, X, Clock, Star, MapPin, ChevronDown, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useDebounce } from '../../hooks/useDebounce';
import { serviceService } from '../../services/serviceService';
import { Service } from '../../store/serviceStore';
import { useNavigate } from 'react-router-dom';

// Service interface imported from store

interface SearchFilters {
  category: string;
  priceRange: [number, number];
  duration: string;
  rating: number;
  availability: string;
}

interface AdvancedSearchProps {
  onServiceSelect?: (service: Service) => void;
  placeholder?: string;
  showFilters?: boolean;
  className?: string;
}

const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  onServiceSelect,
  placeholder = "Hizmet ara...",
  showFilters = true,
  className = ""
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<Service[]>([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  const [filters, setFilters] = useState<SearchFilters>({
    category: '',
    priceRange: [0, 1000],
    duration: '',
    rating: 0,
    availability: ''
  });
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  // Categories for filtering
  const categories = [
    { value: '', label: 'Tüm Kategoriler' },
    { value: 'hair', label: 'Saç Bakımı' },
    { value: 'skin', label: 'Cilt Bakımı' },
    { value: 'makeup', label: 'Makyaj' },
    { value: 'nails', label: 'Nail Art' }
  ];
  
  // Duration options
  const durationOptions = [
    { value: '', label: 'Tüm Süreler' },
    { value: '0-30', label: '30 dk ve altı' },
    { value: '30-60', label: '30-60 dk' },
    { value: '60-120', label: '1-2 saat' },
    { value: '120+', label: '2 saat üzeri' }
  ];
  
  // Popular search suggestions
  const popularSuggestions = [
    'Saç kesimi', 'Makyaj', 'Cilt bakımı', 'Manikür', 'Pedikür',
    'Saç boyama', 'Kaş şekillendirme', 'Kirpik lifting', 'Masaj'
  ];
  
  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);
  
  // Search functionality
  useEffect(() => {
    if (debouncedSearchTerm.length >= 2) {
      performSearch(debouncedSearchTerm);
    } else {
      setResults([]);
      setIsLoading(false);
    }
  }, [debouncedSearchTerm, filters]);
  
  // Auto-complete suggestions
  useEffect(() => {
    if (searchTerm.length >= 1) {
      const filtered = popularSuggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(searchTerm.toLowerCase()) &&
        suggestion.toLowerCase() !== searchTerm.toLowerCase()
      );
      setSuggestions(filtered.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  }, [searchTerm]);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const performSearch = async (term: string) => {
    setIsLoading(true);
    try {
      // Build search parameters
      const params: any = {
        search: term,
        limit: 10
      };
      
      if (filters.category) params.category = filters.category;
      if (filters.duration) {
        const [min, max] = filters.duration.split('-').map(Number);
        if (max) {
          params.minDuration = min;
          params.maxDuration = max;
        } else if (filters.duration.includes('+')) {
          params.minDuration = parseInt(filters.duration);
        }
      }
      if (filters.rating > 0) params.minRating = filters.rating;
      if (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000) {
        params.minPrice = filters.priceRange[0];
        params.maxPrice = filters.priceRange[1];
      }
      
      const response = await serviceService.searchServices(params);
      setResults(response.data.services || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSearchSubmit = (term: string) => {
    if (term.trim()) {
      // Add to recent searches
      const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
      
      // Navigate to services page with search
      navigate(`/services?search=${encodeURIComponent(term)}`);
      setIsOpen(false);
    }
  };
  
  const handleServiceClick = (service: Service) => {
    if (onServiceSelect) {
      onServiceSelect(service);
    } else {
      navigate('/booking', { state: { selectedService: service } });
    }
    setIsOpen(false);
  };
  
  const clearSearch = () => {
    setSearchTerm('');
    setResults([]);
    setSuggestions([]);
    inputRef.current?.focus();
  };
  
  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  
  const clearFilters = () => {
    setFilters({
      category: '',
      priceRange: [0, 1000],
      duration: '',
      rating: 0,
      availability: ''
    });
  };
  
  const hasActiveFilters = filters.category || filters.duration || filters.rating > 0 || 
    filters.priceRange[0] > 0 || filters.priceRange[1] < 1000;
  
  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search size={20} className="absolute left-4 text-gray-400 z-10" />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearchSubmit(searchTerm);
              } else if (e.key === 'Escape') {
                setIsOpen(false);
              }
            }}
            placeholder={placeholder}
            className="w-full pl-12 pr-20 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-pink-500 focus:border-transparent shadow-sm hover:shadow-md transition-all duration-300 text-lg"
          />
          
          {/* Clear button */}
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-12 p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={18} />
            </button>
          )}
          
          {/* Filter toggle */}
          {showFilters && (
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`absolute right-4 p-2 rounded-lg transition-all duration-300 ${
                hasActiveFilters 
                  ? 'text-pink-600 bg-pink-100 hover:bg-pink-200' 
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Filter size={18} />
            </button>
          )}
        </div>
        
        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute right-16 top-1/2 transform -translate-y-1/2">
            <Loader2 size={18} className="animate-spin text-pink-500" />
          </div>
        )}
      </div>
      
      {/* Advanced Filters */}
      {showFilters && showAdvancedFilters && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 glass border-professional shadow-professional-lg animate-fade-in">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-900">Gelişmiş Filtreler</h3>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="text-sm"
                >
                  Temizle
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              
              {/* Duration Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Süre</label>
                <select
                  value={filters.duration}
                  onChange={(e) => handleFilterChange('duration', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                >
                  {durationOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              
              {/* Rating Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Puan</label>
                <select
                  value={filters.rating}
                  onChange={(e) => handleFilterChange('rating', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                >
                  <option value={0}>Tüm Puanlar</option>
                  <option value={4}>4+ Yıldız</option>
                  <option value={4.5}>4.5+ Yıldız</option>
                  <option value={5}>5 Yıldız</option>
                </select>
              </div>
              
              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fiyat Aralığı: {filters.priceRange[0]}₺ - {filters.priceRange[1]}₺
                </label>
                <div className="flex gap-2">
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    step="50"
                    value={filters.priceRange[0]}
                    onChange={(e) => handleFilterChange('priceRange', [Number(e.target.value), filters.priceRange[1]])}
                    className="flex-1"
                  />
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    step="50"
                    value={filters.priceRange[1]}
                    onChange={(e) => handleFilterChange('priceRange', [filters.priceRange[0], Number(e.target.value)])}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Search Dropdown */}
      {isOpen && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-40 glass border-professional shadow-professional-lg max-h-96 overflow-y-auto animate-fade-in">
          <CardContent className="p-0">
            {/* Suggestions */}
            {searchTerm.length >= 1 && suggestions.length > 0 && (
              <div className="p-4 border-b border-gray-100">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Öneriler</h4>
                <div className="space-y-1">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSearchTerm(suggestion);
                        handleSearchSubmit(suggestion);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Search size={14} className="inline mr-2" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* Search Results */}
            {results.length > 0 && (
              <div className="p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Hizmetler</h4>
                <div className="space-y-2">
                  {results.map((service) => (
                    <button
                      key={service.id}
                      onClick={() => handleServiceClick(service)}
                      className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        {service.image && (
                          <img
                            src={service.image}
                            alt={service.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-gray-900 group-hover:text-pink-600 transition-colors">
                            {service.name}
                          </h5>
                          <p className="text-sm text-gray-600 truncate">{service.description}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm font-medium text-pink-600">{service.price}₺</span>
                            <div className="flex items-center gap-1">
                              <Clock size={12} className="text-gray-400" />
                              <span className="text-xs text-gray-500">{service.duration} dk</span>
                            </div>
                            <div className="flex items-center gap-1">
                               <Star size={12} className="text-yellow-400 fill-current" />
                               <span className="text-xs text-gray-500">4.5</span>
                             </div>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                
                {results.length >= 10 && (
                  <button
                    onClick={() => handleSearchSubmit(searchTerm)}
                    className="w-full mt-3 py-2 text-sm text-pink-600 hover:text-pink-700 font-medium transition-colors"
                  >
                    Tüm sonuçları görüntüle →
                  </button>
                )}
              </div>
            )}
            
            {/* Recent Searches */}
            {searchTerm.length === 0 && recentSearches.length > 0 && (
              <div className="p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Son Aramalar</h4>
                <div className="space-y-1">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSearchTerm(search);
                        handleSearchSubmit(search);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors flex items-center justify-between group"
                    >
                      <span>
                        <Clock size={14} className="inline mr-2" />
                        {search}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const updated = recentSearches.filter((_, i) => i !== index);
                          setRecentSearches(updated);
                          localStorage.setItem('recentSearches', JSON.stringify(updated));
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
                      >
                        <X size={12} />
                      </button>
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* No Results */}
            {searchTerm.length >= 2 && !isLoading && results.length === 0 && (
              <div className="p-8 text-center">
                <Search size={32} className="mx-auto text-gray-300 mb-3" />
                <h4 className="text-sm font-medium text-gray-700 mb-1">Sonuç bulunamadı</h4>
                <p className="text-xs text-gray-500">Farklı anahtar kelimeler deneyin</p>
              </div>
            )}
            
            {/* Empty State */}
            {searchTerm.length === 0 && recentSearches.length === 0 && (
              <div className="p-8 text-center">
                <Search size={32} className="mx-auto text-gray-300 mb-3" />
                <h4 className="text-sm font-medium text-gray-700 mb-1">Arama yapmaya başlayın</h4>
                <p className="text-xs text-gray-500">Hizmet, kategori veya anahtar kelime arayın</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdvancedSearch;