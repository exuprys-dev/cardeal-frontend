import { useState, useEffect } from 'react';
import api from '../services/api';
import {
    LayoutDashboard,
    Car,
    PlusCircle,
    CalendarCheck,
    LogOut,
    MessageSquare,
    ShoppingBag,
    User,
    Users
} from 'lucide-react';
import ProfileView from '../components/profile_view';
import AppointmentsView from '../components/appointments_view';
import RequestsView from '../components/requests_view';
import VehiclesView from '../components/cars_view';
import SalesView from '../components/sales_view';
import UsersView from '../components/users_view';
import ClientsView from '../components/clients_view';

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState({ total: 0, disponibles: 0, vendus: 0, demandesEssai: 0, rdvEnCours: 0 });
    const [vehicles, setVehicles] = useState([]);
    const userRole = localStorage.getItem('user_role') || 'agent';
    const userName = localStorage.getItem('user_name') || 'Utilisateur';

    // Récupération des données globales pour le tableau de bord principal.
    // Dépendance sur [activeTab] (et non []) : Dashboard reste monté en
    // permanence tant qu'on ne change pas de page (changer d'onglet ne fait
    // qu'afficher/masquer les enfants). Sans ça, les stats et véhicules récents
    // ne se rafraîchissaient qu'une seule fois au tout premier chargement,
    // même après une vente conclue ou un changement ailleurs dans l'app.
    useEffect(() => {
        if (activeTab !== 'dashboard') return;

        // 1. Charger les véhicules récents
        // Laravel paginate() renvoie souvent { data: { data: [...], current_page, total, ... } }
        // On normalise ici une bonne fois pour toutes pour ne pas avoir à gérer ça dans le JSX.
        api.get('/dashboard/vehicles')
            .then(res => {
                const list = res.data?.data?.data ?? res.data?.data ?? [];
                setVehicles(Array.isArray(list) ? list : []);
            })
            .catch(err => {
                console.error("Impossible de charger les véhicules récents", err);
                // Repli sur données de démo si l'API ne répond pas encore
                setVehicles([
                    { id: 1, title: "Toyota Corolla 2020", price: "8500000", condition: "Occasion", status: "Disponible", user: { name: "Kouassi A." } },
                    { id: 2, title: "Peugeot 308 2024", price: "15200000", condition: "Neuf", status: "Disponible", user: { name: "Marius K." } },
                    { id: 3, title: "Mercedes Classe C 2019", price: "22000000", condition: "Occasion", status: "Vendu", user: { name: "Kouassi A." } }
                ]);
            });

        // 2. Charger les compteurs dynamiques (KPIs)
        // L'API renvoie les stats imbriquées dans une clé "stats" : { stats: { total_vehicles, ... } }
        api.get('/dashboard/summary')
            .then(res => {
                const s = res.data?.stats;
                if (s) {
                    setStats({
                        // On utilise ?? plutôt que || : un vrai 0 (ex: 0 vente) ne doit pas
                        // être remplacé par une valeur de secours.
                        total: s.total_vehicles ?? 0,
                        disponibles: s.available_vehicles ?? 0,
                        vendus: s.total_sales_count ?? 0,
                        demandesEssai: s.pending_requests ?? 0,
                        rdvEnCours: s.pending_appointments ?? 0
                    });
                }
            })
            .catch(err => {
                console.error("Erreur compteurs stats :", err);
            });
    }, [activeTab]);

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    return (
        <div className="flex bg-[#0c0c0c] min-h-screen text-white">

            {/* SIDEBAR */}
            <div className="w-64 bg-[#1a2e5a] flex flex-col justify-between p-4 shrink-0 shadow-2xl">
                <div className="space-y-8">
                    <div className="text-xl font-bold tracking-wide px-3">
                        Car<span className="text-amber-500">Deal</span> Pro
                    </div>

                    <nav className="space-y-1">
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition text-left cursor-pointer ${activeTab === 'dashboard' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                        >
                            <LayoutDashboard className="h-4 w-4" />
                            <span>Vue d'ensemble</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('vehicles')}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition text-left cursor-pointer ${activeTab === 'vehicles' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                        >
                            <Car className="h-4 w-4" />
                            <span>Véhicules</span>
                        </button>

                        <button
                            onClick={() => setActiveTab('demandes')}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${activeTab === 'demandes' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                        >
                            <div className="flex items-center space-x-3">
                                <MessageSquare className="h-4 w-4" />
                                <span>Demandes</span>
                            </div>
                            {stats.demandesEssai > 0 && (
                                <span className="bg-amber-500 text-black text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow">
                                    {stats.demandesEssai}
                                </span>
                            )}
                        </button>

                        <button
                            onClick={() => setActiveTab('appointments')}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${activeTab === 'appointments' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                        >
                            <div className="flex items-center space-x-3">
                                <CalendarCheck className="h-4 w-4" />
                                <span>RDV d'essai</span>
                            </div>
                            {stats.rdvEnCours > 0 && (
                                <span className="bg-blue-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow">
                                    {stats.rdvEnCours}
                                </span>
                            )}
                        </button>

                        {userRole === 'admin' && (
                            <button
                                onClick={() => setActiveTab('sales')}
                                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition text-left cursor-pointer ${activeTab === 'sales' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                            >
                                <ShoppingBag className="h-4 w-4" />
                                <span>Gestion des Ventes</span>
                            </button>
                        )}

                        {userRole === 'admin' && (
                            <button
                                onClick={() => setActiveTab('clients')}
                                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition text-left cursor-pointer ${activeTab === 'clients' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                            >
                                <Users className="h-4 w-4" />
                                <span>Gestion des Clients</span>
                            </button>
                        )}

                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition text-left cursor-pointer ${activeTab === 'profile' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                        >
                            <User className="h-4 w-4" />
                            <span>Mon Profil</span>
                        </button>

                        {userRole === 'admin' && (
                            <button
                                onClick={() => setActiveTab('users')}
                                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition text-left cursor-pointer ${activeTab === 'users' ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
                            >
                                <Users className="h-4 w-4" />
                                <span>Gestion des Agents</span>
                            </button>
                        )}
                    </nav>
                </div>

                {/* Session utilisateur & Déconnexion */}
                <div className="pt-4 border-t border-white/10 space-y-3">
                    <div className="flex items-center space-x-3 px-2">
                        <div className="h-8 w-8 bg-white/10 rounded-full flex items-center justify-center font-bold text-xs uppercase text-amber-400">
                            {userName.charAt(0)}
                        </div>
                        <div className="truncate">
                            <p className="text-xs font-bold truncate max-w-35">{userName}</p>
                            <p className="text-[10px] text-blue-300 uppercase tracking-wider font-semibold">{userRole}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 hover:bg-red-950/30 px-4 py-2.5 rounded-xl text-xs font-medium text-red-400 transition text-left cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>Déconnexion</span>
                    </button>
                </div>
            </div>

            {/* CONTENU CENTRAL DYNAMIQUE */}
            <div className="flex-1 p-8 space-y-6 overflow-y-auto">

                {activeTab === 'dashboard' && (
                    <>
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold">Tableau de bord</h2>
                                <p className="text-xs text-gray-400 mt-0.5">Ravi de vous revoir, {userName}.</p>
                            </div>
                            <button
                                onClick={() => setActiveTab('vehicles')}
                                className="bg-white text-black font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-gray-200 transition flex items-center space-x-2 cursor-pointer"
                            >
                                <PlusCircle className="h-4 w-4" />
                                <span>Accéder à la flotte</span>
                            </button>
                        </div>

                        {/* Cartes statistiques */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-gray-800">
                                <span className="text-xs text-gray-500 font-medium">Total véhicules</span>
                                <p className="text-2xl font-bold text-blue-500 mt-1">{stats.total}</p>
                            </div>
                            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-gray-800">
                                <span className="text-xs text-gray-500 font-medium">Disponibles</span>
                                <p className="text-2xl font-bold text-emerald-500 mt-1">{stats.disponibles}</p>
                            </div>
                            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-gray-800">
                                <span className="text-xs text-gray-500 font-medium">Vendus</span>
                                <p className="text-2xl font-bold text-amber-500 mt-1">{stats.vendus}</p>
                            </div>
                            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-gray-800">
                                <span className="text-xs text-gray-500 font-medium">Demandes en attente</span>
                                <p className="text-2xl font-bold text-red-500 mt-1">{stats.demandesEssai}</p>
                            </div>
                        </div>

                        {/* Tableau résumé des véhicules récents */}
                        <div className="bg-[#1e1e1e] rounded-xl border border-gray-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-800"><h3 className="text-sm font-bold">Véhicules récents</h3></div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#151515] text-xs text-gray-500 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-3">Véhicule</th>
                                            <th className="px-6 py-3">Prix (FCFA)</th>
                                            <th className="px-6 py-3">Condition</th>
                                            <th className="px-6 py-3">Statut</th>
                                            <th className="px-6 py-3">Agent</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-800">
                                        {vehicles.slice(0, 3).map(vehicle => {
                                            // Le prix arrive en string ("4500000.00") depuis Laravel (colonne decimal)
                                            const priceNumber = Number(vehicle.price);
                                            const displayPrice = Number.isFinite(priceNumber)
                                                ? priceNumber.toLocaleString('fr-FR')
                                                : vehicle.price;

                                            return (
                                                <tr key={vehicle.id} className="hover:bg-white/2 transition">
                                                    <td className="px-6 py-4 font-semibold text-white">
                                                        {vehicle.title || vehicle.name || `${vehicle.brand} ${vehicle.model}`}
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-300">{displayPrice}</td>
                                                    <td className="px-6 py-4 text-gray-400">{vehicle.condition}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium ${vehicle.status === 'Disponible' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'bg-amber-950 text-amber-400 border border-amber-900/50'}`}>
                                                            {vehicle.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-blue-400 font-medium">
                                                        {vehicle.user?.name || vehicle.agent || 'Non assigné'}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {/* RENDU SANS CONTEXTE D'ICÔNE : ON COUPE LES PROPS INUTILES */}
                {activeTab === 'vehicles' && <VehiclesView />}
                {activeTab === 'demandes' && <RequestsView />}
                {activeTab === 'appointments' && <AppointmentsView />}
                {activeTab === 'sales' && <SalesView />}
                {activeTab === 'profile' && <ProfileView />}
                {activeTab === 'users' && <UsersView />}
                {activeTab === 'clients' && <ClientsView />}
            </div>
        </div>
    );
}
