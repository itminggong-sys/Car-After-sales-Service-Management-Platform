import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

const API_URL = 'http://localhost:3000/api';

// --- Icons & Styles (Duplicated for standalone capability) ---
const Icons = {
  Tool: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
  User: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>,
  Megaphone: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path></svg>,
  X: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  Bot: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line></svg>,
  Send: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>,
  LogOut: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>,
};

const styles = {
  webApp: { minHeight: '100vh', backgroundColor: '#fff', fontFamily: '-apple-system, sans-serif' },
  webNav: { height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1200px', margin: '0 auto', padding: '0 24px' },
  webHero: { height: '500px', backgroundColor: '#0f172a', backgroundImage: 'linear-gradient(120deg, #1e3a8a 0%, #172554 100%)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '20px' },
  webSection: { maxWidth: '1200px', margin: '60px auto', padding: '0 24px' },
  webCard: { borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', backgroundColor: 'white', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column' },
  webBtnPrimary: { padding: '10px 24px', backgroundColor: '#1e3a8a', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' },
  webNewsCard: { display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '24px 0', gap: '24px', alignItems: 'flex-start' },
  webNewsDate: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', backgroundColor: '#f8fafc', borderRadius: '8px', color: '#64748b', fontWeight: 600 },
};

const AIChat = () => {
    return <div style={{position:'fixed', bottom:'30px', right:'30px', width:'56px', height:'56px', background:'#1e3a8a', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'white', boxShadow:'0 5px 15px rgba(0,0,0,0.2)', cursor:'pointer'}} title="客服"><Icons.Bot /></div>;
};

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
    if (!username || !password) {
      setError('请输入账号和密码');
      return;
    }
    if (isRegister) {
      if (!name) { setError('请输入您的姓名'); return; }
      if (password !== confirmPassword) { setError('两次输入的密码不一致'); return; }
      if (!plate) { setError('请输入车牌号'); return; }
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
                // Auto login after successful registration
                onLogin(username, password, (err) => setError(err));
            } else {
                setError(data.error || '注册失败');
            }
        } catch(e) {
            setError('注册请求失败，请稍后重试');
        }
    } else {
        onLogin(username, password, (err) => setError(err));
    }
  };

  return (
    <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000}}>
      <div style={{backgroundColor: 'white', padding: '32px', borderRadius: '16px', width: '400px', maxHeight:'90vh', overflowY:'auto', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px'}}>
            <h3 style={{fontSize: '20px', fontWeight: 700, color: '#1e293b'}}>{isRegister ? '注册车主账号' : '登录 / 注册'}</h3>
            <span onClick={onClose} style={{cursor:'pointer', color:'#94a3b8'}}><Icons.X /></span>
        </div>

        <div style={{display:'flex', borderBottom:'1px solid #e2e8f0', marginBottom:'20px'}}>
            <div onClick={()=>setIsRegister(false)} style={{flex:1, textAlign:'center', padding:'10px', cursor:'pointer', color: !isRegister?'#1e3a8a':'#64748b', borderBottom: !isRegister?'2px solid #1e3a8a':'transparent', fontWeight: !isRegister?600:400}}>登录</div>
            <div onClick={()=>setIsRegister(true)} style={{flex:1, textAlign:'center', padding:'10px', cursor:'pointer', color: isRegister?'#1e3a8a':'#64748b', borderBottom: isRegister?'2px solid #1e3a8a':'transparent', fontWeight: isRegister?600:400}}>车主注册</div>
        </div>

        <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
            <div>
                <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>账号</label>
                <input style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={username} onChange={e=>setUsername(e.target.value)} placeholder="设置用户名" />
            </div>
            {isRegister && (
                <>
                  <div>
                      <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>车主姓名</label>
                      <input style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={name} onChange={e=>setName(e.target.value)} placeholder="您的真实姓名" />
                  </div>
                  <div style={{display:'flex', gap:'12px'}}>
                    <div style={{flex:1}}>
                        <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>车牌号</label>
                        <input style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={plate} onChange={e=>setPlate(e.target.value)} placeholder="京A..." />
                    </div>
                    <div style={{flex:1}}>
                        <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>当前里程</label>
                        <input style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={mileage} onChange={e=>setMileage(e.target.value)} placeholder="公里数" />
                    </div>
                  </div>
                  <div>
                      <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>车辆型号</label>
                      <input style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={model} onChange={e=>setModel(e.target.value)} placeholder="例如: 欧胜 2023款" />
                  </div>
                </>
            )}
            <div>
                <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>密码</label>
                <input type="password" style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={password} onChange={e=>setPassword(e.target.value)} placeholder="设置密码" />
            </div>
            {isRegister && (
                <div>
                    <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>确认密码</label>
                    <input type="password" style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="再次输入密码" />
                </div>
            )}
            {error && <div style={{color:'#ef4444', fontSize:'13px'}}>{error}</div>}
            <button onClick={handleSubmit} style={{...styles.webBtnPrimary, width:'100%', padding:'12px', marginTop:'8px'}}>{isRegister ? '立即注册' : '登录'}</button>
        </div>
      </div>
    </div>
  );
};

