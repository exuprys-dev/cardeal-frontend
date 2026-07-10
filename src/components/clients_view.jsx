import { useState, useEffect } from 'react';
import api from '../services/api';
import { Mail, Phone, Loader2, Users as UsersIcon, Search } from 'lucide-react';

export default function ClientsView() {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        let ignore = false;

        async function loadClients() {
            setLoading(true);
            try {
                const res = await api.get('/dashboard/clients');
                if (ignore) return;
                setClients(Array.isArray(res.data?.clients) ? res.data.clients : []);
            } catch (err) {
                if (!ignore) console.error("Erreur lors de la récupération des clients :", err);
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        loadClients();

        return () => {
            ignore = true;
        };
    }, []);

    const filteredClients = clients.filter(client => {
        if (!search.trim()) return true;
        const term = search.toLowerCase();
        const fullName = `${client.first_name || ''} ${client.last_name || ''}`.toLowerCase();
        return fullName.includes(term) || (client.email || '').toLowerCase().includes(term);
    });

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
                <div>
                    <h2 className="text-2xl font-black text-white tracking-tight">Répertoire des clients</h2>
                    <p className="text-xs text-gray-500 mt-1 max-w-xl">
                        Tous les prospects ayant contacté l'agence ou demandé un essai.
                    </p>
                </div>

                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Rechercher un nom, un email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                </div>
            </div>

            {/* Compteur */}
            <p className="text-xs text-gray-500">
                {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''} {search && `(sur ${clients.length} au total)`}
            </p>

            {/* Liste des clients */}
            {filteredClients.length === 0 ? (
                <div className="py-16 text-center text-gray-500 bg-[#1e1e1e] border border-gray-800 rounded-xl space-y-2">
                    <UsersIcon className="h-12 w-12 text-gray-600 mx-auto" />
                    <h3 className="text-sm font-bold text-white">Aucun client trouvé</h3>
                    <p className="text-xs text-gray-400">
                        {search ? "Essayez une autre recherche." : "Aucune demande de contact ou d'essai enregistrée pour l'instant."}
                    </p>
                </div>
            ) : (
                <div className="bg-[#1e1e1e] rounded-xl border border-gray-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#151515] text-xs text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-3">Nom</th>
                                    <th className="px-6 py-3">Prénom</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Téléphone</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {filteredClients.map(client => (
                                    <tr key={client.email} className="hover:bg-white/2 transition">
                                        <td className="px-6 py-4 font-semibold text-white">{client.last_name || '—'}</td>
                                        <td className="px-6 py-4 text-gray-300">{client.first_name || '—'}</td>
                                        <td className="px-6 py-4 text-gray-400">
                                            <a href={`mailto:${client.email}`} className="flex items-center gap-1.5 hover:text-amber-400 transition">
                                                <Mail className="h-3.5 w-3.5 text-gray-500" /> {client.email}
                                            </a>
                                        </td>
                                        <td className="px-6 py-4 text-gray-400">
                                            <a href={`tel:${client.phone}`} className="flex items-center gap-1.5 hover:text-blue-400 transition">
                                                <Phone className="h-3.5 w-3.5 text-gray-500" /> {client.phone || '—'}
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}