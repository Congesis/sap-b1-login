import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { endpointValidationConfigs } from './readValidationConfig';

const topOptions = [10, 50, 100, 500];

function updateQueryParam(path, key, value) {
  const source = String(path || '').trim();
  if (!source) return '';

  const [basePath, queryString = ''] = source.split('?');
  const params = new URLSearchParams(queryString);
  if (value === null || value === undefined || value === '') {
    params.delete(key);
  } else {
    params.set(key, String(value));
  }
  const nextQuery = params.toString();
  return nextQuery ? `${basePath}?${nextQuery}` : basePath;
}

export default function ReadValidation() {
  const [customPaths, setCustomPaths] = useState(() =>
    Object.fromEntries(
      endpointValidationConfigs.map((config) => [config.key, config.collectionPath || config.path || ''])
    )
  );

  const totalValidations = useMemo(() => endpointValidationConfigs.length, []);

  const handlePathChange = (key, value) => {
    setCustomPaths((current) => ({ ...current, [key]: value }));
  };

  const restoreDefaultPath = (config) => {
    setCustomPaths((current) => ({
      ...current,
      [config.key]: config.collectionPath || config.path || '',
    }));
  };

  const applyTopPreset = (config, topValue) => {
    if ((config.method || 'get').toLowerCase() !== 'get') return;
    setCustomPaths((current) => ({
      ...current,
      [config.key]: updateQueryParam(current[config.key] || config.collectionPath || config.path || '', '$top', topValue),
    }));
  };

  const removeSelectPreset = (config) => {
    if ((config.method || 'get').toLowerCase() !== 'get') return;
    setCustomPaths((current) => ({
      ...current,
      [config.key]: updateQueryParam(current[config.key] || config.collectionPath || config.path || '', '$select', null),
    }));
  };

  const removeTopPreset = (config) => {
    if ((config.method || 'get').toLowerCase() !== 'get') return;
    setCustomPaths((current) => ({
      ...current,
      [config.key]: updateQueryParam(current[config.key] || config.collectionPath || config.path || '', '$top', null),
    }));
  };

  const applyCustomPreset = (config, presetPath) => {
    setCustomPaths((current) => ({
      ...current,
      [config.key]: presetPath,
    }));
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Validação de Leitura dos Novos Endpoints</h1>
          <p className="text-sm text-gray-600">
            Escolha um endpoint para abrir uma tela dedicada com a leitura principal e, quando existir, a leitura individual.
          </p>
        </div>
      </div>

      <div className="bg-white border rounded p-4 mb-6">
        <div className="text-sm text-gray-500 mb-1">Total de validações disponíveis</div>
        <div className="text-2xl font-semibold">{totalValidations}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {endpointValidationConfigs.map((config) => (
          <div key={config.key} className="bg-white border rounded p-4">
            <div className="mb-3">
              <h2 className="text-lg font-semibold">{config.title}</h2>
              <p className="text-sm text-gray-600">{config.description}</p>
            </div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="text-xs text-gray-500">Chamada principal editavel</div>
              <button
                type="button"
                className="text-sm px-3 py-1 border rounded hover:bg-gray-50"
                onClick={() => restoreDefaultPath(config)}
              >
                Restaurar padrao
              </button>
            </div>
            <div className="text-xs text-gray-500 mb-2">
              Ajuste o endpoint para ampliar volume de leitura antes de abrir a validacao.
            </div>
            {(config.method || 'get').toLowerCase() === 'get' && (
              <div className="flex flex-wrap gap-2 mb-3">
                {Array.isArray(config.customPresets) && config.customPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="text-xs px-3 py-1 border rounded bg-blue-50 hover:bg-blue-100"
                    onClick={() => applyCustomPreset(config, preset.path)}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
                  onClick={() => removeSelectPreset(config)}
                >
                  Todos os campos
                </button>
                <button
                  type="button"
                  className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
                  onClick={() => removeTopPreset(config)}
                >
                  Sem limite
                </button>
                {topOptions.map((topValue) => (
                  <button
                    key={topValue}
                    type="button"
                    className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
                    onClick={() => applyTopPreset(config, topValue)}
                  >
                    $top={topValue}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-start gap-2 mb-3">
              <div className="font-mono text-xs pt-3 whitespace-nowrap">{(config.method || 'get').toUpperCase()} /b1s/v1/</div>
              <textarea
                className="w-full min-h-[88px] font-mono text-xs border rounded p-3"
                value={customPaths[config.key] || ''}
                onChange={(e) => handlePathChange(config.key, e.target.value)}
                spellCheck={false}
                placeholder="Informe o endpoint principal da leitura"
              />
            </div>
            <Link
              to={`/validation/read-endpoints/${config.key}?path=${encodeURIComponent(customPaths[config.key] || '')}`}
              className="inline-flex px-4 py-2 border rounded hover:bg-gray-50"
            >
              Abrir validação
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