// --- Confirm Booking Modal ---
const ConfirmBookingModal = ({ onClose, onConfirm, pkg, user }) => {
  const [mileage, setMileage] = useState(user.mileage || '');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!mileage) {
      setError('请输入当前里程数');
      return;
    }
    onConfirm({ ...pkg, mileage });
  };

  return (
    <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000}}>
      <div style={{backgroundColor: 'white', padding: '32px', borderRadius: '16px', width: '360px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px'}}>
            <h3 style={{fontSize: '20px', fontWeight: 700, color: '#1e293b'}}>预约 {pkg.title}</h3>
            <span onClick={onClose} style={{cursor:'pointer', color:'#94a3b8'}}><Icons.X /></span>
        </div>
        <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
            <div>
                <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>车牌号</label>
                <input style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box', background:'#f8fafc'}} value={user.plate || '未填写'} readOnly />
            </div>
            <div>
                <label style={{display:'block', fontSize:'13px', color:'#64748b', marginBottom:'6px', fontWeight:500}}>当前里程</label>
                <input type="number" style={{padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', outline: 'none', fontSize: '14px', boxSizing: 'border-box'}} value={mileage} onChange={e=>setMileage(e.target.value)} placeholder="请输入当前里程 (km)" />
            </div>
            {error && <div style={{color:'#ef4444', fontSize:'13px'}}>{error}</div>}
            <button onClick={handleConfirm} style={{...styles.webBtnPrimary, width:'100%', padding:'12px', marginTop:'8px'}}>确认预约</button>
        </div>
      </div>
    </div>
  );
};

