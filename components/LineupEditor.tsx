import React, { useState, useCallback } from 'react';
import { Project, Segment } from '../types';

interface LineupEditorProps {
  project: Project;
  onUpdateProject: (project: Project) => void;
}

export const LineupEditor: React.FC<LineupEditorProps> = ({ project, onUpdateProject }) => {
  const [draggingSegmentId, setDraggingSegmentId] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, segmentId: string) => {
    setDraggingSegmentId(segmentId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', segmentId); // For Firefox
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault(); // Allows us to drop
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, targetSegmentId: string) => {
    e.preventDefault();
    if (!draggingSegmentId || draggingSegmentId === targetSegmentId) return;

    const draggedSegment = project.segments.find((s) => s.id === draggingSegmentId);
    if (!draggedSegment) return;

    const updatedSegments = project.segments.filter((s) => s.id !== draggingSegmentId);
    const targetIndex = updatedSegments.findIndex((s) => s.id === targetSegmentId);

    if (targetIndex !== -1) {
      updatedSegments.splice(targetIndex, 0, draggedSegment);
    } else {
      updatedSegments.push(draggedSegment); // Should not happen if target exists
    }

    onUpdateProject({ ...project, segments: updatedSegments });
    setDraggingSegmentId(null);
  }, [draggingSegmentId, project, onUpdateProject]);

  const handleDragEnd = useCallback(() => {
    setDraggingSegmentId(null);
  }, []);

  const handleRemoveFromLineup = useCallback((segmentId: string) => {
    // In a real app, this might just unassign it or move to an 'available' pool.
    // Here, for simplicity, we'll remove it, but keep the original segment in the project's segments array
    // without altering the actual project.segments for this demo.
    // If we wanted to persist order, we would manage project.segments.
    alert(`Segment ${segmentId} removed from lineup. (This is a simplified demo)`);
  }, []);

  if (project.segments.length === 0) {
    return (
      <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 text-center text-gray-400">
        <h2 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400">
          Lineup Editor
        </h2>
        <p className="mb-4">No segments available to add to the lineup.</p>
        <p>Go to the "Segments" tab to create some news segments first!</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400 mb-6">
        News Lineup Editor
      </h2>

      <div className="flex-1 overflow-y-auto pr-2">
        <h3 className="text-2xl font-semibold text-gray-200 mb-4">Current Lineup</h3>
        {project.segments.length === 0 ? (
          <p className="text-gray-400 italic">Drag segments here to build your lineup.</p>
        ) : (
          <div className="space-y-4">
            {project.segments.map((segment, index) => {
              const assignedAnchor = project.anchors.find(a => a.id === segment.anchorId);
              return (
                <div
                  key={segment.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, segment.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, segment.id)}
                  onDragEnd={handleDragEnd}
                  className={`relative p-5 bg-gray-700 rounded-lg shadow-md border ${draggingSegmentId === segment.id ? 'border-blue-500 ring-2 ring-blue-500' : 'border-gray-600'}
                  flex items-center space-x-4 cursor-grab hover:bg-gray-600 transition-colors`}
                >
                  <span className="text-xl font-bold text-blue-400">{index + 1}.</span>
                  <div className="flex-grow">
                    <h4 className="font-semibold text-white text-lg">{segment.title}</h4>
                    <p className="text-sm text-gray-300 line-clamp-1">{segment.script}</p>
                    <p className="text-xs text-gray-400">
                      Anchor: {assignedAnchor?.name || 'N/A'} | Duration: {segment.duration}s
                    </p>
                  </div>
                  {segment.mediaUrl && (
                    <div className="w-20 h-14 rounded-md overflow-hidden flex-shrink-0">
                      {segment.mediaUrl.startsWith('data:image') ? (
                        <img src={segment.mediaUrl} alt="Segment Media" className="object-cover w-full h-full" />
                      ) : (
                        <video src={segment.mediaUrl} className="object-cover w-full h-full" muted></video>
                      )}
                    </div>
                  )}
                  <button
                    onClick={() => handleRemoveFromLineup(segment.id)}
                    className="text-red-400 hover:text-red-300 p-2 rounded-full hover:bg-red-800 transition-colors"
                    title="Remove from Lineup"
                  >
                    ✖️
                  </button>
                  {draggingSegmentId === segment.id && (
                    <div className="absolute inset-0 bg-blue-500 bg-opacity-20 rounded-lg border-2 border-blue-400 animate-pulse"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-8 text-center">
        <button
          // This would trigger the actual video rendering pipeline in a full app
          onClick={() => alert('Full show preview/export initiated! (Backend rendering simulation)')}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75"
        >
          Preview Full Show
        </button>
      </div>
    </div>
  );
};