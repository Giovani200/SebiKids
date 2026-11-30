'use client';

import { useTransition } from 'react';
import { deleteUserAction } from '@/features/admin/actions';

export default function DeleteUserButton({ userId }) {
  const [isDeleting, startTransition] = useTransition();

  const handleDelete = () => {
    if (!confirm('Supprimer ce compte et toutes ses données (scores, récompenses) ? Cette action est définitive.')) {
      return;
    }
    startTransition(async () => {
      const { error } = await deleteUserAction(userId);
      if (error) alert(`Erreur : ${error}`);
    });
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-red-600 hover:text-red-900 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isDeleting ? 'Suppression…' : 'Supprimer'}
    </button>
  );
}
