import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus, Image as ImageIcon } from 'lucide-react';
import { BlockType, MediaAsset, PageBlock } from '../../types';
import { Button, IconButton } from '../ui/Button';
import { Select, TextInput, Textarea } from '../ui/Input';
import { FormField } from '../ui/FormField';
import { MediaPickerModal } from '../media/MediaPickerModal';

export const SUPPORTED_BLOCK_TYPES: Array<{ type: BlockType; label: string; defaultData: Record<string, unknown> }> = [
  {
    type: 'hero',
    label: 'Hero',
    defaultData: {
      eyebrow: 'Section Eyebrow',
      heading: 'New Hero Heading',
      body: 'Introductory copy.',
      image_id: '',
      primary_action: { label: 'Explore Work', href: '/work' },
    },
  },
  {
    type: 'rich_text',
    label: 'Rich Text',
    defaultData: {
      heading: 'Section Heading',
      paragraphs: ['Write approved copy paragraphs here. Arbitrary HTML/script tags are disabled.'],
    },
  },
  {
    type: 'image_text',
    label: 'Image and Text',
    defaultData: { heading: 'Editorial Spotlight', body: 'Supporting prose.', image_id: '', layout: 'image_left' },
  },
  {
    type: 'image_gallery',
    label: 'Image Gallery',
    defaultData: { heading: 'Visual Plates', image_ids: [] },
  },
  {
    type: 'project_grid',
    label: 'Project Grid',
    defaultData: { heading: 'Selected Work', subheading: 'Published portfolio items.', limit: 3 },
  },
  {
    type: 'service_grid',
    label: 'Service Grid',
    defaultData: { heading: 'Services', subheading: 'Published offerings.', limit: 3 },
  },
  {
    type: 'statistics',
    label: 'Statistics',
    defaultData: { items: [{ label: 'Example Metric', value: '00', note: 'Approved unit/context' }] },
  },
  {
    type: 'timeline',
    label: 'Timeline',
    defaultData: { heading: 'Chronology', items: [{ period: '2026', title: 'Milestone Title', detail: 'Milestone description' }] },
  },
  {
    type: 'testimonial',
    label: 'Testimonial',
    defaultData: { quote: 'Approved attributable statement.', author: 'Full Name', role: 'Role, Organisation' },
  },
  {
    type: 'featured_products',
    label: 'Featured Products',
    defaultData: { heading: 'Editions & Shop', subheading: 'Curated publications and editions.', limit: 3 },
  },
  {
    type: 'video_embed',
    label: 'Video / Embed',
    defaultData: { heading: 'Briefing Recording', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ' },
  },
  {
    type: 'call_to_action',
    label: 'Call to Action',
    defaultData: { heading: 'Ready to discuss a scope?', body: 'Send an enquiry.', button_label: 'Contact', button_href: '/contact' },
  },
  {
    type: 'divider_spacer',
    label: 'Divider / Spacer',
    defaultData: {},
  },
];

export interface BlockEditorProps {
  blocks: PageBlock[];
  media: MediaAsset[];
  onChange: (nextBlocks: PageBlock[]) => void;
}

export const BlockEditor: React.FC<BlockEditorProps> = ({ blocks, media, onChange }) => {
  const [newBlockType, setNewBlockType] = useState<string>('rich_text');
  const [pickerBlockId, setPickerBlockId] = useState<string | null>(null);

  const addBlock = () => {
    const spec = SUPPORTED_BLOCK_TYPES.find((b) => b.type === newBlockType);
    if (!spec) return;
    const next: PageBlock = {
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      type: spec.type,
      schema_version: 1,
      data: structuredClone(spec.defaultData),
    };
    onChange([...blocks, next]);
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onChange(copy);
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  const updateBlockData = (id: string, patch: Record<string, unknown>) => {
    onChange(
      blocks.map((b) => (b.id === id ? { ...b, data: { ...b.data, ...patch } } : b))
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <label htmlFor="add-block-select" className="text-xs font-semibold text-slate-700">
          Insert Typed Block
        </label>
        <Select
          id="add-block-select"
          value={newBlockType}
          onChange={(e) => setNewBlockType(e.target.value)}
          className="max-w-xs"
        >
          {SUPPORTED_BLOCK_TYPES.map((spec) => (
            <option key={spec.type} value={spec.type}>
              {spec.label}
            </option>
          ))}
        </Select>
        <Button type="button" size="sm" onClick={addBlock}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Block
        </Button>
      </div>

      {blocks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No blocks yet. Insert a typed block above to compose this page.
        </div>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, index) => {
            const spec = SUPPORTED_BLOCK_TYPES.find((s) => s.type === block.type);
            const isUnknown = !spec;

            return (
              <div key={block.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
                  <div>
                    <span className="text-xs font-mono text-slate-500 mr-2">#{index + 1}</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {spec ? spec.label : `Unsupported (${block.type})`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconButton
                      size="sm"
                      label={`Move block ${index + 1} up`}
                      disabled={index === 0}
                      onClick={() => moveBlock(index, -1)}
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      size="sm"
                      label={`Move block ${index + 1} down`}
                      disabled={index === blocks.length - 1}
                      onClick={() => moveBlock(index, 1)}
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      size="sm"
                      variant="danger"
                      label={`Remove block ${index + 1}`}
                      onClick={() => removeBlock(block.id)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                  </div>
                </div>

                {isUnknown ? (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-3">
                    Unsupported schema v{block.schema_version} block type "{block.type}". Preserved safely without evaluation.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {'heading' in block.data && (
                      <FormField label="Heading" className="sm:col-span-2">
                        <TextInput
                          value={String(block.data.heading ?? '')}
                          onChange={(e) => updateBlockData(block.id, { heading: e.target.value })}
                        />
                      </FormField>
                    )}

                    {'subheading' in block.data && (
                      <FormField label="Subheading" className="sm:col-span-2">
                        <TextInput
                          value={String(block.data.subheading ?? '')}
                          onChange={(e) => updateBlockData(block.id, { subheading: e.target.value })}
                        />
                      </FormField>
                    )}

                    {'eyebrow' in block.data && (
                      <FormField label="Eyebrow">
                        <TextInput
                          value={String(block.data.eyebrow ?? '')}
                          onChange={(e) => updateBlockData(block.id, { eyebrow: e.target.value })}
                        />
                      </FormField>
                    )}

                    {'body' in block.data && (
                      <FormField label="Body Copy" className="sm:col-span-2">
                        <Textarea
                          rows={3}
                          value={String(block.data.body ?? '')}
                          onChange={(e) => updateBlockData(block.id, { body: e.target.value })}
                        />
                      </FormField>
                    )}

                    {'paragraphs' in block.data && (
                      <FormField label="Paragraphs (blank line separated)" className="sm:col-span-2">
                        <Textarea
                          rows={4}
                          value={
                            Array.isArray(block.data.paragraphs)
                              ? (block.data.paragraphs as string[]).join('\n\n')
                              : ''
                          }
                          onChange={(e) =>
                            updateBlockData(block.id, {
                              paragraphs: e.target.value.split('\n\n').filter(Boolean),
                            })
                          }
                        />
                      </FormField>
                    )}

                    {'image_id' in block.data && (
                      <FormField label="Image Asset" className="sm:col-span-2">
                        <div className="flex items-center gap-3">
                          <TextInput
                            readOnly
                            value={
                              media.find((m) => m.id === block.data.image_id)?.filename ||
                              String(block.data.image_id || 'No image selected')
                            }
                          />
                          <Button type="button" variant="outline" size="sm" onClick={() => setPickerBlockId(block.id)}>
                            <ImageIcon className="h-4 w-4" aria-hidden="true" />
                            Choose Media
                          </Button>
                        </div>
                      </FormField>
                    )}

                    {'limit' in block.data && (
                      <FormField label="Display Limit">
                        <TextInput
                          type="number"
                          min={1}
                          max={12}
                          value={Number(block.data.limit ?? 3)}
                          onChange={(e) => updateBlockData(block.id, { limit: Number(e.target.value) || 3 })}
                        />
                      </FormField>
                    )}

                    {'url' in block.data && (
                      <FormField label="HTTPS Embed URL (YouTube / Vimeo)" className="sm:col-span-2">
                        <TextInput
                          value={String(block.data.url ?? '')}
                          onChange={(e) => updateBlockData(block.id, { url: e.target.value })}
                        />
                      </FormField>
                    )}

                    {'quote' in block.data && (
                      <>
                        <FormField label="Quote" className="sm:col-span-2">
                          <Textarea
                            rows={2}
                            value={String(block.data.quote ?? '')}
                            onChange={(e) => updateBlockData(block.id, { quote: e.target.value })}
                          />
                        </FormField>
                        <FormField label="Attributed Author">
                          <TextInput
                            value={String(block.data.author ?? '')}
                            onChange={(e) => updateBlockData(block.id, { author: e.target.value })}
                          />
                        </FormField>
                        <FormField label="Role / Organisation">
                          <TextInput
                            value={String(block.data.role ?? '')}
                            onChange={(e) => updateBlockData(block.id, { role: e.target.value })}
                          />
                        </FormField>
                      </>
                    )}

                    {'button_label' in block.data && (
                      <>
                        <FormField label="Button Label">
                          <TextInput
                            value={String(block.data.button_label ?? '')}
                            onChange={(e) => updateBlockData(block.id, { button_label: e.target.value })}
                          />
                        </FormField>
                        <FormField label="Button Destination">
                          <TextInput
                            value={String(block.data.button_href ?? '')}
                            onChange={(e) => updateBlockData(block.id, { button_href: e.target.value })}
                          />
                        </FormField>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerBlockId)}
        media={media}
        onClose={() => setPickerBlockId(null)}
        onSelect={(asset) => {
          if (pickerBlockId) {
            updateBlockData(pickerBlockId, { image_id: asset.id });
          }
          setPickerBlockId(null);
        }}
      />
    </div>
  );
};
