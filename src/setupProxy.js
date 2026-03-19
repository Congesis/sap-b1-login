const { createProxyMiddleware } = require('http-proxy-middleware');

const SAP_SL_TARGET = 'https://b1.ativy.com:50682';

module.exports = function (app) {
  // Responder pré-flight (OPTIONS) para evitar 404 no dev server
  app.options('/b1s/*', (req, res) => {
    const origin = req.headers.origin || 'http://localhost:3000';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Accept, X-Requested-With'
    );
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.status(200).end();
  });

  app.use(
    createProxyMiddleware('/b1s', {
      target: SAP_SL_TARGET,
      changeOrigin: true,
      secure: false,
      cookieDomainRewrite: '',
      onProxyReq: (proxyReq) => {
        if (!proxyReq.getHeader('accept')) {
          proxyReq.setHeader('accept', 'application/json');
        }
      },
      onProxyRes: (proxyRes) => {
        const cookies = proxyRes.headers['set-cookie'];
        if (cookies) {
          proxyRes.headers['set-cookie'] = cookies.map((cookie) =>
            cookie
              .replace(/Domain=[^;]+;?/i, '')
              .replace(/;\s*Secure/gi, '')
              .replace(/SameSite=None/gi, 'SameSite=Lax')
          );
        }
      },
      logLevel: 'silent',
    })
  );
};
