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

function applyTopToPath(path, topValue) {
  const source = String(path || '').trim();
  if (!source) return '';

  const [basePath, queryString = ''] = source.split('?');
  const params = new URLSearchParams(queryString);
  params.set('$top', String(topValue));
  const nextQuery = params.toString();
  return nextQuery ? `${basePath}?${nextQuery}` : basePath;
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
        baseResult.collectionPreview = rows.slice(0, 3);
        baseResult.collectionCount = rows.length;
      } else {
        const collectionRes = await axios.get(`${apiBase}/${baseResult.collectionPath}`, {
          headers: { Accept: 'application/json' },
          withCredentials: true,
        });

        const collectionRows = normalizeRows(collectionRes.data);
        baseResult.collectionStatus = collectionRes.status;
        baseResult.collectionCount = collectionRows.length;
        baseResult.collectionPreview = collectionRows.slice(0, 3);

        const firstId = collectionRows[0]?.[config.idField];
        const quotedId = quoteEntityId(firstId, config.idType);

        if (quotedId) {
          const entityPath = `${config.entitySet}(${quotedId})?$select=${config.entitySelect}`;
          baseResult.entityPath = entityPath;

          try {
            const entityRes = await axios.get(`${apiBase}/${entityPath}`, {
              headers: { Accept: 'application/json' },
              withCredentials: true,
            });
            const entityRows = normalizeRows(entityRes.data);
            baseResult.entityStatus = entityRes.status;
            baseResult.entityPreview = entityRows[0] || entityRes.data || null;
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
            {topOptions.map((topValue) => (
              <button
                key={topValue}
                type="button"
                className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
                onClick={() => setMainPath((current) => applyTopToPath(current || config.collectionPath || config.path || '', topValue))}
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
          <div className="font-medium mb-2">Amostra da leitura principal</div>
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
