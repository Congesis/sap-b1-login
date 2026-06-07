import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getEndpointValidationConfig } from './readValidationConfig';

const topOptions = [10, 50, 100, 500];

function normalizeRows(payload) {
  const value = payload?.value ?? payload?.Value ?? payload;
  if (Array.isArray(value)) return value;
  if (Array.isArray(payload?.odata?.value)) return payload.odata.value;
  if (value && typeof value === 'object') return [value];
  return [];
}

function quoteEntityId(value, type) {
  if (value === null || value === undefined || value === '') return null;
  if (type === 'number') return String(Number(value));
  return `'${String(value).replace(/'/g, "''")}'`;
}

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

function hasQueryParam(path, key) {
  const source = String(path || '').trim();
  if (!source.includes('?')) return false;
  const [, queryString = ''] = source.split('?');
  const params = new URLSearchParams(queryString);
  return params.has(key);
}

function parseCsvParam(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function mergeCsvParams(primaryValue, fallbackValue) {
  const merged = Array.from(new Set([
    ...parseCsvParam(primaryValue),
    ...parseCsvParam(fallbackValue),
  ]));
  return merged.join(',');
}

function getSelectedFields(path, fallbackSelect) {
  const source = String(path || '').trim();
  const defaultFields = parseCsvParam(fallbackSelect);

  if (!source.includes('?')) return defaultFields;

  const [, queryString = ''] = source.split('?');
  const params = new URLSearchParams(queryString);
  const selected = String(params.get('$select') || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return selected.length ? selected : defaultFields;
}

function materializeSelectedFields(payload, selectedFields) {
  if (!Array.isArray(selectedFields) || !selectedFields.length) return payload;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload;

  const next = { ...payload };
  selectedFields.forEach((field) => {
    if (!(field in next)) {
      next[field] = null;
    }
  });
  return next;
}

function materializeRows(rows, selectedFields) {
  if (!Array.isArray(rows) || !rows.length) return rows;
  return rows.map((row) => materializeSelectedFields(row, selectedFields));
}

function pickSelectedFields(payload, selectedFields) {
  if (!Array.isArray(selectedFields) || !selectedFields.length) return payload;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload;

  return selectedFields.reduce((acc, field) => {
    acc[field] = field in payload ? payload[field] : null;
    return acc;
  }, {});
}

function materializeExpandedFields(payload, expandFieldMap) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload;
  if (!expandFieldMap || typeof expandFieldMap !== 'object') return payload;

  const next = { ...payload };
  Object.entries(expandFieldMap).forEach(([fieldName, selectedFields]) => {
    const value = next[fieldName];
    if (Array.isArray(value)) {
      next[fieldName] = value.map((item) => materializeSelectedFields(item, selectedFields));
      return;
    }
    if (value && typeof value === 'object') {
      next[fieldName] = materializeSelectedFields(value, selectedFields);
      return;
    }
    next[fieldName] = [];
  });
  return next;
}

function pickExpandedFields(payload, expandFieldMap) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return payload;
  if (!expandFieldMap || typeof expandFieldMap !== 'object') return payload;

  const next = { ...payload };
  Object.entries(expandFieldMap).forEach(([fieldName, selectedFields]) => {
    const value = next[fieldName];
    if (Array.isArray(value)) {
      next[fieldName] = value.map((item) => pickSelectedFields(item, selectedFields));
      return;
    }
    if (value && typeof value === 'object') {
      next[fieldName] = pickSelectedFields(value, selectedFields);
      return;
    }
    next[fieldName] = [];
  });
  return next;
}

function formatPayloadForPreview(payload, selectedFields, expandFieldMap, onlyConfiguredFields) {
  const materializedPayload = materializeExpandedFields(
    materializeSelectedFields(payload, selectedFields),
    expandFieldMap
  );

  if (!onlyConfiguredFields) {
    return materializedPayload;
  }

  const pickedPayload = pickSelectedFields(materializedPayload, selectedFields);
  const pickedExpandedFields = pickExpandedFields(materializedPayload, expandFieldMap);

  return {
    ...pickedPayload,
    ...Object.fromEntries(
      Object.keys(expandFieldMap || {}).map((fieldName) => [fieldName, pickedExpandedFields[fieldName]])
    ),
  };
}

