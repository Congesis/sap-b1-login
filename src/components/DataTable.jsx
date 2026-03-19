import React, { useMemo, useState } from 'react';

// Reusable table component with simple text filter and select examples
export default function DataTable({ title, data }) {
  const [query, setQuery] = useState('');
  const [singleSelect, setSingleSelect] = useState('');
  const [multiSelect, setMultiSelect] = useState([]);

  const columns = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return [];
    const keys = Object.keys(data[0] || {});
    return keys.slice(0, 8); // limit to first 8 columns to keep readable
  }, [data]);

  const filtered = useMemo(() => {
    if (!query) return data || [];
    const q = query.toLowerCase();
    return (data || []).filter((row) =>
      columns.some((key) => String(row[key] ?? '').toLowerCase().includes(q))
    );
  }, [data, query, columns]);

  // Options from data rows: choose first string-like field as label
  const options = useMemo(() => {
    const labelKey = columns.find((k) => typeof (data?.[0]?.[k]) === 'string') || columns[0];
    return (data || []).slice(0, 100).map((row, idx) => ({
      value: row[labelKey] ?? idx,
      label: String(row[labelKey] ?? row[columns[0]] ?? idx),
    }));
  }, [data, columns]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <div className="flex gap-4 items-end mb-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Filtro de busca</label>
          <input
            type="text"
            className="w-full border rounded px-3 py-2"
            placeholder="Digite para filtrar..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="min-w-[220px]">
          <label className="block text-sm font-medium mb-1">Select (single)</label>
          <select
            className="w-full border rounded px-2 py-2"
            value={singleSelect}
            onChange={(e) => setSingleSelect(e.target.value)}
          >
            <option value="">— selecione —</option>
            {options.map((opt) => (
              <option key={`s-${opt.value}`} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className="min-w-[240px]">
          <label className="block text-sm font-medium mb-1">Multiselect</label>
          <select
            multiple
            className="w-full border rounded px-2 py-2 h-[120px]"
            value={multiSelect}
            onChange={(e) => {
              const values = Array.from(e.target.selectedOptions).map((o) => o.value);
              setMultiSelect(values);
            }}
          >
            {options.map((opt) => (
              <option key={`m-${opt.value}`} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((c) => (
                <th key={c} className="text-left px-3 py-2 font-medium border-b">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, idx) => (
              <tr key={idx} className="odd:bg-white even:bg-gray-50">
                {columns.map((c) => (
                  <td key={`${idx}-${c}`} className="px-3 py-2 border-b">
                    {String(row[c] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-gray-500">Nenhum dado encontrado</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}