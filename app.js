process.chdir(__dirname);

try {
  process.loadEnvFile('.env');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

import('./server.mjs').then(({ server }) => {
  function printAddress() {
    const address = server.address();
    if (!address || typeof address === 'string') return;
    const host = address.address === '::' || address.address === '0.0.0.0'
      ? 'localhost'
      : address.address.includes(':') ? '[' + address.address + ']' : address.address;
    const base = 'http://' + host + ':' + address.port;
    console.log('Website: ' + base + '/en');
    console.log('Admin:   ' + base + '/admin');
    console.log('Tekan Ctrl+C untuk menghentikan server.');
  }

  server.once('error', error => {
    console.error(error.code === 'EADDRINUSE'
      ? 'Port sudah dipakai. Hentikan server sebelumnya atau pilih PORT lain.'
      : error.message);
    process.exitCode = 1;
  });

  if (process.env.NODE_ENV !== 'production') {
    if (server.listening) printAddress();
    else server.once('listening', printAddress);
  }
}).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
