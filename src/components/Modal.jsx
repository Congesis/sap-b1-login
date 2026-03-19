import React from 'react';

export default function Modal({ title, open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded shadow-xl w-full max-w-3xl">
        <div className="flex items-center justify-between px-4 py-2 border-b">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-gray-600 hover:text-black">✕</button>
        </div>
        <div className="p-4 max-h-[70vh] overflow-auto">{children}</div>
        <div className="px-4 py-2 border-t text-right">
          <button onClick={onClose} className="px-3 py-1 rounded border">Fechar</button>
        </div>
      </div>
    </div>
  );
}