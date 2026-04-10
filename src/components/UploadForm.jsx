import React, { useState } from 'react';

const UploadForm = ({ onUploadComplete }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
    setError('');
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select at least one file');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    try {
      const endpoint = files.length === 1 ? '/api/upload/image' : '/api/upload/batch';
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message);
        setFiles([]);
        if (onUploadComplete) {
          onUploadComplete(data);
        }
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (err) {
      setError('Error uploading files: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-form">
      <h3>Upload Medical Image</h3>
      
      <div className="upload-area">
        <input
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.gif,.dcm"
          onChange={handleFileChange}
          disabled={uploading}
        />
        
        {files.length > 0 && (
          <div className="file-list">
            <p>{files.length} file(s) selected:</p>
            <ul>
              {files.map((file, idx) => (
                <li key={idx}>{file.name}</li>
              ))}
            </ul>
          </div>
        )}

        <button 
          onClick={handleUpload}
          disabled={uploading || files.length === 0}
          className="upload-btn"
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
    </div>
  );
};

export default UploadForm;
