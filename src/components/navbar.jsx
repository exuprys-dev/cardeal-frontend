import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Car, LogOut } from 'lucide-react';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation(); // Permet de savoir sur quelle page on se trouve actuellement
    const isAuthenticated = !!localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <nav className="bg-brand text-white fixed top-0 inset-x-0 z-50  backdrop-blur-md border-b border-gray-800 h-16">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">

                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2 font-bold text-2xl tracking-wide">
                        <Car className="h-6 w-6 text-white" />
                        <span>Car <span className="text-amber-400">Deal</span> Pro</span>
                    </Link>

                    {/* Liens centraux */}
                    <div className="flex items-center space-x-8 font-medium">
                        <Link to="/" className="hover:text-amber-400 transition">Accueil</Link>
                        <Link to="/catalogue" className="hover:text-amber-400 transition">Catalogue</Link>
                        <Link to="/about" className="hover:text-amber-400 transition">À propos</Link>
                        <Link to="/contact" className="hover:text-amber-400 transition">Contact</Link>
                    </div>

                    {/* Bouton d'action dynamique selon l'URL */}
                    <div className="flex items-center space-x-4">
                        {isAuthenticated ? (
                            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg flex items-center space-x-1 text-sm transition font-semibold cursor-pointer">
                                <LogOut className="h-4 w-4" />
                                <span>Déconnexion</span>
                            </button>
                        ) : (
                            // Si l'utilisateur est sur le catalogue, on affiche "Nous contacter", sinon "Voir nos véhicules"
                            location.pathname === '/catalogue' ? (
                                <Link to="/contact" className="border border-white/40 hover:border-white bg-white/5 hover:bg-white/10 px-5 py-2.5 rounded-lg text-sm transition font-semibold">
                                    Nous contacter
                                </Link>
                            ) : (
                                <Link to="/catalogue" className="border border-white/40 hover:border-white bg-white/5 hover:bg-white/10 px-5 py-2.5 rounded-lg text-sm transition font-semibold">
                                    Voir nos véhicules
                                </Link>
                            )
                        )}
                    </div>

                </div>
            </div>
        </nav>
    );
}