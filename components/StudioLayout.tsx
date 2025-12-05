import React, { useState, useEffect, useCallback, useContext } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { UserContext } from '../App';
import { ActivePanel, Project } from '../types';
import { ProjectDashboard } from './ProjectDashboard';
import { AnchorCreator } from './AnchorCreator';
import { SegmentEditor } from './SegmentEditor';
import { LineupEditor } from './LineupEditor';
import { AdminDashboard } from './AdminDashboard';
import { LiveChat } from './LiveChat';
import { ImageGenerator } from './ImageGenerator';
import { VideoGenerator } from './VideoGenerator';
import { ImageEditor } from './ImageEditor';
import { ImageAnalyzer } from './ImageAnalyzer';
import { AudioTranscriber } from './AudioTranscriber';
import { MapsSearch } from './MapsSearch';
import { HelpGuide } from './HelpGuide';
import { StationBranding } from './StationBranding'; // Import the new StationBranding component
import { STORAGE_WARNING_MESSAGE } from '../constants';


interface StudioLayoutProps {
  onLogout: () => void;
}

export const StudioLayout: React.FC<StudioLayoutProps> = ({ onLogout }) => {
  const [activePanel, setActivePanel] = useState<ActivePanel>(ActivePanel.Project);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [adminBroadcast, setAdminBroadcast] = useState('');
  const [showStorageWarning, setShowStorageWarning] = useState(false);

  const userContext = useContext(UserContext);

  if (!userContext) {
    throw new Error("StudioLayout must be used within a UserContext.Provider");
  }

  const { user } = userContext;

  useEffect(() => {
    // Simulate loading a default project or last active project
    if (user && !currentProject) {
      const storedProject = localStorage.getItem(`myNewzProject_${user.id}`);
      if (storedProject) {
        setCurrentProject(JSON.parse(storedProject));
      } else {
        setCurrentProject({
          id: 'default-project',
          name: 'My First News Broadcast',
          lastEdited: new Date(),
          segments: [],
          anchors: [],
        });
      }
    }
  }, [user, currentProject]);

  useEffect(() => {
    // Autosave functionality
    if (user && currentProject) {
      const timer = setTimeout(() => {
        localStorage.setItem(`myNewzProject_${user.id}`, JSON.stringify(currentProject));
        console.log('Project autosaved!');
      }, 5000); // Autosave every 5 seconds
      return () => clearTimeout(timer);
    }
  }, [user, currentProject]);

  // Handle storage warning display
  useEffect(() => {
    if (user) {
      // Simulate checking for large storage usage
      const hasAcceptedStorageWarning = localStorage.getItem('myNewzStorageWarningAccepted');
      if (!hasAcceptedStorageWarning) {
        setShowStorageWarning(true);
      }
    }
  }, [user]);

  const handleAcceptStorageWarning = useCallback(() => {
    localStorage.setItem('myNewzStorageWarningAccepted', 'true');
    setShowStorageWarning(false);
  }, []);

  const renderPanel = useCallback(() => {
    if (!currentProject) return <div className="p-8 text-center text-gray-400">Loading project...</div>;

    switch (activePanel) {
      case ActivePanel.Project:
        return (
          <ProjectDashboard
            project={currentProject}
            onUpdateProject={setCurrentProject}
            onCreateNewProject={() => alert('New project created!')} // Placeholder
          />
        );
      case ActivePanel.StationBranding:
        return (
          <StationBranding
            project={currentProject}
            onUpdateProject={setCurrentProject}
          />
        );
      case ActivePanel.Anchors:
        return (
          <AnchorCreator
            project={currentProject}
            onUpdateProject={setCurrentProject}
          />
        );
      case ActivePanel.Segments:
        return (
          <SegmentEditor
            project={currentProject}
            onUpdateProject={setCurrentProject}
          />
        );
      case ActivePanel.LiveChat:
        return <LiveChat />;
      case ActivePanel.ImageGen:
        return <ImageGenerator />;
      case ActivePanel.VideoGen:
        return <VideoGenerator />;
      case ActivePanel.ImageEdit:
        return <ImageEditor />;
      case ActivePanel.ImageAnalyze:
        return <ImageAnalyzer />;
      case ActivePanel.AudioTranscribe:
        return <AudioTranscriber />;
      case ActivePanel.MapsSearch:
        return <MapsSearch />;
      case ActivePanel.HelpGuide:
        return <HelpGuide />;
      case ActivePanel.Admin:
        if (user?.isAdmin) {
          return <AdminDashboard setAdminBroadcast={setAdminBroadcast} />;
        }
        return <div className="p-8 text-center text-red-500">Access Denied: Admins only.</div>;
      default:
        return <div className="p-8 text-center text-gray-400">Select a feature from the sidebar.</div>;
    }
  }, [activePanel, currentProject, user]);


  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header onLogout={onLogout} adminBroadcast={adminBroadcast} />

      {showStorageWarning && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 p-8 rounded-lg shadow-xl max-w-lg text-center border border-yellow-500">
            <h3 className="text-2xl font-bold text-yellow-300 mb-4">Important Storage Information</h3>
            <p className="text-gray-200 mb-6 leading-relaxed">
              {STORAGE_WARNING_MESSAGE}
            </p>
            <button
              onClick={handleAcceptStorageWarning}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105"
            >
              Understand & Accept
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <Sidebar setActivePanel={setActivePanel} activePanel={activePanel} />
        <main className="flex-1 p-6 overflow-y-auto bg-gray-900 relative">
          {renderPanel()}
        </main>
      </div>
    </div>
  );
};