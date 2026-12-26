import autocannon from 'autocannon';

autocannon(
  { url: 'http://localhost:3000/api/health', connections: 20, duration: 30 },
  (err, res) => console.log(err ?? res)
);