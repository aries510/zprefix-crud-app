import { useState } from "react";

function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) {
    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:8080/users/login", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      onLoginSuccess(data);
      setUsername('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
        className="create-item-modal-backdrop"
        onClick={onClose}
    >
      <div
        className="create-item-modal"
        onClick={(event) => event.stopPropagation()}
        >
        <div className="create-item-modal-header">
          <h2>Log In</h2>
          <button type="button" onClick={onClose}>Close</button>
        </div>

        {error && <div className="create-item-modal-error">
            {error}
            </div>
        }

        <form onSubmit={handleSubmit}>
          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              placeholder="Enter username..."
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              placeholder="Enter password..."
            />
          </label>
          <div className="create-item-modal-bottom-btns">
            <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
                type="submit"
                disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Logging in...'
                : 'Log In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoginModal;