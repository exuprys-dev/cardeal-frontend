import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Lock, Mail, Loader2 } from 'lucide-react';

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        api.post('/login', { email, password })
            .then(response => {
                if (response.data.token) {
                    localStorage.setItem('token', response.data.token);
                    localStorage.setItem('user_role', response.data.user.role); // 'admin' ou 'agent'
                    localStorage.setItem('user_name', response.data.user.name);
                    localStorage.setItem('user_id', response.data.user.id);

                    api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;

                    // Redirection dynamique selon le rôle
                    navigate('/dashboard');
                }
                setLoading(false);
            })
            .catch(() => {
                setLoading(false);
                setError("Identifiants incorrects ou accès restreint.");
            });
    };

    return (
        <div className="bg-[#0c0c0c] min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#1f1f1f] border border-gray-800 rounded-2xl p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-blue-500 tracking-tight">CarDeal Pro</h1>
                    <p className="text-gray-400 text-xs mt-1">Espace professionnel</p>
                </div>

                {error && (
                    <div className="bg-red-950/40 border border-red-900/50 text-red-400 text-xs p-3 rounded-xl text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-gray-400">Adresse email</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500"><Mail className="h-4 w-4" /></span>
                            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#282828] border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="admin@cardealpro.com" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-gray-400">Mot de passe</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500"><Lock className="h-4 w-4" /></span>
                            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#282828] border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="••••••••••••" />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-blue-600/10 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                        <span>{loading ? "Connexion..." : "Se connecter"}</span>
                    </button>
                </form>

                <p className="text-center text-[11px] text-gray-500">Accès réservé à l'équipe CarDeal Pro</p>
            </div>
        </div>
    );
}