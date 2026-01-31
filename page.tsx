
"use client";
import { useEffect, useState } from 'react';

export default function QA() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/dataverse/proxy?path=c51_transcriptions');
        const data = await res.json();
        // Dataverse returns { value: [...] }
        setItems(data.value || []);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch');
      }
    }
    load();
  }, []);
  return (
    <main style={{ padding: 24 }}>
      <h2>QA Console</h2>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <p>Latest transcriptions from Dataverse:</p>
      <ul>
        {items.map((item) => (
          <li key={item.c51_transcriptionid}>
            <strong>{item['c51_agent@OData.Community.Display.V1.FormattedValue'] || 'Agent'}</strong>: {item.c51_text?.slice(0, 100)}...
          </li>
        ))}
      </ul>
    </main>
  );
}
