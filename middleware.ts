import { next } from '@vercel/functions';

// Cloudflare JavaScript Detections changes its injected script on each request.
// A fresh response-header nonce lets Cloudflare authorize that script without
// weakening script-src with unsafe-inline or using an invalid fixed hash.
function makeNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

function makeCsp(nonce: string): string {
  const scriptHashes = [
    '3iJV8gJCQ2g6CnGH/sEIrIX3neQvI3ClNZ0wZygJxOw=',
    '4zgsHa+ogaupRkUJgBAY/IApeVfPrcK90eoBUmpct4E=',
    'D7o1IbZmGKqdoVrSvAfa9WWtzVVvghYn411QKzpQD+Q=',
    'E/MfEQQRdWWxUOefLgHCMjmCHS6ZWdJ0zw55XnsCK18=',
    'HO+kRo5OhvelZgS+ckxgu19I0NQ1OOIWdgbfklyLUko=',
    'HaoPjvMh52J0r884AXSxWQ+ELg0XDrSlAtOI8hkHDJM=',
    'KhJUxz5L8XZq2K98qGCvO7QI7pfIGzgdXF97symgmWo=',
    'LSSDtBZ0QjQsxDayqVdVp71ExuE3kzlRugWxH7eI5zU=',
    'SDcvfJL9zAt7YSVnA4biwFtQIS6gpnQVZgpzUq4NeAU=',
    'TwiN7tiplB7+bZMvK3bNCl4xauOPkKh6TnL29ZrBYgw=',
    'VcbQyKTxhpNZTO+fcFG5ohHCTB6J3Unb936bw2owP5E=',
    'hkqPWKiEqxOrEXvsV7tsjNCqzKwRRwp7Qw+2fe5Humc=',
    'mdfwTz1dRysWnztrAKln35EkLI1oPWBZ4VI8NuMFDHc=',
    'uMB/QY7ybpdHYL40PZA2nxL3vykqxvI30EhYyHi6/7A=',
    'zz8vlw96wQFJMf3762Bt5yNLzP9B5wG04xBgAFeblI8=',
    // Inline scripts of the home page and the dedicated calculator pages. Re-hash if any of them is edited.
    'nPy0qtGPs2nFq5kQhiaUtu0psq7YNxjHbBkbG1xBI5s=',
    'p42o4NWj1hEdtF1qbcwYHxkAEzWlVppGc8d2vlgyzpg=',
    'rN2OJTWNAI5L+5JNQ92vjuR6TexFazutG8RkerFFCWY=',
    'iopwPOPt+ible6oLefyF7lces5reuSlKcYN0QeEwvEA=',
    'xGCARfcoygFTh8mf0Nk5VqJZKd8ACZ4tiHnL5JFGIhQ=',
    'q24V71p827/MDxZ7y1OhDSwBGrTCo7zwRbFYu5EmTYA=',
    'wm2eiGFUoQQaxaNMXc5d5BCmimdgTwNn8BPmIaOTsK0=',
    'KI+Lx+Y+EHcvBf57r1Q07ENencnWTu/nWdoPzDApFSs=',
    'myvIuh7UjupmCb65EvlB5XZH/nL1t5RBQ+yxB5ZjnDM=',
    'BfTM23I5NNRrL/jzokSeOAww47Ub/3lj09i9TUHtrak=',
    'K/zVhmZqZV5qbPgzgU2vnw5x9TxdZB5obphD+1YV7NU=',
    '6LomFct3Cigr1YjPib+TfHJWqzsb40007I31HSREgb0=',
    'aDE9H3Q5RFpM146XO4zbRDgCyAcmeePeHZJgJQbIbG8=',
    'Rdg2OG2soKu+PKJ4z5Ym227dctxnhkvV+4pKSkGT96E=',
    'QrqVQPUsFCgWRroqyUUWYaMlRoiLFy5puDWFn3S9U80=',
    'QmvLX+el86K+gIu0qF3jyoXQ3GVl3Ogh2E27p11Gluc=',
    'swaKWCIjHSLiLA8e1AsGSMV9yTlJFh2wwlyMClOVuRs=',
    'aOVuogkeRHmf0yTArBUCBSoYUr4grRvYE02AiwPDU1U=',
    'O4C74ZPdAv84j2v9Fyv/H7ZsdKPDq0dGx94xQG+jrsM=',
    'hzsJ1geHyYsp2YiWGLGwrkkXH90zqBnu0O4FHX33Vmw=',
    'HklB2Q5U8ZQwpXGZh2uLDXmN6DvtO5nc1QsBCPIX9hI=',
    'YaVmAZoeeDrSHG6L2c6NMdsay7Q+AQj/HW4oy5kUHP4=',
    'sgmQMBnfcZvx0QYj3LH2fESZKLNckZTN3EjDcE3oy8Y=',
    'uaYQyOCTOIfd+TdQ358JQzOCJ5cS9Dn61bLgKiJzDb8=',
    'Mfl55g7R7oCcHSroeF1MCeXGfQWmdixwk1pz0hUU9lM=',
    '6tSQrFmWDybteW/SZWXzLKuS/8Y3HM/73HobN4Bznig=',
    'jriYmaTvWWrZ/fYq2XMlshOaXuyplMbsBLQ6KcLcWpI=',
    // Updated dedicated calculator navigation + hash cleaner scripts:
    'ZQyqLuj1H/4JOp8m4Pk4Y0bSzO3j3sULbf73m7DF7jg=',
    '8IWNJFPQG+Dc24MM18oaHMiEemi8kpG8OgSXky9nfbs=',
    'lkDffVjj1jNSj1/lSlhfJjdtYCLVmMjqjt9hBc2WKUs=',
    'zEnx0uucSvbY/ngeeRML/2PU8QoQOqeQBz3AWFIheAA=',
    '4om7IJ9GiTANZFvIjEyDhr3k9QhkPVa6ZKETRAH9nhU=',
    'D/h+TOqK0tRH+9RaElggOjdi7gQCPk/F6iEBwn+UU2Q=',
    '3buWHUNNE3T24bUkLncdvz6iAxLT60+4kKkMGBoiGSY=',
    'J11o/TlT2cDOocz1z3M5NMQq3mvQbQ64G+7+zkveYBE=',
    'NlAyRWnvQpsGZxl3lT7cwxnoSoDOVwyKltpXmXITOzw=',
    'I48QPZTM8zl2dwmIxIZO7wPqaPApLGYIw5HsmoMq7Xs=',
    'Q/24Y7+SH505TOe4pm5XNMKvrkoyrFZvOqI3tAToj7o=',
    'Otqyn7hxejTRLUrQ976KQa3Oabg9SCUfpxqNIgmrIFQ=',
  ];
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    'https://www.googletagmanager.com',
    'https://googletagmanager.com',
    ...scriptHashes.map((hash) => `'sha256-${hash}'`),
  ].join(' ');

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
    "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com",
    "img-src 'self' data: blob: https://api.producthunt.com https://fazier.com https://www.justsimple.tools https://www.directree.io",
    "connect-src 'self' https://analytics.google.com https://www.google-analytics.com https://www.googletagmanager.com https://www.google.com https://stats.g.doubleclick.net https://api.producthunt.com https://fazier.com",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
    "worker-src 'self'",
  ].join('; ') + ';';
}

