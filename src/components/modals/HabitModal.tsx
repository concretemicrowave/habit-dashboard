'use client';

import { useState, useEffect, useRef } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { ModalOverlay } from './ModalOverlay';
import { XIcon } from '@/components/ui/icons';

const XP_PRESETS = [10, 20, 35, 50];
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_VALUES = [1, 2, 3, 4, 5, 6, 0]; // Mon=1 ... Sun=0

export function HabitModal() {
  const open = useHabitStore(s => s.ui.habitModalOpen);
  const editingId = useHabitStore(s => s.ui.editingHabitId);
  const habits = useHabitStore(s => s.habits);
  const sections = useHabitStore(s => s.sections);
  const modalSubtasks = useHabitStore(s => s.ui.modalSubtasks);
  const closeModal = useHabitStore(s => s.closeHabitModal);
  const saveHabit = useHabitStore(s => s.saveHabit);
  const addModalSubtask = useHabitStore(s => s.addModalSubtask);
  const removeModalSubtask = useHabitStore(s => s.removeModalSubtask);
  const setModalSubtasks = useHabitStore(s => s.setModalSubtasks);

  const [name, setName] = useState('');
  const [xp, setXp] = useState('');
  const [activeDays, setActiveDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [sectionId, setSectionId] = useState('sec_anytime');
  const [activePreset, setActivePreset] = useState<number | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    if (editingId) {
      const habit = habits.find(h => h.id === editingId);
      if (habit) {
        setName(habit.name);
        setXp(String(habit.xpValue));
        setActiveDays([...habit.activeDays]);
        setSectionId(habit.sectionId || 'sec_anytime');
        setActivePreset(XP_PRESETS.includes(habit.xpValue) ? habit.xpValue : null);
      }
    } else {
      setName('');
      setXp('');
      setActiveDays([0, 1, 2, 3, 4, 5, 6]);
      setSectionId('sec_anytime');
      setActivePreset(null);
    }

    setTimeout(() => nameRef.current?.focus(), 100);
  }, [open, editingId, habits]);

  const handleSave = () => {
    const trimName = name.trim();
    if (!trimName) {
      nameRef.current?.focus();
      return;
    }
    if (activeDays.length === 0) return;

    const xpVal = parseInt(xp) || 10;

    // Collect subtask values from the modalSubtasks state
    const subtasks = modalSubtasks
      .filter(st => st.name.trim())
      .map(st => ({ id: st.id, name: st.name.trim(), xpBonus: st.xpBonus || 5 }));

    saveHabit(trimName, xpVal, activeDays, sectionId, subtasks);
  };

  const toggleDay = (day: number) => {
    setActiveDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !(e.target as HTMLElement).closest('.subtask-row')) {
      handleSave();
    }
  };

  const sortedSections = [...sections].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <ModalOverlay open={open} onClose={closeModal}>
      <div onKeyDown={handleKeyDown}>
        <h2
          style={{
            fontSize: '1.375rem',
            fontWeight: 700,
            marginBottom: '28px',
            letterSpacing: '-0.02em',
            color: 'var(--text-primary)',
          }}
        >
          {editingId ? 'Edit Habit' : 'Add New Habit'}
        </h2>

        {/* Habit Name */}
        <div style={{ marginBottom: '22px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '8px',
            }}
          >
            Habit Name
          </label>
          <input
            ref={nameRef}
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g., Morning meditation"
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '1rem',
              fontFamily: 'inherit',
              background: 'var(--bg)',
              color: 'var(--text-primary)',
              transition: 'var(--transition)',
              outline: 'none',
            }}
          />
        </div>

        {/* XP Value */}
        <div style={{ marginBottom: '22px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '8px',
            }}
          >
            XP Value
          </label>
          <input
            type="number"
            value={xp}
            onChange={e => {
              setXp(e.target.value);
              setActivePreset(null);
            }}
            placeholder="10"
            min={1}
            max={100}
            className="font-mono"
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '1rem',
              fontFamily: "'JetBrains Mono', monospace",
              background: 'var(--bg)',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            {XP_PRESETS.map(preset => (
              <button
                key={preset}
                onClick={() => {
                  setXp(String(preset));
                  setActivePreset(preset);
                }}
                style={{
                  padding: '6px 14px',
                  border: `1px solid ${activePreset === preset ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: '999px',
                  background: activePreset === preset ? 'var(--accent)' : 'var(--card)',
                  color: activePreset === preset ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '0.8125rem',
                  fontFamily: 'inherit',
                  fontWeight: 600,
                  transition: 'var(--transition)',
                }}
              >
                {preset} XP
              </button>
            ))}
          </div>
        </div>

        {/* Active Days */}
        <div style={{ marginBottom: '22px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '8px',
            }}
          >
            Active Days
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {DAY_VALUES.map((day, i) => (
              <button
                key={day}
                onClick={() => toggleDay(day)}
                style={{
                  width: '46px',
                  height: '46px',
                  border: `1px solid ${activeDays.includes(day) ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: '50%',
                  background: activeDays.includes(day) ? 'var(--accent)' : 'var(--card)',
                  color: activeDays.includes(day) ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontFamily: 'inherit',
                  fontWeight: 600,
                  transition: 'var(--transition)',
                }}
              >
                {DAY_LABELS[i]}
              </button>
            ))}
          </div>
        </div>

        {/* Section */}
        <div style={{ marginBottom: '22px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '8px',
            }}
          >
            Section
          </label>
          <select
            value={sectionId}
            onChange={e => setSectionId(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '1rem',
              fontFamily: 'inherit',
              background: 'var(--bg)',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          >
            {sortedSections.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Subtasks */}
        <div style={{ marginBottom: '22px' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '8px',
            }}
          >
            Subtasks{' '}
            <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
              (bonus XP when habit is completed)
            </span>
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
            {modalSubtasks.map((st, i) => (
              <div key={st.id} className="subtask-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="text"
                  value={st.name}
                  onChange={e => {
                    const updated = [...modalSubtasks];
                    updated[i] = { ...updated[i], name: e.target.value };
                    setModalSubtasks(updated);
                  }}
                  placeholder="Subtask name"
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
                <input
                  type="number"
                  value={st.xpBonus}
                  onChange={e => {
                    const updated = [...modalSubtasks];
                    updated[i] = { ...updated[i], xpBonus: parseInt(e.target.value) || 5 };
                    setModalSubtasks(updated);
                  }}
                  placeholder="XP"
                  min={1}
                  max={50}
                  style={{
                    width: '80px',
                    padding: '12px 16px',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '1rem',
                    fontFamily: "'JetBrains Mono', monospace",
                    background: 'var(--bg)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                />
                <button
                  onClick={() => removeModalSubtask(i)}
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
                  <XIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={addModalSubtask}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              background: 'transparent',
              border: '1px dashed var(--border-strong)',
              borderRadius: 'var(--radius-xs)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            + Add Subtask
          </button>
        </div>

        {/* Actions */}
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
            Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              flex: 1,
              padding: '12px 20px',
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
            Save Habit
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
}
