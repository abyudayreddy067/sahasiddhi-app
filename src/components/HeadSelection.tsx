'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Crown,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  UserCheck,
  History
} from 'lucide-react';

export const HeadSelection: React.FC = () => {
  const {
    currentUser,
    friends,
    group,
    headProposals,
    headApprovals,
    proposeHead,
    voteHeadProposal
  } = useApp();

  const [candidateId, setCandidateId] = useState<string>(friends[0].id);
  const [proposalReason, setProposalReason] = useState<string>('');
  const [voteRemarks, setVoteRemarks] = useState<string>('');

  const currentHead = friends.find((f) => f.id === group.current_head_id);
  const pendingProposal = headProposals.find((p) => p.status === 'pending');

  const pendingApprovals = pendingProposal
    ? headApprovals.filter((a) => a.proposal_id === pendingProposal.id)
    : [];
  const hasUserVotedPending = pendingProposal
    ? pendingApprovals.some((a) => a.user_id === currentUser.id)
    : false;

  const handlePropose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalReason.trim()) {
      alert('Please state a reason for proposing this Head candidate.');
      return;
    }
    proposeHead(candidateId, proposalReason);
    setProposalReason('');
  };

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      {/* Current Head Status Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] flex items-center justify-center text-[#C2820C] shadow-2xs">
              <Crown className="w-6 h-6 fill-[#C2820C]" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#A16207] uppercase tracking-wider block">
                Currently Mutually Approved Head
              </span>
              <h2 className="text-xl font-serif font-bold text-[#2B2521] mt-0.5">
                {currentHead ? currentHead.full_name : 'No Head Approved Yet (Setup Required)'}
              </h2>
              <p className="text-xs text-[#78716C] mt-1">
                Only the Head has permission to add shared habits, change target values, and configure scoring rules.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D5] text-xs font-medium text-[#78716C]">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <span>Mutual 2-Friend Consent Required</span>
          </div>
        </div>
      </div>

      {/* Active Proposal Section (If Any) */}
      {pendingProposal ? (
        <div className="bg-white border-2 border-[#C2820C] rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#C2820C] animate-spin" />
              <h3 className="text-base font-serif font-bold text-[#2B2521]">Pending Head Appointment Proposal</h3>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-[#FAF5EC] text-[#A16207] border border-[#E8E2D5] font-semibold">
              Awaiting Mutual Sign-off
            </span>
          </div>

          <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E2D5] space-y-2">
            <p className="text-sm text-[#2B2521]">
              <strong>Proposed Candidate:</strong>{' '}
              <span className="text-[#C2820C] font-semibold">
                {friends.find((f) => f.id === pendingProposal.candidate_user_id)?.full_name}
              </span>
            </p>
            <p className="text-xs text-[#78716C]">
              <strong>Reason:</strong> {pendingProposal.proposal_reason}
            </p>
            <p className="text-[11px] text-[#A8A29E]">
              Proposed on {new Date(pendingProposal.created_at).toLocaleDateString()} by{' '}
              {friends.find((f) => f.id === pendingProposal.proposed_by)?.full_name}
            </p>
          </div>

          {/* Voting controls */}
          {!hasUserVotedPending ? (
            <div className="space-y-3 pt-2">
              <input
                type="text"
                placeholder="Optional remarks on this appointment decision..."
                value={voteRemarks}
                onChange={(e) => setVoteRemarks(e.target.value)}
                className="w-full bg-white border border-[#E8E2D5] rounded-xl px-3.5 py-2 text-xs text-[#2B2521] outline-none focus:border-[#C2820C]"
              />
              <div className="flex items-center gap-3">
                <button
                  onClick={() => voteHeadProposal(pendingProposal.id, 'approved', voteRemarks)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs transition-all shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve Proposal
                </button>
                <button
                  onClick={() => voteHeadProposal(pendingProposal.id, 'rejected', voteRemarks)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white font-semibold text-xs transition-all shadow-sm"
                >
                  <XCircle className="w-4 h-4" /> Reject Proposal
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-[#EBF5ED] border border-[#B7E4BE] rounded-xl text-xs text-[#15803D] flex items-center gap-2 font-medium">
              <UserCheck className="w-4 h-4" />
              <span>You have recorded your vote on this proposal. Awaiting peer decision.</span>
            </div>
          )}
        </div>
      ) : (
        /* Propose New Head Form */
        <form onSubmit={handlePropose} className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <h3 className="text-base font-serif font-bold text-[#2B2521] flex items-center gap-2">
            <Crown className="w-4 h-4 text-[#C2820C]" />
            Propose a New Head
          </h3>
          <p className="text-xs text-[#78716C]">
            Either friend can propose Nitish or Abyuday. Both friends must explicitly approve before the appointment takes effect.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-xs font-semibold text-[#78716C] mb-1.5 block">Nominate Candidate</label>
              <select
                value={candidateId}
                onChange={(e) => setCandidateId(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] font-semibold outline-none focus:border-[#C2820C]"
              >
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.full_name} {f.id === currentUser.id ? '(You)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] mb-1.5 block">Reason for Nomination</label>
              <input
                type="text"
                required
                value={proposalReason}
                onChange={(e) => setProposalReason(e.target.value)}
                placeholder="e.g. Taking charge of Q2 DSA and fitness routine orchestration"
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none focus:border-[#C2820C]"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#C2820C] hover:bg-[#A16207] text-white font-semibold text-xs transition-all shadow-sm"
            >
              Submit Proposal for Mutual Approval
            </button>
          </div>
        </form>
      )}

      {/* Historical Appointments Audit Table */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h3 className="text-base font-serif font-bold text-[#2B2521] flex items-center gap-2">
          <History className="w-4 h-4 text-[#A16207]" />
          Head Appointment Proposal History
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] text-[#78716C] uppercase tracking-wider border-b border-[#E8E2D5]">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Proposed Candidate</th>
                <th className="py-3 px-4">Proposed By</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D5]">
              {headProposals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#78716C]">
                    No historical proposals yet.
                  </td>
                </tr>
              ) : (
                headProposals.map((prop) => {
                  const candidate = friends.find((f) => f.id === prop.candidate_user_id);
                  const proposer = friends.find((f) => f.id === prop.proposed_by);
                  return (
                    <tr key={prop.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                      <td className="py-3 px-4 text-[#78716C]">{new Date(prop.created_at).toLocaleDateString()}</td>
                      <td className="py-3 px-4 font-semibold text-[#2B2521]">{candidate?.full_name}</td>
                      <td className="py-3 px-4 text-[#57534E]">{proposer?.full_name}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            prop.status === 'approved'
                              ? 'bg-[#EBF5ED] text-[#15803D] border border-[#B7E4BE]'
                              : prop.status === 'rejected'
                              ? 'bg-[#FDF2F0] text-[#C2410C] border border-[#F5C2BC]'
                              : 'bg-[#FDF7E7] text-[#9A6700] border border-[#F3DE9A]'
                          }`}
                        >
                          {prop.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#78716C] max-w-xs truncate">{prop.proposal_reason || '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
