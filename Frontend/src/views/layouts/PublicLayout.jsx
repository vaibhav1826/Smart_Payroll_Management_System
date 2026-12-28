import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../controllers/context/AuthContext';
import toast from 'react-hot-toast';
import Footer from '../components/Footer';
import Logo from '../components/Logo';

export default function PublicLayout() {
    const { demoLogin } = useAuth();
    const navigate = useNavigate();
    const [demoLoading, setDemoLoading] = useState(false);

    const handleDemoAccess = async () => {
        setDemoLoading(true);
        try {
            const user = await demoLogin();
            toast.success(`Entered Demo Mode as ${user.name}!`);
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.message || 'Unable to start demo session.');
        } finally {
            setDemoLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <nav className="public-nav">
                <div className="public-nav-inner">
                    <Link to="/" className="public-nav-brand" style={{ textDecoration: 'none' }}>
                        <Logo width={38} height={38} />
                        <span className="public-nav-brand-name">
                            Shiv <span>Enterprises</span>
                        </span>
                    </Link>

                    <div className="public-nav-links">
                        <NavLink to="/" end className={({ isActive }) => 'public-nav-link' + (isActive ? ' active' : '')}>Home</NavLink>
                        <NavLink to="/about" className={({ isActive }) => 'public-nav-link' + (isActive ? ' active' : '')}>About</NavLink>
                        <NavLink to="/contact" className={({ isActive }) => 'public-nav-link' + (isActive ? ' active' : '')}>Contact</NavLink>
                    </div>

                    <div className="public-nav-cta">
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={handleDemoAccess}
                            disabled={demoLoading}
                            style={{ borderColor: '#cc0000', color: '#cc0000', fontWeight: 600 }}
                        >
                            {demoLoading ? 'Loading…' : 'Demo Access'}
                        </button>
                        <Link to="/register" className="btn btn-secondary btn-sm">Register</Link>
                        <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
                    </div>
                </div>
            </nav>

            <main style={{ flex: 1 }}>
                <Outlet />
            </main>

            <Footer />
        </div>
    );
}
