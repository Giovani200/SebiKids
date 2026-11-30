'use client';

export default function AdminError({ retry }) {
    return (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center">
                <span className="text-red-500 text-2xl mr-3">⚠️</span>
                <div>
                    <h3 className="text-lg font-semibold text-red-800">Impossible de charger les données</h3>
                    <button onClick={() => retry()} className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">
                        Réessayer
                    </button>
                </div>
            </div>
        </div>
    );
}
