'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Task, MeasurementType, ScoringDirection, Priority, Frequency } from '@/types/database';
import {
  Sliders,
  Plus,
  Crown,
  Lock,
  UserCheck,
  CheckCircle2,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const HabitManagement: React.FC = () => {
  const {
    currentUser,
    friends,
    group,
    tasks,
    categories,
    targets,
    createTask,
    updateTaskTarget
  } = useApp();

  const isHead = group.current_head_id === currentUser.id;
  const currentHead = friends.find((f) => f.id === group.current_head_id);

  // New Habit Form State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [measurementType, setMeasurementType] = useState<MeasurementType>('duration');
  const [unit, setUnit] = useState('min');
  const [scoringDirection, setScoringDirection] = useState<ScoringDirection>('higher_is_better');
  const [priority, setPriority] = useState<Priority>('medium');
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [ownerId, setOwnerId] = useState(friends[0]?.id || '');
  const [f1Target, setF1Target] = useState<number>(30);
  const [f2Target, setF2Target] = useState<number>(30);

  // Target Change Modal State
  const [editTargetTaskId, setEditTargetTaskId] = useState<string | null>(null);
  const [targetUserId, setTargetUserId] = useState<string>(friends[0]?.id || '');
  const [newTargetVal, setNewTargetVal] = useState<number>(0);
  const [effectiveDate, setEffectiveDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [changeReason, setChangeReason] = useState<string>('');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isHead) {
      alert('Only the mutually approved Head has permission to add habits!');
      return;
    }
    createTask(
      {
        group_id: group.id,
        category_id: categoryId,
        title,
        description,
        measurement_type: measurementType,
        unit,
        scoring_direction: scoringDirection,
        priority,
        is_active: true,
        frequency,
        created_by: currentUser.id,
        owner_id: ownerId
      },
      f1Target,
      f2Target
    );
    setShowCreateModal(false);
    setTitle('');
    setDescription('');
  };

  const handleUpdateTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTargetTaskId || !isHead) return;
    if (!changeReason.trim()) {
      alert('Please specify a reason for changing the target.');
      return;
    }
    updateTaskTarget(editTargetTaskId, targetUserId, newTargetVal, effectiveDate, changeReason);
    setEditTargetTaskId(null);
    setChangeReason('');
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner & Head Authority Note */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>Habit Architecture & Target Controls</span>
          </div>
          <h2 className="text-xl font-bold text-white">Shared Habit Portfolio</h2>
          <p className="text-xs text-slate-400 mt-1">
            Task owners oversee accountability; Target modifications are strictly authorized by the Head: {currentHead?.full_name}.
          </p>
        </div>

        {isHead ? (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold text-xs shadow-lg shadow-indigo-600/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Shared Habit
          </button>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Head Admin Mode (Switch to {currentHead?.full_name.split(' ')[0]} to edit)</span>
          </div>
        )}
      </div>

      {/* Habits List Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-6">Habit Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Type & Unit</th>
                <th className="py-3 px-4">Task Owner</th>
                <th className="py-3 px-4">{friends[0].full_name.split(' ')[0]}&apos;s Target</th>
                <th className="py-3 px-4">{friends[1].full_name.split(' ')[0]}&apos;s Target</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {tasks.map((task) => {
                const category = categories.find((c) => c.id === task.category_id);
                const owner = friends.find((f) => f.id === task.owner_id);
                const targetF1 = targets.find((t) => t.task_id === task.id && t.user_id === friends[0].id && !t.effective_to);
                const targetF2 = targets.find((t) => t.task_id === task.id && t.user_id === friends[1].id && !t.effective_to);

                return (
                  <tr key={task.id} className="hover:bg-slate-800/30">
                    <td className="py-4 px-6">
                      <span className="font-semibold text-white block">{task.title}</span>
                      <span className="text-xs text-slate-400">{task.description}</span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-300">
                      <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                        {category?.name || 'General'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs font-mono text-slate-400">
                      {task.measurement_type} ({task.unit})
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs font-semibold text-indigo-300">
                        {owner?.full_name.split(' ')[0]}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-200">
                      {targetF1 ? `${targetF1.target_value} ${task.unit}` : '—'}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-200">
                      {targetF2 ? `${targetF2.target_value} ${task.unit}` : '—'}
                    </td>
                    <td className="py-4 px-6 text-right">
                      {isHead ? (
                        <button
                          onClick={() => {
                            setEditTargetTaskId(task.id);
                            setTargetUserId(friends[0].id);
                            setNewTargetVal(targetF1?.target_value || 0);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-all"
                        >
                          Modify Targets
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 italic">Head Protected</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Target History Audit Preview */}
      <div className="p-5 rounded-2xl bg-slate-950/40 border border-slate-800 space-y-3">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-indigo-400" /> Target Immutability Guarantee
        </h4>
        <p className="text-xs text-slate-400 leading-relaxed">
          SahaSiddhi maintains full effective-dated target history. Changing a habit&apos;s target today will not overwrite or distort your past monthly records, streaks, or completion statistics. Past days always calculate against the target active on that specific date.
        </p>
      </div>

      {/* Create Habit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateTask} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-400" />
              Add New Shared Habit (Head Authority)
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Habit Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning Yoga, System Design Reading"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Brief context or rules"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Measurement Type</label>
                  <select
                    value={measurementType}
                    onChange={(e) => setMeasurementType(e.target.value as MeasurementType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                  >
                    <option value="duration">Duration</option>
                    <option value="numeric">Numeric</option>
                    <option value="boolean">Boolean</option>
                    <option value="count">Count</option>
                    <option value="max_limit">Max Limit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Unit</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. min, L, pages"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Task Owner</label>
                  <select
                    value={ownerId}
                    onChange={(e) => setOwnerId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                  >
                    {friends.map((f) => (
                      <option key={f.id} value={f.id}>{f.full_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Initial Targets */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-semibold text-indigo-400 block mb-1">
                    {friends[0].full_name.split(' ')[0]}&apos;s Target
                  </label>
                  <input
                    type="number"
                    required
                    value={f1Target}
                    onChange={(e) => setF1Target(parseFloat(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-emerald-400 block mb-1">
                    {friends[1].full_name.split(' ')[0]}&apos;s Target
                  </label>
                  <input
                    type="number"
                    required
                    value={f2Target}
                    onChange={(e) => setF2Target(parseFloat(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
              >
                Create Habit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modify Target Modal */}
      {editTargetTaskId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleUpdateTargetSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              Adjust Habit Target (Head Action)
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Select Friend</label>
                <select
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                >
                  {friends.map((f) => (
                    <option key={f.id} value={f.id}>{f.full_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">New Target Value</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={newTargetVal}
                  onChange={(e) => setNewTargetVal(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Effective Date</label>
                <input
                  type="date"
                  required
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Reason for Target Change</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scaling up for marathon training, midterm adjustments"
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditTargetTaskId(null)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
              >
                Save Effective-Dated Target
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
