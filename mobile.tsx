import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

const API_URL = 'http://localhost:3000/api';

// --- Icons ---
const Icons = {
  Home: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>,
  ShoppingBag: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>,
  User: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>,
  Tool: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
  Calendar: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>,
  Megaphone: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path></svg>,
};

const styles = {
  app: { maxWidth: '480px', margin: '0 auto', backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  header: { backgroundColor: '#fff', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50, borderBottom: '1px solid #f1f5f9' },
  banner: { height: '160px', backgroundColor: '#1e3a8a', borderRadius: '12px', margin: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexDirection: 'column', backgroundImage: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', padding: '0 20px 20px' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '16px', margin: '0 20px 12px', display: 'flex', gap: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
  nav: { position: 'fixed', bottom: 0, width: '100%', maxWidth: '480px', backgroundColor: 'white', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-around', padding: '12px 0', zIndex: 100 },
};

const X = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

// --- Login Modal ---
const LoginModal = ({ onClose, onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [mileage, setMileage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!username || !password) return setError('请输入账号密码');
    if (isRegister) {
        if (!name) return setError('请输入姓名');
        if (password !== confirmPassword) return setError('两次密码不一致');
        if (!plate) return setError('请输入车牌号');
    }

    if (isRegister) {
        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username, password, name, plate, model, mileage})
            });
            const data = await res.json();
            if(res.ok) {
                onLogin(username, password, (err) => setError(err));
            } else {
                setError(data.error || '注册失败');
            }
        } catch(e) { setError('请求失败'); }
    } else {
        onLogin(username, password, (err) => setError(err));
    }
  };

  return (
    <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000}}>
      <div style={{backgroundColor: 'white', padding: '24px', borderRadius: '16px', width: '85%', maxHeight:'80vh', overflowY:'auto'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
            <h3 style={{fontSize: '18px', fontWeight: 700, margin:0}}>{isRegister ? '车主注册' : '登录'}</h3>
            <span onClick={onClose}><X /></span>
        </div>
        <div style={{display:'flex', borderBottom:'1px solid #f1f5f9', marginBottom:'16px'}}>
            <div onClick={()=>setIsRegister(false)} style={{flex:1, textAlign:'center', padding:'10px', borderBottom: !isRegister?'2px solid #1e3a8a':'transparent', fontWeight: !isRegister?600:400}}>登录</div>
            <div onClick={()=>setIsRegister(true)} style={{flex:1, textAlign:'center', padding:'10px', borderBottom: isRegister?'2px solid #1e3a8a':'transparent', fontWeight: isRegister?600:400}}>注册</div>
        </div>
        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            <input style={{padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box'}} value={username} onChange={e=>setUsername(e.target.value)} placeholder="用户名" />
            {isRegister && <input style={{padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box'}} value={name} onChange={e=>setName(e.target.value)} placeholder="真实姓名" />}
            {isRegister && <input style={{padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box'}} value={plate} onChange={e=>setPlate(e.target.value)} placeholder="车牌号 (必填)" />}
            {isRegister && <input style={{padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box'}} value={model} onChange={e=>setModel(e.target.value)} placeholder="车型" />}
            <input type="password" style={{padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box'}} value={password} onChange={e=>setPassword(e.target.value)} placeholder="密码" />
            {isRegister && <input type="password" style={{padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box'}} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="确认密码" />}
            
            {error && <div style={{color:'#ef4444', fontSize:'12px'}}>{error}</div>}
            <button onClick={handleSubmit} style={{padding:'12px', background:'#1e3a8a', color:'white', border:'none', borderRadius:'8px', marginTop:'8px'}}>{isRegister ? '注册' : '登录'}</button>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [data, setData] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/cms?publishedOnly=true`)
      .then(res => res.json())
      .then(d => setData(d))
      .catch(console.error);
  }, []);

  useEffect(() => {
      if (user && activeTab === 'mine') {
          fetch(`${API_URL}/orders?userId=${user.id}`)
            .then(res => res.json())
            .then(d => setOrders(d))
            .catch(console.error);
      }
  }, [user, activeTab]);

  const handleLogin = async (u, p, onError) => {
    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username: u, password: p})
        });
        const data = await res.json();
        if(res.ok) {
            setUser(data.user);
            setShowLoginModal(false);
        } else {
            onError(data.message || '登录失败');
        }
    } catch(e) { onError('网络错误'); }
  };

  return (
    <div style={styles.app}>
       <div style={styles.header}>
         <div style={{fontWeight: 700, fontSize: '18px', color: '#1e3a8a'}}>IVECO <span style={{fontSize:'12px', fontWeight:400, color:'#64748b'}}>小程序</span></div>
       </div>

       <div style={{flex: 1, paddingBottom: '80px', overflowY:'auto'}}>
          {activeTab === 'home' && (
            <>
              <div style={styles.banner}>
                 <div style={{fontSize:'20px', fontWeight:700}}>无忧出行</div>
                 <div style={{fontSize:'12px', marginTop:'4px'}}>官方授权服务</div>
              </div>
              <div style={styles.grid}>
                 {['预约', '救援', '配件', '客服'].map(t => (
                    <div key={t} style={{display:'flex', flexDirection:'column', alignItems:'center', fontSize:'12px', gap:'8px'}}>
                       <div style={{width:'48px', height:'48px', background:'white', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', color:'#1e3a8a'}}><Icons.Tool /></div>
                       {t}
                    </div>
                 ))}
              </div>
              <div style={{margin:'0 20px 12px', fontWeight:600}}>最新活动</div>
              {data.length === 0 && <div style={{textAlign:'center', padding:'20px', color:'#94a3b8', fontSize:'12px'}}>暂无活动</div>}
              {data.filter(i=>i.type==='news').map(n => (
                  <div key={n.id} style={{margin:'0 20px 8px', background:'white', padding:'12px', borderRadius:'8px', display:'flex', alignItems:'center', gap:'12px'}}>
                     <div style={{color:'#ef4444'}}><Icons.Megaphone /></div>
                     <div style={{fontSize:'13px'}}>{n.title}</div>
                  </div>
              ))}
              <div style={{margin:'24px 20px 12px', fontWeight:600}}>热门服务</div>
              {data.filter(i=>i.type==='package').map(p => (
                 <div key={p.id} style={styles.card}>
                    <div style={{width:'60px', height:'60px', background:p.imageColor || '#f1f5f9', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center'}}><Icons.Tool /></div>
                    <div style={{flex:1}}>
                       <div style={{fontWeight:600, fontSize:'14px'}}>{p.title}</div>
                       <div style={{display:'flex', justifyContent:'space-between', marginTop:'12px'}}>
                          <span style={{color:'#ef4444', fontWeight:700}}>¥{p.price}</span>
                          <button style={{padding:'4px 12px', background:'#1e3a8a', color:'white', border:'none', borderRadius:'12px', fontSize:'12px'}}>预约</button>
                       </div>
                    </div>
                 </div>
              ))}
            </>
          )}

          {activeTab === 'mine' && (
             <div style={{padding:'20px'}}>
                {!user ? (
                   <div style={{textAlign:'center', marginTop:'60px'}}>
                      <div style={{marginBottom:'20px', color:'#64748b'}}>登录查看您的车辆和工单</div>
                      <button onClick={()=>setShowLoginModal(true)} style={{padding:'12px 40px', background:'#1e3a8a', color:'white', border:'none', borderRadius:'25px', fontWeight:600}}>立即登录 / 注册</button>
                   </div>
                ) : (
                   <div style={{display:'flex', flexDirection:'column', gap:'20px'}}>
                      <div style={{background:'white', padding:'20px', borderRadius:'12px', display:'flex', flexDirection:'column', gap:'16px'}}>
                          <div style={{display:'flex', alignItems:'center', gap:'16px'}}>
                             <div style={{width:'60px', height:'60px', borderRadius:'30px', background:'#f1f5f9', display:'flex', alignItems:'center', justifyContent:'center'}}><Icons.User /></div>
                             <div>
                                <div style={{fontWeight:600, fontSize:'16px'}}>{user.name}</div>
                                <div style={{fontSize:'12px', color:'#64748b', marginTop:'4px'}}>账号: {user.username}</div>
                             </div>
                          </div>
                          <div style={{borderTop:'1px solid #f1f5f9', paddingTop:'16px', display:'flex', justifyContent:'space-between'}}>
                             <div>
                                <div style={{fontSize:'12px', color:'#64748b'}}>车牌号</div>
                                <div style={{fontWeight:600}}>{user.plate || '未绑定'}</div>
                             </div>
                             <div>
                                <div style={{fontSize:'12px', color:'#64748b'}}>车型</div>
                                <div style={{fontWeight:600}}>{user.model || '-'}</div>
                             </div>
                             <div>
                                <div style={{fontSize:'12px', color:'#64748b'}}>里程</div>
                                <div style={{fontWeight:600}}>{user.mileage ? user.mileage+'km' : '-'}</div>
                             </div>
                          </div>
                      </div>

                      <div style={{background:'white', borderRadius:'12px', padding:'20px'}}>
                          <h3 style={{fontSize:'16px', marginBottom:'16px'}}>历史工单</h3>
                          {orders.length === 0 && <div style={{color:'#94a3b8', fontSize:'13px', textAlign:'center'}}>暂无维修记录</div>}
                          {orders.map(o => (
                              <div key={o.id} style={{borderBottom:'1px solid #f1f5f9', paddingBottom:'12px', marginBottom:'12px'}}>
                                  <div style={{display:'flex', justifyContent:'space-between', fontSize:'14px', fontWeight:600}}>
                                      <span>{o.service}</span>
                                      <span style={{color:'#1e3a8a'}}>{o.status}</span>
                                  </div>
                                  <div style={{fontSize:'12px', color:'#64748b', marginTop:'4px'}}>
                                      {o.plate} | {o.time}
                                  </div>
                              </div>
                          ))}
                      </div>

                      <button onClick={()=>setUser(null)} style={{width:'100%', padding:'12px', background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:'8px'}}>退出登录</button>
                   </div>
                )}
             </div>
          )}
       </div>

       <div style={styles.nav}>
          <div onClick={()=>setActiveTab('home')} style={{display:'flex', flexDirection:'column', alignItems:'center', fontSize:'10px', color:activeTab==='home'?'#1e3a8a':'#94a3b8'}}><Icons.Home />首页</div>
          <div onClick={()=>setActiveTab('mine')} style={{display:'flex', flexDirection:'column', alignItems:'center', fontSize:'10px', color:activeTab==='mine'?'#1e3a8a':'#94a3b8'}}><Icons.User />我的</div>
       </div>
       
       {showLoginModal && <LoginModal onClose={()=>setShowLoginModal(false)} onLogin={handleLogin} />}
    </div>
  );
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);