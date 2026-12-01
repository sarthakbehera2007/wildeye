import React, { useState } from 'react';
import { X, AlertTriangle, Send } from 'lucide-react';
import { api } from '../../services/api';
import { Incident } from '../../types';

interface NewIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIncidentCreated?: (created: Incident) => void;
}

export const NewIncidentModal: React.FC<NewIncidentModalProps> = ({
  isOpen,
  onClose,
  onIncidentCreated,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('High');
  const [category, setCategory] = useState('Human-Wildlife Conflict');
  const [locationName, setLocationName] = useState('Eastern Tea Plantation Fringe (Sector 3)');
  const [lat, setLat] = useState('26.5820');
  const [lon, setLon] = useState('93.1850');
  const [sourceDevice, setSourceDevice] = useState('DRONE-01');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please fill out the incident title and description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await api.createIncident({
        title,
        description,
        severity,
        category,
        location_lat: parseFloat(lat) || 26.582,
        location_lon: parseFloat(lon) || 93.185,
        location_name: locationName,
        source_device_id: sourceDevice,
      });

      if (onIncidentCreated) onIncidentCreated(created);
      onClose();
    } catch (err: any) {
      alert(`Error creating incident: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="command-card w-full max-w-lg p-5 space-y-4 border border-cyan-500/40 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono">
              Report Wildlife / Poaching Incident
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-mono mb-1">Incident Headline</label>
            <input
              type="text"
              required
              placeholder="e.g. Tiger Sighted Near Village Cattle Shed"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-400 mb-1">Severity Level</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="Critical">Critical (Immediate Danger)</option>
                <option value="High">High (Perimeter Breach)</option>
                <option value="Medium">Medium (Close Approach)</option>
                <option value="Low">Low (Observation)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="Human-Wildlife Conflict">Human-Wildlife Conflict</option>
                <option value="Poaching Suspect">Poaching Suspect</option>
                <option value="Injured Wildlife">Injured Wildlife</option>
                <option value="Perimeter Trespass">Perimeter Trespass</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-mono mb-1">Location Name & Sector</label>
            <input
              type="text"
              required
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 font-mono">
            <div>
              <label className="block text-slate-400 mb-1">Latitude</label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Longitude</label>
              <input
                type="text"
                value={lon}
                onChange={(e) => setLon(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Source Device</label>
              <select
                value={sourceDevice}
                onChange={(e) => setSourceDevice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              >
                <option value="DRONE-01">DRONE-01</option>
                <option value="DRONE-02">DRONE-02</option>
                <option value="DRONE-04">DRONE-04</option>
                <option value="CAM-S3-01">CAM-S3-01</option>
                <option value="Ranger Ground Report">Ranger Ground Report</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-mono mb-1">Field Observations</label>
            <textarea
              rows={3}
              required
              placeholder="Describe animal count, behavior, proximity to civilian settlement, and immediate containment needs..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-sans"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 font-mono cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold cursor-pointer transition shadow"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Logging...' : 'Dispatch Alert'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
