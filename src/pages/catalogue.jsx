import { useState, useEffect } from 'react';
import api from '../services/api';
import CarCard from '../components/carcard';
import { Search, Loader2 } from 'lucide-react';

export default function Catalogue() {
    const [vehicles, setVehicles] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [filters, setFilters] = useState({
        condition: '',
        brand: '',
        max_price: '',
        fuel_type: ''
    });

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    // Incrémenté à chaque soumission du formulaire pour forcer un nouveau
    // fetch même quand on est déjà en page 1 (setCurrentPage(1) ne
    // déclencherait pas l'effet si la page était déjà à 1).
    const [filtersVersion, setFiltersVersion] = useState(0);

    useEffect(() => {
        let ignore = false;

        async function loadVehicles() {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (search) params.append('search', search);
                if (filters.condition) params.append('condition', filters.condition);
                if (filters.brand) params.append('brand', filters.brand);
                if (filters.max_price) params.append('max_price', filters.max_price);
                if (filters.fuel_type) params.append('fuel_type', filters.fuel_type);
                params.append('page', currentPage);

                const response = await api.get(`/vehicles?${params.toString()}`);
                if (ignore) return;

                if (response.data.success) {
                    const pagination = response.data.data;
                    setVehicles(pagination?.data ?? []);
                    setTotalCount(pagination?.total ?? 0);
                    setLastPage(pagination?.last_page ?? 1);
                }
            } catch (err) {
                if (!ignore) console.error(err);
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        loadVehicles();

        return () => {
            ignore = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage, filtersVersion]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        // On revient toujours en page 1 lors d'une nouvelle recherche/filtre,
        // et on force le refetch via filtersVersion (utile si on était déjà page 1).
        setCurrentPage(1);
        setFiltersVersion(v => v + 1);
    };

    const goToPage = (page) => {
        if (page < 1 || page > lastPage || page === currentPage) return;
        setCurrentPage(page);
    };

    return (
        <div className="bg-[#121212] min-h-screen text-white pb-16">
            {/* SECTION SUPÉRIEURE : Formulaire de Filtres géant (ecran 2'.jpeg) */}
            <div className="max-w-4xl mx-auto px-6 pt-8">
                <form onSubmit={handleSearchSubmit} className="bg-[#1e1e1e] p-6 rounded-xl border border-gray-800 space-y-4 shadow-2xl">

                    {/* Barre de recherche principale */}
                    <div className="relative">
                        <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Marque, modèle..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg pl-11 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Les 4 sélecteurs empilés verticalement */}
                    <div className="space-y-3">
                        <select name="condition" value={filters.condition} onChange={handleFilterChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-white appearance-none focus:outline-none">
                            <option value="">Type (Tous)</option>
                            <option value="Neuf">Neuf</option>
                            <option value="Occasion">Occasion</option>
                        </select>

                        <select name="brand" value={filters.brand} onChange={handleFilterChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-white focus:outline-none">
                            <option value="">Marque</option>
                            <option value="Toyota">Toyota</option>
                            <option value="Peugeot">Peugeot</option>
                            <option value="Mercedes">Mercedes</option>
                            <option value="Honda">Honda</option>
                            <option value="Renault">Renault</option>
                            <option value="Hyundai">Hyundai</option>
                        </select>

                        <input
                            type="number"
                            name="max_price"
                            placeholder="Prix max"
                            value={filters.max_price}
                            onChange={handleFilterChange}
                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-white focus:outline-none"
                        />

                        <select name="fuel_type" value={filters.fuel_type} onChange={handleFilterChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-white focus:outline-none">
                            <option value="">Carburant</option>
                            <option value="Essence">Essence</option>
                            <option value="Diesel">Diesel</option>
                            <option value="Hybride">Hybride</option>
                        </select>
                    </div>

                    <button type="submit" className="w-fit bg-transparent hover:bg-white/5 text-white border border-gray-600 px-6 py-2 rounded-lg text-sm transition">
                        Filtrer
                    </button>
                </form>
            </div>

            {/* SECTION COMPTEUR & GRILLE */}
            <div className="max-w-7xl mx-auto px-6 mt-12">
                <div className="flex justify-between items-center border-b border-gray-800 pb-4 mb-6">
                    <h2 className="text-xl font-bold">Résultats</h2>
                    <span className="text-sm text-gray-400">{totalCount} véhicules trouvés</span>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {vehicles.map(car => (
                                <CarCard key={car.id} car={car} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {lastPage > 1 && (
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-8 pt-6 border-t border-gray-800">
                                <p className="text-[11px] text-gray-500">
                                    Page {currentPage} sur {lastPage}
                                </p>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() => goToPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-800 text-gray-300 hover:bg-white/5 transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        Précédent
                                    </button>

                                    {Array.from({ length: lastPage }, (_, i) => i + 1).map(page => (
                                        <button
                                            key={page}
                                            onClick={() => goToPage(page)}
                                            className={`h-8 w-8 text-xs font-bold rounded-lg transition cursor-pointer ${
                                                page === currentPage
                                                    ? 'bg-blue-600 text-white'
                                                    : 'text-gray-400 border border-gray-800 hover:bg-white/5'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => goToPage(currentPage + 1)}
                                        disabled={currentPage === lastPage}
                                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-800 text-gray-300 hover:bg-white/5 transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        Suivant
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
