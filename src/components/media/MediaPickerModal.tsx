import React, { useState } from 'react';
import { MediaAsset } from '../../types';
import { Dialog } from '../ui/Dialog';
import { TextInput } from '../ui/Input';
import { ResponsiveImage } from '../ui/ResponsiveImage';

export interface MediaPickerModalProps {
  open: boolean;
  media: MediaAsset[];
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  media,
  onClose,
  onSelect,
}) => {
  const [query, setQuery] = useState('');
  const filtered = media.filter((m) =>
    `${m.filename} ${m.alt_text} ${m.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Dialog open={open} onClose={onClose} title="Select Media Asset" maxWidthClass="max-w-3xl">
      <div className="mb-4">
        <TextInput
          placeholder="Search by filename, alt text, or tag..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search media assets"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No matching media assets.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filtered.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => onSelect(asset)}
              className="group text-left rounded-lg border border-slate-200 p-2 hover:border-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition-colors"
            >
              <ResponsiveImage
                src={asset.url}
                alt={asset.alt_text}
                aspectClassName="aspect-[4/3] rounded"
              />
              <p className="mt-2 text-xs font-medium text-slate-900 truncate">{asset.filename}</p>
              <p className="text-[11px] text-slate-500 truncate">{asset.alt_text}</p>
            </button>
          ))}
        </div>
      )}
    </Dialog>
  );
};
