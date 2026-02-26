'use client';

import { useState } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { ModalOverlay } from './ModalOverlay';
import { TrashIcon } from '@/components/ui/icons';

export function SectionManagerModal() {
  const open = useHabitStore(s => s.ui.sectionModalOpen);
  const sections = useHabitStore(s => s.sections);
  const closeModal = useHabitStore(s => s.closeSectionModal);
  const addSection = useHabitStore(s => s.addSection);
  const editSection = useHabitStore(s => s.editSection);
  const deleteSection = useHabitStore(s => s.deleteSection);

  const [newName, setNewName] = useState('');

  const sortedSections = [...sections].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    addSection(trimmed);
    setNewName('');
  };

  return (
    <ModalOverlay open={open} onClose={closeModal}>
      <h2
        style={{
          fontSize: '1.375rem',
          fontWeight: 700,
          marginBottom: '28px',
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
        }}
      >
        Manage Sections
      </h2>

      {/* Section list */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          marginBottom: '16px',
          maxHeight: '300px',
          overflowY: 'auto',
        }}
      >
        {sortedSections.map(s => (
          <div
            key={s.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              background: 'var(--bg)',
              borderRadius: 'var(--radius-xs)',
            }}
          >
            <input
              type="text"
              defaultValue={s.name}
              onBlur={e => {
                const val = e.target.value.trim();
                if (val && val !== s.name) editSection(s.id, val);
              }}
              style={{
                flex: 1,
                border: '1px solid transparent',
                background: 'transparent',
                fontFamily: 'inherit',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                padding: '4px 8px',
                borderRadius: '6px',
                outline: 'none',
              }}
            />
            <button
              onClick={() => deleteSection(s.id)}
              style={{
                width: '28px',
                height: '28px',
                border: 'none',
                background: 'transparent',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                flexShrink: 0,
              }}
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Add section row */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAdd(); }}
          placeholder="New section name"
          style={{
            flex: 1,
            padding: '12px 16px',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '1rem',
            fontFamily: 'inherit',
            background: 'var(--bg)',
            color: 'var(--text-primary)',
            outline: 'none',
          }}
        />
        <button
          onClick={handleAdd}
          style={{
            flexShrink: 0,
            padding: '10px 20px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.9375rem',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'inherit',
            border: 'none',
            background: 'var(--text-primary)',
            color: 'var(--card)',
          }}
        >
          Add
        </button>
      </div>

      {/* Done */}
      <div style={{ display: 'flex', gap: '12px', marginTop: '28px' }}>
        <button
          onClick={closeModal}
          style={{
            flex: 1,
            padding: '12px 20px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.9375rem',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'inherit',
            border: '1px solid var(--border)',
            background: 'var(--bg)',
            color: 'var(--text-primary)',
          }}
        >
          Done
        </button>
      </div>
    </ModalOverlay>
  );
}
