import React, { useState, useCallback } from 'react';
import { Project } from '../types';

interface ProjectDashboardProps {
  project: Project;
  onUpdateProject: (project: Project) => void;
  onCreateNewProject: () => void;
}

export const ProjectDashboard: React.FC<ProjectDashboardProps> = ({
  project,
  onUpdateProject,
  onCreateNewProject,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newProjectName, setNewProjectName] = useState(project.name);

  const handleSaveProjectName = useCallback(() => {
    onUpdateProject({ ...project, name: newProjectName });
    setIsEditingName(false);
  }, [project, newProjectName, onUpdateProject]);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-400 mb-6">
        Project Dashboard
      </h2>

      <div className="mb-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
        <h3 className="text-xl font-semibold text-gray-200 mb-3 flex items-center">
          Project Name:
          {isEditingName ? (
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onBlur={handleSaveProjectName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveProjectName();
                if (e.key === 'Escape') setIsEditingName(false);
              }}
              className="ml-3 flex-1 bg-gray-700 border border-blue-500 rounded-md px-3 py-1 text-white focus:outline-none"
              autoFocus
            />
          ) : (
            <>
              <span className="ml-3 text-blue-400">{project.name}</span>
              <button
                onClick={() => setIsEditingName(true)}
                className="ml-4 text-gray-400 hover:text-blue-300 transition-colors"
                title="Edit Project Name"
              >
                ✏️
              </button>
            </>
          )}
        </h3>
        <p className="text-sm text-gray-400">
          Last Edited: {new Date(project.lastEdited).toLocaleString()}
        </p>
      </div>

      <div className="flex-1 mb-8 overflow-y-auto pr-2">
        <h3 className="text-2xl font-semibold text-gray-200 mb-4">Segments Overview</h3>
        {project.segments.length === 0 ? (
          <p className="text-gray-400 italic">No segments added yet. Go to the "Segments" tab to create one!</p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.segments.map((segment) => (
              <li key={segment.id} className="p-4 bg-gray-700 rounded-lg shadow flex items-center space-x-4">
                <span className="text-xl">{segment.mediaUrl ? '🎬' : '📝'}</span>
                <div>
                  <h4 className="font-semibold text-white">{segment.title}</h4>
                  <p className="text-sm text-gray-300">
                    Duration: {segment.duration}s | Anchor: {project.anchors.find(a => a.id === segment.anchorId)?.name || 'Unassigned'}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="text-center mt-auto pt-6">
        <button
          onClick={onCreateNewProject}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75"
        >
          Create New Project
        </button>
      </div>
    </div>
  );
};