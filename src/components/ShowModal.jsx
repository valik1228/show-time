function ShowModal({
  modalMode,
  showName,
  setShowName,
  showUrl,
  setShowUrl,
  rawData,
  setRawData,
  onClose,
  onSave
}) {
  if (!modalMode) return null;
  
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{modalMode === 'add' ? 'Add New Show' : 'Reload Entire Episode List'}</h3>
        <input
          type="text"
          placeholder="Show Name (e.g. Pokémon)"
          value={showName}
          disabled={modalMode === 'edit'}
          onChange={(e) => setShowName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Base Info URL (Optional)"
          value={showUrl}
          onChange={(e) => setShowUrl(e.target.value)}
        />
        <textarea
          placeholder="Paste full list here. Prefix filler episodes with '--'"
          value={rawData}
          onChange={(e) => setRawData(e.target.value)}
        />
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={onSave}>Save List</button>
        </div>
      </div>
    </div>
  );
}