function buildEntityQueryFromCollectionPath(path, fallbackSelect, fallbackExpand) {
  const source = String(path || '').trim();
  if (!source.includes('?')) {
    const entityParams = new URLSearchParams();
    if (fallbackSelect) entityParams.set('$select', fallbackSelect);
    if (fallbackExpand) entityParams.set('$expand', fallbackExpand);
    const nextQuery = entityParams.toString();
    return nextQuery ? `?${nextQuery}` : '';
  }

  const [, queryString = ''] = source.split('?');
  const params = new URLSearchParams(queryString);
  const entityParams = new URLSearchParams();
  const mergedSelect = mergeCsvParams(params.get('$select') || '', fallbackSelect);

  if (mergedSelect) {
    entityParams.set('$select', mergedSelect);
  }

  if (params.has('$expand')) {
    entityParams.set('$expand', params.get('$expand') || '');
  } else if (fallbackExpand) {
    entityParams.set('$expand', fallbackExpand);
  }

  const nextQuery = entityParams.toString();
  return nextQuery ? `?${nextQuery}` : '';
}

async function fetchEntityPreview({
  apiBase,
  config,
  collectionPath,
  row,
}) {
  const quotedId = quoteEntityId(row?.[config.idField], config.idType);
  if (!quotedId) {
    return { preview: row, path: '', status: null, fallbackUsed: false };
  }

  const shouldSelectFields = hasQueryParam(collectionPath, '$select');
  const entityQuery = shouldSelectFields || hasQueryParam(collectionPath, '$expand') || config.entityExpand
    ? buildEntityQueryFromCollectionPath(collectionPath, config.entitySelect, config.entityExpand)
    : '';
  const entityPath = `${config.entitySet}(${quotedId})${entityQuery}`;
  const fallbackEntityPath = `${config.entitySet}(${quotedId})`;

  try {
    const entityRes = await axios.get(`${apiBase}/${entityPath}`, {
      headers: { Accept: 'application/json' },
      withCredentials: true,
    });
    const entitySelectedFields = getSelectedFields(entityPath, config.entitySelect);
    const entityRows = normalizeRows(entityRes.data);
    return {
      preview: formatPayloadForPreview(
        entityRows[0] || entityRes.data || row || null,
        entitySelectedFields,
        config.entityExpandFields,
        config.onlyConfiguredFields
      ),
      path: entityPath,
      status: entityRes.status,
      fallbackUsed: false,
    };
  } catch (entityError) {
    const shouldFallbackToEntity = Boolean(entityQuery) && entityError?.response?.status === 400;
    if (!shouldFallbackToEntity) {
      throw entityError;
    }

    const entityRes = await axios.get(`${apiBase}/${fallbackEntityPath}`, {
      headers: { Accept: 'application/json' },
      withCredentials: true,
    });
    const entitySelectedFields = getSelectedFields(entityPath, config.entitySelect);
    const entityRows = normalizeRows(entityRes.data);
    return {
      preview: formatPayloadForPreview(
        entityRows[0] || entityRes.data || row || null,
        entitySelectedFields,
        config.entityExpandFields,
        config.onlyConfiguredFields
      ),
      path: fallbackEntityPath,
      status: entityRes.status,
      fallbackUsed: true,
    };
  }
}

