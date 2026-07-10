import { useState } from 'react';
import api from '../services/api';
import { X, Loader2, UploadCloud, ImagePlus } from 'lucide-react';

const emptyForm = {
    title: '',
    brand: '',
    model: '',
    year: '',
    mileage: '',
    price: '',
    fuel_type: '',
    transmission: '',
    condition: '',
    description: '',
    color: '',
    engine: '',
    doors: ''
};

export default function AddVehicleModal({ isOpen, onClose, onSuccess }) {
    const [form, setForm] = useState(emptyForm);
    const [images, setImages] = useState([]); // Array<File>
    const [previews, setPreviews] = useState([]); // Array<string> (object URLs)
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleImagesChange = (e) => {
        const files = Array.from(e.target.files || []);
        setImages(files);
        // Libère les anciens object URLs avant d'en générer de nouveaux
        previews.forEach(url => URL.revokeObjectURL(url));
        setPreviews(files.map(file => URL.createObjectURL(file)));
    };

    const resetAndClose = () => {
        if (submitting) return;
        previews.forEach(url => URL.revokeObjectURL(url));
        setForm(emptyForm);
        setImages([]);
        setPreviews([]);
        setErrors({});
        onClose();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (images.length === 0) {
            setErrors({ images: ['Au moins une image est requise.'] });
            return;
        }

        setSubmitting(true);
        setErrors({});

        // multipart/form-data requis car VehicleController::store attend un
        // tableau de fichiers ('images' => 'required|array', 'images.*' => image).
        // La première image du tableau devient automatiquement l'image principale
        // côté serveur (index === 0).
        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            // 'engine' est nullable : on n'envoie pas une chaîne vide inutilement
            if (value !== '' || key !== 'engine') {
                formData.append(key, value);
            }
        });
        images.forEach(file => formData.append('images[]', file));

        api.post('/vehicles', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
            .then(res => {
                onSuccess?.(res.data.data);
                resetAndClose();
            })
            .catch(err => {
                if (err.response?.status === 422) {
                    setErrors(err.response.data.errors || {});
                } else {
                    console.error("Erreur lors de la création du véhicule :", err);
                    alert("Impossible d'ajouter ce véhicule pour le moment.");
                }
            })
            .finally(() => setSubmitting(false));
    };

    const fieldError = (name) => errors[name]?.[0];

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#1e1e1e] border border-gray-800 rounded-2xl p-6 max-w-2xl w-full space-y-5 relative max-h-[92vh] overflow-y-auto">
                <button
                    onClick={resetAndClose}
                    className="absolute right-4 top-4 text-gray-500 hover:text-white transition cursor-pointer"
                >
                    <X className="h-5 w-5" />
                </button>

                <div>
                    <h3 className="text-lg font-bold text-white">Ajouter un véhicule</h3>
                    <p className="text-xs text-gray-400 mt-1">Renseignez les caractéristiques et ajoutez au moins une photo.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Titre */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Titre de l'annonce</label>
                        <input
                            required
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Ex: Toyota Corolla Luxe"
                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                        {fieldError('title') && <p className="text-[11px] text-red-400">{fieldError('title')}</p>}
                    </div>

                    {/* Marque / Modèle */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Marque</label>
                            <input
                                required
                                type="text"
                                name="brand"
                                value={form.brand}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('brand') && <p className="text-[11px] text-red-400">{fieldError('brand')}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Modèle</label>
                            <input
                                required
                                type="text"
                                name="model"
                                value={form.model}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('model') && <p className="text-[11px] text-red-400">{fieldError('model')}</p>}
                        </div>
                    </div>

                    {/* Année / Kilométrage / Prix */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Année</label>
                            <input
                                required
                                type="number"
                                name="year"
                                min="1900"
                                max="2027"
                                value={form.year}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('year') && <p className="text-[11px] text-red-400">{fieldError('year')}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Kilométrage</label>
                            <input
                                required
                                type="number"
                                name="mileage"
                                min="0"
                                value={form.mileage}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('mileage') && <p className="text-[11px] text-red-400">{fieldError('mileage')}</p>}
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
                                required
                                name="fuel_type"
                                value={form.fuel_type}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Choisir...</option>
                                <option value="Essence">Essence</option>
                                <option value="Diesel">Diesel</option>
                                <option value="Électrique">Électrique</option>
                                <option value="Hybride">Hybride</option>
                            </select>
                            {fieldError('fuel_type') && <p className="text-[11px] text-red-400">{fieldError('fuel_type')}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Transmission</label>
                            <select
                                required
                                name="transmission"
                                value={form.transmission}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Choisir...</option>
                                <option value="Manuelle">Manuelle</option>
                                <option value="Automatique">Automatique</option>
                            </select>
                            {fieldError('transmission') && <p className="text-[11px] text-red-400">{fieldError('transmission')}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Condition</label>
                            <select
                                required
                                name="condition"
                                value={form.condition}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Choisir...</option>
                                <option value="Neuf">Neuf</option>
                                <option value="Occasion">Occasion</option>
                            </select>
                            {fieldError('condition') && <p className="text-[11px] text-red-400">{fieldError('condition')}</p>}
                        </div>
                    </div>

                    {/* Couleur / Moteur / Portes */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Couleur</label>
                            <input
                                required
                                type="text"
                                name="color"
                                value={form.color}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('color') && <p className="text-[11px] text-red-400">{fieldError('color')}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Moteur <span className="normal-case font-normal text-gray-500">(optionnel)</span>
                            </label>
                            <input
                                type="text"
                                name="engine"
                                placeholder="Ex: 2.0L"
                                value={form.engine}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('engine') && <p className="text-[11px] text-red-400">{fieldError('engine')}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Portes</label>
                            <input
                                required
                                type="number"
                                name="doors"
                                min="2"
                                max="5"
                                value={form.doors}
                                onChange={handleChange}
                                className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            {fieldError('doors') && <p className="text-[11px] text-red-400">{fieldError('doors')}</p>}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Description</label>
                        <textarea
                            required
                            name="description"
                            rows={3}
                            value={form.description}
                            onChange={handleChange}
                            className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
                        />
                        {fieldError('description') && <p className="text-[11px] text-red-400">{fieldError('description')}</p>}
                    </div>

                    {/* Upload d'images */}
                    <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                            Photos <span className="normal-case font-normal text-gray-500">(la première devient l'image principale)</span>
                        </label>
                        <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-700 rounded-xl p-6 cursor-pointer hover:border-blue-500 hover:bg-white/2 transition">
                            <UploadCloud className="h-6 w-6 text-gray-500" />
                            <span className="text-xs text-gray-400">Cliquez pour choisir des images (JPG, PNG, WEBP — 2 Mo max chacune)</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                multiple
                                onChange={handleImagesChange}
                                className="hidden"
                            />
                        </label>
                        {fieldError('images') && <p className="text-[11px] text-red-400">{fieldError('images')}</p>}

                        {previews.length > 0 && (
                            <div className="grid grid-cols-4 gap-2 pt-2">
                                {previews.map((url, idx) => (
                                    <div key={url} className="relative">
                                        <img src={url} alt={`Aperçu ${idx + 1}`} className="w-full h-16 object-cover rounded-lg border border-gray-800" />
                                        {idx === 0 && (
                                            <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                                Principale
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={resetAndClose} className="text-xs text-gray-400 hover:text-white px-3 py-2">
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer"
                        >
                            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                            <span>{submitting ? "Ajout en cours..." : "Ajouter le véhicule"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
