import { useState, useEffect } from 'react';
import api from '../services/api';
import {
    PlusCircle, Edit, Trash2, Loader2, User,
    Gauge, Compass, Fuel, ShieldAlert, Users, Layers, Paintbrush
} from 'lucide-react';
import AddVehicleModal from './addcar';
import EditVehicleModal from './editcar';

export default function VehiclesView() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const userRole = localStorage.getItem('user_role') || 'agent';
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editVehicleId, setEditVehicleId] = useState(null);


    useEffect(() => {
        let ignore = false;

        async function fetchVehicles() {
            setLoading(true);
            try {
                // Laravel paginate(6) ne renvoie que 6 véhicules par appel : il faut
                // explicitement demander la page voulue via ?page=X pour voir le reste.
                const res = await api.get(`/dashboard/vehicles?page=${currentPage}`);
                if (ignore) return;

                // La réponse a la forme :
                // { success: true, data: { current_page, data: [...véhicules...], last_page, total, ... } }
                const pagination = res.data?.data;
                const list = pagination?.data ?? res.data?.data ?? res.data ?? [];
                setVehicles(Array.isArray(list) ? list : []);
                setLastPage(pagination?.last_page ?? 1);
                setTotal(pagination?.total ?? list.length);
            } catch (err) {
                if (ignore) return;
                console.error("Erreur lors de la récupération des véhicules :", err);
                setVehicles([]);
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        fetchVehicles();

        // Évite de mettre à jour l'état si le composant est démonté ou si
        // currentPage a changé avant la fin de la requête précédente.
        return () => {
            ignore = true;
        };
    }, [currentPage]);

    const goToPage = (page) => {
        if (page < 1 || page > lastPage || page === currentPage) return;
        setCurrentPage(page);
    };

    const handleAddNewVehicle = () => {
        setIsAddOpen(true);
    };

    const handleEditVehicle = (id) => {
        setEditVehicleId(id);
        setIsEditOpen(true);
    };

    const handleDelete = (id) => {
        if (confirm("Êtes-vous sûr de vouloir supprimer ce véhicule du catalogue ?")) {
            api.delete(`/dashboard/vehicles/${id}`)
                .then(() => {
                    setVehicles(prev => prev.filter(v => v.id !== id));
                })
                .catch(err => {
                    console.error("Erreur lors de la suppression :", err);
                    alert("Impossible de supprimer le véhicule pour le moment.");
                });
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12 text-gray-500">
                <Loader2 className="animate-spin h-8 w-8 mx-auto text-blue-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-800/40 pb-6">
                <div className="flex flex-col space-y-1">
                    <h2 className="text-2xl font-black text-white tracking-tight">
                        Gestion du parc automobile
                    </h2>
                    <p className="text-xs text-gray-500 max-w-xl">
                        {userRole === 'admin'
                            ? "Pilotage, supervision et contrôle complet des fiches techniques de l'ensemble du showroom."
                            : "Consultez, mettez à jour et gérez vos fiches techniques détaillées en temps réel."
                        }
                    </p>
                </div>

                <div className="flex shrink-0 items-center">
                    <button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/10"
                        onClick={() => handleAddNewVehicle()}
                    >
                        <PlusCircle className="h-4 w-4" />
                        <span>Ajouter un véhicule</span>
                    </button>
                </div>
            </div>

            {/* Grille des Véhicules */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {vehicles.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-xs text-gray-500 bg-[#1e1e1e] border border-gray-800 rounded-xl">
                        Aucun véhicule enregistré pour le moment.
                    </div>
                ) : (
                    vehicles.map(vehicle => (
                        <div key={vehicle.id} className="bg-[#1e1e1e] border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition flex flex-col justify-between shadow-xl">

                            {/* Corps de la carte */}
                            <div className="p-5 space-y-4">
                                <div className="flex justify-between items-start gap-2">
                                    <div>
                                        <h3 className="text-md font-bold text-white tracking-tight">
                                            {vehicle.brand} {vehicle.model}
                                        </h3>
                                        <p className="text-[11px] text-gray-500 font-medium mt-0.5">Année modèle : {vehicle.year}</p>
                                    </div>

                                    {/* Statut Badge */}
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                                        vehicle.status === 'Disponible' 
                                            ? 'bg-emerald-950/40 border border-emerald-900/60 text-emerald-400' 
                                            : 'bg-gray-800/80 border border-gray-700 text-gray-400'
                                    }`}>
                                        {vehicle.status}
                                    </span>
                                </div>

                                {/* Prix mis en avant */}
                                <div className="text-xl font-black text-blue-400 bg-blue-950/20 border border-blue-900/30 rounded-xl p-2.5 text-center">
                                    {parseFloat(vehicle.price).toLocaleString('fr-FR')} <span className="text-xs font-medium text-blue-300">FCFA</span>
                                </div>

                                {/* Caractéristiques techniques */}
                                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                                    <div className="bg-[#151515] p-2 rounded-lg border border-gray-800/60 flex items-center gap-2">
                                        <Gauge className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                        <span className="text-gray-300 truncate">{vehicle.mileage || 'N/A'}</span>
                                    </div>

                                    <div className="bg-[#151515] p-2 rounded-lg border border-gray-800/60 flex items-center gap-2">
                                        <Fuel className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                        <span className="text-gray-300 truncate">{vehicle.fuel_type || 'N/A'}</span>
                                    </div>

                                    <div className="bg-[#151515] p-2 rounded-lg border border-gray-800/60 flex items-center gap-2 col-span-2">
                                        <Compass className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                        <span className="text-gray-300 truncate">
                                            <span className="text-gray-500 text-[10px]">Boîte :</span> {vehicle.transmission || 'N/A'}
                                        </span>
                                    </div>

                                    <div className="bg-[#151515] p-2 rounded-lg border border-gray-800/60 flex items-center gap-2 col-span-2">
                                        <Layers className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                        <span className="text-gray-300 truncate">
                                            <span className="text-gray-500 text-[10px]">Moteur :</span> {vehicle.engine || 'N/A'}
                                        </span>
                                    </div>

                                    <div className="bg-[#151515] p-2 rounded-lg border border-gray-800/60 flex items-center gap-2">
                                        <ShieldAlert className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                                        <span className="text-gray-300 truncate">{vehicle.ac_status || 'Non spécifié'}</span>
                                    </div>

                                    <div className="bg-[#151515] p-2 rounded-lg border border-gray-800/60 flex items-center gap-2">
                                        <Paintbrush className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                        <span className="text-gray-300 truncate">{vehicle.color || 'N/A'}</span>
                                    </div>

                                    <div className="bg-[#151515] p-2 rounded-lg border border-gray-800/60 flex items-center gap-2 col-span-2 justify-center text-center text-gray-400 text-[10px]">
                                        <Users className="h-3.5 w-3.5 text-gray-600 shrink-0" />
                                        <span>
                                            Configuration : <strong className="text-gray-300">{vehicle.seats || 5} pl</strong> / <strong className="text-gray-300">{vehicle.doors || 4}p</strong>
                                        </span>
                                    </div>
                                </div>

                                {/* Tracker d'attribution (Agent) */}
                                {(vehicle.agent_name || vehicle.user?.name) && (
                                    <div className="pt-2 border-t border-gray-800/60 flex items-center gap-1.5 text-xs text-gray-400">
                                        <User className="h-3.5 w-3.5 text-gray-500" />
                                        <span>Par : <strong className="text-gray-300">{vehicle.agent_name || vehicle.user?.name}</strong></span>
                                    </div>
                                )}
                            </div>

                            {/* Actions de bas de carte */}
                            <div className="bg-[#151515] px-5 py-3 border-t border-gray-800/60 flex justify-between items-center gap-2">
                                {/* <button className="text-xs text-gray-400 hover:text-white transition flex items-center gap-1 cursor-pointer">
                                    <Eye className="h-3.5 w-3.5" /> Voir l'annonce
                                </button> */}

                                <div className="flex items-center gap-1.5">
                                    <button className="p-2 bg-[#222] hover:bg-gray-800 rounded-lg text-gray-400 hover:text-blue-400 transition cursor-pointer border border-gray-800"
                                        onClick={() => handleEditVehicle(vehicle.id)}
                                        title="Modifier"
                                    >
                                        <Edit className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(vehicle.id)}
                                        className="p-2 bg-[#222] hover:bg-red-950/40 rounded-lg text-gray-400 hover:text-red-400 transition cursor-pointer border border-gray-800"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>

                        </div>
                    ))
                )}
            </div>

            {/* Pagination */}
            {lastPage > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <p className="text-[11px] text-gray-500">
                        Page {currentPage} sur {lastPage} — {total} véhicule{total > 1 ? 's' : ''} au total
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
            {/* Modal d'ajout de véhicule */}
            {isAddOpen && (
                <AddVehicleModal
                    isOpen={isAddOpen}
                    onClose={() => setIsAddOpen(false)}
                    onVehicleAdded={(newVehicle) => {
                        setVehicles(prev => [newVehicle, ...prev]);
                        setTotal(prev => prev + 1);
                    }}
                />
            )}
            {/* Modal de modification de véhicule */}
            {isEditOpen && (
                <EditVehicleModal
                    isOpen={isEditOpen}
                    onClose={() => setIsEditOpen(false)}
                    vehicle={editVehicleId ? vehicles.find(v => v.id === editVehicleId) : null}
                    onVehicleUpdated={(updatedVehicle) => {
                        setVehicles(prev => prev.map(v => v.id === updatedVehicle.id ? updatedVehicle : v));
                    }}
                />
            )}

        </div>
    );
}
