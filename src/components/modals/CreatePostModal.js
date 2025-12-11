import React, { useState, useRef } from 'react';

const CreatePostModal = ({ currentUser, onClose, onPost, showToast }) => {
  const [composerText, setComposerText] = useState('');
  const [headerEnabled, setHeaderEnabled] = useState(false);
  const [headerText, setHeaderText] = useState('');
  const [headerFontSize, setHeaderFontSize] = useState(24);
  const [headerColor, setHeaderColor] = useState('#ffffff');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [showPollModal, setShowPollModal] = useState(false);
  const [poll, setPoll] = useState(null);
  const [posting, setPosting] = useState(false);
  
  const fileInputRef = useRef(null);
  const charCount = composerText.length;

  const handlePost = async () => {
    if (!composerText.trim() || posting) return;

    setPosting(true);
    try {
      const postData = {
        content: composerText,
        media: mediaFiles,
        header: headerEnabled ? { text: headerText, fontSize: headerFontSize, color: headerColor } : null,
        poll: poll
      };
      
      await onPost(postData);
      
      // Reset form
      setComposerText('');
      setHeaderEnabled(false);
      setHeaderText('');
      setHeaderFontSize(24);
      setHeaderColor('#ffffff');
      setMediaFiles([]);
      setPoll(null);
      onClose();
      showToast('Post created successfully!');
    } catch (error) {
      console.error('Post error:', error);
      showToast('Error creating post', 'error');
    } finally {
      setPosting(false);
    }
  };

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newMedia = files.map(file => ({
      file,
      url: URL.createObjectURL(file),
      type: file.type.startsWith('image') ? 'image' : 'video'
    }));

    setMediaFiles(prev => [...prev, ...newMedia]);
    showToast(`${files.length} file(s) added`);
  };

  const removeMedia = (index) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  const renderAvatar = (avatar) => {
    if (typeof avatar === 'string' && avatar.startsWith('http')) {
      return <img src={avatar} alt="Avatar" className="compose-avatar-img" />;
    }
    return <div className="compose-avatar-initial">{avatar || 'U'}</div>;
  };

  return (
    <>
      <div className="advanced-composer-overlay" onClick={onClose}>
        <div className="advanced-composer-modal" onClick={(e) => e.stopPropagation()}>
          <div className="composer-header-bar">
            <h3><i className="fas fa-feather-alt"></i> Create Post</h3>
            <button className="composer-close-btn" onClick={onClose}>
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="composer-content-area">
            {/* User Info */}
            <div className="composer-user-row">
              <div className="compose-avatar-wrapper">
                {renderAvatar(currentUser?.avatar)}
              </div>
              <div className="composer-user-details">
                <span className="composer-username">
                  {currentUser?.display_name || currentUser?.username || 'User'}
                </span>
                <span className="composer-visibility">
                  <i className="fas fa-globe"></i> Public
                </span>
              </div>
            </div>

            {/* Header Toggle */}
            <div className="header-toggle-section">
              <label className="header-toggle-label">
                <input
                  type="checkbox"
                  checked={headerEnabled}
                  onChange={(e) => setHeaderEnabled(e.target.checked)}
                />
                <span className="toggle-slider-custom"></span>
                <span className="toggle-text">Add Header Title</span>
              </label>
            </div>

            {/* Header Input (if enabled) */}
            {headerEnabled && (
              <div className="header-input-section">
                <input
                  type="text"
                  className="header-input"
                  placeholder="Enter your header title..."
                  value={headerText}
                  onChange={(e) => setHeaderText(e.target.value)}
                  maxLength={100}
                  style={{
                    fontSize: `${headerFontSize}px`,
                    color: headerColor
                  }}
                />
                <div className="header-controls">
                  <div className="header-control-group">
                    <label>Font Size</label>
                    <input
                      type="range"
                      min="16"
                      max="48"
                      value={headerFontSize}
                      onChange={(e) => setHeaderFontSize(parseInt(e.target.value))}
                      className="font-size-slider"
                    />
                    <span className="font-size-value">{headerFontSize}px</span>
                  </div>
                  <div className="header-control-group">
                    <label>Color</label>
                    <input
                      type="color"
                      value={headerColor}
                      onChange={(e) => setHeaderColor(e.target.value)}
                      className="color-picker"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Main Content */}
            <textarea
              className="composer-main-textarea"
              placeholder="What's happening?"
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              maxLength={500}
              rows={6}
            />

            <div className={`char-counter ${charCount > 450 ? 'warning' : charCount > 480 ? 'danger' : ''}`}>
              {charCount}/500
            </div>

            {/* Media Preview */}
            {mediaFiles.length > 0 && (
              <div className="media-preview-grid">
                {mediaFiles.map((media, index) => (
                  <div key={index} className="media-preview-card">
                    {media.type === 'image' ? (
                      <img src={media.url} alt="Preview" />
                    ) : (
                      <video src={media.url} controls />
                    )}
                    <button className="media-remove-btn" onClick={() => removeMedia(index)}>
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Poll Preview */}
            {poll && (
              <div className="poll-preview-card">
                <div className="poll-preview-header">
                  <i className="fas fa-poll"></i>
                  <span>Poll: {poll.question}</span>
                  <button className="remove-poll-btn" onClick={() => setPoll(null)}>
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                <div className="poll-preview-options">
                  {poll.options.map((opt, idx) => (
                    <div key={idx} className="poll-preview-option">{opt}</div>
                  ))}
                </div>
                <div className="poll-preview-duration">
                  Duration: {poll.duration} days
                </div>
              </div>
            )}

            {/* Tools Bar */}
            <div className="composer-tools-bar">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*,video/*"
                multiple
                onChange={handleMediaUpload}
                style={{ display: 'none' }}
              />
              <button
                className="tool-btn"
                onClick={() => fileInputRef.current.click()}
                title="Upload Media"
              >
                <i className="fas fa-image"></i>
              </button>
              <button
                className="tool-btn"
                onClick={() => setShowPollModal(true)}
                title="Create Poll"
              >
                <i className="fas fa-poll"></i>
              </button>
              <button
                className="tool-btn"
                onClick={() => showToast('GIF picker coming soon!')}
                title="Add GIF"
              >
                <i className="fas fa-gift"></i>
              </button>
              <button
                className="tool-btn"
                onClick={() => showToast('Location coming soon!')}
                title="Add Location"
              >
                <i className="fas fa-map-marker-alt"></i>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="composer-footer-bar">
            <button className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-post-main"
              onClick={handlePost}
              disabled={!composerText.trim() || posting}
            >
              {posting ? (
                <><i className="fas fa-spinner fa-spin"></i> Posting...</>
              ) : (
                <><i className="fas fa-paper-plane"></i> Post</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Poll Modal */}
      {showPollModal && (
        <PollCreationModal
          onClose={() => setShowPollModal(false)}
          onCreatePoll={(pollData) => {
            setPoll(pollData);
            setShowPollModal(false);
            showToast('Poll added to post!');
          }}
        />
      )}

      <style>{`
        .advanced-composer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeIn 0.2s ease;
        }

        .advanced-composer-modal {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 20px;
          width: 90%;
          max-width: 650px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
          animation: slideUp 0.3s ease;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          overflow: hidden;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .composer-header-bar {
          padding: 20px 25px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--surface);
        }

        .composer-header-bar h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: var(--text);
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .composer-header-bar h3 i {
          color: var(--primary);
        }

        .composer-close-btn {
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .composer-close-btn:hover {
          background: rgba(255, 0, 128, 0.2);
          border-color: var(--primary);
          transform: rotate(90deg);
        }

        .composer-content-area {
          padding: 25px;
          overflow-y: auto;
          flex: 1;
        }

        .composer-user-row {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 20px;
        }

        .compose-avatar-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid var(--primary);
        }

        .compose-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .compose-avatar-initial {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--primary-gradient);
          color: white;
          font-size: 20px;
          font-weight: 700;
        }

        .composer-user-details {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .composer-username {
          font-size: 16px;
          font-weight: 600;
          color: var(--text);
        }

        .composer-visibility {
          font-size: 13px;
          color: var(--text-dim);
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .header-toggle-section {
          margin-bottom: 15px;
          padding: 15px;
          background: var(--surface);
          border-radius: 12px;
          border: 1px solid var(--border);
        }

        .header-toggle-label {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          user-select: none;
        }

        .header-toggle-label input[type="checkbox"] {
          display: none;
        }

        .toggle-slider-custom {
          width: 48px;
          height: 26px;
          background: var(--border);
          border-radius: 13px;
          position: relative;
          transition: all 0.3s ease;
        }

        .toggle-slider-custom::after {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          background: white;
          border-radius: 50%;
          top: 3px;
          left: 3px;
          transition: all 0.3s ease;
        }

        .header-toggle-label input:checked + .toggle-slider-custom {
          background: var(--primary-gradient);
        }

        .header-toggle-label input:checked + .toggle-slider-custom::after {
          left: 25px;
        }

        .toggle-text {
          font-size: 15px;
          font-weight: 600;
          color: var(--text);
        }

        .header-input-section {
          margin-bottom: 20px;
          padding: 20px;
          background: rgba(255, 0, 128, 0.05);
          border: 2px solid var(--primary);
          border-radius: 15px;
          animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .header-input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          font-weight: 700;
          margin-bottom: 15px;
          padding: 10px;
        }

        .header-controls {
          display: flex;
          gap: 25px;
          align-items: center;
        }

        .header-control-group {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .header-control-group label {
          font-size: 13px;
          color: var(--text-dim);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .font-size-slider {
          width: 120px;
          height: 6px;
          -webkit-appearance: none;
          appearance: none;
          background: var(--border);
          border-radius: 3px;
          outline: none;
        }

        .font-size-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          background: var(--primary-gradient);
          border-radius: 50%;
          cursor: pointer;
        }

        .font-size-value {
          font-size: 14px;
          font-weight: 600;
          color: var(--primary);
          min-width: 45px;
        }

        .color-picker {
          width: 50px;
          height: 32px;
          border: 2px solid var(--border);
          border-radius: 8px;
          cursor: pointer;
          background: transparent;
        }

        .composer-main-textarea {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 15px;
          color: var(--text);
          font-size: 16px;
          line-height: 1.5;
          resize: none;
          outline: none;
          transition: all 0.3s ease;
        }

        .composer-main-textarea:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(255, 0, 128, 0.1);
        }

        .char-counter {
          text-align: right;
          font-size: 13px;
          color: var(--text-dim);
          margin-top: 8px;
          font-weight: 600;
        }

        .char-counter.warning {
          color: var(--warning);
        }

        .char-counter.danger {
          color: var(--error);
        }

        .media-preview-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 12px;
          margin-top: 15px;
        }

        .media-preview-card {
          position: relative;
          border-radius: 12px;
          overflow: hidden;
          aspect-ratio: 1;
          border: 2px solid var(--border);
          background: var(--surface);
        }

        .media-preview-card img,
        .media-preview-card video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .media-remove-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.8);
          border: none;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .media-remove-btn:hover {
          background: var(--error);
          transform: scale(1.1);
        }

        .poll-preview-card {
          margin-top: 15px;
          padding: 15px;
          background: var(--surface);
          border: 2px solid var(--accent);
          border-radius: 12px;
        }

        .poll-preview-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
          color: var(--text);
          font-weight: 600;
        }

        .poll-preview-header i {
          color: var(--accent);
        }

        .remove-poll-btn {
          margin-left: auto;
          background: transparent;
          border: none;
          color: var(--text-dim);
          cursor: pointer;
          padding: 5px;
          transition: all 0.3s ease;
        }

        .remove-poll-btn:hover {
          color: var(--error);
        }

        .poll-preview-options {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 10px;
        }

        .poll-preview-option {
          padding: 10px 15px;
          background: rgba(0, 255, 136, 0.1);
          border: 1px solid var(--accent);
          border-radius: 8px;
          color: var(--text);
          font-size: 14px;
        }

        .poll-preview-duration {
          font-size: 13px;
          color: var(--text-dim);
        }

        .composer-tools-bar {
          display: flex;
          gap: 10px;
          margin-top: 20px;
          padding-top: 15px;
          border-top: 1px solid var(--border);
        }

        .tool-btn {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: var(--surface);
          border: 1px solid var(--border);
          color: var(--primary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          font-size: 18px;
        }

        .tool-btn:hover {
          background: rgba(255, 0, 128, 0.1);
          border-color: var(--primary);
          transform: translateY(-2px);
        }

        .composer-footer-bar {
          padding: 20px 25px;
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          background: var(--surface);
        }

        .btn-cancel {
          padding: 12px 24px;
          border-radius: 10px;
          background: transparent;
          border: 1px solid var(--border);
          color: var(--text);
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-cancel:hover {
          background: var(--bg-secondary);
          border-color: var(--text-dim);
        }

        .btn-post-main {
          padding: 12px 32px;
          border-radius: 10px;
          background: var(--primary-gradient);
          border: none;
          color: white;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-post-main:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 0, 128, 0.4);
        }

        .btn-post-main:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .advanced-composer-modal {
            width: 100%;
            height: 100%;
            max-height: 100vh;
            border-radius: 0;
          }

          .header-controls {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }
        }
      `}</style>
    </>
  );
};

// Poll Creation Modal Component
const PollCreationModal = ({ onClose, onCreatePoll }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [duration, setDuration] = useState(1);
  const [allowMultiple, setAllowMultiple] = useState(false);

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleCreate = () => {
    const validOptions = options.filter(opt => opt.trim() !== '');
    if (!question.trim() || validOptions.length < 2) {
      return;
    }
    onCreatePoll({
      question: question.trim(),
      options: validOptions,
      duration,
      allowMultiple
    });
  };

  return (
    <div className="poll-modal-overlay" onClick={onClose}>
      <div className="poll-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="poll-modal-header">
          <h3><i className="fas fa-poll"></i> Create Poll</h3>
          <button className="poll-close-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="poll-modal-body">
          <div className="poll-input-group">
            <label>Question</label>
            <input
              type="text"
              className="poll-question-input"
              placeholder="Ask a question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              maxLength={200}
            />
          </div>

          <div className="poll-options-section">
            <label>Options</label>
            {options.map((option, index) => (
              <div key={index} className="poll-option-row">
                <input
                  type="text"
                  className="poll-option-input"
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  maxLength={100}
                />
                {options.length > 2 && (
                  <button
                    className="remove-option-btn"
                    onClick={() => removeOption(index)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>
            ))}
            {options.length < 6 && (
              <button className="add-option-btn" onClick={addOption}>
                <i className="fas fa-plus"></i> Add Option
              </button>
            )}
          </div>

          <div className="poll-settings-row">
            <div className="poll-setting">
              <label>Duration (days)</label>
              <select
                className="poll-duration-select"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
              >
                <option value="1">1 day</option>
                <option value="3">3 days</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
              </select>
            </div>

            <div className="poll-setting checkbox">
              <label>
                <input
                  type="checkbox"
                  checked={allowMultiple}
                  onChange={(e) => setAllowMultiple(e.target.checked)}
                />
                <span>Allow multiple selections</span>
              </label>
            </div>
          </div>
        </div>

        <div className="poll-modal-footer">
          <button className="btn-cancel-poll" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-create-poll"
            onClick={handleCreate}
            disabled={!question.trim() || options.filter(o => o.trim()).length < 2}
          >
            <i className="fas fa-check"></i> Create Poll
          </button>
        </div>

        <style>{`
          .poll-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            backdrop-filter: blur(8px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10001;
            animation: fadeIn 0.2s ease;
          }

          .poll-modal-container {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 20px;
            width: 90%;
            max-width: 500px;
            animation: slideUp 0.3s ease;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          }

          .poll-modal-header {
            padding: 20px 25px;
            border-bottom: 1px solid var(--border);
            display: flex;
            align-items: center;
            justify-content: space-between;
          }

          .poll-modal-header h3 {
            margin: 0;
            font-size: 18px;
            font-weight: 700;
            color: var(--text);
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .poll-modal-header h3 i {
            color: var(--accent);
          }

          .poll-close-btn {
            background: transparent;
            border: 1px solid var(--border);
            border-radius: 50%;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--text);
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .poll-close-btn:hover {
            background: rgba(255, 0, 128, 0.2);
            border-color: var(--primary);
          }

          .poll-modal-body {
            padding: 25px;
          }

          .poll-input-group {
            margin-bottom: 20px;
          }

          .poll-input-group label {
            display: block;
            margin-bottom: 8px;
            font-size: 14px;
            font-weight: 600;
            color: var(--text);
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .poll-question-input {
            width: 100%;
            padding: 12px 15px;
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 10px;
            color: var(--text);
            font-size: 15px;
            outline: none;
            transition: all 0.3s ease;
          }

          .poll-question-input:focus {
            border-color: var(--accent);
            box-shadow: 0 0 0 3px rgba(0, 255, 136, 0.1);
          }

          .poll-options-section {
            margin-bottom: 20px;
          }

          .poll-options-section > label {
            display: block;
            margin-bottom: 12px;
            font-size: 14px;
            font-weight: 600;
            color: var(--text);
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .poll-option-row {
            display: flex;
            gap: 10px;
            margin-bottom: 10px;
          }

          .poll-option-input {
            flex: 1;
            padding: 12px 15px;
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 10px;
            color: var(--text);
            font-size: 14px;
            outline: none;
            transition: all 0.3s ease;
          }

          .poll-option-input:focus {
            border-color: var(--accent);
            box-shadow: 0 0 0 3px rgba(0, 255, 136, 0.1);
          }

          .remove-option-btn {
            width: 40px;
            height: 40px;
            border-radius: 8px;
            background: transparent;
            border: 1px solid var(--border);
            color: var(--error);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
          }

          .remove-option-btn:hover {
            background: rgba(255, 68, 68, 0.1);
            border-color: var(--error);
          }

          .add-option-btn {
            width: 100%;
            padding: 10px;
            background: var(--surface);
            border: 2px dashed var(--border);
            border-radius: 10px;
            color: var(--accent);
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            transition: all 0.3s ease;
          }

          .add-option-btn:hover {
            background: rgba(0, 255, 136, 0.1);
            border-color: var(--accent);
          }

          .poll-settings-row {
            display: flex;
            gap: 20px;
            align-items: flex-start;
          }

          .poll-setting {
            flex: 1;
          }

          .poll-setting label {
            display: block;
            margin-bottom: 8px;
            font-size: 13px;
            font-weight: 600;
            color: var(--text-dim);
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .poll-duration-select {
            width: 100%;
            padding: 10px 12px;
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 8px;
            color: var(--text);
            font-size: 14px;
            cursor: pointer;
            outline: none;
          }

          .poll-setting.checkbox {
            display: flex;
            align-items: center;
          }

          .poll-setting.checkbox label {
            display: flex;
            align-items: center;
            gap: 10px;
            cursor: pointer;
            margin: 0;
            text-transform: none;
          }

          .poll-setting.checkbox input[type="checkbox"] {
            width: 20px;
            height: 20px;
            cursor: pointer;
          }

          .poll-modal-footer {
            padding: 20px 25px;
            border-top: 1px solid var(--border);
            display: flex;
            justify-content: flex-end;
            gap: 12px;
          }

          .btn-cancel-poll {
            padding: 10px 20px;
            border-radius: 8px;
            background: transparent;
            border: 1px solid var(--border);
            color: var(--text);
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .btn-cancel-poll:hover {
            background: var(--bg-secondary);
          }

          .btn-create-poll {
            padding: 10px 24px;
            border-radius: 8px;
            background: linear-gradient(135deg, #00ff88, #00cc6a);
            border: none;
            color: var(--bg);
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .btn-create-poll:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 255, 136, 0.4);
          }

          .btn-create-poll:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }
        `}</style>
      </div>
    </div>
  );
};

export default CreatePostModal;