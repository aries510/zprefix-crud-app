import { useState } from "react";

function RegisterModal({ isOpen, onClose, onRegisterSuccess }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if(!isOpen) {
    return null
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:8080/users", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          f_name: firstName,
          l_name: lastName,
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      onRegisterSuccess(data);
      setFirstName('');
      setLastName('');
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
    <div className="create-item-modal-backdrop" onClick={onClose}>
      <div className="create-item-modal" onClick={(event) => event.stopPropagation()}>
        <div className="create-item-modal-header">
          <h2>Create Account</h2>
          <button type="button" onClick={onClose} disabled={isSubmitting}>
            Close
          </button>
        </div>

        {error && <div className="create-item-modal-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>
            First Name
            <input
              type="text"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              required
              placeholder="First name..."
            />
          </label>
          <label>
            Last Name
            <input
              type="text"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              required
              placeholder="Last name..."
            />
          </label>
          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              placeholder="Choose a username..."
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              placeholder="Choose a password..."
            />
          </label>
          <div className="create-item-modal-bottom-btns">
            <button type="button" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Creating Account...'
                : 'Sign Up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterModal;
