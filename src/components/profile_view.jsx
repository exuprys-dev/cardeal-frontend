import { useState } from 'react';
import api from '../services/api';
import { KeyRound, Shield, User, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ProfileView() {
    const userName = localStorage.getItem('user_name') || 'Utilisateur';
    const userRole = localStorage.getItem('user_role') || 'agent';
    const userId = localStorage.getItem('user_id');

    // États du formulaire de changement de mot de passe
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);

    const handleUpdatePassword = (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage(null);
        setSuccessMessage(null);

        // Validation basique côté client
        if (newPassword !== confirmPassword) {
            setLoading(false);
            setErrorMessage("Le nouveau mot de passe et sa confirmation ne correspondent pas.");
            return;
        }

        if (newPassword.length < 8) {
            setLoading(false);
            setErrorMessage("Le nouveau mot de passe doit contenir au moins 8 caractères.");
            return;
        }

        // Appel API vers ton contrôleur de profil Laravel
        api.put(`/users/${userId}/change-password`, {
            current_password: currentPassword,
            new_password: newPassword,
            new_password_confirmation: confirmPassword
        })
        .then(() => {
            setLoading(false);
            setSuccessMessage("Votre mot de passe a été modifié avec succès !");
            // Réinitialisation des champs
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        })
        .catch(err => {
            setLoading(false);
            if (err.response && err.response.data && err.response.data.message) {
                setErrorMessage(err.response.data.message);
            } else {
                setErrorMessage("Une erreur est survenue. Vérifiez votre mot de passe actuel.");
            }
        });
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
            <div>
                <h2 className="text-xl font-bold">Mon Profil</h2>
                <p className="text-xs text-gray-500 mt-1">Gérez vos informations de connexion et la sécurité de votre accès.</p>
            </div>

            {/* Carte des informations actuelles */}
            <div className="bg-[#1e1e1e] border border-gray-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 bg-blue-950/50 rounded-xl flex items-center justify-center text-blue-400 border border-blue-900/30">
                        <User className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">{userName}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                            <span className="inline-flex items-center text-[10px] bg-blue-900/30 border border-blue-800 text-blue-400 font-semibold px-2 py-0.5 rounded-md uppercase tracking-wider">
                                <Shield className="h-3 w-3 mr-1" />
                                {userRole === 'admin' ? 'Responsable Principal' : 'Agent Commercial'}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="text-xs text-gray-500 bg-[#161616] px-4 py-2 rounded-xl border border-gray-800/60 max-w-xs">
                    {userRole === 'admin' 
                        ? "Vous disposez d'un accès total : configuration système et gestion des comptes agents." 
                        : "Vos accès sont restreints aux véhicules, demandes et rendez-vous d'essais que vous gérez."
                    }
                </div>
            </div>

            {/* Formulaire de changement de mot de passe */}
            <div className="bg-[#1e1e1e] border border-gray-800 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-800 bg-[#151515] flex items-center space-x-2">
                    <KeyRound className="h-4 w-4 text-gray-400" />
                    <h3 className="text-sm font-bold">Sécurité du compte</h3>
                </div>

                <form onSubmit={handleUpdatePassword} className="p-6 space-y-4">
                    {/* Retours d'états visuels */}
                    {successMessage && (
                        <div className="bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 text-xs p-3 rounded-xl flex items-center space-x-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="bg-red-950/40 border border-red-900/50 text-red-400 text-xs p-3 rounded-xl flex items-center space-x-2">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Mot de passe actuel */}
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider">Mot de passe actuel</label>
                            <input 
                                required
                                type="password" 
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>

                        {/* Nouveau mot de passe */}
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider">Nouveau mot de passe</label>
                            <input 
                                required
                                type="password" 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Minimun 8 carac."
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>

                        {/* Confirmation */}
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider">Confirmer le mot de passe</label>
                            <input 
                                required
                                type="password" 
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl text-xs transition flex items-center space-x-2 cursor-pointer"
                        >
                            {loading && <Loader2 className="h-3 w-3 animate-spin" />}
                            <span>{loading ? "Mise à jour..." : "Mettre à jour le mot de passe"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}