
import { NavLink, useNavigate } from 'react-router';

function Sidebar() {
    const navigate = useNavigate();

    function handleLogout() {
        localStorage.removeItem('token');
        navigate('/login');
    }

    const navItems = [
        { name: 'Overview', path: '/dashboard' },
        { name: 'My Goals', path: '/goals' },
        { name: 'My Tasks', path: '/tasks' },
        { name: 'AI Planner', path: '/ai-planner' }
    ];

    return (
        <aside className="app-sidebar">
            <div className="sidebar-brand">
                <h1>Pergo<span>.</span></h1>
                <div className="brand-line" />
            </div>

            <div className="sidebar-section">
                <span className="sidebar-heading">MENU</span>

                <nav className="sidebar-nav">
                    {navItems.map((item, index) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <span className="sidebar-index">
                                0{index + 1}
                            </span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-divider" />

                <button
                    className="sidebar-logout"
                    onClick={handleLogout}
                >
                    Log out
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
