import React, { useEffect, useState } from 'react';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { adminService, authService, authStorage, profileService, taskService } from './api';
import './App.css';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => authStorage.getUser());
  const [activeView, setActiveView] = useState('tasks');

  const [tasks, setTasks] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState(() => localStorage.getItem('taskflow.sortBy') || 'dueDateAsc');
  const [stats, setStats] = useState(null);

  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });

  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'MEDIUM', dueDate: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTask, setEditTask] = useState({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', dueDate: '' });

  useEffect(() => {
    localStorage.setItem('taskflow.sortBy', sortBy);
  }, [sortBy]);

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    fetchTasks();
    fetchStats();
    fetchProfile();

    if (currentUser.role === 'ADMIN') {
      fetchAdminUsers();
    }
  }, [currentUser]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const getErrorMessage = (err, fallbackMessage) => err?.response?.data?.message || fallbackMessage;

  const logout = () => {
    authStorage.clearSession();
    setCurrentUser(null);
    setActiveView('tasks');
    setTasks([]);
    setStats(null);
    setProfileForm({ name: '', email: '' });
    setAdminUsers([]);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = authMode === 'register'
        ? await authService.register(authForm)
        : await authService.login({ email: authForm.email, password: authForm.password });

      authStorage.saveSession(response.data.token, response.data.user);
      setCurrentUser(response.data.user);
      setAuthForm({ name: '', email: '', password: '' });
      showToast(authMode === 'register' ? 'Registration successful' : 'successful');
    } catch (err) {
      showToast(getErrorMessage(err, 'Authentication failed'), 'error');
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const { data } = await taskService.getAll();
      setTasks(data);
      setError(null);
    } catch (err) {
      setError('Failed to load tasks');
      showToast(getErrorMessage(err, 'Failed to load tasks'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await taskService.getStats();
      setStats(data);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load stats'), 'error');
    }
  };

  const fetchProfile = async () => {
    try {
      const { data } = await profileService.getProfile();
      setProfileForm({ name: data.name, email: data.email });
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load profile'), 'error');
    }
  };

  const fetchAdminUsers = async () => {
    try {
      const { data } = await adminService.getUsers();
      setAdminUsers(data);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load users'), 'error');
    }
  };

  const refreshTasksAndStats = () => {
    fetchTasks();
    fetchStats();
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || !newTask.dueDate) {
      return;
    }

    try {
      await taskService.create({ ...newTask, dueDate: newTask.dueDate || null });
      setNewTask({ title: '', description: '', priority: 'MEDIUM', dueDate: '' });
      setShowForm(false);
      refreshTasksAndStats();
      showToast('Task created successfully');
    } catch (err) {
      setError('Failed to create task');
      showToast(getErrorMessage(err, 'Failed to create task'), 'error');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await taskService.updateStatus(id, newStatus);
      refreshTasksAndStats();
      showToast('Task status updated');
    } catch (err) {
      setError('Failed to update task status');
      showToast(getErrorMessage(err, 'Failed to update status'), 'error');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) {
      return;
    }

    try {
      await taskService.delete(id);
      refreshTasksAndStats();
      showToast('Task deleted');
    } catch (err) {
      setError('Failed to delete task');
      showToast(getErrorMessage(err, 'Failed to delete task'), 'error');
    }
  };

  const handleStartEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTask({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate || ''
    });
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditTask({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', dueDate: '' });
  };

  const handleSaveEdit = async (id) => {
    if (!editTask.title.trim() || !editTask.dueDate) {
      return;
    }

    try {
      await taskService.update(id, { ...editTask, dueDate: editTask.dueDate || null });
      handleCancelEdit();
      refreshTasksAndStats();
      showToast('Task updated successfully');
    } catch (err) {
      setError('Failed to update task');
      showToast(getErrorMessage(err, 'Failed to update task'), 'error');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await profileService.updateProfile(profileForm);
      setCurrentUser(data);
      authStorage.saveSession(authStorage.getToken(), data);
      showToast('Profile updated');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update profile'), 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await profileService.changePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      showToast('Password changed successfully');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to change password'), 'error');
    }
  };

  const priorityWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 };

  const filteredTasks = tasks.filter(
    (t) => t.title.toLowerCase().includes(searchTerm.toLowerCase()) || t.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'priorityHigh') {
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    if (sortBy === 'priorityLow') {
      return priorityWeight[a.priority] - priorityWeight[b.priority];
    }

    const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
    const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;

    if (sortBy === 'dueDateDesc') {
      return bDate - aDate;
    }

    return aDate - bDate;
  });

  const todoTasks = sortedTasks.filter((t) => t.status === 'TODO');
  const inProgressTasks = sortedTasks.filter((t) => t.status === 'IN_PROGRESS');
  const doneTasks = sortedTasks.filter((t) => t.status === 'DONE');

  const TaskColumn = ({ title, columnTasks, dot }) => (
    <div className="task-column">
      <div className="column-header">
        <div className="column-title-wrap">
          <span className={`dot ${dot}`}></span>
          <h2>{title}</h2>
        </div>
        <div className="count-badge">{columnTasks.length}</div>
      </div>
      <div className="task-list">
        {columnTasks.map((task) => (
          <div key={task.id} className="task-card">
            {editingTaskId === task.id ? (
              <div className="task-edit-form">
                <input type="text" value={editTask.title} onChange={(e) => setEditTask({ ...editTask, title: e.target.value })} placeholder="Task title" />
                <textarea value={editTask.description} onChange={(e) => setEditTask({ ...editTask, description: e.target.value })} placeholder="Description" />
                <div className="task-edit-row">
                  <select value={editTask.priority} onChange={(e) => setEditTask({ ...editTask, priority: e.target.value })}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                  <select value={editTask.status} onChange={(e) => setEditTask({ ...editTask, status: e.target.value })}>
                    <option value="TODO">Todo</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                  <input type="date" value={editTask.dueDate} onChange={(e) => setEditTask({ ...editTask, dueDate: e.target.value })} required />
                </div>
                <div className="task-actions">
                  <button className="action-btn save" onClick={() => handleSaveEdit(task.id)}>Save</button>
                  <button className="action-btn cancel" onClick={handleCancelEdit}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
                <div className="task-footer">
                  <span className={`priority-badge ${task.priority.toLowerCase()}`}>{task.priority.toLowerCase()}</span>
                  <select className="status-select" value={task.status} onChange={(e) => handleUpdateStatus(task.id, e.target.value)}>
                    <option value="TODO">Todo</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
                <div className="task-actions">
                  <button className="action-btn edit" onClick={() => handleStartEdit(task)}>Edit</button>
                  <button className="action-btn delete" onClick={() => handleDeleteTask(task.id)}>Delete</button>
                </div>
                <div className="due-date">{task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'Due: Not set'}</div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  if (!currentUser) {
    return (
      <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="task-card auth-card" style={{ width: '100%', maxWidth: '420px' }}>
          <h3 className="auth-title">{authMode === 'login' ? 'Login' : 'Register'}</h3>
          <form className="task-edit-form" onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <input
                type="text"
                placeholder="Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            )}
            <input type="email" placeholder="Email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} required />
            <input type="password" placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} required />
            <button className="action-btn save" type="submit">{authMode === 'login' ? 'Login' : 'Register'}</button>
          </form>
          <button className="action-btn cancel auth-toggle" style={{ marginTop: '10px' }} onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
            {authMode === 'login' ? 'Need an account? Register' : 'Already have an account? Login'}
          </button>
          {toast && <div className={`toast ${toast.type}`} style={{ marginTop: '12px' }}>{toast.message}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">TF</div>
          <h2>TaskFlow</h2>
        </div>
        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '10px' }}>{currentUser.name} ({currentUser.role})</p>
        <div className="task-actions" style={{ marginBottom: '12px', flexDirection: 'column' }}>
          <button className={`action-btn ${activeView === 'tasks' ? 'save' : 'cancel'}`} onClick={() => setActiveView('tasks')}>Tasks</button>
          <button className={`action-btn ${activeView === 'profile' ? 'save' : 'cancel'}`} onClick={() => setActiveView('profile')}>Profile</button>
          {currentUser.role === 'ADMIN' && (
            <button className={`action-btn ${activeView === 'admin' ? 'save' : 'cancel'}`} onClick={() => setActiveView('admin')}>Admin</button>
          )}
        </div>
        <button className="action-btn delete" style={{ width: '100%' }} onClick={logout}>Logout</button>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>Task Management</h1>
            <p>Track and manage all your tasks efficiently</p>
          </div>
          {activeView === 'tasks' && (
            <div className="topbar-actions">
              <div className="search-box">
                <FiSearch />
                <input type="text" placeholder="Search tasks..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="priorityHigh">Priority (High to Low)</option>
                <option value="priorityLow">Priority (Low to High)</option>
              </select>
              <button className="add-btn" onClick={() => setShowForm(!showForm)}>
                <FiPlus /> New Task
              </button>
            </div>
          )}
        </div>

        {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}

        {activeView === 'profile' && (
          <>
            <div className="task-card" style={{ marginBottom: '16px' }}>
              <h3 style={{ marginBottom: '12px' }}>Profile Settings</h3>
              <form className="task-edit-form" onSubmit={handleProfileUpdate}>
                <input type="text" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} placeholder="Name" required />
                <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} placeholder="Email" required />
                <button className="action-btn save" type="submit">Save Profile</button>
              </form>
            </div>

            <div className="task-card">
              <h3 style={{ marginBottom: '12px' }}>Change Password</h3>
              <form className="task-edit-form" onSubmit={handlePasswordChange}>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  placeholder="Current Password"
                  required
                />
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="New Password"
                  required
                />
                <button className="action-btn save" type="submit">Update Password</button>
              </form>
            </div>
          </>
        )}

        {activeView === 'admin' && currentUser.role === 'ADMIN' && (
          <div className="task-card">
            <h3 style={{ marginBottom: '12px' }}>Users</h3>
            <div style={{ display: 'grid', gap: '8px' }}>
              {adminUsers.map((user) => (
                <div key={user.id} style={{ border: '1px solid #dbe3ef', borderRadius: '8px', padding: '10px' }}>
                  <div><strong>{user.name}</strong> ({user.role})</div>
                  <div style={{ color: '#64748b', fontSize: '14px' }}>{user.email}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeView === 'tasks' && (
          <>
            {showForm && (
              <div style={{ background: '#ffffff', padding: '24px', borderRadius: '18px', marginBottom: '24px', border: '1px solid #dbe3ef' }}>
                <h3 style={{ marginBottom: '16px' }}>Create New Task</h3>
                <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <input
                    type="text"
                    placeholder="Task title..."
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    required
                    style={{ padding: '12px', border: '1px solid #dbe3ef', borderRadius: '8px', fontSize: '16px' }}
                  />
                  <textarea
                    placeholder="Description (optional)"
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    style={{ padding: '12px', border: '1px solid #dbe3ef', borderRadius: '8px', minHeight: '80px', fontSize: '16px' }}
                  />
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    style={{ padding: '12px', border: '1px solid #dbe3ef', borderRadius: '8px', fontSize: '16px' }}
                  >
                    <option value="LOW">Low Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="HIGH">High Priority</option>
                  </select>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    required
                    style={{ padding: '12px', border: '1px solid #dbe3ef', borderRadius: '8px', fontSize: '16px' }}
                  />
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="submit" style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
                      Create Task
                    </button>
                    <button type="button" onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', color: '#334155', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {stats && (
              <div className="stats-grid">
                <div className="stat-card"><div className="stat-icon">TT</div><div><h3>{stats.total}</h3><p>Total Tasks</p></div></div>
                <div className="stat-card"><div className="stat-icon">DN</div><div><h3>{stats.done}</h3><p>Completed</p></div></div>
                <div className="stat-card"><div className="stat-icon">IP</div><div><h3>{stats.inProgress}</h3><p>In Progress</p></div></div>
                <div className="stat-card"><div className="stat-icon">TD</div><div><h3>{stats.todo}</h3><p>Todo</p></div></div>
              </div>
            )}

            {error && <div className="toast error">{error}</div>}
            {loading && <div style={{ textAlign: 'center', padding: '40px', color: '#3b82f6' }}>Loading tasks...</div>}

            <div className="columns">
              <TaskColumn title="Todo" columnTasks={todoTasks} dot="todo" />
              <TaskColumn title="In Progress" columnTasks={inProgressTasks} dot="progress" />
              <TaskColumn title="Done" columnTasks={doneTasks} dot="done" />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
