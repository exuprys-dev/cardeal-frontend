import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mail, ShieldCheck, Loader2 } from 'lucide-react';
import api from '../services/api'; // Notre service Axios configuré

export default function Home() {
    // État pour stocker les statistiques du backend
    const [stats, setStats] = useState({
        vehicles_count: 0,
        sales_count: 0,
        satisfaction_rate: 0
    });
    const [loading, setLoading] = useState(true);

    // Appel de l'API au chargement du composant
    useEffect(() => {
        api.get('/global-stats')
            .then(response => {
                if (response.data.success) {
                    setStats(response.data.data);
                }
                setLoading(false);
            })
            .catch(error => {
                console.error("Erreur lors de la récupération des stats", error);
                setLoading(false);
            });
    }, []);

    return (
        <div className="flex flex-col">
            {/* Section Héro : Dégradé bleu marine de la maquette */}
            <section className="bg-linear-to-b from-brand to-[#102a6b] text-white pt-16 pb-24 px-6 text-center relative">
                <div className="max-w-4xl mx-auto flex flex-col items-center">

                    {/* Badge Véhicules certifiés */}
                    <div className="inline-flex items-center space-x-1.5 bg-amber-400/10 border border-amber-400/30 text-amber-400 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-8">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Véhicules vérifiés & certifiés</span>
                    </div>

                    {/* Titre Principal */}
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 max-w-3xl leading-tight">
                        Trouvez le véhicule de vos rêves au meilleur prix
                    </h1>

                    {/* Sous-titre */}
                    <p className="text-blue-200/80 text-lg md:text-xl max-w-xl mb-12 leading-relaxed">
                        Neufs et occasions sélectionnés avec soin par notre équipe d'experts.
                    </p>

                    {/* Les Boutons d'action */}
                    <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 w-full justify-center">
                        <Link to="/catalogue" className="bg-white/10 hover:bg-white/20 border border-white/20 px-6 py-3.5 rounded-lg font-semibold flex items-center justify-center space-x-2 transition">
                            <Search className="h-5 w-5 text-blue-300" />
                            <span>Explorer le catalogue</span>
                        </Link>
                        <Link to="/contact" className="bg-white/10 hover:bg-white/20 border border-white/20 px-6 py-3.5 rounded-lg font-semibold flex items-center justify-center space-x-2 transition">
                            <Mail className="h-5 w-5 text-blue-300" />
                            <span>Nous contacter</span>
                        </Link>
                    </div>

                </div>
            </section>

            {/* Section Statistiques Blanche (Connectée au Backend) */}
            <section className="max-w-5xl mx-auto w-full px-6 -mt-12 relative z-10">
                <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-8 px-6 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 text-center min-h-30  items-center justify-center">

                    {loading ? (
                        <div className="col-span-3 flex justify-center items-center text-brand space-x-2 py-4">
                            <Loader2 className="h-6 w-6 animate-spin" />
                            <span className="font-medium">Chargement des données en direct...</span>
                        </div>
                    ) : (
                        <>
                            {/* Stat 1 : Vrai nombre issu de la base de données ! */}
                            <div className="flex flex-col justify-center border-b md:border-b-0 md:border-r border-gray-100 pb-6 md:pb-0">
                                <span className="text-3xl lg:text-4xl font-extrabold text-brand tracking-tight">
                                    {stats.vehicles_count}
                                </span>
                                <span className="text-sm font-medium text-gray-500 mt-1">Véhicules disponibles</span>
                            </div>

                            {/* Stat 2 */}
                            <div className="flex flex-col justify-center border-b md:border-b-0 md:border-r border-gray-100 pb-6 md:pb-0">
                                <span className="text-3xl lg:text-4xl font-extrabold text-brand tracking-tight">
                                    {stats.sales_count}+
                                </span>
                                <span className="text-sm font-medium text-gray-500 mt-1">Ventes réalisées</span>
                            </div>

                            {/* Stat 3 */}
                            <div className="flex flex-col justify-center">
                                <span className="text-3xl lg:text-4xl font-extrabold text-brand tracking-tight">
                                    {stats.satisfaction_rate}%
                                </span>
                                <span className="text-sm font-medium text-gray-500 mt-1">Clients satisfaits</span>
                            </div>
                        </>
                    )}

                </div>
            </section>
        </div>
    );
}