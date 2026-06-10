import dns from 'dns';

// Configure Node.js to use Google and Cloudflare public DNS servers.
// This resolves issues where local router DNS servers (like 172.20.10.1)
// fail or time out when resolving MongoDB Atlas SRV/TXT records.
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
  console.log('DNS: Configured custom resolvers (8.8.8.8, 1.1.1.1)');
} catch (error) {
  console.warn('DNS Warning: Failed to set custom resolvers. Using system default.', error.message);
}
