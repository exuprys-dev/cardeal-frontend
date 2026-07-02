import { useState, useEffect } from 'react';
import api from '../services/api';
import { DollarSign, User, Car, Calendar, Loader2, TrendingUp, ShoppingBag, Inbox } from 'lucide-react';

export default function SalesView() {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/dashboard/summary')
            .then(res => {
                // On récupère le tableau des ventes envoyé par l'API
                setSales(res.data.sales || []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Erreur de récupération des ventes :", err);
                setLoading(false);
            });
    }, []);

    // Calcul des statistiques rapides en local pour le haut de page
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.final_price || 0), 0);
    const totalSalesCount = sales.length;

    if (loading) return <div className="text-center py-12 text-gray-500"><Loader2 className="animate-spin h-8 w-8 mx-auto text-blue-500" /></div>;

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header + Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#1e1e1e] border border-gray-800 rounded-xl p-5 flex items-center justify-between">
                    <div className="space-y-1">
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Chiffre d'affaires</span>
                        <h3 className="text-xl font-bold text-emerald-400">{totalRevenue.toLocaleString('fr-FR')} FCFA</h3>
                    </div>
                    <div className="p-3 bg-emerald-950/40 border border-emerald-900 rounded-xl text-emerald-400">
                        <TrendingUp className="h-6 w-6" />
                    </div>
                </div>

                <div className="bg-[#1e1e1e] border border-gray-800 rounded-xl p-5 flex items-center justify-between">
                    <div className="space-y-1">
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Véhicules vendus</span>
                        <h3 className="text-xl font-bold text-white">{totalSalesCount} {totalSalesCount > 1 ? 'unités' : 'unité'}</h3>
                    </div>
                    <div className="p-3 bg-blue-950/40 border border-blue-900 rounded-xl text-blue-400">
                        <ShoppingBag className="h-6 w-6" />
                    </div>
                </div>
            </div>

            {/* Liste des ventes */}
            <div className="space-y-3">
                <div>
                    <h2 className="text-md font-bold text-white">Journal des ventes récentes</h2>
                    <p className="text-xs text-gray-500">Historique complet des transactions validées après essai.</p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                    {sales.length === 0 ? (
                        <div className="py-12 text-center text-gray-500 bg-[#1e1e1e] border border-gray-800 rounded-xl space-y-2">
                            <Inbox className="h-10 w-10 text-gray-600 mx-auto" />
                            <h3 className="text-xs font-bold text-white">Aucune vente enregistrée</h3>
                            <p className="text-[11px] text-gray-400">Concluez des rendez-vous pour voir l'historique se remplir.</p>
                        </div>
                    ) : (
                        sales.map(sale => (
                            <div key={sale.id} className="bg-[#1e1e1e] border border-gray-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gray-700 transition">
                                
                                {/* Détails de la vente */}
                                <div className="space-y-2 flex-1">
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-white">
                                        <span className="flex items-center gap-1.5 text-gray-300">
                                            <Car className="h-4 w-4 text-gray-500" /> 
                                            {sale.vehicle ? `${sale.vehicle.brand} ${sale.vehicle.model}` : `Véhicule ID: ${sale.vehicle_id}`}
                                        </span>
                                    </div>
                                    
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
                                        <span className="flex items-center gap-1.5">
                                            <User className="h-3.5 w-3.5 text-gray-500" /> Acheteur : <strong className="text-gray-300">{sale.buyer_name}</strong>
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5 text-gray-500" /> Le : {new Date(sale.sale_date).toLocaleDateString('fr-FR')}
                                        </span>
                                    </div>
                                </div>

                                {/* Prix final */}
                                <div className="flex items-center gap-1 bg-emerald-950/30 border border-emerald-900/60 text-emerald-400 px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm self-start sm:self-auto whitespace-nowrap">
                                    <DollarSign className="h-3.5 w-3.5" />
                                    <span>{parseFloat(sale.final_price).toLocaleString('fr-FR')} FCFA</span>
                                </div>

                                {/* Info agent vendeur */}
                                <div className="flex items-center gap-2 bg-blue-950/30 border border-blue-900/60 text-blue-400 px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm self-start sm:self-auto whitespace-nowrap">
                                    <User className="h-3.5 w-3.5" />
                                    <span>{sale.user?.name || 'Agent inconnu'}</span>
                                </div>

                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}