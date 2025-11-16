import useSWR from 'swr';

const fetcher = (url) => fetch(url).then(r => r.json());

export default function Home(){
  const base = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';
  const { data, error } = useSWR(base + '/api/import-logs', fetcher, { refreshInterval: 5000 });

  if(error) return <div>Error loading import logs</div>;
  if(!data) return <div>Loading...</div>;

  return (
    <div style={{ padding: 24, fontFamily: 'Arial' }}>
      <h1>Import History</h1>
      <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th>fileName (URL)</th>
            <th>importDateTime</th>
            <th>totalFetched</th>
            <th>new</th>
            <th>updated</th>
            <th>failed</th>
          </tr>
        </thead>
        <tbody>
          {data.map(log => (
            <tr key={log._id}>
              <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.fileName}</td>
              <td>{new Date(log.importDateTime).toLocaleString()}</td>
              <td>{log.totalFetched ?? 0}</td>
              <td>{log.newJobs ?? 0}</td>
              <td>{log.updatedJobs ?? 0}</td>
              <td>{(log.failedJobs || []).length}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 16 }}>
        <button onClick={async () => {
          await fetch(base + '/api/import/manual', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({}) });
          alert('Triggered import run (queued). Refresh may take a few seconds.');
        }}>Trigger Manual Import</button>
      </div>
    </div>
  )
}
