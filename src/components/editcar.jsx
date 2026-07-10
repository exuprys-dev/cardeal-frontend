import { useState, useEffect } from 'react';
import api from '../services/api';
import { X, Loader2, Save, UploadCloud } from 'lucide-react';

export default function EditVehicleModal({ isOpen, onClose, onSuccess, vehicle }) {
    const [form, setForm] = useState(null);
    const [newImages, setNewImages] = useState([]); // Array<File> — s'ajoutent aux photos existantes
    const [previews, setPreviews] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    // Réinitialise le formulaire avec les données du véhicule à chaque ouverture
    useEffect(() => {
        if (isOpen && vehicle) {
            // Defer setting state to avoid synchronous setState in effect which can
            // trigger cascading renders (eslint/react-hooks warning).
            // Using a timeout defers the update to the next macrotask.
            setTimeout(() => {
                setForm({
                title: vehicle.title || '',
                brand: vehicle.brand || '',
                model: vehicle.model || '',
                year: vehicle.year || '',
                mileage: vehicle.mileage || '',
                price: vehicle.price || '',
                fuel_type: vehicle.fuel_type || '',
                transmission: vehicle.transmission || '',
                condition: vehicle.condition || '',
                description: vehicle.description || '',
                color: vehicle.color || '',
                engine: vehicle.engine || '',
                doors: vehicle.doors || '',
                status: vehicle.status || 'Disponible'
                });
                setNewImages([]);
                setPreviews([]);
                setErrors({});
            }, 0);
        }
    }, [isOpen, vehicle]);

    if (!isOpen || !form) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleNewImagesChange = (e) => {
        const files = Array.from(e.target.files || []);
        setNewImages(files);
        previews.forEach(url => URL.revokeObjectURL(url));
        setPreviews(files.map(file => URL.createObjectURL(file)));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});

        // VehicleController::update accepte désormais aussi des images en plus des
        // champs texte. Comme les navigateurs ne gèrent pas bien PUT + multipart,
        // on envoie en POST avec le champ _method=PUT (spoofing), reconnu
        // automatiquement par Laravel et routé vers la méthode update().
        const formData = new FormData();
        formData.append('_method', 'PUT');
        Object.entries(form).forEach(([key, value]) => {
            if (value !== '' || key !== 'engine') {
                formData.append(key, value);
            }
        });
        newImages.forEach(file => formData.append('images[]', file));

        api.post(`/vehicles/${vehicle.id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
            .then(res => {
                onSuccess?.(res.data.data);
                previews.forEach(url => URL.revokeObjectURL(url));
                onClose();
            })
            .catch(err => {
                if (err.response?.status === 422) {
                    setErrors(err.response.data.errors || {});
                } else {
                    console.error("Erreur lors de la mise à jour du véhicule :", err);
                    alert("Impossible de mettre à jour ce véhicule pour le moment.");
                }
            })
            .finally(() => setSubmitting(false));
    };

    const fieldError = (name) => errors[name]?.[0];

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#1e1e1e] border border-gray-800 rounded-2xl p-6 max-w-2xl w-full space-y-5 relative max-h-[92vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 text-gray-500 hover:text-white transition cursor-pointer"
                >
                    <X className="h-5 w-5" />
                </button>

                <div>
                    <h3 className="text-lg font-bold text-white">Modifier le véhicule</h3>
                    <p className="text-xs text-gray-400 mt-1">
                        {vehicle.brand} {vehicle.model} — vous pouvez ajouter des photos, mais pas encore en supprimer.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Titre */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nom du véhicule</label>
                        <input
                            required
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                        {fieldError('title') && <p className="text-[11px] text-red-400">{fieldError('title')}</p>}
                    </div>

                    {/* Marque / Modèle */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Marque</label>
                            <input
                                type="text"
                                name="brand"
                                value={form.brand}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Modèle</label>
                            <input
                                type="text"
                                name="model"
                                value={form.model}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Année / Kilométrage / Prix */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Année</label>
                            <input
                                type="number"
                                name="year"
                                min="1900"
                                max="2027"
                                value={form.year}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Kilométrage</label>
                            <input
                                type="number"
                                name="mileage"
                                min="0"
                                value={form.mileage}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Prix (FCFA)</label>
                            <input
                                required
                                type="number"
                                name="price"
                                min="0"
                                value={form.price}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('price') && <p className="text-[11px] text-red-400">{fieldError('price')}</p>}
                        </div>
                    </div>

                    {/* Carburant / Transmission / Condition */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Carburant</label>
                            <select
                                name="fuel_type"
                                value={form.fuel_type}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            >
                                <option value="Essence">Essence</option>
                                <option value="Diesel">Diesel</option>
                                <option value="Électrique">Électrique</option>
                                <option value="Hybride">Hybride</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Transmission</label>
                            <select
                                name="transmission"
                                value={form.transmission}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            >
                                <option value="Manuelle">Manuelle</option>
                                <option value="Automatique">Automatique</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Condition</label>
                            <select
                                name="condition"
                                value={form.condition}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            >
                                <option value="Neuf">Neuf</option>
                                <option value="Occasion">Occasion</option>
                            </select>
                        </div>
                    </div>

                    {/* Couleur / Moteur / Portes */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Couleur</label>
                            <input
                                type="text"
                                name="color"
                                value={form.color}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Moteur <span className="normal-case font-normal text-gray-500">(optionnel)</span>
                            </label>
                            <input
                                type="text"
                                name="engine"
                                value={form.engine}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Portes</label>
                            <input
                                type="number"
                                name="doors"
                                min="2"
                                max="5"
                                value={form.doors}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Statut (le seul champ métier autre que title/price réellement validé) */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Statut</label>
                        <select
                            required
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                        >
                            <option value="Disponible">Disponible</option>
                            <option value="Réservé">Réservé</option>
                            <option value="Vendu">Vendu</option>
                        </select>
                        {fieldError('status') && <p className="text-[11px] text-red-400">{fieldError('status')}</p>}
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Description</label>
                        <textarea
                            name="description"
                            rows={3}
                            value={form.description}
                            onChange={handleChange}
                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
                        />
                    </div>

                    {/* Photos existantes (lecture seule — pas de suppression possible actuellement) */}
                    {vehicle.images && vehicle.images.length > 0 && (
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Photos actuelles <span className="normal-case font-normal text-gray-500">(suppression non disponible pour l'instant)</span>
                            </label>
                            <div className="grid grid-cols-4 gap-2">
                                {vehicle.images.map(img => (
                                    <div key={img.id} className="relative">
                                        <img
                                            src={`http://127.0.0.1:8000/storage/${img.path}`}
                                            alt=""
                                            className="w-full h-16 object-cover rounded-lg border border-gray-800"
                                        />
                                        {img.is_main === 1 && (
                                            <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                                Principale
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Ajout de nouvelles photos */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                            Ajouter des photos <span className="normal-case font-normal text-gray-500">(optionnel)</span>
                        </label>
                        <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-700 rounded-xl p-5 cursor-pointer hover:border-blue-500 hover:bg-white/2 transition">
                            <UploadCloud className="h-5 w-5 text-gray-500" />
                            <span className="text-xs text-gray-400">Cliquez pour ajouter des images (JPG, PNG, WEBP — 2 Mo max chacune)</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                multiple
                                onChange={handleNewImagesChange}
                                className="hidden"
                            />
                        </label>
                        {fieldError('images') && <p className="text-[11px] text-red-400">{fieldError('images')}</p>}

                        {previews.length > 0 && (
                            <div className="grid grid-cols-4 gap-2 pt-2">
                                {previews.map(url => (
                                    <img key={url} src={url} alt="Aperçu" className="w-full h-16 object-cover rounded-lg border border-gray-800" />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="text-xs text-gray-400 hover:text-white px-3 py-2">
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer"
                        >
                            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                            <span>{submitting ? "Enregistrement..." : "Enregistrer les modifications"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
