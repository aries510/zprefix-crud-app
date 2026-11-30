import { useState, useEffect, useMemo } from "react";

function EditItemModal({
    item,
    onClose,
    onUpdate,
    OnCreateUser,
    users = [],
    currentUser
}) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [qty, setQty] = useState(1);
    const [ownerName, setOwnerName] = useState('');
    const [submit, setSubmit] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if(item) {
            setName(item.name || '');
            setDescription(item.description || '');
            setQty(item.qty ?? 1);
            setOwnerName(
                item.owner?.first_name
                ? `${item.owner.first_name} ${item.owner.last_name}`
                : ''
            );
            setError(null);
        };
    }, [item]);

    const matchedUser = useMemo(() => {
        const recognizedUser = ownerName.trim().toLowerCase();
        if(!recognizedUser) {
            return null
        };
        return (
            users.find(
                (user) => `${user.first_name} ${user.last_name}`.toLowerCase() === recognizedUser
            ) || null
        );
    }, [ownerName, users]);

    if(!item) {
        return null
    };

    const submitItemEdits = async (event) => {
        event.preventDefault();
        setSubmit(true);
        setError(null);

        try {
            let resolvedUserId = matchedUser?.id || null;

            if(ownerName.trim() && !matchedUser) {
                const parts = ownerName.trim().split(/\s+/);
                if(parts.length < 2) {
                    throw new Error('User not found. Enter both a first and last name to create a user')
                }

                const [first_name, ...rest] = parts;
                const last_name = rest.join(' ');

                const createdUser = await onCreateUser({ first_name, last_name });
                resolvedUserId = createdUser.id
            };

            await onUpdate(item.id, {
                name,
                description,
                qty: Number(qty),
                user_id: resolvedUserId,
            });
            onClose();
        } catch(error) {
            setError(error.message || 'Failed to update item')
        } finally {
            setSubmit(false)
        };
    };

    return (
        <div
            className="edit-item-modal-backdrop"
            onClick={onClose}
        >
            <div
                className="edit-item-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="edit-item-modal-header">
                    <h2>Edit Item</h2>
                    <button type="button" onClick={onClose}>Close</button>
                </div>

                {error && (
                    <div className="edit-item-modal-error">
                        {error}
                    </div>
                )}

                <form onSubmit={submitItemEdits}>
                    <label>
                        Name
                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                            placeholder="Whatever you please..."
                        />
                    </label>
                    <label>
                        Description
                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            rows={3}
                            required
                            placeholder="Whatever you please..be professional Matt!!"
                        />
                    </label>
                    <label>
                        Quantity
                        <input
                            type="number"
                            min="0"
                            value={qty}
                            onChange={(event) => setQty(event.target.value)}
                            required
                        />
                    </label>
                    <label>
                        Owner
                        <input
                            type="text"
                            list="edit-users-default"
                            value={ownerName}
                            onChange={(event) => setOwnerName(event.target.value)}
                            placeholder="First and Last name..."
                            disabled={!currentUser?.isManager}
                            required
                        />
                        <datalist id="edit-users-datalist">
                            {users.map((user) => (
                                <option key={user.id} value={`${user.first_name} ${user.last_name}`}/>
                            ))}
                        </datalist>

                        {ownerName.trim() && (
                            <small>
                                {matchedUser
                                    ? `Existing user matched (ID# ${matchedUser.id}`
                                    : `"${ownerName.trim()}" isn't on record - a new user will be created`}
                            </small>
                        )}
                    </label>
                    <div className="edit-item-modal-bottom-btns">
                        <button type="button" onClick={onClose} disabled={submit}>
                            Cancel
                        </button>
                        <button type="submit" disabled={submit}>
                            {submit ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditItemModal;