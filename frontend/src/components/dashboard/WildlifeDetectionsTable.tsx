import React, { useState } from 'react';
import {
  Eye,
  Search,
  CheckCircle,
  XCircle,
  Flag,
  Filter,
  Sparkles,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { WildlifeDetection } from '../../types';
import { api } from '../../services/api';

interface WildlifeDetectionsTableProps {
  detections: WildlifeDetection[];
  onDetectionReviewed?: (updated: WildlifeDetection) => void;
  onSelectDetection?: (detection: WildlifeDetection) => void;
}

export const WildlifeDetectionsTable: React.FC<WildlifeDetectionsTableProps> = ({
  detections,
  onDetectionReviewed,
  onSelectDetection,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const handleReviewAction = async (id: number, action: 'confirm' | 'reject' | 'flag') => {
    setUpdatingId(id);
    try {
      const updated = await api.reviewDetection(id, action, `Reviewed via Command Console`);
      if (onDetectionReviewed) onDetectionReviewed(updated);
    } catch (err: any) {
      alert(`Failed to review detection: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredDetections = detections.filter((det) => {
    const matchesSearch =
      det.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
      det.detection_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (det.notes && det.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === 'All' || det.review_status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="command-card p-4 space-y-3">
      {/* Table Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <Eye className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
            AI Wildlife Detections Review Queue
          </h2>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 border border-emerald-500/30 text-emerald-300">
            {filteredDetections.length} Sightings
          </span>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          {/* Search bar */}
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Filter species or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded pl-8 pr-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Rejected">Rejected</option>
            <option value="Flagged">Flagged</option>
          </select>
        </div>
      </div>

      {/* Detections List */}
      <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-[11px] font-mono uppercase bg-slate-950/70 text-slate-400 border-b border-slate-800 sticky top-0 z-10">
            <tr>
              <th className="py-2.5 px-3">Species & Code</th>
              <th className="py-2.5 px-2">Confidence</th>
              <th className="py-2.5 px-2">Risk</th>
              <th className="py-2.5 px-2">Source Sensor</th>
              <th className="py-2.5 px-2">Status</th>
              <th className="py-2.5 px-3 text-right">Review Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {filteredDetections.map((det) => {
              const isUpdating = updatingId === det.id;

              return (
                <tr
                  key={det.id}
                  className="hover:bg-slate-900/50 transition cursor-pointer"
                  onClick={() => onSelectDetection && onSelectDetection(det)}
                >
                  {/* Species & Image thumbnail */}
                  <td className="py-2 px-3">
                    <div className="flex items-center space-x-2.5">
                      {det.evidence_image_url ? (
                        <img
                          src={det.evidence_image_url}
                          alt={det.species}
                          className="w-10 h-10 rounded object-cover border border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                          <Eye className="w-4 h-4" />
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-slate-100 flex items-center space-x-1">
                          <span>{det.species}</span>
                          {det.count > 1 && (
                            <span className="text-[10px] px-1 rounded bg-slate-800 text-cyan-300 font-mono">
                              x{det.count}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5 flex items-center space-x-2">
                          <span className="text-cyan-400">{det.detection_code}</span>
                          <span>•</span>
                          <span>{new Date(det.created_at).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Confidence */}
                  <td className="py-2 px-2 font-mono">
                    <div className="flex items-center space-x-1.5">
                      <div className="w-12 bg-slate-900 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-400 h-full"
                          style={{ width: `${det.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-slate-200">{(det.confidence * 100).toFixed(1)}%</span>
                    </div>
                  </td>

                  {/* Risk Badge */}
                  <td className="py-2 px-2">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                        det.risk_category === 'Critical'
                          ? 'bg-rose-950 text-rose-400 border border-rose-500/40'
                          : det.risk_category === 'High'
                          ? 'bg-orange-950 text-orange-400 border border-orange-500/40'
                          : det.risk_category === 'Medium'
                          ? 'bg-amber-950 text-amber-400 border border-amber-500/40'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                      }`}
                    >
                      {det.risk_category}
                    </span>
                  </td>

                  {/* Source Device */}
                  <td className="py-2 px-2 font-mono text-[11px] text-slate-400">
                    <div>{det.source_camera_id}</div>
                    <div className="text-[10px] text-slate-500 truncate max-w-[120px]">
                      {det.location_source}
                    </div>
                  </td>

                  {/* Review Status */}
                  <td className="py-2 px-2">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        det.review_status === 'Confirmed'
                          ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40'
                          : det.review_status === 'Rejected'
                          ? 'bg-rose-900/40 text-rose-300 border border-rose-500/40'
                          : det.review_status === 'Flagged'
                          ? 'bg-yellow-900/40 text-yellow-300 border border-yellow-500/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {det.review_status}
                    </span>
                  </td>

                  {/* Quick Review Actions */}
                  <td className="py-2 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => handleReviewAction(det.id, 'confirm')}
                        disabled={isUpdating || det.review_status === 'Confirmed'}
                        title="Confirm Detection"
                        className="p-1.5 rounded bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 disabled:opacity-40 cursor-pointer transition"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleReviewAction(det.id, 'reject')}
                        disabled={isUpdating || det.review_status === 'Rejected'}
                        title="Reject False Positive"
                        className="p-1.5 rounded bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-300 disabled:opacity-40 cursor-pointer transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleReviewAction(det.id, 'flag')}
                        disabled={isUpdating || det.review_status === 'Flagged'}
                        title="Flag for Ranger Review"
                        className="p-1.5 rounded bg-yellow-950/70 hover:bg-yellow-900 border border-yellow-500/40 text-yellow-300 disabled:opacity-40 cursor-pointer transition"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredDetections.length === 0 && (
          <div className="p-6 text-center text-slate-500 text-xs font-mono">
            No wildlife detections matching current filters.
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <span>Labels: Demo YOLOv8 Inference Simulation</span>
        <span>All review actions persist to SQLite database</span>
      </div>
    </div>
  );
};
