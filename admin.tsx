import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- Configuration ---
const API_URL = 'http://localhost:3000/api';

// --- Icons ---
const Icons = {
  Dashboard: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>,
  Car: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>,
  Tool: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
  Content: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>,
  LogOut: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>,
  Trash: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>,
  Edit: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>,
  Plus: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>,
  Bot: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line></svg>,
  Send: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>,
  X: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  Users: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
};

const getStatusInfo = (status) => {
  const map = { 
    'In Progress': { bg: '#e0f2fe', color: '#0284c7', label: '维修中' }, 
    'Completed': { bg: '#dcfce7', color: '#166534', label: '已完工' }, 
    'Pending': { bg: '#fef9c3', color: '#a16207', label: '待接车' },
    'Booked': { bg: '#ede9fe', color: '#6d28d9', label: '已预约' },
    'Waiting Parts': { bg: '#fee2e2', color: '#b91c1c', label: '缺配件' },
    'Published': { bg: '#dcfce7', color: '#166534', label: '已发布' },
    'Draft': { bg: '#f1f5f9', color: '#64748b', label: '草稿' }
  };
  return map[status] || { bg: '#f1f5f9', color: '#475569', label: status };
};

// --- Styles ---
const styles = {
  adminApp: { display: 'flex', minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: '"Inter", sans-serif' },
  adminSidebar: { width: '260px', backgroundColor: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', flexShrink: 0, boxShadow: '4px 0 12px rgba(0,0,0,0.1)' },
  adminNavItem: (active) => ({ 
    display: 'flex', alignItems: 'center', padding: '14px 24px', cursor: 'pointer', 
    backgroundColor: active ? '#1e40af' : 'transparent',
    color: active ? '#ffffff' : '#94a3b8', 
    borderLeft: active ? '4px solid #60a5fa' : '4px solid transparent',
    transition: 'all 0.2s', textDecoration: 'none', fontWeight: active ? 600 : 400 
  }),
  webBtnPrimary: { padding: '10px 24px', backgroundColor: '#1e3a8a', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px', transition: 'background 0.2s' },
  webInput: { padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box' },
  webLabel: { display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500 },
};

// --- Shared Components ---
const Modal = ({ children, onClose }: { children?: React.ReactNode; onClose: () => void }) => (
  <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000}}>
    <div style={{backgroundColor: 'white', padding: '32px', borderRadius: '16px', maxWidth: '440px', width: '90%', maxHeight: '90vh', overflowY: 'auto'}}>
      {children}
    </div>
  </div>
);

// --- Admin Modals ---
const AdminOrderModal = ({ onClose, onSave, initialData }: { onClose: () => void; onSave: (data: any) => void; initialData: any }) => {
  const [data, setData] = useState(initialData || { plate: '', model: '', owner: '', service: '', status: 'Pending', advisor: '', time: '', mileage: '' });
  return (
    <Modal onClose={onClose}>
      <h3 style={{fontSize: '18px', fontWeight: 600, marginBottom: '20px'}}>{initialData ? '编辑工单' : '新建工单'}</h3>
      <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
        <div><label style={styles.webLabel}>车牌号</label><input style={styles.webInput} value={data.plate} onChange={e => setData({...data, plate: e.target.value})} /></div>
        <div><label style={styles.webLabel}>车型</label><input style={styles.webInput} value={data.model} onChange={e => setData({...data, model: e.target.value})} /></div>
        <div><label style={styles.webLabel}>车辆里程</label><input style={styles.webInput} value={data.mileage} onChange={e => setData({...data, mileage: e.target.value})} placeholder="请输入当前里程 (km)" /></div>
        <div><label style={styles.webLabel}>车主</label><input style={styles.webInput} value={data.owner} onChange={e => setData({...data, owner: e.target.value})} /></div>
        <div><label style={styles.webLabel}>服务</label><input style={styles.webInput} value={data.service} onChange={e => setData({...data, service: e.target.value})} /></div>
        <div>
           <label style={styles.webLabel}>状态</label>
           <select style={styles.webInput} value={data.status} onChange={e => setData({...data, status: e.target.value})}>
             <option value="Pending">待接车</option><option value="Booked">已预约</option><option value="In Progress">维修中</option><option value="Completed">已完工</option>
           </select>
        </div>
        <div style={{display:'flex', gap:'12px', marginTop:'16px'}}>
          <button onClick={onClose} style={{flex:1, padding:'10px', border:'1px solid #e2e8f0', borderRadius:'6px', background:'white'}}>取消</button>
          <button onClick={() => onSave(data)} style={{flex:1, padding:'10px', background:'#1e3a8a', color:'white', border:'none', borderRadius:'6px'}}>保存</button>
        </div>
      </div>
    </Modal>
  );
};

const AdminCMSModal = ({ onClose, onSave, initialData }: { onClose: () => void; onSave: (data: any) => void; initialData: any }) => {
  const [data, setData] = useState(initialData || { title: '', subtitle: '', price: '', originalPrice: '', type: 'package', status: 'Draft', date: new Date().toISOString().split('T')[0] });
  return (
    <Modal onClose={onClose}>
      <h3 style={{fontSize: '18px', fontWeight: 600, marginBottom: '20px'}}>{initialData ? '编辑内容' : '发布新内容'}</h3>
      <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
        <div>
            <label style={styles.webLabel}>类型</label>
            <select style={styles.webInput} value={data.type} onChange={e => setData({...data, type: e.target.value})}>
                <option value="package">套餐</option><option value="news">新闻</option>
            </select>
        </div>
        <div><label style={styles.webLabel}>标题</label><input style={styles.webInput} value={data.title} onChange={e => setData({...data, title: e.target.value})} /></div>
        <div><label style={styles.webLabel}>简介</label><textarea style={styles.webInput} value={data.subtitle} onChange={e => setData({...data, subtitle: e.target.value})} /></div>
        {data.type !== 'news' && (
          <div><label style={styles.webLabel}>价格</label><input style={styles.webInput} value={data.price} onChange={e => setData({...data, price: e.target.value})} /></div>
        )}
        <div>
           <label style={styles.webLabel}>状态</label>
           <select style={styles.webInput} value={data.status} onChange={e => setData({...data, status: e.target.value})}>
             <option value="Draft">草稿</option><option value="Published">发布</option>
           </select>
        </div>
        <div style={{display:'flex', gap:'12px', marginTop:'16px'}}>
          <button onClick={onClose} style={{flex:1, padding:'10px', border:'1px solid #e2e8f0', borderRadius:'6px', background:'white'}}>取消</button>
          <button onClick={() => onSave(data)} style={{flex:1, padding:'10px', background:'#1e3a8a', color:'white', border:'none', borderRadius:'6px'}}>保存</button>
        </div>
      </div>
    </Modal>
  );
};

const AdminUserModal = ({ onClose, onSave }: { onClose: () => void; onSave: (data: any) => void }) => {
  const [data, setData] = useState({ username: '', password: '', name: '', role: 'operator' });
  return (
    <Modal onClose={onClose}>
      <h3 style={{fontSize: '18px', fontWeight: 600, marginBottom: '20px'}}>新建管理员</h3>
      <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
        <div><label style={styles.webLabel}>用户名 (登录账号)</label><input style={styles.webInput} value={data.username} onChange={e => setData({...data, username: e.target.value})} placeholder="例如: wangwu" /></div>
        <div><label style={styles.webLabel}>真实姓名</label><input style={styles.webInput} value={data.name} onChange={e => setData({...data, name: e.target.value})} placeholder="例如: 王五" /></div>
        <div><label style={styles.webLabel}>初始密码</label><input style={styles.webInput} type="password" value={data.password} onChange={e => setData({...data, password: e.target.value})} /></div>
        <div>
           <label style={styles.webLabel}>角色权限</label>
           <select style={styles.webInput} value={data.role} onChange={e => setData({...data, role: e.target.value})}>
             <option value="operator">操作员 (仅工单)</option>
             <option value="admin">管理员 (全权限)</option>
           </select>
        </div>
        <div style={{display:'flex', gap:'12px', marginTop:'16px'}}>
          <button onClick={onClose} style={{flex:1, padding:'10px', border:'1px solid #e2e8f0', borderRadius:'6px', background:'white'}}>取消</button>
          <button onClick={() => onSave(data)} style={{flex:1, padding:'10px', background:'#1e3a8a', color:'white', border:'none', borderRadius:'6px'}}>创建</button>
        </div>
      </div>
    </Modal>
  );
};

// --- AI Chat ---
const AIChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'model', text: '您好！我是IVECO技术专家助手。' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: "你是IVECO商用车售后专家。\n\n" + userMsg }] }]
      });
      setMessages(prev => [...prev, { role: 'model', text: response.text }]);
    } catch (e) { setMessages(prev => [...prev, { role: 'model', text: '服务繁忙' }]); }
    setLoading(false);
  };

  return (
    <div style={{position:'fixed', bottom:'30px', right:'30px', zIndex:2000}}>
        {isOpen && (
            <div style={{width:'380px', height:'500px', background:'white', border:'1px solid #e2e8f0', borderRadius:'16px', marginBottom:'16px', display:'flex', flexDirection:'column', boxShadow:'0 20px 40px rgba(0,0,0,0.1)'}}>
                <div style={{padding:'16px', background:'#0f172a', color:'white', display:'flex', justifyContent:'space-between'}}>
                    <span>技术专家</span><span onClick={()=>setIsOpen(false)} style={{cursor:'pointer'}}><Icons.X /></span>
                </div>
                <div style={{flex:1, padding:'16px', overflowY:'auto', background:'#f8fafc', display:'flex', flexDirection:'column', gap:'12px'}}>
                    {messages.map((m,i)=>(<div key={i} style={{padding:'10px', borderRadius:'8px', background:m.role==='user'?'#1e3a8a':'white', color:m.role==='user'?'white':'black', alignSelf:m.role==='user'?'flex-end':'flex-start'}}>{m.text}</div>))}
                </div>
                <div style={{padding:'16px', borderTop:'1px solid #e2e8f0', display:'flex', gap:'8px'}}>
                    <input style={{flex:1, padding:'8px', borderRadius:'4px', border:'1px solid #cbd5e1'}} value={input} onChange={e=>setInput(e.target.value)} onKeyPress={e=>e.key==='Enter'&&handleSend()} />
                    <button onClick={handleSend} style={{padding:'8px', background:'#1e3a8a', color:'white', borderRadius:'4px', border:'none'}}><Icons.Send /></button>
                </div>
            </div>
        )}
        <button onClick={()=>setIsOpen(!isOpen)} style={{width:'56px', height:'56px', borderRadius:'28px', background:'#1e3a8a', color:'white', border:'none', boxShadow:'0 8px 20px rgba(30,58,138,0.4)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center'}}><Icons.Bot /></button>
    </div>
  );
};