// --- App ---
const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [data, setData] = useState([]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showConfirmBookingModal, setShowConfirmBookingModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/cms?publishedOnly=true`)
      .then(res => res.json())
      .then(d => setData(d))
      .catch(console.error);
  }, []);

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
    } catch(e) {
        onError('服务器连接失败');
    }
  };

  const handleBook = async (pkg) => {
      if (!user) {
          setShowLoginModal(true);
          return;
      }
      setSelectedPackage(pkg);
      setShowConfirmBookingModal(true);
  };

  const handleConfirmBooking = async ({ id, title, mileage }) => {
      if (!user || !selectedPackage) return;

      try {
          const res = await fetch(`${API_URL}/orders`, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({
                  plate: user.plate || '未知车牌',
                  model: user.model || '未知车型',
                  owner: user.name,
                  user_id: user.id,
                  service: title,
                  status: 'Booked',
                  advisor: '',
                  time: new Date().toISOString().split('T')[0],
                  mileage: mileage
              })
          });
          const data = await res.json();
          if (res.ok) {
              alert(`预约成功！您的工单号是：${data.order_no}`);
              setShowConfirmBookingModal(false);
              setSelectedPackage(null);
          } else {
              alert('预约失败');
          }
      } catch(e) { alert('网络错误'); }
  };

  return (
    <div style={styles.webApp}>
      <div style={{backgroundColor: 'white', borderBottom: '1px solid #f1f5f9', position:'sticky', top:0, zIndex:100}}>
        <div style={styles.webNav}>
          <div style={{fontSize: '24px', fontWeight: 800, color: '#1e3a8a', display:'flex', alignItems:'center', gap:'12px'}}>
            <Icons.Tool /> IVECO 智慧服务
          </div>
          <div style={{display:'flex', gap:'32px', alignItems:'center', fontSize:'15px', fontWeight:500}}>
            <a onClick={()=>setActiveTab('home')} style={{cursor:'pointer', color: activeTab==='home'?'#1e3a8a':'#64748b'}}>首页</a>
            <a onClick={()=>setActiveTab('services')} style={{cursor:'pointer', color: activeTab==='services'?'#1e3a8a':'#64748b'}}>服务套餐</a>
            {user ? (
               <div style={{display:'flex', alignItems:'center', gap:'12px'}}>
                  <span style={{color:'#1e3a8a', fontWeight:600}}>{user.name}</span>
                  <button onClick={()=>setUser(null)} style={{border:'none', background:'none', color:'#94a3b8', cursor:'pointer', fontSize:'12px', display:'flex', alignItems:'center'}}><Icons.LogOut /> 退出</button>
               </div>
            ) : (
               <button onClick={()=>setShowLoginModal(true)} style={styles.webBtnPrimary}>登录 / 注册</button>
            )}
          </div>
        </div>
      </div>

      {activeTab === 'home' && (
        <>
          <div style={styles.webHero}>
            <h1 style={{fontSize: '48px', fontWeight: 800, marginBottom: '8px'}}>IVECO 您的运输伙伴</h1>
            <p style={{fontSize: '20px', opacity: 0.9}}>Daily · 欧胜 · 聚星 | 原厂专业养护 · 全程无忧</p>
            <button onClick={()=>setActiveTab('services')} style={{...styles.webBtnPrimary, fontSize: '18px', padding: '16px 40px', marginTop: '20px', borderRadius: '30px'}}>立即预约维保</button>
          </div>
          <div style={styles.webSection}>
             <h2 style={{fontSize: '28px', fontWeight: 700, marginBottom: '32px', color: '#1e293b'}}>最新资讯</h2>
             <div style={{backgroundColor: 'white', borderRadius: '12px', padding: '0 32px', border:'1px solid #e2e8f0'}}>
                {data.length === 0 && <div style={{padding:'40px', textAlign:'center', color:'#94a3b8'}}>暂无最新资讯</div>}
                {data.filter(i=>i.type==='news').map(item => {
                  const dateObj = new Date(item.date);
                  const day = dateObj.getDate().toString().padStart(2, '0');
                  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
                  return (
                    <div key={item.id} style={styles.webNewsCard}>
                       <div style={styles.webNewsDate}><span style={{fontSize:'24px', color:'#1e3a8a'}}>{day}</span><span style={{fontSize:'12px'}}>{month}月</span></div>
                       <div><h4 style={{fontSize:'18px', fontWeight:600}}>{item.title}</h4><p style={{color:'#64748b'}}>{item.subtitle}</p></div>
                    </div>
                  );
                })}
             </div>
          </div>
        </>
      )}

      {activeTab === 'services' && (
          <div style={styles.webSection}>
             <h2 style={{fontSize: '32px', fontWeight: 700, marginBottom: '40px'}}>服务套餐</h2>
             <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '32px'}}>
               {data.length === 0 && <div style={{color:'#94a3b8', padding:'20px'}}>暂无上架套餐</div>}
               {data.filter(i=>i.type==='package').map(pkg => (
                 <div key={pkg.id} style={styles.webCard}>
                    <div style={{height:'160px', backgroundColor: pkg.imageColor || '#f1f5f9', display:'flex', alignItems:'center', justifyContent:'center'}}><Icons.Tool /></div>
                    <div style={{padding:'20px'}}>
                      <h3 style={{fontSize:'18px', fontWeight:600}}>{pkg.title}</h3>
                      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'16px'}}>
                        <span style={{fontSize:'20px', fontWeight:700, color:'#ef4444'}}>¥{pkg.price}</span>
                        <button onClick={()=>handleBook(pkg)} style={styles.webBtnPrimary}>预约</button>
                      </div>
                    </div>
                 </div>
               ))}
             </div>
          </div>
      )}
      {showLoginModal && <LoginModal onClose={()=>setShowLoginModal(false)} onLogin={handleLogin} />}
      {showConfirmBookingModal && selectedPackage && <ConfirmBookingModal onClose={()=>setShowConfirmBookingModal(false)} onConfirm={handleConfirmBooking} pkg={selectedPackage} user={user} />}
      <AIChat />
    </div>
  );
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);