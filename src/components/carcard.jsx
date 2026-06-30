import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gauge, Fuel } from 'lucide-react';

export default function CarCard({ car }) {
    // État pour intercepter l'erreur de chargement (vu que les fichiers du seeder n'existent pas)
    const [imageError, setImageError] = useState(false);

    const imagePath = car.images && car.images.length > 0
        ? (car.images.find(img => img.is_main)?.path || car.images[0].path)
        : null;

    let mainImage = null;
    if (imagePath) {
        const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
        mainImage = `http://127.0.0.1:8000/storage/${cleanPath}`;
    }

    const getBadgeColor = (status, condition) => {
        if (status === 'Vendu') return 'bg-red-200 text-red-800';
        return condition === 'Neuf' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800';
    };

    return (
        <Link
            to={`/vehicles/${car.id}`}
            className="block rounded-xl overflow-hidden border border-gray-800 bg-[#2d2d2d] hover:scale-[1.02] transition duration-200"
        >
            {/* Zone supérieure : Image ou Silhouette de Voiture en SVG (Fond gris clair #eef2f7) */}
            <div className="bg-[#eef2f7] h-44 relative flex items-center justify-center p-4">
                {mainImage && !imageError ? (
                    <img
                        src={mainImage}
                        alt={`${car.brand} ${car.model}`}
                        className="w-full h-full object-contain"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    /* Icône SVG d'une vraie silhouette de voiture moderne */
                    <div className="text-blue-500/40">
                        <svg
                            className="w-24 h-24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                            <circle cx="7" cy="17" r="2" />
                            <path d="M9 17h6" />
                            <circle cx="17" cy="17" r="2" />
                        </svg>
                    </div>
                )}

                {/* Badge d'état en haut à gauche */}
                <span className={`absolute top-3 left-3 text-xs font-semibold px-3 py-1 rounded-full ${getBadgeColor(car.status, car.condition)}`}>
                    {car.status === 'Vendu' ? 'Vendu' : car.condition}
                </span>
            </div>

            {/* Zone inférieure : Informations du véhicule (Fond sombre) */}
            <div className="p-4 text-white">
                <p className="text-gray-400 text-xs uppercase tracking-wider">{car.brand}</p>
                <h3 className="text-lg font-bold text-white mt-0.5 truncate">
                    {car.model} <span className="text-gray-400 font-normal text-sm">{car.year}</span>
                </h3>

                {/* Prix en FCFA */}
                <p className="text-blue-400 font-bold text-lg mt-2">
                    {Number(car.price).toLocaleString('fr-FR')} FCFA
                </p>

                {/* Caractéristiques techniques */}
                <div className="flex items-center space-x-4 mt-3 pt-3 border-t border-gray-700/50 text-gray-400 text-xs">
                    <div className="flex items-center space-x-1">
                        <Gauge className="h-3.5 w-3.5" />
                        <span>{Number(car.mileage).toLocaleString('fr-FR')} km</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <Fuel className="h-3.5 w-3.5" />
                        <span>{car.fuel_type}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}