import { useState, useEffect } from 'react'
import './App.css'
import CreateItemModal from './components/CreateItemModal';
import EditItemModal from './components/EditItemModal';

function App() {
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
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
        <span className='item-count'>{items.length} items</span>
        <button onClick={() => setIsCreateOpen(true)}>Add New Item</button>
        <CreateItemModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={createNewItem}
        onCreateUser={createUser}
        users={users}
      />
      </header>

      {error && (
        <div>
          Error: {error}
        </div>
      )}

      <EditItemModal
                item={editingItem}
                onClose={() => setEditingItem(null)}
                onUpdate={updateItem}
                onCreateUser={createUser}
                users={users}
              />

      {items.length === 0 ? (
        <p className='empty-items'>No items to display</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id} className='item-list'>
              <div className='item-row'>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <p>QTY: {item.qty}</p>
                <p>Owner: {' '} {item.owner?.first_name} {item.owner?.last_name}</p>
              </div>
              <div className='item-row-btn'>
                <button onClick={() => setEditingItem(item)}>
                  Edit
                </button>
                <button onClick={() => deleteItem(item.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default App