export default function EndpointReadValidation() {
  const { endpointKey } = useParams();
  const location = useLocation();
  const apiBase = useMemo(() => `${window.location.origin}/b1s/v1`, []);
  const config = useMemo(() => getEndpointValidationConfig(endpointKey), [endpointKey]);
  const prefilledPath = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('path') || '';
  }, [location.search]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [mainPath, setMainPath] = useState('');

  useEffect(() => {
    setMainPath(prefilledPath || config?.collectionPath || config?.path || '');
    setResult(null);
  }, [config, prefilledPath]);

  const runValidation = useCallback(async () => {
    if (!config) return;

    setLoading(true);
    const baseResult = {
      title: config.title,
      method: (config.method || 'get').toUpperCase(),
      collectionPath: String(mainPath || config.collectionPath || config.path || '').trim(),
      collectionStatus: null,
      collectionCount: 0,
      collectionPreview: [],
      collectionError: '',
      entityPath: '',
      entityStatus: null,
      entityPreview: null,
      entityError: '',
      entityFallbackUsed: false,
    };

    if (!baseResult.collectionPath) {
      baseResult.collectionError = 'Informe um endpoint principal valido antes de executar a leitura.';
      setResult(baseResult);
      setLoading(false);
      return;
    }

    try {
      if ((config.method || 'get').toLowerCase() === 'post') {
        const res = await axios.post(`${apiBase}/${baseResult.collectionPath}`, config.body || {}, {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        });

        const rows = normalizeRows(res.data);
        baseResult.collectionStatus = res.status;
        baseResult.collectionPreview = rows;
        baseResult.collectionCount = rows.length;
      } else {
        const collectionRes = await axios.get(`${apiBase}/${baseResult.collectionPath}`, {
          headers: { Accept: 'application/json' },
          withCredentials: true,
        });

        const collectionSelectedFields = getSelectedFields(baseResult.collectionPath, config.entitySelect);
        const collectionRows = materializeRows(normalizeRows(collectionRes.data), collectionSelectedFields);
        baseResult.collectionStatus = collectionRes.status;
        baseResult.collectionCount = collectionRows.length;
        baseResult.collectionPreview = collectionRows;

        if (config.hydrateCollectionWithEntities && collectionRows.length) {
          const hydratedRows = await Promise.all(
            collectionRows.map(async (row) => {
              try {
                const hydrated = await fetchEntityPreview({
                  apiBase,
                  config,
                  collectionPath: baseResult.collectionPath,
                  row,
                });
                return hydrated.preview;
              } catch {
                return formatPayloadForPreview(
                  row,
                  parseCsvParam(config.entitySelect),
                  config.entityExpandFields,
                  config.onlyConfiguredFields
                );
              }
            })
          );
          baseResult.collectionPreview = hydratedRows;
        }

        const firstId = collectionRows[0]?.[config.idField];
        const quotedId = quoteEntityId(firstId, config.idType);

        if (quotedId) {
          try {
            const entityResult = await fetchEntityPreview({
              apiBase,
              config,
              collectionPath: baseResult.collectionPath,
              row: collectionRows[0],
            });
            baseResult.entityPath = entityResult.path;
            baseResult.entityStatus = entityResult.status;
            baseResult.entityPreview = entityResult.preview;
            baseResult.entityFallbackUsed = entityResult.fallbackUsed;
          } catch (entityError) {
            baseResult.entityError = `Erro ao carregar entidade: ${entityError?.response?.status || ''} ${entityError?.message || ''}`.trim();
          }
        } else {
          baseResult.entityError = 'Nenhum identificador encontrado na listagem para validar a leitura individual.';
        }
      }
    } catch (requestError) {
      baseResult.collectionError = `Erro ao carregar leitura: ${requestError?.response?.status || ''} ${requestError?.message || ''}`.trim();
    } finally {
      setResult(baseResult);
      setLoading(false);
    }
  }, [apiBase, config, mainPath]);

  useEffect(() => {
    runValidation();
  }, [runValidation]);

  if (!config) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white border rounded p-6">
          <h1 className="text-2xl font-semibold mb-2">Endpoint não encontrado</h1>
          <p className="text-gray-600 mb-4">A validação solicitada não está cadastrada.</p>
          <Link to="/validation/read-endpoints" className="inline-flex px-4 py-2 border rounded hover:bg-gray-50">
            Voltar para a lista
          </Link>
        </div>
      </div>
    );
  }

  const hasCollectionError = Boolean(result?.collectionError);
  const hasEntityError = Boolean(result?.entityError);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <Link to="/validation/read-endpoints" className="text-sm text-blue-700 hover:underline">
            Voltar para a lista de validações
          </Link>
          <h1 className="text-2xl font-semibold mt-2">{config.title}</h1>
          <p className="text-sm text-gray-600">{config.description}</p>
        </div>
        <button
          className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-60"
          onClick={runValidation}
          disabled={loading}
        >
          {loading ? 'Validando...' : 'Executar novamente'}
        </button>
      </div>

      <div className="bg-white border rounded p-4 mb-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="text-sm text-gray-500">Chamada principal</div>
          <button
            type="button"
            className="text-sm px-3 py-1 border rounded hover:bg-gray-50"
            onClick={() => setMainPath(config.collectionPath || config.path || '')}
            disabled={loading}
          >
            Restaurar padrao
          </button>
        </div>
        <div className="text-xs text-gray-500 mb-2">
          Edite o endpoint abaixo para ajustar `$top`, `$select`, `$filter` e visualizar maior volume de dados.
        </div>
        {(config.method || 'get').toLowerCase() === 'get' && (
          <div className="flex flex-wrap gap-2 mb-3">
            {Array.isArray(config.customPresets) && config.customPresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="text-xs px-3 py-1 border rounded bg-blue-50 hover:bg-blue-100"
                onClick={() => setMainPath(preset.path)}
                disabled={loading}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
              onClick={() => setMainPath((current) => updateQueryParam(current || config.collectionPath || config.path || '', '$select', null))}
              disabled={loading}
            >
              Todos os campos
            </button>
            <button
              type="button"
              className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
              onClick={() => setMainPath((current) => updateQueryParam(current || config.collectionPath || config.path || '', '$top', null))}
              disabled={loading}
            >
              Sem limite
            </button>
            {topOptions.map((topValue) => (
              <button
                key={topValue}
                type="button"
                className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
                onClick={() => setMainPath((current) => updateQueryParam(current || config.collectionPath || config.path || '', '$top', topValue))}
                disabled={loading}
              >
                $top={topValue}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-start gap-2">
          <div className="font-mono text-sm pt-3 whitespace-nowrap">{(config.method || 'get').toUpperCase()} /b1s/v1/</div>
          <textarea
            className="w-full min-h-[90px] font-mono text-sm border rounded p-3"
            value={mainPath}
            onChange={(e) => setMainPath(e.target.value)}
            spellCheck={false}
            placeholder="Informe o endpoint principal da leitura"
          />
        </div>
        {result?.entityPath && (
          <>
            <div className="text-sm text-gray-500 mt-3 mb-1">Leitura individual</div>
            <div className="font-mono text-sm">GET /b1s/v1/{result.entityPath}</div>
            {result?.entityFallbackUsed && (
              <div className="text-xs text-amber-700 mt-1">
                A consulta detalhada retornou `400`, então a leitura individual foi refeita usando a entidade pura.
              </div>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Status principal</div>
          <div className="text-2xl font-semibold">{result?.collectionStatus || '-'}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Registros lidos</div>
          <div className="text-2xl font-semibold">{result?.collectionCount ?? 0}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Leitura individual</div>
          <div className={`text-2xl font-semibold ${hasEntityError ? 'text-amber-700' : 'text-green-700'}`}>
            {config.method === 'post' ? 'N/A' : result?.entityStatus || (hasEntityError ? 'Aviso' : '-')}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border rounded p-4">
          <div className="font-medium mb-2">Resultado completo da leitura principal</div>
          {hasCollectionError ? (
            <div className="text-sm text-red-600 whitespace-pre-wrap">{result.collectionError}</div>
          ) : (
            <pre className="text-xs bg-gray-50 border rounded p-3 overflow-auto min-h-[220px]">
              {JSON.stringify(result?.collectionPreview || [], null, 2)}
            </pre>
          )}
        </div>

        <div className="bg-white border rounded p-4">
          <div className="font-medium mb-2">Resultado da leitura individual</div>
          {config.method === 'post' ? (
            <div className="text-sm text-gray-600">
              Este endpoint expõe leitura somente pelo serviço via POST, então não há consulta individual separada.
            </div>
          ) : hasEntityError ? (
            <div className="text-sm text-amber-700 whitespace-pre-wrap">{result.entityError}</div>
          ) : (
            <pre className="text-xs bg-gray-50 border rounded p-3 overflow-auto min-h-[220px]">
              {JSON.stringify(result?.entityPreview || null, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
