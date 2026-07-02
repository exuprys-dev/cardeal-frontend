import { useState, useEffect } from 'react';
import api from '../services/api';
import { PlusCircle, Edit, Trash2, Loader2, Users as UsersIcon, X, Mail, ShieldCheck } from 'lucide-react';

export default function UsersView() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modale de création / édition
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null); // null = création, sinon objet user en édition
    const [formName, setFormName] = useState('');
    const [formEmail, setFormEmail] = useState('');
    const [formPassword, setFormPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        let ignore = false;

        async function loadUsers() {
            setLoading(true);
            try {
                // Réponse de AuthController::index : { success, users: [...] }
                // (clé "users", pas "data", et pas de pagination : User::all())
                const res = await api.get('/users');
                if (ignore) return;
                setUsers(Array.isArray(res.data?.users) ? res.data.users : []);
            } catch (err) {
                if (!ignore) console.error("Erreur lors de la récupération des agents :", err);
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        loadUsers();

        return () => {
            ignore = true;
        };
    }, []);

    const openCreateModal = () => {
        setEditingUser(null);
        setFormName('');
        setFormEmail('');
        setFormPassword('');
        setFormErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormName(user.name || '');
        setFormEmail(user.email || '');
        setFormPassword(''); // Vide par défaut : on ne change le mot de passe que si rempli
        setFormErrors({});
        setIsModalOpen(true);
    };

    const closeModal = () => {
        if (submitting) return;
        setIsModalOpen(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitting(true);
        setFormErrors({});

        if (editingUser) {
            // PUT /users/{id} : name/email/password sont tous optionnels côté validator
            // ("sometimes|required"), donc on n'envoie le mot de passe que s'il a été saisi.
            const payload = { name: formName, email: formEmail };
            if (formPassword) payload.password = formPassword;

            api.put(`/users/${editingUser.id}`, payload)
                .then(res => {
                    const updated = res.data?.user;
                    setUsers(prev => prev.map(u => (u.id === editingUser.id ? { ...u, ...updated } : u)));
                    setIsModalOpen(false);
                })
                .catch(err => {
                    if (err.response?.status === 422) {
                        setFormErrors(err.response.data.errors || {});
                    } else {
                        console.error("Erreur lors de la mise à jour de l'agent :", err);
                        alert("Impossible de mettre à jour cet agent pour le moment.");
                    }
                })
                .finally(() => setSubmitting(false));
        } else {
            // POST /users : role n'est pas paramétrable ici, le compte créé
            // reçoit automatiquement le rôle 'agent' par défaut en base.
            api.post('/users', {
                name: formName,
                email: formEmail,
                password: formPassword
            })
                .then(res => {
                    const created = res.data?.user;
                    if (created) setUsers(prev => [created, ...prev]);
                    setIsModalOpen(false);
                })
                .catch(err => {
                    if (err.response?.status === 422) {
                        setFormErrors(err.response.data.errors || {});
                    } else {
                        console.error("Erreur lors de la création de l'agent :", err);
                        alert("Impossible de créer cet agent pour le moment.");
                    }
                })
                .finally(() => setSubmitting(false));
        }
    };

    const handleDelete = (user) => {
        if (!confirm(`Supprimer définitivement le compte de ${user.name} ?`)) return;

        api.delete(`/users/${user.id}`)
            .then(() => {
                setUsers(prev => prev.filter(u => u.id !== user.id));
            })
            .catch(err => {
                console.error("Erreur lors de la suppression de l'agent :", err);
                // destroy() ne vérifie pas les dépendances (véhicules/ventes rattachés) :
                // une contrainte de clé étrangère en base peut faire échouer la suppression.
                alert("Impossible de supprimer cet agent. Il a peut-être des véhicules ou des ventes encore rattachés à son compte.");
            });
    };

    if (loading) {
        return (
            <div className="text-center py-12 text-gray-500">
                <Loader2 className="animate-spin h-8 w-8 mx-auto text-blue-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-800/40 pb-6">
                <div>
                    <h2 className="text-2xl font-black text-white tracking-tight">Gestion des Agents</h2>
                    <p className="text-xs text-gray-500 mt-1 max-w-xl">
                        Créez des comptes agents, modifiez leurs informations ou révoquez leur accès.
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/10"
                >
                    <PlusCircle className="h-4 w-4" />
                    <span>Ajouter un agent</span>
                </button>
            </div>

            {/* Liste des agents */}
            <div className="bg-[#1e1e1e] rounded-xl border border-gray-800 overflow-hidden">
                {users.length === 0 ? (
                    <div className="py-16 text-center text-gray-500 space-y-2">
                        <UsersIcon className="h-12 w-12 text-gray-600 mx-auto" />
                        <h3 className="text-sm font-bold text-white">Aucun agent enregistré</h3>
                        <p className="text-xs text-gray-400">Ajoutez votre premier agent pour commencer.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#151515] text-xs text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-3">Nom</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Rôle</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {users.map(user => (
                                    <tr key={user.id} className="hover:bg-white/2 transition">
                                        <td className="px-6 py-4 font-semibold text-white">{user.name}</td>
                                        <td className="px-6 py-4 text-gray-400">
                                            <span className="flex items-center gap-1.5">
                                                <Mail className="h-3.5 w-3.5 text-gray-500" /> {user.email}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                                                user.role === 'admin'
                                                    ? 'bg-blue-950/50 border border-blue-900 text-blue-400'
                                                    : 'bg-gray-800/60 border border-gray-700 text-gray-400'
                                            }`}>
                                                <ShieldCheck className="h-3 w-3" /> {user.role || 'agent'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-1.5">
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    className="p-2 bg-[#222] hover:bg-gray-800 rounded-lg text-gray-400 hover:text-blue-400 transition cursor-pointer border border-gray-800"
                                                >
                                                    <Edit className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(user)}
                                                    className="p-2 bg-[#222] hover:bg-red-950/40 rounded-lg text-gray-400 hover:text-red-400 transition cursor-pointer border border-gray-800"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* MODALE CRÉATION / ÉDITION */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#1e1e1e] border border-gray-800 rounded-2xl p-6 max-w-sm w-full space-y-4 relative">
                        <button
                            onClick={closeModal}
                            className="absolute right-4 top-4 text-gray-500 hover:text-white transition cursor-pointer"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div>
                            <h3 className="text-md font-bold text-white">
                                {editingUser ? "Modifier l'agent" : "Ajouter un agent"}
                            </h3>
                            <p className="text-xs text-gray-400 mt-1">
                                {editingUser
                                    ? "Laissez le mot de passe vide pour ne pas le modifier."
                                    : "Le compte créé aura automatiquement le rôle 'agent'."}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nom complet</label>
                                <input
                                    required
                                    type="text"
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                />
                                {formErrors.name && <p className="text-[11px] text-red-400">{formErrors.name[0]}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Email</label>
                                <input
                                    required
                                    type="email"
                                    value={formEmail}
                                    onChange={(e) => setFormEmail(e.target.value)}
                                    className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                />
                                {formErrors.email && <p className="text-[11px] text-red-400">{formErrors.email[0]}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                    Mot de passe {editingUser && <span className="normal-case font-normal text-gray-500">(optionnel)</span>}
                                </label>
                                <input
                                    required={!editingUser}
                                    type="password"
                                    minLength={8}
                                    value={formPassword}
                                    onChange={(e) => setFormPassword(e.target.value)}
                                    placeholder={editingUser ? "••••••••" : "8 caractères minimum"}
                                    className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                />
                                {formErrors.password && <p className="text-[11px] text-red-400">{formErrors.password[0]}</p>}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={closeModal} className="text-xs text-gray-400 hover:text-white px-3 py-2">
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer"
                                >
                                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                    <span>{editingUser ? "Enregistrer" : "Créer l'agent"}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
