import { ShieldCheck, Award, Users, Car, Target } from 'lucide-react';

export default function Apropos() {
    return (
        <div className="bg-[#121212] min-h-screen text-white pb-16 pt-8">
            <div className="max-w-6xl mx-auto px-6 space-y-16">
                
                {/* 1. EN-TÊTE HERO */}
                <div className="text-center max-w-2xl mx-auto space-y-3">
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Propulser votre expérience <span className="text-blue-500">automobile</span>
                    </h1>
                    <p className="text-gray-400 text-sm leading-relaxed">
                        Découvrez l'histoire de DealCarPro, votre partenaire de confiance pour l'achat, la vente et l'essai de véhicules d'exception.
                    </p>
                </div>

                {/* 2. HISTOIRE & VISUEL (Grille asymétrique) */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-[#1e1e1e] rounded-2xl border border-gray-800 p-8 shadow-2xl">
                    <div className="md:col-span-7 space-y-4">
                        <div className="flex items-center space-x-2 text-blue-500 text-xs font-bold uppercase tracking-wider">
                            <Target className="h-4 w-4" />
                            <span>Notre Mission</span>
                        </div>
                        <h2 className="text-xl font-bold text-white">
                            Redéfinir les standards de la vente automobile
                        </h2>
                        <p className="text-gray-400 text-sm leading-relaxed text-left">
                            Fondé avec la volonté de simplifier et de sécuriser l'acquisition de véhicules, DealCarPro combine expertise technique et transparence absolue. Nous sélectionnons rigoureusement chaque berline, SUV et citadine pour vous offrir une sérénité totale sur la route.
                        </p>
                        <p className="text-gray-400 text-sm leading-relaxed text-left">
                            Plus qu'un simple catalogue, nous offrons un accompagnement sur-mesure : de la découverte en ligne à la planification d'un essai réel sur route en quelques clics.
                        </p>
                    </div>
                    
                    {/* Conteneur d'image / Visuel esthétique */}
                    <div className="md:col-span-5 bg-[#161616] h-64 rounded-xl border border-gray-800 flex flex-col items-center justify-center p-6 text-center space-y-2 text-gray-500">
                        <Car className="h-12 w-12 text-blue-500/30" />
                        <span className="text-xs font-semibold text-gray-400">Showroom DealCarPro</span>
                        <span className="text-[11px] text-gray-600">Une sélection de confiance inspectée par nos techniciens</span>
                    </div>
                </div>

                {/* 3. LES VALEURS (3 Colonnes) */}
                <div className="space-y-6">
                    <div className="text-center">
                        <h3 className="text-lg font-bold">Nos piliers fondamentaux</h3>
                        <p className="text-gray-500 text-xs mt-1">Pourquoi faire confiance à DealCarPro pour votre prochain véhicule ?</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {/* Valeur 1 */}
                        <div className="bg-[#1e1e1e] p-5 rounded-xl border border-gray-800 hover:border-gray-700 transition space-y-3">
                            <div className="h-9 w-9 rounded-lg bg-blue-950/50 flex items-center justify-center text-blue-500 border border-blue-900/30">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <h4 className="text-sm font-bold">Transparence Totale</h4>
                            <p className="text-gray-400 text-xs leading-relaxed">
                                Aucun frais caché, aucun kilométrage faussé. L'historique technique de chaque automobile est disponible sur simple demande.
                            </p>
                        </div>

                        {/* Valeur 2 */}
                        <div className="bg-[#1e1e1e] p-5 rounded-xl border border-gray-800 hover:border-gray-700 transition space-y-3">
                            <div className="h-9 w-9 rounded-lg bg-emerald-950/50 flex items-center justify-center text-emerald-400 border border-emerald-900/30">
                                <Award className="h-5 w-5" />
                            </div>
                            <h4 className="text-sm font-bold">Qualité Certifiée</h4>
                            <p className="text-gray-400 text-xs leading-relaxed">
                                Tous nos véhicules passent par un diagnostic approfondi et une vérification complète de maintenance avant d'être ajoutés au catalogue.
                            </p>
                        </div>

                        {/* Valeur 3 */}
                        <div className="bg-[#1e1e1e] p-5 rounded-xl border border-gray-800 hover:border-gray-700 transition space-y-3">
                            <div className="h-9 w-9 rounded-lg bg-purple-950/50 flex items-center justify-center text-purple-400 border border-purple-900/30">
                                <Users className="h-5 w-5" />
                            </div>
                            <h4 className="text-sm font-bold">Service de Proximité</h4>
                            <p className="text-gray-400 text-xs leading-relaxed">
                                Une équipe réactive pour planifier vos essais physiques et valider vos demandes de prise de contact dans les plus brefs délais.
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}