// --- History Modal ---
const HistoryModal = ({ customer, orders, onClose }) => (
  <Modal onClose={onClose}>
    <h3 style={{fontSize: '18px', fontWeight: 600, marginBottom: '20px'}}>{customer.name} 的维修记录</h3>
    <div style={{maxHeight: '60vh', overflowY: 'auto'}}>
      {orders.length === 0 ? <div style={{color:'#94a3b8', textAlign:'center', padding:'20px'}}>暂无维修记录</div> : 
      orders.map(o => (
        <div key={o.id} style={{borderBottom:'1px solid #f1f5f9', padding:'12px 0'}}>
            <div style={{display:'flex', justifyContent:'space-between', fontWeight:600, fontSize:'14px'}}>
                <span>{o.service}</span>
                <span style={{...getStatusInfo(o.status), padding:'2px 6px', borderRadius:'4px', fontSize:'12px'}}>{getStatusInfo(o.status).label}</span>
            </div>
            <div style={{fontSize:'12px', color:'#64748b', marginTop:'4px'}}>
                {o.time} | {o.plate} | {o.model}
            </div>
        </div>
      ))}
    </div>
    <button onClick={onClose} style={{width:'100%', padding:'10px', marginTop:'20px', background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:'6px', cursor:'pointer'}}>关闭</button>
  </Modal>
);

