import React from 'react';
import { Material, PreviewResponse } from '../types';

interface PreviewPaneProps {
  material: Material | null;
  preview: PreviewResponse | null;
  onClose: () => void;
}

const PreviewPane: React.FC<PreviewPaneProps> = ({ material, preview, onClose }) => {
  if (!material || !preview) return null;

  const renderPreview = () => {
    switch (preview.kind) {
      case 'text':
        return (
          <pre className="text-preview">
            {preview.text}
          </pre>
        );
      
      case 'image':
        return (
          <img
            src={`data:${preview.mime};base64,${preview.base64}`}
            alt={material.name}
            className="image-preview"
          />
        );
      
      case 'pdf':
        return (
          <iframe
            src={`data:application/pdf;base64,${preview.base64}`}
            className="pdf-preview"
            title={material.name}
          />
        );
      
      default:
        return <div>Preview not available</div>;
    }
  };

  return (
    <div className="preview-pane">
      <div className="preview-header">
        <h3>👁️ {material.name}</h3>
        <button onClick={onClose} className="close-button" title="Close preview">×</button>
      </div>
      
      <div className="preview-content">
        {renderPreview()}
      </div>
      
      <div className="preview-info">
        <p><strong>Type:</strong> {material.ext.toUpperCase()}</p>
        <p><strong>Subject:</strong> {material.subject}</p>
        <p><strong>Size:</strong> {(material.size / 1024).toFixed(2)} KB</p>
        <p><strong>Uploaded:</strong> {new Date(material.createdAt).toLocaleString()}</p>
        {material.tags.length > 0 && (
          <p><strong>Tags:</strong> {material.tags.join(', ')}</p>
        )}
      </div>
    </div>
  );
};

export default PreviewPane;
