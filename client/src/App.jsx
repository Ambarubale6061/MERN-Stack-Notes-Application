import React, { useEffect, useState } from 'react';
import { api, setToken, clearToken, getToken } from './api';

function AuthForm({ onAuth }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function submit(e) {
    e.preventDefault();
    const url = isLogin ? '/auth/login' : '/auth/register';
    const res = await api(url, 'POST', isLogin ? { email, password } : { name, email, password });
    if (res.token) {
      setToken(res.token);
      onAuth(res.user);
    } else alert(res.error || 'Auth failed');
  }

  return (
    <div style={{ maxWidth:420, margin:'24px auto', padding:12, border:'1px solid #ddd', borderRadius:8 }}>
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      {!isLogin && <input placeholder='Name' value={name} onChange={e=>setName(e.target.value)} style={{width:'100%', padding:8, marginBottom:8}} />}
      <input placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%', padding:8, marginBottom:8}} />
      <input placeholder='Password' type='password' value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%', padding:8, marginBottom:8}} />
      <div style={{ display:'flex', justifyContent:'space-between' }}>
        <button onClick={submit}>{isLogin ? 'Login' : 'Register'}</button>
        <button onClick={()=>setIsLogin(s=>!s)} type='button'>{isLogin ? 'Switch to Register' : 'Switch to Login'}</button>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);

  async function load() {
    const data = await api('/notes');
    if (Array.isArray(data)) setNotes(data);
    else if (data.error) {
      // token may be invalid
      clearToken();
      setUser(null);
    }
  }

  useEffect(() => {
    const t = getToken();
    if (t) {
      // try to fetch profile? we'll rely on token presence
      setUser({}); // minimal
      load();
    }
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title) return alert('Title required');
    await api('/notes','POST',{ title, content });
    setTitle(''); setContent('');
    load();
  }

  async function handleEdit(note) {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content);
  }

  async function handleUpdate(e) {
    e.preventDefault();
    if (!title) return alert('Title required');
    await api(`/notes/${editingId}`,'PUT',{ title, content });
    setEditingId(null); setTitle(''); setContent('');
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Delete note?')) return;
    await api(`/notes/${id}`,'DELETE');
    load();
  }

  function logout() {
    clearToken();
    setUser(null);
    setNotes([]);
  }

  if (!getToken()) {
    return <AuthForm onAuth={(u)=>{ setUser(u); load(); }} />;
  }

  return (
    <div style={{ maxWidth:800, margin:'24px auto', padding:'0 12px', fontFamily:'Arial, sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <h1>Notes App (Auth)</h1>
        <div>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <form onSubmit={editingId ? handleUpdate : handleCreate} style={{ marginBottom:20 }}>
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} style={{ width:'100%', padding:8, marginBottom:8 }} />
        <textarea placeholder="Content" value={content} onChange={e=>setContent(e.target.value)} rows={4} style={{ width:'100%', padding:8 }} />
        <div style={{ marginTop:8 }}>
          <button type="submit">{editingId ? 'Update' : 'Create'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setTitle(''); setContent(''); }} style={{ marginLeft:8 }}>Cancel</button>}
        </div>
      </form>

      <div>
        {notes.length === 0 && <p>No notes yet.</p>}
        {notes.map(n => (
          <div key={n._id} style={{ border:'1px solid #ddd', padding:12, borderRadius:6, marginBottom:8 }}>
            <h3 style={{ margin:'0 0 6px 0' }}>{n.title}</h3>
            <p style={{ margin:'0 0 8px 0' }}>{n.content}</p>
            <div style={{ fontSize:12, color:'#555' }}>
              <span>Updated: {new Date(n.updatedAt).toLocaleString()}</span>
              <div style={{ float:'right' }}>
                <button onClick={() => handleEdit(n)}>Edit</button>
                <button onClick={() => handleDelete(n._id)} style={{ marginLeft:8 }}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
