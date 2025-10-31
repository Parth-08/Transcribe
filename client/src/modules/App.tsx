import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Transcription = {
  _id: string;
  id?: string;
  audioUrl: string;
  transcript: string | null;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  provider: 'mock' | 'azure';
  error: string | null;
  createdAt: string;
  updatedAt: string;
};

const apiBase = '';

export default function App() {
  const [audioUrl, setAudioUrl] = useState('');
  const [provider, setProvider] = useState<'mock' | 'azure'>('mock');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Transcription[]>([]);
  const eventSources = useRef<Record<string, EventSource>>({});

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    const r = await fetch(`${apiBase}/api/transcriptions?${params.toString()}`);
    const arr = await r.json();
    setItems(arr);
  }, [q, status]);

  useEffect(() => { load(); }, [load]);

  const onCreate = useCallback(async () => {
    if (!audioUrl) return;
    const r = await fetch(`${apiBase}/api/transcriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioUrl, provider })
    });
    const doc = await r.json();
    if (!r.ok) {
      alert('Error: ' + JSON.stringify(doc));
      return;
    }
    setItems((prev) => [doc, ...prev]);
    openSse(doc._id || doc.id);
    setAudioUrl('');
  }, [audioUrl, provider]);

  const openSse = useCallback((id: string) => {
    if (eventSources.current[id]) return;
    const es = new EventSource(`${apiBase}/api/transcriptions/${id}/stream`);
    es.onmessage = (ev) => {
      try {
        const doc: Transcription = JSON.parse(ev.data);
        setItems((prev) => prev.map((p) => (p._id === doc._id ? doc : p)));
        if (doc.status === 'completed' || doc.status === 'failed') {
          es.close();
          delete eventSources.current[id];
        }
      } catch {}
    };
    es.onerror = () => {
      es.close();
      delete eventSources.current[id];
    };
    eventSources.current[id] = es;
  }, []);

  const onRefresh = useCallback(() => load(), [load]);

  const header = useMemo(() => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <input
        value={audioUrl}
        onChange={(e) => setAudioUrl(e.target.value)}
        placeholder="Audio URL (MP3/WAV)"
        style={{ minWidth: 360, padding: 8 }}
      />
      <select value={provider} onChange={(e) => setProvider(e.target.value as any)} style={{ padding: 8 }}>
        <option value="mock">Mock</option>
        <option value="azure">Azure</option>
      </select>
      <button onClick={onCreate} style={{ padding: '8px 12px' }}>Transcribe</button>
    </div>
  ), [audioUrl, provider, onCreate]);

  const filters = useMemo(() => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" style={{ padding: 8 }} />
      <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: 8 }}>
        <option value="">Any status</option>
        <option>queued</option>
        <option>processing</option>
        <option>completed</option>
        <option>failed</option>
      </select>
      <button onClick={onRefresh} style={{ padding: '8px 12px' }}>Refresh</button>
    </div>
  ), [q, status, onRefresh]);

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', margin: 24 }}>
      <h2>Transcribe Client</h2>
      {header}
      <h3>Recent Transcriptions</h3>
      {filters}
      <div style={{ marginTop: 12, display: 'grid', gap: 12 }}>
        {items.map((t) => (
          <div key={t._id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{t.status.toUpperCase()} • {t.provider}</div>
                <div style={{ color: '#555', maxWidth: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.audioUrl}</div>
              </div>
              <button onClick={() => openSse(t._id)} style={{ padding: '6px 10px' }}>Stream</button>
            </div>
            <pre style={{ background: '#f6f8fa', padding: 12, overflow: 'auto' }}>{JSON.stringify(t, null, 2)}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}


