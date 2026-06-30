import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { Phone, Mail, MapPin, Send, CheckCircle2, Loader2 } from 'lucide-react';

export default function Contact() {
    const location = useLocation();
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSending, setIsSending] = useState(false);

    // Initialisation synchrone et définitive du formulaire
    const [formData, setFormData] = useState(() => {
        const hasState = location.state && location.state.prefilledMessage;
        return {
            firstname: '',
            lastname: '',
            email: '',
            phone: '',
            message: hasState ? location.state.prefilledMessage : '',
            vehicle_id: hasState ? (location.state.vehicleId || null) : null
        };
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSending(true);

        // On remappe les clés pour correspondre exactement à la validation Laravel
        const payload = {
            first_name: formData.firstname, // ou 'name' selon ton contrôleur
            last_name: formData.lastname,
            email: formData.email,
            phone: formData.phone,
            message: formData.message,
            vehicle_id: formData.vehicle_id
        };

        api.post('/contact', payload)
            .then(() => {
                setIsSubmitted(true);
                setIsSending(false);
                setFormData({ firstname: '', lastname: '', email: '', phone: '', message: '', vehicle_id: null });
            })
            .catch(error => {
                console.error("Erreur lors de l'envoi du message:", error);
                setIsSending(false);
                alert("Impossible d'envoyer le message. Veuillez vérifier vos champs.");
            });
    };

    return (
        <div className="bg-[#121212] min-h-screen text-white pb-16 pt-8">
            <div className="max-w-6xl mx-auto px-6 bg-[#1e1e1e] rounded-2xl border border-gray-800 overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-2xl">

                {/* COLONNE GAUCHE : Coordonnées & Carte (5 colonnes) */}
                <div className="md:col-span-5 bg-[#161616] p-8 flex flex-col justify-between space-y-8 border-r border-gray-800">
                    <div className="space-y-6">
                        <h2 className="text-2xl font-extrabold tracking-tight">
                            {location.state?.prefilledMessage ? "Intéressé par ce véhicule ?" : "Contactez-nous"}
                        </h2>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Notre équipe vous répondra dans les plus brefs délais. N'hésitez pas à nous appeler directement.
                        </p>

                        <div className="space-y-4 pt-2">
                            <a href="tel:+22997000000" className="flex items-center space-x-3 text-gray-300 hover:text-blue-400 text-sm transition">
                                <Phone className="h-4 w-4 text-blue-500 shrink-0" />
                                <span>+229 97 00 00 00</span>
                            </a>
                            <a href="mailto:contact@cardealpro.com" className="flex items-center space-x-3 text-gray-300 hover:text-blue-400 text-sm transition">
                                <Mail className="h-4 w-4 text-blue-500 shrink-0" />
                                <span>contact@cardealpro.com</span>
                            </a>
                            <div className="flex items-center space-x-3 text-gray-300 text-sm">
                                <MapPin className="h-4 w-4 text-blue-500 shrink-0" />
                                <span>Cotonou, Bénin</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#eef2f7] h-40 rounded-xl flex items-center justify-center border border-gray-700/30 text-gray-500 font-medium text-xs space-x-1.5 p-4">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>Carte interactive</span>
                    </div>
                </div>

                {/* COLONNE DROITE : Formulaire de contact (7 colonnes) */}
                <div className="md:col-span-7 p-8">
                    <h3 className="text-lg font-bold mb-6">Envoyer un message</h3>

                    {isSubmitted ? (
                        <div className="bg-emerald-950/40 border border-emerald-800 rounded-xl p-6 text-center space-y-3 animate-in fade-in duration-300">
                            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
                            <h4 className="text-base font-bold">Message envoyé avec succès !</h4>
                            <p className="text-xs text-gray-400">Merci, notre équipe commerciale traitera votre demande et reviendra vers vous très rapidement.</p>
                            <button
                                onClick={() => setIsSubmitted(false)}
                                className="mt-2 text-xs bg-[#2a2a2a] border border-gray-700 px-4 py-1.5 rounded-lg hover:bg-[#333333] transition cursor-pointer"
                            >
                                Écrire un autre message
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Ligne Prénom / Nom */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Prénom</label>
                                    <input required type="text" name="firstname" placeholder="Jean" value={formData.firstname} onChange={handleChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Nom</label>
                                    <input required type="text" name="lastname" placeholder="Dupont" value={formData.lastname} onChange={handleChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition" />
                                </div>
                            </div>

                            {/* Champ Email */}
                            <div>
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Email</label>
                                <input required type="email" name="email" placeholder="jean@email.com" value={formData.email} onChange={handleChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition" />
                            </div>

                            {/* Champ Téléphone */}
                            <div>
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Téléphone</label>
                                <input required type="tel" name="phone" placeholder="+229 ..." value={formData.phone} onChange={handleChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition" />
                            </div>

                            {/* Zone de Message */}
                            <div>
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Message</label>
                                <textarea required rows="4" name="message" placeholder="Je suis intéressé par la Toyota Corolla 2020..." value={formData.message} onChange={handleChange} className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition resize-none" />
                            </div>

                            {/* Bouton de Soumission */}
                            <button
                                type="submit"
                                disabled={isSending}
                                className="w-full bg-transparent hover:bg-white/5 border border-gray-600 font-semibold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer text-sm mt-2 disabled:opacity-50"
                            >
                                {isSending ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                                ) : (
                                    <Send className="h-4 w-4 text-gray-400" />
                                )}
                                <span>{isSending ? "Envoi en cours..." : "Envoyer le message"}</span>
                            </button>

                        </form>
                    )}
                </div>

            </div>
        </div>
    );
}