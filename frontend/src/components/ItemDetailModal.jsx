function ItemDetailModal({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="create-item-modal-backdrop" onClick={onClose}>
      <div className="create-item-modal" onClick={(event) => event.stopPropagation()}>
        <div className="create-item-modal-header">
          <h2>{item.name}</h2>
          <button type="button" onClick={onClose}>Close</button>
        </div>

        <div className="item-detail-body">
          <p><strong>Description:</strong> {item.description}</p>
          <p><strong>Quantity:</strong> {item.qty}</p>
          <p>
            <strong>Owner:</strong> {item.owner?.first_name} {item.owner?.last_name}
          </p>
        </div>

        <div className="create-item-modal-bottom-btns">
          <button type="button" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

export default ItemDetailModal;