// --- Login Component ---
const AdminLogin = ({ onLogin }) => {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  
  const handleSubmit = () => {
      setError('');
      if(!user || !pass) return setError('请输入账号和密码');
      onLogin(user, pass, (err) => setError(err));
  };

  return (
    <div style={{height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f8fafc'}}>
       <div style={{width:'400px', padding:'40px', background:'white', borderRadius:'16px', boxShadow:'0 10px 30px rgba(0,0,0,0.05)', textAlign:'center'}}>
          <div style={{width:'60px', height:'60px', background:'#1e3a8a', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', color:'white', margin:'0 auto 20px'}}>
             <Icons.Tool />
          </div>
          <h2 style={{color:'#0f172a', marginBottom:'8px'}}>IVECO 智慧服务</h2>
          <p style={{color:'#64748b', fontSize:'14px', marginBottom:'32px'}}>管理后台登录</p>
          <div style={{display:'flex', flexDirection:'column', gap:'16px', textAlign:'left'}}>
             <div>
                <label style={styles.webLabel}>账号</label>
                <input style={styles.webInput} value={user} onChange={e=>setUser(e.target.value)} placeholder="请输入用户名" />
             </div>
             <div>
                <label style={styles.webLabel}>密码</label>
                <input type="password" style={styles.webInput} value={pass} onChange={e=>setPass(e.target.value)} placeholder="请输入密码" />
             </div>
             {error && <div style={{color:'#ef4444', fontSize:'13px'}}>{error}</div>}
             <button onClick={handleSubmit} style={{...styles.webBtnPrimary, width:'100%', padding:'14px', marginTop:'8px'}}>安全登录</button>
             <div style={{textAlign:'center', fontSize:'12px', color:'#94a3b8'}}>初始管理员: admin / iveco2024</div>
          </div>
       </div>
    </div>
  );
};

// --- Main Admin Portal ---
const AdminPortal = ({ onLogout, user }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [cmsItems, setCmsItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [editingOrder, setEditingOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [editingCMS, setEditingCMS] = useState(null);
  const [showCMSModal, setShowCMSModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  
  // History Modal State
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyOrders, setHistoryOrders] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Fetch Data
  const fetchOrders = async (query = '') => {
    try {
      const url = query ? `${API_URL}/orders?q=${query}` : `${API_URL}/orders`;
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data);
    } catch(e) { console.error('Error fetching orders:', e); }
  };

  const fetchCMS = async () => {
    try {
      const res = await fetch(`${API_URL}/cms`);
      const data = await res.json();
      setCmsItems(data);
    } catch(e) { console.error('Error fetching CMS:', e); }
  };

  const fetchUsers = async (query = '') => {
    try {
      const url = query ? `${API_URL}/users?role=staff&q=${query}` : `${API_URL}/users?role=staff`;
      const res = await fetch(url);
      const data = await res.json();
      setUsers(data);
    } catch(e) { console.error('Error fetching users:', e); }
  };

  const fetchCustomers = async (query = '') => {
    try {
      const url = query ? `${API_URL}/users?role=customer&q=${query}` : `${API_URL}/users?role=customer`;
      const res = await fetch(url);
      const data = await res.json();
      setCustomers(data);
    } catch(e) { console.error('Error fetching customers:', e); }
  };

  useEffect(() => {
    setSearchQuery('');
    if (activeTab === 'dashboard' || activeTab === 'orders') fetchOrders();
    if (activeTab === 'cms') fetchCMS();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'customers') fetchCustomers();
  }, [activeTab]);

  const handleSearch = () => {
      if (activeTab === 'orders') fetchOrders(searchQuery);
      if (activeTab === 'customers') fetchCustomers(searchQuery);
      if (activeTab === 'users') fetchUsers(searchQuery);
  };

  // CRUD
  const handleSaveOrder = async (data) => {
    const method = editingOrder ? 'PUT' : 'POST';
    const url = editingOrder ? `${API_URL}/orders/${editingOrder.id}` : `${API_URL}/orders`;
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    fetchOrders();
    setShowOrderModal(false); setEditingOrder(null);
  };
  const handleDeleteOrder = async (id) => {
    await fetch(`${API_URL}/orders/${id}`, { method: 'DELETE' });
    fetchOrders();
  };
  
  const handleSaveCMS = async (data) => {
    const method = editingCMS ? 'PUT' : 'POST';
    const url = editingCMS ? `${API_URL}/cms/${editingCMS.id}` : `${API_URL}/cms`;
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    fetchCMS();
    setShowCMSModal(false); setEditingCMS(null);
  };
  const handleDeleteCMS = async (id) => {
    await fetch(`${API_URL}/cms/${id}`, { method: 'DELETE' });
    fetchCMS();
  };

  const handleCreateUser = async (data) => {
      const res = await fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(data)
      });
      if (res.ok) {
          fetchUsers();
          setShowUserModal(false);
      } else {
          const err = await res.json();
          alert(err.error || '创建失败');
      }
  };

  const handleDeleteUser = async (id) => {
      const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
          fetchUsers();
      } else {
          const err = await res.json();
          alert(err.error);
      }
  };

  const handleDeleteCustomer = async (id) => {
      const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
          fetchCustomers();
      } else {
          const err = await res.json();
          alert(err.error);
      }
  };

  const handleViewHistory = async (customer) => {
      setSelectedCustomer(customer);
      try {
          const res = await fetch(`${API_URL}/orders?userId=${customer.id}`);
          const data = await res.json();
          setHistoryOrders(data);
          setShowHistoryModal(true);
      } catch(e) { console.error(e); alert('获取工单失败'); }
  };

  return (
    <div style={styles.adminApp}>
      <aside style={styles.adminSidebar}>
        <div style={{padding: '24px', fontSize: '20px', fontWeight: 'bold', borderBottom: '1px solid rgba(255,255,255,0.08)', display:'flex', alignItems:'center', gap:'10px'}}>
          <div style={{width:'28px', height:'28px', background:'#3b82f6', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center'}}><Icons.Tool /></div>
          IVECO Admin
        </div>
        <nav style={{padding: '20px 0', flex: 1}}>
          <a onClick={() => setActiveTab('dashboard')} style={styles.adminNavItem(activeTab === 'dashboard')}><span style={{marginRight:'12px'}}><Icons.Dashboard /></span> 工作台</a>
          <a onClick={() => setActiveTab('orders')} style={styles.adminNavItem(activeTab === 'orders')}><span style={{marginRight:'12px'}}><Icons.Car /></span> 维修工单</a>
          <a onClick={() => setActiveTab('cms')} style={styles.adminNavItem(activeTab === 'cms')}><span style={{marginRight:'12px'}}><Icons.Content /></span> 内容发布</a>
          {user.role === 'admin' && (
             <>
               <a onClick={() => setActiveTab('customers')} style={styles.adminNavItem(activeTab === 'customers')}><span style={{marginRight:'12px'}}><Icons.Users /></span> 客户管理</a>
               <a onClick={() => setActiveTab('users')} style={styles.adminNavItem(activeTab === 'users')}><span style={{marginRight:'12px'}}><Icons.Users /></span> 员工管理</a>
             </>
          )}
        </nav>
        <div style={{padding: '20px'}}>
           <div style={{fontSize:'12px', color:'#94a3b8', marginBottom:'10px'}}>当前登录: {user.name} ({user.role})</div>
           <button onClick={onLogout} style={{width:'100%', padding:'10px', background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.2)', color:'white', borderRadius:'6px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'}}>
             <Icons.LogOut /> 退出登录
           </button>
        </div>
      </aside>
      
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto'}}>
        <header style={{height: '70px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px'}}>
           <div style={{fontWeight: 600, color: '#1e293b'}}>依维柯授权服务中心 - 北京朝阳站</div>
           <div style={{color:'#64748b', fontSize:'14px'}}>{new Date().toLocaleDateString()}</div>
        </header>

        <main style={{padding: '32px', maxWidth: '1400px', margin: '0 auto', width: '100%'}}>
          {activeTab === 'dashboard' && (
             <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'24px'}}>
                <div style={{background:'white', padding:'24px', borderRadius:'12px', border:'1px solid #e2e8f0'}}>
                   <div style={{fontSize:'13px', color:'#64748b'}}>今日进厂</div>
                   <div style={{fontSize:'28px', fontWeight:'bold', marginTop:'4px'}}>{orders.length}</div>
                </div>
                <div style={{background:'white', padding:'24px', borderRadius:'12px', border:'1px solid #e2e8f0'}}>
                   <div style={{fontSize:'13px', color:'#64748b'}}>在修台次</div>
                   <div style={{fontSize:'28px', fontWeight:'bold', marginTop:'4px', color:'#1e3a8a'}}>{orders.filter(o=>o.status==='In Progress').length}</div>
                </div>
             </div>
          )}

          {activeTab === 'orders' && (
            <div style={{background:'white', borderRadius:'12px', padding:'24px', border:'1px solid #e2e8f0'}}>
              <div style={{display:'flex', justifyContent:'space-between', marginBottom:'24px'}}>
                 <h3>工单管理</h3>
                 <div style={{display:'flex', gap:'12px'}}>
                    <input style={{padding:'8px', borderRadius:'6px', border:'1px solid #cbd5e1'}} placeholder="搜索工单号/车牌" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
                    <button onClick={handleSearch} style={{padding:'8px 16px', background:'#f1f5f9', border:'none', borderRadius:'6px', cursor:'pointer'}}>搜索</button>
                    <button onClick={()=>{setEditingOrder(null); setShowOrderModal(true)}} style={{...styles.webBtnPrimary, display:'flex', alignItems:'center', gap:'6px'}}><Icons.Plus /> 新建</button>
                 </div>
              </div>
              <table style={{width:'100%', borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{textAlign:'left', color:'#64748b', borderBottom:'2px solid #f1f5f9'}}><th style={{padding:'12px'}}>工单号</th><th style={{padding:'12px'}}>车辆</th><th style={{padding:'12px'}}>服务</th><th style={{padding:'12px'}}>状态</th><th style={{padding:'12px', textAlign:'right'}}>操作</th></tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? <tr><td colSpan={5} style={{padding:'20px', textAlign:'center', color:'#94a3b8'}}>暂无工单数据</td></tr> : 
                  orders.map(o => (
                    <tr key={o.id} style={{borderBottom:'1px solid #f1f5f9'}}>
                       <td style={{padding:'12px', fontSize:'13px', fontWeight:600}}>{o.order_no || `ORD-${o.id}`}</td>
                       <td style={{padding:'12px'}}><div>{o.plate}</div><div style={{fontSize:'12px', color:'#94a3b8'}}>{o.model}</div></td>
                       <td style={{padding:'12px'}}>{o.service}</td>
                       <td style={{padding:'12px'}}><span style={{...getStatusInfo(o.status), padding:'4px 8px', borderRadius:'4px', fontSize:'12px'}}>{getStatusInfo(o.status).label}</span></td>
                       <td style={{padding:'12px', textAlign:'right'}}>
                          <button onClick={()=>{setEditingOrder(o); setShowOrderModal(true)}} style={{border:'none', background:'none', color:'#3b82f6', cursor:'pointer', marginRight:'12px'}}><Icons.Edit /></button>
                          <button onClick={()=>{if(confirm('删除?')) handleDeleteOrder(o.id)}} style={{border:'none', background:'none', color:'#ef4444', cursor:'pointer'}}><Icons.Trash /></button>
                       </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {activeTab === 'cms' && (
             <div style={{background:'white', borderRadius:'12px', padding:'24px', border:'1px solid #e2e8f0'}}>
               <div style={{display:'flex', justifyContent:'space-between', marginBottom:'24px'}}>
                  <h3>内容发布</h3>
                  <button onClick={()=>{setEditingCMS(null); setShowCMSModal(true)}} style={{...styles.webBtnPrimary, display:'flex', alignItems:'center', gap:'6px'}}><Icons.Plus /> 发布</button>
               </div>
               <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'20px'}}>
                  {cmsItems.length === 0 && <div style={{color:'#94a3b8'}}>暂无已发布内容</div>}
                  {cmsItems.map(i => (
                    <div key={i.id} style={{border:'1px solid #e2e8f0', padding:'16px', borderRadius:'8px', opacity: i.status==='Draft'?0.6:1}}>
                       <div style={{fontSize:'12px', color:'#94a3b8', marginBottom:'4px', display:'flex', justifyContent:'space-between'}}>
                          <span>{i.type === 'news' ? '资讯' : '套餐'}</span>
                          {i.status === 'Draft' && <span style={{background:'#f1f5f9', padding:'2px 6px', borderRadius:'4px'}}>草稿</span>}
                       </div>
                       <div style={{fontWeight:600}}>{i.title}</div>
                       <div style={{marginTop:'12px', display:'flex', gap:'8px'}}>
                          <button onClick={()=>{setEditingCMS(i); setShowCMSModal(true)}} style={{fontSize:'12px', cursor:'pointer', border:'none', background:'transparent', color:'#3b82f6'}}>编辑</button>
                          <button onClick={()=>{if(confirm('删除?')) handleDeleteCMS(i.id)}} style={{fontSize:'12px', cursor:'pointer', border:'none', background:'transparent', color:'#ef4444'}}>删除</button>
                       </div>
                    </div>
                  ))}
               </div>
             </div>
          )}

          {activeTab === 'customers' && user.role === 'admin' && (
            <div style={{background:'white', borderRadius:'12px', padding:'24px', border:'1px solid #e2e8f0'}}>
               <div style={{marginBottom:'24px', display:'flex', justifyContent:'space-between'}}>
                  <h3>客户管理</h3>
                  <div style={{display:'flex', gap:'12px'}}>
                    <input style={{padding:'8px', borderRadius:'6px', border:'1px solid #cbd5e1'}} placeholder="搜索姓名/账号" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
                    <button onClick={handleSearch} style={{padding:'8px 16px', background:'#f1f5f9', border:'none', borderRadius:'6px', cursor:'pointer'}}>搜索</button>
                 </div>
               </div>
               <table style={{width:'100%', borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{textAlign:'left', color:'#64748b', borderBottom:'2px solid #f1f5f9'}}><th style={{padding:'12px'}}>账号</th><th style={{padding:'12px'}}>姓名</th><th style={{padding:'12px'}}>车辆信息</th><th style={{padding:'12px'}}>注册时间</th><th style={{padding:'12px', textAlign:'right'}}>操作</th></tr>
                </thead>
                <tbody>
                  {customers.length === 0 ? <tr><td colSpan={5} style={{padding:'20px', textAlign:'center', color:'#94a3b8'}}>暂无客户数据</td></tr> :
                  customers.map(u => (
                    <tr key={u.id} style={{borderBottom:'1px solid #f1f5f9'}}>
                       <td style={{padding:'12px'}}>{u.username}</td>
                       <td style={{padding:'12px'}}>{u.name}</td>
                       <td style={{padding:'12px'}}>
                          <div>{u.plate || '-'}</div>
                          <div style={{fontSize:'12px', color:'#94a3b8'}}>{u.model}</div>
                       </td>
                       <td style={{padding:'12px', color:'#64748b', fontSize:'13px'}}>{new Date(u.created_at).toLocaleDateString()}</td>
                       <td style={{padding:'12px', textAlign:'right'}}>
                          <button onClick={()=>{handleViewHistory(u)}} style={{border:'1px solid #cbd5e1', background:'white', color:'#64748b', borderRadius:'4px', cursor:'pointer', padding:'4px 8px', marginRight:'8px', fontSize:'12px'}}>历史</button>
                          <button onClick={()=>{if(confirm('删除此客户?')) handleDeleteCustomer(u.id)}} style={{border:'none', background:'none', color:'#ef4444', cursor:'pointer'}}><Icons.Trash /></button>
                       </td>
                    </tr>
                  ))}
                </tbody>
               </table>
            </div>
          )}

          {activeTab === 'users' && user.role === 'admin' && (
             <div style={{background:'white', borderRadius:'12px', padding:'24px', border:'1px solid #e2e8f0'}}>
               <div style={{display:'flex', justifyContent:'space-between', marginBottom:'24px'}}>
                  <h3>员工管理</h3>
                  <button onClick={()=>{setShowUserModal(true)}} style={{...styles.webBtnPrimary, display:'flex', alignItems:'center', gap:'6px'}}><Icons.Plus /> 新增员工</button>
               </div>
               <table style={{width:'100%', borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{textAlign:'left', color:'#64748b', borderBottom:'2px solid #f1f5f9'}}><th style={{padding:'12px'}}>用户名</th><th style={{padding:'12px'}}>姓名</th><th style={{padding:'12px'}}>角色</th><th style={{padding:'12px'}}>创建时间</th><th style={{padding:'12px', textAlign:'right'}}>操作</th></tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{borderBottom:'1px solid #f1f5f9'}}>
                       <td style={{padding:'12px'}}>{u.username}</td>
                       <td style={{padding:'12px'}}>{u.name}</td>
                       <td style={{padding:'12px'}}><span style={{background: u.role==='admin'?'#1e3a8a':'#64748b', color:'white', padding:'2px 8px', borderRadius:'4px', fontSize:'12px'}}>{u.role==='admin'?'管理员':'操作员'}</span></td>
                       <td style={{padding:'12px', color:'#64748b', fontSize:'13px'}}>{new Date(u.created_at).toLocaleDateString()}</td>
                       <td style={{padding:'12px', textAlign:'right'}}>
                          {u.username !== 'admin' && <button onClick={()=>{if(confirm('确认删除该用户?')) handleDeleteUser(u.id)}} style={{border:'none', background:'none', color:'#ef4444', cursor:'pointer'}}><Icons.Trash /></button>}
                       </td>
                    </tr>
                  ))}
                </tbody>
               </table>
             </div>
          )}
        </main>
      </div>

      {showOrderModal && <AdminOrderModal onClose={()=>setShowOrderModal(false)} onSave={handleSaveOrder} initialData={editingOrder} />}
      {showCMSModal && <AdminCMSModal onClose={()=>setShowCMSModal(false)} onSave={handleSaveCMS} initialData={editingCMS} />}
      {showUserModal && <AdminUserModal onClose={()=>setShowUserModal(false)} onSave={handleCreateUser} />}
      {showHistoryModal && selectedCustomer && <HistoryModal customer={selectedCustomer} orders={historyOrders} onClose={()=>setShowHistoryModal(false)} />}
      <AIChat />
    </div>
  );
};

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = async (u, p, onError) => {
    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username: u, password: p})
        });
        const data = await res.json();
        if(res.ok) {
            setCurrentUser(data.user);
        } else {
            onError(data.message || '登录失败');
        }
    } catch(e) {
        onError('服务器连接失败');
    }
  };

  const handleLogout = () => {
      setCurrentUser(null);
  };

  return currentUser ? <AdminPortal onLogout={handleLogout} user={currentUser} /> : <AdminLogin onLogin={handleLogin} />;
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);