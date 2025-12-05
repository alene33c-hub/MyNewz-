import React from 'react';

interface ExportModalProps {
  onClose: () => void;
  videoUrl: string | null;
}

export const ExportModal: React.FC<ExportModalProps> = ({ onClose, videoUrl }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-blue-500 w-full max-w-md text-center">
        <h3 className="text-2xl font-bold text-blue-300 mb-4">Export & Share</h3>

        {videoUrl ? (
          <>
            <p className="text-gray-300 mb-4">Your video has been successfully generated!</p>
            <div className="mb-6">
              <video src={videoUrl} controls className="max-w-full h-auto rounded-md object-contain mx-auto border border-gray-600"></video>
            </div>
            <a
              href={videoUrl}
              download={`my-newz-video-${Date.now()}.mp4`}
              className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-5 rounded-lg transition-transform transform hover:scale-105 mb-4 mr-2"
            >
              Download MP4
            </a>
            <button
              onClick={() => alert('Share functionality would be implemented here!')}
              className="inline-block bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-5 rounded-lg transition-transform transform hover:scale-105 mb-4"
            >
              Share to Social
            </button>
          </>
        ) : (
          <p className="text-gray-400 mb-6">No video URL provided for export.</p>
        )}

        <button
          onClick={onClose}
          className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-5 rounded-lg transition-transform transform hover:scale-105 mt-4"
        >
          Close
        </button>
      </div>
    </div>
  );
};