import React, { useState, useEffect } from 'react';
import { Eye, Search, Filter, Sparkles, CheckCircle, XCircle, Flag, ZoomIn, X } from 'lucide-react';
import { WildlifeDetection } from '../types';
import { api } from '../services/api';
import { wsService } from '../services/websocket';

export const WildlifeDetectionPage: React.FC = () => {
  const [detections, setDetections] = useState<WildlifeDetection[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [zoomedDetection, setZoomedDetection] = useState<WildlifeDetection | null>(null);

  const loadDetections = async () => {
    try {
      const data = await api.getDetections();
      setDetections(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadDetections();
    const unsub = wsService.on('detection.reviewed', (payload) => {
      setDetections((prev) =>
        prev.map((d) =>
          d.id === payload.data.detection_id
            ? { ...d, review_status: payload.data.review_status, reviewed_by: payload.data.reviewed_by }
            : d
        )
      );
    });
    return () => unsub();
  }, []);

  const handleReview = async (id: number, action: 'confirm' | 'reject' | 'flag') => {
    try {
      const updated = await api.reviewDetection(id, action, 'Wildlife AI Reviewer Studio');
      setDetections((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      if (zoomedDetection?.id === id) setZoomedDetection(updated);
    } catch (err: any) {
      alert(`Error updating review: ${err.message}`);
    }
  };

  const filtered = detections.filter((d) => {
    const matchesSearch =
      d.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.detection_code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecies = speciesFilter === 'All' || d.species.includes(speciesFilter);
    const matchesStatus = statusFilter === 'All' || d.review_status === statusFilter;
    return matchesSearch && matchesSpecies && matchesStatus;
  });

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1920px] mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <Eye className="w-5 h-5 text-emerald-400" />
            <h1 className="text-lg font-bold uppercase tracking-wider text-white font-mono">
              Wildlife AI Detection Studio
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Computer Vision Inference Triage • Species Identification & Confidence Verification
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs">
            YOLOv8 FAUNA (SIMULATED)
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono text-xs">
            {filtered.length} Detections Filtered
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="command-card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search species name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono">
          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Species</option>
            <option value="Elephant">Asian Elephant</option>
            <option value="Tiger">Bengal Tiger</option>
            <option value="Rhinoceros">One-Horned Rhino</option>
            <option value="Leopard">Indian Leopard</option>
            <option value="Buffalo">Water Buffalo</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Statuses</option>
            <option value="Confirmed">Confirmed Only</option>
            <option value="Pending">Pending Review</option>
            <option value="Flagged">Flagged</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Detection Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((det) => (
          <div
            key={det.id}
            className="command-card overflow-hidden flex flex-col justify-between group hover:border-cyan-500/50 transition"
          >
            {/* Image Preview with Bounding Box Overlay */}
            <div
              className="relative aspect-video overflow-hidden bg-slate-950 cursor-pointer"
              onClick={() => setZoomedDetection(det)}
            >
              <img
                src={det.evidence_image_url}
                alt={det.species}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute top-2 left-2 bg-slate-950/80 px-2 py-0.5 rounded text-[10px] font-mono text-cyan-300">
                {det.detection_code}
              </div>
              <div className="absolute top-2 right-2 flex items-center space-x-1">
                <span className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 px-2 py-0.5 rounded text-[10px] font-mono">
                  {(det.confidence * 100).toFixed(1)}% conf
                </span>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 transition">
                <span className="p-2 rounded-full bg-slate-900/80 text-white border border-slate-700">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Info Body */}
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">{det.species}</h3>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    det.review_status === 'Confirmed'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : det.review_status === 'Rejected'
                      ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                      : det.review_status === 'Flagged'
                      ? 'bg-yellow-950 text-yellow-300 border border-yellow-500/40'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {det.review_status}
                </span>
              </div>

              <p className="text-xs text-slate-400 line-clamp-2">{det.notes || 'No field notes logged.'}</p>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Source: {det.source_camera_id}</span>
                <span>{new Date(det.created_at).toLocaleTimeString()}</span>
              </div>

              {/* Review Buttons */}
              <div className="pt-2 flex items-center justify-end space-x-1.5">
                <button
                  onClick={() => handleReview(det.id, 'confirm')}
                  className="px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-mono cursor-pointer transition flex items-center space-x-1"
                >
                  <CheckCircle className="w-3 h-3" />
                  <span>Confirm</span>
                </button>
                <button
                  onClick={() => handleReview(det.id, 'reject')}
                  className="px-2.5 py-1 rounded bg-rose-950 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-mono cursor-pointer transition flex items-center space-x-1"
                >
                  <XCircle className="w-3 h-3" />
                  <span>Reject</span>
                </button>
                <button
                  onClick={() => handleReview(det.id, 'flag')}
                  className="px-2.5 py-1 rounded bg-yellow-950 hover:bg-yellow-900 border border-yellow-500/40 text-yellow-300 text-xs font-mono cursor-pointer transition flex items-center space-x-1"
                >
                  <Flag className="w-3 h-3" />
                  <span>Flag</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Zoom Modal */}
      {zoomedDetection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="command-card max-w-3xl w-full p-4 space-y-3 relative border border-cyan-500/50">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-mono text-xs text-cyan-400">
                {zoomedDetection.detection_code} — {zoomedDetection.species}
              </span>
              <button
                onClick={() => setZoomedDetection(null)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={zoomedDetection.evidence_image_url}
              alt={zoomedDetection.species}
              className="w-full max-h-[500px] object-contain rounded"
            />
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>Confidence: {(zoomedDetection.confidence * 100).toFixed(1)}%</span>
              <span>Source: {zoomedDetection.source_camera_id}</span>
              <span>Risk: {zoomedDetection.risk_category}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
