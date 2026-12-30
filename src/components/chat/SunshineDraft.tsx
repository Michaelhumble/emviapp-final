import React, { useState } from 'react';

export function SunshineDraft({ draft, vi, onEdit }: { draft: string; vi: boolean; onEdit: (text: string) => void }) {
  const value = draft;
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(vi ? 'Đã sao chép' : 'Copied');
    } catch {
      setStatus(vi ? 'Chọn nội dung và sao chép thủ công nha.' : 'Select the draft and copy it manually.');
    }
  };
  return <div className="mt-3 space-y-2">
    <textarea aria-label={vi ? 'Bản nháp song ngữ' : 'Bilingual draft'} rows={7}
      className="block w-full rounded-lg border border-platinum bg-pearl p-2 text-base text-obsidian"
      value={value} onChange={e => { onEdit(e.target.value); setStatus(''); }} />
    <button type="button" className="rounded-lg bg-obsidian px-3 py-2 text-sm text-pearl" onClick={copy} disabled={!value.trim()}>
      {vi ? 'Sao chép bản nháp' : 'Copy draft'}
    </button>
    <p role="status" className="text-xs">{status}</p>
  </div>;
}
