import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Gauge, Fuel, Calendar, Settings, Paintbrush, DoorOpen, PhoneCall, MessageSquare, Loader2, CarFront, X, CheckCircle2 } from 'lucide-react';

// Miniature avec repli sur l'icône placeholder si l'image ne charge pas
// (chaque miniature gère son propre état d'erreur, indépendant de l'image principale).
function ThumbnailImage({ src, alt }) {
    const [error, setError] = useState(false);

    if (error) {
        return (
            <div className="w-full h-full rounded flex items-center justify-center bg-gray-200 text-gray-400">
                <CarFront className="w-5 h-5 opacity-40" />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover rounded"
            onError={() => setError(true)}
        />
    );
}

export default function VehicleDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(null);
    const [imageError, setImageError] = useState(false);

    // États pour la boîte de dialogue (Modal d'essai)
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [testDriveFirstName, setTestDriveFirstName] = useState('');
    const [testDriveLastName, setTestDriveLastName] = useState('');
    const [testDriveEmail, setTestDriveEmail] = useState('');
    const [testDrivePhone, setTestDrivePhone] = useState('');
    const [testDriveDate, setTestDriveDate] = useState('');
    const [submittingTest, setSubmittingTest] = useState(false);

    useEffect(() => {
        api.get(`/vehicles/${id}`)
            .then(response => {
                if (response.data.success) {
                    const vehicleData = response.data.data;
                    setCar(vehicleData);
                    const mainImg = vehicleData.images?.find(img => img.is_main) || vehicleData.images?.[0];
                    if (mainImg) {
                        setActiveImage(`http://127.0.0.1:8000/storage/${mainImg.path}`);
                    }
                }
                setLoading(false);
            })
            .catch(error => {
                console.error("Erreur détails véhicule:", error);
                setLoading(false);
            });
    }, [id]);

    // Action : Envoyer un message (Redirection vers contact avec pré-remplissage)
    const handleSendMessage = () => {
        navigate('/contact', {
            state: {
                prefilledMessage: `Bonjour, je suis intéressé par le véhicule ${car.brand} ${car.model}...`,
                vehicleId: car.id
            }
        });
    };

    // Action : Soumission de la demande de rendez-vous d'essai
    // Le client réserve directement son créneau depuis la fiche véhicule, sans
    // passer par le formulaire de contact classique. ContactController::storeTestDrive
    // exige vehicle_id, first_name, last_name, email, phone et requested_date :
    // on collecte donc tous ces champs dans le modal (et plus seulement date + téléphone).
    const handleTestDriveSubmit = (e) => {
        e.preventDefault();
        setSubmittingTest(true);

        api.post('/test-drive', {
            vehicle_id: car.id,
            first_name: testDriveFirstName,
            last_name: testDriveLastName,
            email: testDriveEmail,
            phone: testDrivePhone,
            requested_date: testDriveDate
        })
            .then(response => {
                if (response.data.success || response.status === 200 || response.status === 201) {
                    setIsSubmitted(true);
                    // Reset des champs après succès
                    setTestDriveFirstName('');
                    setTestDriveLastName('');
                    setTestDriveEmail('');
                    setTestDriveDate('');
                    setTestDrivePhone('');
                }
                setSubmittingTest(false);
            })
            .catch(error => {
                console.error("Erreur demande essai:", error);
                setSubmittingTest(false);
                // Affiche les erreurs de validation précises (422) si disponibles,
                // plutôt qu'un message générique.
                const validationErrors = error.response?.data?.errors;
                if (validationErrors) {
                    const firstError = Object.values(validationErrors)[0]?.[0];
                    alert(firstError || "Une erreur est survenue lors de l'envoi de votre demande.");
                } else {
                    alert("Une erreur est survenue lors de l'envoi de votre demande.");
                }
            });
    };

    // Protection pendant le chargement initial
    if (loading) {
        return (
            <div className="bg-[#121212] min-h-screen flex justify-center items-center text-white">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
        );
    }

    // Protection si le véhicule n'existe pas en BDD
    if (!car) {
        return (
            <div className="bg-[#121212] min-h-screen flex flex-col justify-center items-center text-gray-400 p-6">
                <CarFront className="h-16 w-16 mb-4 text-gray-600" />
                <h2 className="text-xl font-bold text-white">Véhicule introuvable</h2>
                <Link to="/catalogue" className="mt-4 text-blue-400 hover:underline">Retourner au catalogue</Link>
            </div>
        );
    }

    return (
        <div className="bg-[#121212] min-h-screen text-white pb-16 pt-8 relative">
            <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* COLONNE GAUCHE : Médias & Description */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="bg-[#eef2f7] h-96 rounded-xl relative flex items-center justify-center p-6 overflow-hidden">
                        {activeImage && !imageError ? (
                            <img src={activeImage} alt={car.model} className="w-full h-full object-contain" onError={() => setImageError(true)} />
                        ) : (
                            <div className="text-blue-500/40">
                                <svg className="w-32 h-32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                                    <circle cx="7" cy="17" r="2" />
                                    <path d="M9 17h6" />
                                    <circle cx="17" cy="17" r="2" />
                                </svg>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3">
                        {car.images && car.images.length > 0 ? (
                            car.images.map((img, idx) => {
                                const fullUrl = `http://127.0.0.1:8000/storage/${img.path}`;
                                return (
                                    <button
                                        key={img.id || idx}
                                        onClick={() => { setActiveImage(fullUrl); setImageError(false); }}
                                        className={`w-20 h-16 rounded-lg bg-[#eef2f7] overflow-hidden p-1 border-2 transition ${activeImage === fullUrl ? 'border-blue-500' : 'border-transparent'}`}
                                    >
                                        <ThumbnailImage src={fullUrl} alt={`${car.model} - photo ${idx + 1}`} />
                                    </button>
                                );
                            })
                        ) : (
                            [1, 2, 3, 4].map((i) => <div key={i} className="w-20 h-16 rounded-lg bg-[#eef2f7]/20 border border-gray-800" />)
                        )}
                    </div>

                    <div className="bg-[#1e1e1e] p-6 rounded-xl border border-gray-800">
                        <h3 className="text-lg font-bold mb-4">Description</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            {car.description || "Véhicule en excellent état, entretien régulier chez le concessionnaire. Première main, non accidenté. Disponible immédiatement pour essai."}
                        </p>
                    </div>
                </div>

                {/* COLONNE DROITE : Infos Techniques & Actions */}
                <div className="lg:col-span-5 space-y-6">
                    <div>
                        <span className="inline-flex items-center space-x-1 bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full mb-3">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse mr-1"></span>
                            {car.status || 'Disponible'}
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight">
                            {car.brand} {car.model} — <span className="text-gray-400 font-normal">{car.category || 'Berline'}</span>
                        </h1>
                        <p className="text-blue-400 font-extrabold text-2xl mt-2 tracking-wide">
                            {Number(car.price).toLocaleString('fr-FR')} FCFA
                        </p>
                    </div>

                    {/* Grille des caractéristiques */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-800">
                            <span className="text-[11px] text-gray-500 block uppercase font-bold tracking-wider">Kilométrage</span>
                            <span className="text-sm font-bold mt-0.5 flex items-center gap-1.5"><Gauge className="w-4 h-4 text-gray-500" />{Number(car.mileage).toLocaleString('fr-FR')} km</span>
                        </div>
                        <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-800">
                            <span className="text-[11px] text-gray-500 block uppercase font-bold tracking-wider">Carburant</span>
                            <span className="text-sm font-bold mt-0.5 flex items-center gap-1.5"><Fuel className="w-4 h-4 text-gray-500" />{car.fuel_type}</span>
                        </div>
                        <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-800">
                            <span className="text-[11px] text-gray-500 block uppercase font-bold tracking-wider">Année</span>
                            <span className="text-sm font-bold mt-0.5 flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-500" />{car.year}</span>
                        </div>
                        <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-800">
                            <span className="text-[11px] text-gray-500 block uppercase font-bold tracking-wider">Transmission</span>
                            <span className="text-sm font-bold mt-0.5 flex items-center gap-1.5"><Settings className="w-4 h-4 text-gray-500" />{car.transmission || 'Automatique'}</span>
                        </div>
                        <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-800">
                            <span className="text-[11px] text-gray-500 block uppercase font-bold tracking-wider">Couleur</span>
                            <span className="text-sm font-bold mt-0.5 flex items-center gap-1.5"><Paintbrush className="w-4 h-4 text-gray-500" />{car.color || 'Noir'}</span>
                        </div>
                        <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-800">
                            <span className="text-[11px] text-gray-500 block uppercase font-bold tracking-wider">Portes</span>
                            <span className="text-sm font-bold mt-0.5 flex items-center gap-1.5"><DoorOpen className="w-4 h-4 text-gray-500" />{car.doors || '4 portes'}</span>
                        </div>
                    </div>

                    {/* Boutons d'actions */}
                    <div className="space-y-3 pt-2">
                        <button
                            onClick={() => { setIsModalOpen(true); setIsSubmitted(false); }}
                            className="w-full bg-transparent hover:bg-white/5 border border-gray-600 font-semibold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer text-sm"
                        >
                            <PhoneCall className="h-4 w-4 text-gray-400" />
                            <span>Demander un essai</span>
                        </button>

                        <button
                            onClick={handleSendMessage}
                            className="w-full bg-[#2a2a2a] hover:bg-[#333333] border border-gray-700 font-semibold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer text-sm"
                        >
                            <MessageSquare className="h-4 w-4 text-gray-400" />
                            <span>Envoyer un message</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* BOÎTE DE DIALOGUE (MODAL) : DEMANDE D'ESSAI */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#1e1e1e] border border-gray-800 w-full max-w-md rounded-2xl p-6 relative shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute right-4 top-4 text-gray-500 hover:text-white transition cursor-pointer"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        {!isSubmitted ? (
                            <form onSubmit={handleTestDriveSubmit} className="space-y-4">
                                <div>
                                    <h3 className="text-xl font-bold text-white">Planifier un essai</h3>
                                    <p className="text-xs text-gray-400 mt-1">Pour la {car.brand} {car.model}</p>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Prénom</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="Prénom"
                                                value={testDriveFirstName}
                                                onChange={(e) => setTestDriveFirstName(e.target.value)}
                                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Nom</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="Nom"
                                                value={testDriveLastName}
                                                onChange={(e) => setTestDriveLastName(e.target.value)}
                                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Email</label>
                                        <input
                                            required
                                            type="email"
                                            placeholder="vous@exemple.com"
                                            value={testDriveEmail}
                                            onChange={(e) => setTestDriveEmail(e.target.value)}
                                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Votre Téléphone</label>
                                        <input 
                                            required 
                                            type="tel" 
                                            placeholder="Ex: +229 .." 
                                            value={testDrivePhone}
                                            onChange={(e) => setTestDrivePhone(e.target.value)}
                                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500" 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Date souhaitée</label>
                                        <input 
                                            required 
                                            type="date" 
                                            value={testDriveDate}
                                            onChange={(e) => setTestDriveDate(e.target.value)}
                                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500" 
                                        />
                                    </div>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={submittingTest}
                                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition mt-2 cursor-pointer flex items-center justify-center space-x-2"
                                >
                                    {submittingTest && <Loader2 className="h-4 w-4 animate-spin" />}
                                    <span>{submittingTest ? "Envoi en cours..." : "Confirmer le rendez-vous"}</span>
                                </button>
                            </form>
                        ) : (
                            <div className="text-center py-6 space-y-4">
                                <div className="inline-flex items-center justify-center bg-emerald-950 p-3 rounded-full border border-emerald-800 text-emerald-400">
                                    <CheckCircle2 className="h-10 w-10" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">Demande enregistrée !</h3>
                                    <p className="text-sm text-gray-400 mt-1">Un conseiller de l'équipe DealCarPro va vous recontacter par téléphone pour confirmer l'essai.</p>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="bg-[#2a2a2a] hover:bg-[#333333] border border-gray-700 text-white px-6 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
                                >
                                    Fermer
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
