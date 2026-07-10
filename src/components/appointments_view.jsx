import { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Clock, Phone, Car, CheckCircle, AlertCircle, Loader2, DollarSign, RefreshCw } from 'lucide-react';

export default function AppointmentsView() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    // États pour la modale de confirmation d'heure
    const [selectedRdv, setSelectedRdv] = useState(null);
    const [rdvTime, setRdvTime] = useState('10:00');

    useEffect(() => {
        api.get('/dashboard/summary')
            .then(res => {
                setAppointments(res.data.appointments || []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Erreur de récupération des RDV :", err);
                setLoading(false);
            });
    }, []);

    // 1. Déclenche la confirmation (Ouvre la modale pour fixer l'heure)
    const openConfirmationModal = (rdv) => {
        setSelectedRdv(rdv);
        setRdvTime(rdv.requested_time || '10:00'); // Heure existante ou valeur par défaut
    };

    // 2. Enregistre l'heure choisie et passe le statut à "Approuvée" en BDD
    const saveConfirmation = () => {
        const id = selectedRdv.id;
        api.put(`/dashboard/appointments/${id}`, {
            status: 'Approuvée',
            requested_time: rdvTime
        })
        .then(() => {
            setAppointments(prev => prev.map(item =>
                item.id === id ? { ...item, status: 'Approuvée', requested_time: rdvTime } : item
            ));
            setSelectedRdv(null);
            alert("Rendez-vous confirmé et heure planifiée !");
        })
        .catch(err => {
            console.error("Erreur lors de la confirmation du RDV :", err);
            alert("Impossible de confirmer ce rendez-vous pour le moment.");
        });
    };

    // 3. Annuler un rendez-vous (Statut Annulée -> Disparaît de la liste)
    const handleCancel = (id) => {
        if (confirm("Annuler définitivement ce rendez-vous ?")) {
            api.put(`/dashboard/appointments/${id}`, { status: 'Annulée' })
                .then(() => {
                    setAppointments(prev => prev.filter(item => item.id !== id));
                })
                .catch(err => {
                    console.error(err);
                    alert("Impossible d'annuler ce rendez-vous pour le moment.");
                });
        }
    };

    // 4. Clôturer le RDV (Vente conclue ou Non conclu)
    // ⚠️ Corrigé : les erreurs étaient auparavant seulement loguées en console
    // (console.error), sans jamais prévenir l'utilisateur — d'où l'impression que
    // le bouton "ne faisait rien". storeSale exige aussi un 'user_id' valide
    // (required|exists:users,id) ; si cette clé n'est pas stockée en localStorage
    // au moment du login, l'appel échoue systématiquement en 422, en silence.
    const handleComplete = async (rdv, isConcluant) => {
        if (isConcluant) {
            const nomAcheteur = prompt(`Entrez le nom complet de l'acheteur :`);
            if (!nomAcheteur) return;

            const prixVente = prompt(`Entrez le prix de vente final (FCFA) :`, "8500000");
            if (!prixVente) return;

            const userId = localStorage.getItem('user_id');
            if (!userId) {
                alert("Impossible d'enregistrer la vente : identifiant de l'agent introuvable. Reconnectez-vous et réessayez.");
                return;
            }

            try {
                await api.post('/dashboard/sales', {
                    vehicle_id: rdv.vehicle_id,
                    buyer_name: nomAcheteur,
                    final_price: parseFloat(prixVente),
                    sale_date: new Date().toISOString().split('T')[0],
                    user_id: userId
                });

                await api.put(`/dashboard/appointments/${rdv.id}`, { status: 'Terminée' });

                setAppointments(prev => prev.filter(item => item.id !== rdv.id));
                alert(`Vente enregistrée ! Le véhicule passe en statut 'Vendu'.`);
            } catch (err) {
                console.error("Erreur d'enregistrement de la vente :", err);
                const message = err.response?.data?.errors
                    ? Object.values(err.response.data.errors)[0]?.[0]
                    : "Une erreur est survenue lors de l'enregistrement de la vente.";
                alert(message);
            }
        } else {
            api.put(`/dashboard/appointments/${rdv.id}`, { status: 'Terminée' })
                .then(() => {
                    setAppointments(prev => prev.filter(item => item.id !== rdv.id));
                    alert("Rendez-vous clôturé (Non conclu). Retiré des dossiers actifs.");
                })
                .catch(err => {
                    console.error(err);
                    alert("Impossible de clôturer ce rendez-vous pour le moment.");
                });
        }
    };

    if (loading) return <div className="text-center py-12 text-gray-500"><Loader2 className="animate-spin h-8 w-8 mx-auto text-blue-500" /></div>;

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <h2 className="text-xl font-bold text-center">Rendez-vous d'essai en cours</h2>
                    <p className="text-xs text-gray-500 mt-1 text-center">
                        Liste de vos actions requises : appels de confirmation et suivi des essais planifiés.
                    </p>
                </div>
                <div className="text-xs bg-blue-950/40 border border-blue-900/40 text-blue-400 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium">
                    <RefreshCw className="h-3 w-3 animate-pulse" /> {appointments.length} RDV actifs
                </div>
            </div>

            <div className="bg-[#1e1e1e] rounded-xl border border-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#151515] text-xs text-gray-500 uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-3">Client (Contact)</th>
                                <th className="px-6 py-3">Véhicule</th>
                                <th className="px-6 py-3">Planification</th>
                                <th className="px-6 py-3">Statut actuel</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {appointments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-xs text-gray-500 italic">
                                        Super ! Aucun rendez-vous en cours à traiter.
                                    </td>
                                </tr>
                            ) : (
                                appointments.map(rdv => (
                                    <tr key={rdv.id} className="hover:bg-white/1 transition">
                                        {/* Contact Client */}
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-white">{`${rdv.first_name} ${rdv.last_name}`}</p>
                                            <p className="text-xs text-gray-500">{rdv.email}</p>
                                            <a href={`tel:${rdv.phone}`} className="text-xs text-blue-400 hover:underline flex items-center gap-1.5 font-semibold">
                                                <Phone className="h-3 w-3" /> {rdv.phone}
                                            </a>
                                        </td>

                                        {/* Véhicule */}
                                        <td className="px-6 py-4 text-gray-300 font-medium">
                                            <div className="flex items-center gap-2">
                                                <Car className="h-4 w-4 text-gray-500" />
                                                <span className="truncate max-w-45">
                                                    {rdv.vehicle ? `${rdv.vehicle.brand} ${rdv.vehicle.model}` : `ID: ${rdv.vehicle_id}`}
                                                </span>
                                                <p>{rdv.vehicle ? `(${rdv.vehicle.year})` : ''}</p>
                                                <p>{rdv.vehicle ? ` - ${rdv.vehicle.color}` : ''}</p>
                                            </div>
                                        </td>

                                        {/* Planification : Date et Heure Dynamique */}
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col text-xs space-y-1">
                                                <span className="text-white flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5 text-gray-500" /> {rdv.requested_date}
                                                </span>
                                                <span className="text-gray-400 flex items-center gap-1.5">
                                                    <Clock className="h-3.5 w-3.5 text-gray-500" />
                                                    {rdv.requested_time ? (
                                                        rdv.requested_time.substring(0, 5)
                                                    ) : (
                                                        <span className="text-amber-500 italic font-medium">À fixer</span>
                                                    )}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Statut */}
                                        <td className="px-6 py-4">
                                            {rdv.status === 'Approuvée' ? (
                                                <span className="text-[11px] font-medium bg-emerald-950/50 border border-emerald-900 text-emerald-400 px-2.5 py-0.5 rounded-full flex items-center w-fit gap-1">
                                                    <CheckCircle className="h-3 w-3" /> Planifié
                                                </span>
                                            ) : (
                                                <span className="text-[11px] font-medium bg-amber-950/50 border border-amber-900 text-amber-400 px-2.5 py-0.5 rounded-full flex items-center w-fit gap-1">
                                                    <AlertCircle className="h-3 w-3" /> En attente d'appel
                                                </span>
                                            )}
                                        </td>

                                        {/* Actions Contextuelles */}
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                {rdv.status !== 'Approuvée' ? (
                                                    <>
                                                        <button onClick={() => openConfirmationModal(rdv)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition cursor-pointer">
                                                            Confirmer l'heure
                                                        </button>
                                                        <button onClick={() => handleCancel(rdv.id)} className="bg-red-950/40 border border-red-900/50 text-red-400 hover:bg-red-900 text-[11px] px-3 py-1.5 rounded-lg transition cursor-pointer">
                                                            Annuler le RDV
                                                        </button>
                                                    </>
                                                ) : (
                                                    <div className="flex items-center gap-1.5">
                                                        <button onClick={() => handleComplete(rdv, true)} className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition flex items-center gap-1 cursor-pointer">
                                                            <DollarSign className="h-3 w-3" /> Vente conclue
                                                        </button>
                                                        <button onClick={() => handleComplete(rdv, false)} className="bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-[11px] px-2.5 py-1.5 rounded-lg transition cursor-pointer">
                                                            Non conclu
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODALE POUR DETERMINER L'HEURE DE CONFIRMATION */}
            {selectedRdv && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#1e1e1e] border border-gray-800 rounded-2xl p-6 max-w-sm w-full space-y-4">
                        <div className="space-y-1">
                            <h3 className="text-md font-bold text-white">Fixer l'heure de l'essai</h3>
                            <p className="text-xs text-gray-400">Renseignez l'heure finale convenue pour le numéro <strong>{selectedRdv.phone}</strong>.</p>
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Heure convenue</label>
                            <input
                                type="time"
                                value={rdvTime}
                                onChange={(e) => setRdvTime(e.target.value)}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button onClick={() => setSelectedRdv(null)} className="text-xs text-gray-400 hover:text-white px-3 py-2">Fermer</button>
                            <button onClick={saveConfirmation} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl">Confirmer le RDV</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
