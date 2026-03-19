const path = require('path');
const express = require('express');
const compression = require('compression');
const fs = require('fs');
const { createProxyMiddleware } = require('http-proxy-middleware');

const PORT = process.env.PORT || 3003;
const HOST = process.env.HOST || '0.0.0.0';
const SAP_SL_TARGET = 'https://b1.ativy.com:50682/b1s';

const app = express();

// Gzip responses
app.use(compression());

// Preflight OPTIONS para caminhos /b1s (compatível com path-to-regexp atual)
app.use('/b1s', (req, res, next) => {
  if (req.method === 'OPTIONS') {
    const origin = req.headers.origin || 'http://localhost:' + PORT;
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, X-Requested-With');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.status(200).end();
  } else {
    next();
  }
});

// Parse JSON bodies apenas para endpoints locais (/api), para não consumir o body do proxy (/b1s)
app.use('/api', express.json());

// Proxy para SAP B1 Service Layer
app.use(
  '/b1s',
  (req, res, next) => {
    console.log(`[PROXY] ${req.method} ${req.url} -> ${SAP_SL_TARGET}${req.url}`);
    next();
  },
  createProxyMiddleware({
    target: SAP_SL_TARGET,
    changeOrigin: true,
    secure: false,
    onProxyReq: (proxyReq) => {
      if (!proxyReq.getHeader('accept')) {
        proxyReq.setHeader('accept', 'application/json');
      }
    },
    onProxyRes: (proxyRes, req) => {
      console.log(`[PROXY RES] ${proxyRes.statusCode} for ${req.method} ${req.url}`);
      const cookies = proxyRes.headers['set-cookie'];
      if (cookies) {
        const isHttps = Boolean(req.secure) || String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https';
        proxyRes.headers['set-cookie'] = cookies.map((cookie) => {
          let c = String(cookie).replace(/Domain=[^;]+;?/i, '');
          if (!isHttps) {
            c = c.replace(/;\s*Secure/gi, '').replace(/SameSite=None/gi, 'SameSite=Lax');
          }
          return c;
        });
      }
    },
    logLevel: 'debug',
  })
);

// API stub to receive Sales Orders until Postgres integration is added
// Simple file-backed persistence for demo purposes
const ordersFile = path.join(__dirname, 'orders.json');
let orders = [];
try {
  if (fs.existsSync(ordersFile)) {
    const raw = fs.readFileSync(ordersFile, 'utf8');
    orders = JSON.parse(raw || '[]');
  }
} catch (e) {
  console.warn('[API] Failed to load orders.json:', e?.message || e);
  orders = [];
}

function saveOrders() {
  try {
    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2), 'utf8');
  } catch (e) {
    console.warn('[API] Failed to save orders.json:', e?.message || e);
  }
}

app.get('/api/orders', (req, res) => {
  res.status(200).json({ data: orders });
});

// Endpoint para buscar um pedido específico
app.get('/api/orders/:id', (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Erro ao carregar pedido:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const payload = req.body || {};
    const id = (orders[orders.length - 1]?.id || 0) + 1;
    const createdAt = new Date().toISOString();
    const status = 'Aguardando Faturamento';
    const total = Array.isArray(payload.items)
      ? payload.items.reduce((sum, it) => sum + Number(it.lineTotal || 0), 0)
      : 0;
    const order = { 
      id, 
      createdAt, 
      status, 
      total, 
      header: payload.header || {}, 
      items: payload.items || [],
      // Campos adicionais para acompanhamento
      seller: payload.header?.seller || 'Não informado',
      priority: payload.header?.priority || 'Normal',
      paymentCondition: payload.header?.paymentCondition || 'À vista'
    };
    orders.push(order);
    saveOrders();
    console.log('[API] Order saved:', id, createdAt, status);
    res.status(201).json({ message: 'Order saved', order });
  } catch (e) {
    res.status(500).json({ message: 'Failed to process order', error: String(e?.message || e) });
  }
});

// Servir arquivos estáticos do build
const buildPath = path.join(__dirname, 'build');
app.use(express.static(buildPath));

// Fallback para SPA (React Router) - excluir rotas do proxy /b1s
app.use((req, res) => {
  if (req.path.startsWith('/b1s')) {
    // Se chegou aqui, o proxy não processou - retornar 404
    res.status(404).send('Not Found');
  } else if (req.path.startsWith('/api')) {
    res.status(404).send('API Not Found');
  } else {
    // SPA fallback para outras rotas
    res.sendFile(path.join(buildPath, 'index.html'));
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Static server running at http://${HOST}:${PORT}/`);
});
