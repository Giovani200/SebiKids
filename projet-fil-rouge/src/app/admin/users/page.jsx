'use client';

import { useState, useEffect } from 'react';
import UserTable from '@/app/components/admin/UserTable';

export default function UsersManagement() {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/admin/users');
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message);
            }
            setUsers(data);
        } catch (error) {
            setError(error.message || 'Erreur de chargement des utilisateurs');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (userId) => {
        if (!confirm('Supprimer ce compte et toutes ses données (scores, récompenses) ? Cette action est définitive.')) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
            const { message } = await response.json();
            if (!response.ok) {
                throw new Error(message);
            }
            fetchUsers();
        } catch (error) {
            alert(`Erreur : ${error.message || 'suppression impossible'}`);
        }
    };

    if (isLoading && users.length === 0) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin h-8 w-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
                    <p className="mt-4 text-gray-600">Chargement des utilisateurs...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="text-center p-8 bg-white rounded-lg shadow-md">
                    <div className="text-red-500 text-5xl mb-4">⚠️</div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Erreur</h1>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={() => fetchUsers()}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                    >
                        Réessayer
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Gestion des utilisateurs</h1>
            <UserTable users={users} onDelete={handleDelete} isLoading={isLoading} />
        </div>
    );
}
