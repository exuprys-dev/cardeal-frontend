import { useState, useEffect } from 'react';
import api from '../services/api';
import { Mail, Phone, User, Check, CalendarPlus, Loader2, Inbox } from 'lucide-react';

export default function RequestsView() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Chargement direct depuis le summary du dashboard
        api.get('/dashboard/summary')
            .then(res => {
                setRequests(res.data.requests || []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Erreur de récupération des demandes :", err);
                setLoading(false);
            });
    }, []);

    // 1. Marquer comme traité (Met à jour is_read à true en base)
    const handleMarkAsRead = (id) => {
        api.put(`/contacts/${id}`, { is_read: true })
            .then(() => {
                setRequests(prev => prev.filter(req => req.id !== id));
            })
            .catch(err => console.error("Erreur lors du traitement :", err));
    };

    // 2. Créer une demande de rendez-vous d'essai à partir d'un prospect
    const handleConvertToAppointment = (req) => {
        const clientName = req.first_name + ' ' + req.last_name;
        const dateRdv = prompt(`Fixer une date de rendez-vous pour ${clientName} (Format: AAAA-MM-JJ) :`, "2026-07-05");
        if (!dateRdv) return;
        const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(dateRdv);
        if (!isValidDate) {
            alert("Format de date invalide. Veuillez utiliser AAAA-MM-JJ.");
            return;
        }
        const heureRdv = prompt(`Fixer une heure pour le rendez-vous (Format: HH:MM) :`, "14:30");
        if (!heureRdv) return;
        const isValidTime = /^\d{2}:\d{2}$/.test(heureRdv);
        if (!isValidTime) {
            alert("Format d'heure invalide. Veuillez utiliser HH:MM.");
            return;
        }

        if (dateRdv) {
            api.post('/test-drives', {
                vehicle_id: req.vehicle_id,
                first_name: req.first_name,
                last_name: req.last_name,
                email: req.email,
                requested_date: dateRdv,
                requested_time: heureRdv,
                phone: req.phone,
                status: 'En attente'
            })
                .then(() => {
                    // Une fois le RDV créé, on passe automatiquement la demande d'origine à "lue"
                    handleMarkAsRead(req.id);
                    alert(`Rendez-vous enregistré avec succès !`);
                })
                .catch(err => console.error("Erreur lors de la création du RDV :", err));
        }
    };

    if (loading) return <div className="text-center py-12 text-gray-500"><Loader2 className="animate-spin h-8 w-8 mx-auto text-blue-500" /></div>;

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h2 className="text-xl font-bold">Demandes de contact en cours</h2>
                <p className="text-xs text-gray-500 mt-1">
                    Prospects intéressés par l'un de vos véhicules. Contactez-les pour planifier un essai.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {requests.length === 0 ? (
                    <div className="py-16 text-center text-gray-500 bg-[#1e1e1e] border border-gray-800 rounded-xl space-y-2">
                        <Inbox className="h-12 w-12 text-gray-600 mx-auto" />
                        <h3 className="text-sm font-bold text-white">Aucune demande</h3>
                        <p className="text-xs text-gray-400">Toutes les demandes de contact ont été traitées !</p>
                    </div>
                ) : (
                    requests.map(req => {
                        const fullName = `${req.first_name} ${req.last_name}`;
                        const vehicleTitle = req.vehicle ? `${req.vehicle.brand} ${req.vehicle.model} ${req.vehicle.year}` : req.vehicle_id;

                        const whatsappMessage = encodeURIComponent(
                            `Bonjour ${fullName}, c'est l'agent commercial. J'ai bien reçu votre demande concernant la voiture ${req.vehicle?.title || ''}.`
                        );
                        return (

                            <div key={req.id} className="bg-[#1e1e1e] border border-gray-800 rounded-xl p-5 space-y-4 hover:border-gray-700 transition">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-800 pb-3">
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                                        <span className="font-bold text-white flex items-center gap-1.5 text-sm">
                                            <User className="h-4 w-4 text-blue-400" /> {fullName}
                                        </span>

                                        <div className="flex items-center space-x-2">
                                            <a href={`tel:${req.phone}`} className="text-xs text-gray-400 hover:text-blue-400 transition flex items-center gap-1 bg-[#151515] px-2 py-1 rounded-lg border border-gray-800">
                                                <Phone className="h-3 w-3 text-blue-400" /> Appeler
                                            </a>
                                            <a
                                                href={`https://wa.me/${req.phone}?text=${whatsappMessage}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs text-gray-400 hover:text-emerald-400 transition flex items-center gap-1 bg-[#151515] px-2 py-1 rounded-lg border border-gray-800"
                                            >
                                                <svg className="h-3 w-3 text-emerald-400 fill-current" viewBox="0 0 24 24">
                                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397 0 12.008 0c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 12.002-11.95 12.002-1.992-.001-3.951-.5-5.688-1.448L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.436 0 9.86-4.37 9.864-9.742.002-2.596-1.006-5.036-2.842-6.876C16.398 2.148 13.97 1.144 11.993 1.144c-5.447 0-9.873 4.38-9.877 9.755a9.602 9.602 0 0 0 1.514 5.109L2.6 21.432l5.542-1.439z" />
                                                </svg>
                                                WhatsApp
                                            </a>
                                            <a href={`mailto:${req.email}`} className="text-xs text-gray-400 hover:text-amber-400 transition flex items-center gap-1 bg-[#151515] px-2 py-1 rounded-lg border border-gray-800">
                                                <Mail className="h-3 w-3 text-amber-400" /> Email
                                            </a>
                                        </div>
                                    </div>
                                    <span className="text-[11px] text-gray-500">
                                        {new Date(req.created_at).toLocaleDateString('fr-FR')}
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-950/40 border border-blue-900 text-blue-400 px-2.5 py-1 rounded-lg">
                                        Véhicule concerné : {vehicleTitle}
                                    </div>
                                    <p className="text-sm text-gray-300 bg-[#151515] p-3 rounded-xl border border-gray-800/40 leading-relaxed">
                                        "{req.message}"
                                    </p>
                                </div>

                                <div className="flex justify-end gap-2 pt-1">
                                    {/* afficher le bouton "Planifier un essai" uniquement si la demande est liée à un véhicule (vehicle_id non null) */}
                                    {req.vehicle_id && (
                                        <button
                                            onClick={() => handleConvertToAppointment(req)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <CalendarPlus className="h-3.5 w-3.5" />
                                            <span>Planifier un essai</span>
                                        </button>
                                    )}

                                    <button
                                        onClick={() => handleMarkAsRead(req.id)}
                                        className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white font-medium text-xs px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer border border-gray-700/60"
                                    >
                                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                                        <span>Marquer traité</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}