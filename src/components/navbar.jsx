import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Car, Menu, X } from 'lucide-react';

export default function Navbar() {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => setIsOpen(!isOpen);
    const closeMenu = () => setIsOpen(false);

    return (
        <nav className="bg-brand text-white fixed top-0 inset-x-0 z-50 backdrop-blur-md border-b border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Logo */}
                    <Link
                        to="/"
                        onClick={closeMenu}
                        className="flex items-center space-x-2 font-bold text-xl sm:text-2xl tracking-wide"
                    >
                        <Car className="h-6 w-6 text-white" />
                        <span>Car <span className="text-amber-400">Deal</span> Pro</span>
                    </Link>

                    {/* Liens centraux - Masqués sur Mobile (hidden), visibles dès Tablette/PC (md:flex) */}
                    <div className="hidden md:flex items-center space-x-8 font-medium">
                        <Link to="/" className="hover:text-amber-400 transition">Accueil</Link>
                        <Link to="/catalogue" className="hover:text-amber-400 transition">Catalogue</Link>
                        <Link to="/about" className="hover:text-amber-400 transition">À propos</Link>
                        <Link to="/contact" className="hover:text-amber-400 transition">Contact</Link>
                    </div>

                    {/* Bouton d'action PC - Masqué sur Mobile (hidden), visible dès Tablette/PC (md:flex) */}
                    <div className="hidden md:flex items-center space-x-4">
                        {location.pathname === '/catalogue' ? (
                            <Link
                                to="/contact"
                                className="border border-white/40 hover:border-white bg-white/5 hover:bg-white/10 px-5 py-2 rounded-lg text-sm transition font-semibold"
                            >
                                Nous contacter
                            </Link>
                        ) : (
                            <Link
                                to="/catalogue"
                                className="border border-white/40 hover:border-white bg-white/5 hover:bg-white/10 px-5 py-2 rounded-lg text-sm transition font-semibold"
                            >
                                Voir nos véhicules
                            </Link>
                        )}
                    </div>

                    {/* Bouton Hamburger - Visible UNIQUEMENT sur Mobile (md:hidden) */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={toggleMenu}
                            type="button"
                            className="p-2 rounded-md text-white hover:text-amber-400 focus:outline-none"
                            aria-label="Ouvrir le menu"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>

                </div>
            </div>

            {/* MENU DÉROULANT MOBILE */}
            {isOpen && (
                <div className="md:hidden bg-gray-900/95 border-b border-gray-800 px-4 pt-2 pb-6 space-y-4">
                    <div className="flex flex-col space-y-3 font-medium">
                        <Link to="/" onClick={closeMenu} className="hover:text-amber-400 py-1 transition">
                            Accueil
                        </Link>
                        <Link to="/catalogue" onClick={closeMenu} className="hover:text-amber-400 py-1 transition">
                            Catalogue
                        </Link>
                        <Link to="/about" onClick={closeMenu} className="hover:text-amber-400 py-1 transition">
                            À propos
                        </Link>
                        <Link to="/contact" onClick={closeMenu} className="hover:text-amber-400 py-1 transition">
                            Contact
                        </Link>
                    </div>

                    {/* Bouton d'action version Mobile */}
                    <div className="pt-2">
                        {location.pathname === '/catalogue' ? (
                            <Link
                                to="/contact"
                                onClick={closeMenu}
                                className="block text-center border border-white/40 bg-white/10 px-5 py-2.5 rounded-lg text-sm font-semibold"
                            >
                                Nous contacter
                            </Link>
                        ) : (
                            <Link
                                to="/catalogue"
                                onClick={closeMenu}
                                className="block text-center border border-white/40 bg-white/10 px-5 py-2.5 rounded-lg text-sm font-semibold"
                            >
                                Voir nos véhicules
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}