export const config = {
  // Restrict middleware to actual HTML documents; APIs and static assets bypass it.
  matcher: [
    '/',
    '/index.html',
    '/about.html',
    '/blog.html',
    '/compound-interest-explained.html',
    '/ecommerce-hidden-costs.html',
    '/faq.html',
    '/how-crypto-conversion-works.html',
    '/how-sip-projections-work.html',
    '/how-to-calculate-profit-margin.html',
    '/how-to-calculate-roas.html',
    '/privacy.html',
    '/saas-metrics-cac-ltv-payback.html',
    '/specialized-vs-scientific-calculators.html',
    '/terms.html',
    '/tools.html',
    '/understanding-tax-slab-rates.html',
    // Dedicated calculator pages
    '/roas-calculator.html',
    '/ab-test-significance-calculator.html',
    '/saas-cac-ltv-calculator.html',
    '/freelance-hourly-rate-calculator.html',
    '/ecommerce-profit-calculator.html',
    '/profit-margin-calculator.html',
    '/compound-interest-calculator.html',
    '/sip-calculator.html',
    '/retirement-calculator.html',
    '/savings-goal-calculator.html',
    '/freelance-earnings-calculator.html',
    '/crypto-to-fiat-converter.html',
  ],
};

export default function middleware(request: Request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return next();
  }

  const response = next();
  response.headers.set('Content-Security-Policy', makeCsp(makeNonce()));

  // A nonce is single-response by design. Do not let browser/CDN caches replay it.
  response.headers.set('Cache-Control', 'private, no-store, max-age=0, must-revalidate');
  response.headers.set('Vercel-CDN-Cache-Control', 'no-store');
  response.headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  return response;
}
