import { useState, useEffect } from 'react'
import './App.css'
import CreateItemModal from './components/CreateItemModal';
import EditItemModal from './components/EditItemModal';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import ItemDetailModal from './components/ItemDetailModal';

function App() {
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved
      ? JSON.parse(saved)
      : null;
  });
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewMode, setViewMode] = useState('mine')
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const getItems = async () => {
      try {
        const apiFetchItems = await fetch("http://localhost:8080/items");
        if(!apiFetchItems.ok) {
          throw new Error(`Failed to fetch: ${apiFetchItems.status}`)
        };
        const fetchItemsOutput = await apiFetchItems.json();
        setItems(fetchItemsOutput);
      } catch(error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
  };

  const getUsers = async () => {
    try {
      const apiFetchUsers = await fetch("http://localhost:8080/users");
      if(!apiFetchUsers.ok) {
        throw new Error(`Failed to fetch users: ${apiFetchUsers.status}`)
      };
      const users = await apiFetchUsers.json();
      const usersFormatted = users.map((user) => ({
        id: user.id ?? user.user_id,
        first_name: user.first_name ?? user.f_name,
        last_name: user.last_name ?? user.l_name,
      }));
      setUsers(usersFormatted);
    } catch(error) {
      console.error('Error loading users:', error);
    }
  };

  useEffect(() => {
    getItems();
    getUsers();
  }, []);

  const createNewItem = async (newItem) => {
    try {
      const postItemResponse = await fetch("http://localhost:8080/items", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
      if(!postItemResponse.ok) {
        const errorData = await postItemResponse.json().catch(() => ({}))
        throw new Error(errorData.message || `Create failed: ${postItemResponse.status}`);
      };
      const itemCreatedSuccessfully = await postItemResponse.json();
      setItems((items) => [...items, itemCreatedSuccessfully]);
    } catch(error) {
      setError(error.message);
    }
  };

  const updateItem = async (id, specifiedFields) => {
    try {
      const updateItemResponse = await fetch(`http://localhost:8080/items/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(specifiedFields),
      });
      if(!updateItemResponse.ok) {
        throw new Error(`Update failed: ${updateItemResponse.status}`)
      };
      const rawResponse = await updateItemResponse.json();
      const updatedData = Array.isArray(rawResponse) ? rawResponse[0] : rawResponse;

      const targetUserId = updatedData.user_id ?? specifiedFields.user_id;
      const matchedOwner = users.find((u) => u.id === targetUserId);

      setItems((prevItems) => prevItems.map((item) => {
        if(item.id !== id) {
          return item
        }
        return {
          ...item,
          ...updatedData,
          id: updatedData.id ?? updatedData.item_id ?? id,
          owner: updatedData.owner ?? (matchedOwner
            ? { first_name: matchedOwner.first_name, last_name: matchedOwner.last_name }
            : item.owner),
        }
      }))
    } catch(error) {
      setError(error.message);
      throw error;
    };
  };

  const deleteItem = async (id) => {
    try {
      const deleteItemResponse = await fetch(`http://localhost:8080/items/${id}`, {
        method: 'DELETE',
      });
      if(!deleteItemResponse) {
        throw new Error(`Delete failed: ${deleteItemResponse.status}`)
      };
      setItems((items) => items.filter((item) => item.id !== id))
    } catch(error) {
      setError(error.message);
    };
  };

  const createUser = async ({ first_name, last_name }) => {
    const dbCreateUserAction = await fetch("http://localhost:8080/users", {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ f_name: first_name, l_name: last_name }),
    });

    if(!dbCreateUserAction) {
      throw new Error(`Failed to create user: ${dbCreateUserAction.status}`)
    };

    const userData = await dbCreateUserAction.json();
    const rawUserData = Array.isArray(userData) ? userData[0] : userData;

    const userDataFormatted = {
      id: rawUserData.user_id ?? rawUserData.id,
      first_name: rawUserData.f_name ?? rawUserData.first_name,
      last_name: rawUserData.l_name ?? rawUserData.last_name,
    };

    setUsers((previous) => [...previous, userDataFormatted])
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setViewMode('mine');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setViewMode('all');
  };

  const visibleItems = items.filter((item) => {
    if (!currentUser || viewMode === 'all') {
      return true
    };
    const ownerId = item.user_id ?? item.owner?.id;
    return Number(ownerId) === Number(currentUser.id);
  });

  const handleRegisterSuccess = (newUser) => {
    setUsers((previousUsers) => [...previousUsers, newUser]);
    handleLoginSuccess(newUser);
  };

  if(loading) {
    return (
      <div className='loading'>
        <h1 className='loading-header'>Loading....</h1>
      </div>
    )
  };

  return (
    <main>
      <header className='header'>
        <h1>Z-Prefix CRUD Inventory App</h1>
        <span className='item-count'>{visibleItems.length} items</span>
        {currentUser && (
          <div className="view-toggle">
            <button
              type="button"
              onClick={() => setViewMode('mine')}
              disabled={viewMode === 'mine'}
            >
              My Inventory
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              disabled={viewMode === 'all'}
            >
              All Items
            </button>
            <button type="button" onClick={() => setIsCreateOpen(true)}>
              Add New Item
            </button>
          </div>
        )}
        {currentUser ? (
          <div className='auth-controls'>
            <span>
              Welcome, {currentUser.first_name} {currentUser.isManager ? '(Manager)' : ''}
            </span>
            <button onClick={handleLogout}>Log Out</button>
          </div>
        ) : (
          <div className='auth-controls'>
            <button onClick={() => setIsLoginOpen(true)}>Log In</button>
            <button onClick={() => setIsRegisterOpen(true)}>Sign Up</button>
          </div>
        )}

        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />

        <RegisterModal
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
          onRegisterSuccess={handleRegisterSuccess}
        />

        <CreateItemModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={createNewItem}
        onCreateUser={createUser}
        users={users}
        currentUser={currentUser}
      />
      </header>

      {error && (
        <div>
          Error: {error}
        </div>
      )}
      {/* Edit Item Modal appears under the header at the top of the page */}
      <EditItemModal
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onUpdate={updateItem}
        onCreateUser={createUser}
        users={users}
        currentUser={currentUser}
      />
      {/* Item details modal appears at the top under the header */}
      <ItemDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      {items.length === 0 ? (
        <p className='empty-items'>No items to display</p>
      ) : (
        <ul>
          {visibleItems.map((item) => {
            const ownerId = item.user_id ?? item.owner?.id;
            const canModify = currentUser && (currentUser.isManager || ownerId === currentUser.id);

            return (
              <li key={item.id} className='item-list'>
                <div className='item-row' onClick={() => setSelectedItem(item)} style={{ cursor: 'pointer' }}>
                  <h3>{item.name}</h3>
                  <p>
                    {item.description.length > 100
                      ? `${item.description.slice(0, 100)}...`
                      : item.description}
                  </p>
                  <p>QTY: {item.qty}</p>
                  <p>Owner: {item.owner?.first_name} {item.owner?.last_name}</p>
                </div>

                {/* Render Edit and Delete buttons if user owns the item or is manager */}
                {canModify && (
                  <div className='item-row-btn'>
                    <button onClick={() => setEditingItem(item)}>Edit</button>
                    <button onClick={() => deleteItem(item.id)}>Delete</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
};

export default App
