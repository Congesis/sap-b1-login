import React, { useState } from 'react';
import axios from 'axios';

export default function Login({ onSuccess }) {
  const [serverUrl, setServerUrl] = useState('https://b1.ativy.com:50682');
  const [companyDB, setCompanyDB] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const apiBase = `${window.location.origin}/b1s/v1`;

  const doLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const clearCookie = (name) => {
        try {
          document.cookie = `${name}=; Max-Age=0; path=/`;
        } catch {}
      };
      clearCookie('B1SESSION');
      clearCookie('ROUTEID');

      const payload = {
        UserName: String(username || '').trim(),
        Password: String(password || ''),
        CompanyDB: String(companyDB || '').trim().toUpperCase(),
      };
      const asJson = async () =>
        axios.post(`${apiBase}/Login`, payload, {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          withCredentials: true,
          timeout: 30000,
        });

      const asTextPlain = async () =>
        axios.post(`${apiBase}/Login`, JSON.stringify(payload), {
          headers: {
            'Content-Type': 'text/plain',
            Accept: '*/*',
          },
          withCredentials: true,
          timeout: 30000,
        });

      let res;
      try {
        res = await asJson();
      } catch (e1) {
        const status = e1?.response?.status;
        const code = e1?.response?.data?.error?.code;
        const shouldFallback = status === 401 && String(code) === '-335';
        if (!shouldFallback) throw e1;
        res = await asTextPlain();
      }
      if (res.status === 200) {
        onSuccess && onSuccess({ serverUrl, companyDB, username });
      } else {
        setError(`Falha no login: ${res.status}`);
      }
    } catch (e) {
      const status = e?.response?.status || '';
      const data = e?.response?.data;
      const details = data ? JSON.stringify(data, null, 2) : '';
      setError(`Erro: ${status} ${e?.message || ''}${details ? `\n${details}` : ''}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Conectar ao Service Layer</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">Server URL</label>
          <input className="w-full border rounded px-3 py-2" value={serverUrl} onChange={(e) => setServerUrl(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">CompanyDB</label>
          <input className="w-full border rounded px-3 py-2" value={companyDB} onChange={(e) => setCompanyDB(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">UserName</label>
          <input className="w-full border rounded px-3 py-2" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input type="password" className="w-full border rounded px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      </div>
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        onClick={doLogin}
        disabled={loading}
      >
        {loading ? 'Conectando...' : 'Conectar'}
      </button>
      {error && <div className="mt-3 text-red-600">{error}</div>}
      <p className="text-sm text-gray-600 mt-4">Após conexão, você será direcionado ao menu.</p>
    </div>
  );
}
