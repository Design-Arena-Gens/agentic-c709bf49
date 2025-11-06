'use client';

import { useMemo, useState } from 'react';
import { DataEntryForm } from '@/components/DataEntryForm';
import type { EntryInput } from '@/lib/validation';

type Entry = EntryInput & {
  id: string;
  createdAt: number;
};

function entriesToCSV(rows: Entry[]): string {
  const header = [
    'Full Name',
    'Email',
    'Phone',
    'Company',
    'Role',
    'City',
    'State',
    'Pin Code',
    'Deadline',
    'Notes',
    'Tags',
    'Created At',
  ];

  const csvRows = rows.map((row) => {
    const cells = [
      row.fullName,
      row.email ?? '',
      row.phone,
      row.company,
      row.role,
      row.city,
      row.state,
      row.pinCode,
      row.deadline,
      row.notes ?? '',
      row.tags.join('|'),
      new Date(row.createdAt).toLocaleString(),
    ];

    return cells
      .map((value) => {
        const text = String(value ?? '').replace(/"/g, '""');
        return `"${text}"`;
      })
      .join(',');
  });

  return [header.join(','), ...csvRows].join('\n');
}

export default function HomePage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState('');

  const handleEntrySubmit = (data: EntryInput) => {
    setEntries((prev) => [
      ...prev,
      {
        ...data,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        tags: data.tags || [],
      },
    ]);
    setToast('डेटा सुरक्षित किया गया');
    setTimeout(() => setToast(''), 2400);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleDuplicate = (entry: Entry) => {
    const duplicate: Entry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    setEntries((prev) => [...prev, duplicate]);
    setToast('एंट्री डुप्लिकेट की गई');
    setTimeout(() => setToast(''), 2400);
  };

  const handleCopy = async (entry: Entry) => {
    const payload = JSON.stringify(entry, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      setToast('JSON क्लिपबोर्ड में कॉपी किया गया');
      setTimeout(() => setToast(''), 2400);
    } catch (error) {
      console.error(error);
      setToast('कॉपी नहीं हो सका, दोबारा प्रयास करें');
      setTimeout(() => setToast(''), 2400);
    }
  };

  const handleExportCSV = () => {
    const csv = entriesToCSV(entries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'data-entries.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToast('CSV डाउनलोड शुरू हुई');
    setTimeout(() => setToast(''), 2400);
  };

  const filteredEntries = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    if (!needle) {
      return entries;
    }

    return entries.filter((entry) => {
      const haystack = [
        entry.fullName,
        entry.email ?? '',
        entry.phone,
        entry.company,
        entry.role,
        entry.city,
        entry.state,
        entry.pinCode,
        entry.notes ?? '',
        entry.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [entries, searchTerm]);

  const lastEntry = filteredEntries.at(-1);

  return (
    <main className="page">
      <div className="hero">
        <div>
          <h1>स्मार्ट डेटा एंट्री असिस्टेंट</h1>
          <p>
            सरल फॉर्म भरें, तुरंत इतिहास देखें और JSON या CSV में एक्सपोर्ट करें। यह टूल टीमों को
            दोहराए जाने वाले डेटा को तेज़ी से भरने में मदद करता है।
          </p>
        </div>
        <div className="cta-panel">
          <div className="cta-bubble">
            <strong>1.</strong> फॉर्म भरें
          </div>
          <div className="cta-bubble">
            <strong>2.</strong> सेव & डुप्लिकेट
          </div>
          <div className="cta-bubble">
            <strong>3.</strong> JSON या CSV कॉपी करें
          </div>
        </div>
      </div>

      <section className="form-section">
        <DataEntryForm onSubmit={handleEntrySubmit} />
      </section>

      <section className="toolbar">
        <div className="search">
          <input
            type="search"
            placeholder="नाम, कंपनी, टैग या शहर से खोजें"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <div className="toolbar-actions">
          <button type="button" onClick={handleExportCSV} disabled={!entries.length}>
            CSV निर्यात
          </button>
        </div>
      </section>

      <section className="entries">
        {filteredEntries.length === 0 ? (
          <div className="empty-state">
            <h2>कोई एंट्री नहीं मिली</h2>
            <p>ऊपर दिए गए फॉर्म से नई एंट्री जोड़ें।</p>
          </div>
        ) : (
          <div className="entries-grid">
            {filteredEntries.map((entry) => (
              <article key={entry.id} className="entry-card">
                <header>
                  <div>
                    <h3>{entry.fullName}</h3>
                    <span className="meta">{entry.company}</span>
                  </div>
                  <div className="meta">{new Date(entry.createdAt).toLocaleString()}</div>
                </header>
                <div className="entry-details">
                  <div>
                    <span className="label">ईमेल</span>
                    <span>{entry.email || '—'}</span>
                  </div>
                  <div>
                    <span className="label">फोन</span>
                    <span>{entry.phone}</span>
                  </div>
                  <div>
                    <span className="label">शहर</span>
                    <span>
                      {entry.city}, {entry.state} - {entry.pinCode}
                    </span>
                  </div>
                  <div>
                    <span className="label">अंतिम तिथि</span>
                    <span>{entry.deadline}</span>
                  </div>
                  {entry.notes ? (
                    <div className="notes">
                      <span className="label">नोट्स</span>
                      <p>{entry.notes}</p>
                    </div>
                  ) : null}
                </div>
                {entry.tags.length ? (
                  <div className="tag-container">
                    {entry.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                ) : null}
                <footer>
                  <button type="button" onClick={() => handleCopy(entry)}>
                    JSON कॉपी
                  </button>
                  <button type="button" onClick={() => handleDuplicate(entry)}>
                    डुप्लिकेट
                  </button>
                  <button type="button" onClick={() => handleDelete(entry.id)}>
                    हटाएं
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {lastEntry ? (
        <section className="auto-fill">
          <div className="auto-fill-card">
            <h2>सबसे हाल की एंट्री</h2>
            <pre>{JSON.stringify(lastEntry, null, 2)}</pre>
            <p>
              इस JSON को किसी भी वेब ऑटोमेशन टूल (जैसे कि RPA या ब्राउज़र एक्सटेंशन) में पेस्ट कर के टारगेट वेबसाइट में फील्ड्स
              स्वतः भरें।
            </p>
          </div>
        </section>
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </main>
  );
}
