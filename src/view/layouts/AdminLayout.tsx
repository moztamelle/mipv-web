import Avatar from '@/components/Avatar';
import Icon, { type IconName } from '@/components/Icon';
import { CHURCH_NAME, CHURCH_SHORT, LOGO_URL } from '@/utils/brand';
import { useAppInfo } from '@/zustand/app-info';
import useTableLabels from '@/hooks/use-table-labels';
import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

type Group = { title?: string; links: { to: string; label: string; icon: IconName }[] };

/** O que um fiel vê no site. */
const FIEL_GROUPS: Group[] = [
  {
    links: [
      { to: '/eventos', label: 'Eventos', icon: 'calendar' },
      { to: '/multimedia', label: 'Multimédia', icon: 'play' },
      { to: '/mensagens', label: 'Mensagens', icon: 'message' },
    ],
  },
];

/** Quem serve vê também os documentos do ministério. */
const SERVO_GROUPS: Group[] = [{ links: [...FIEL_GROUPS[0].links, { to: '/documentos', label: 'Documentos', icon: 'file' }] }];

const GROUPS: { title?: string; links: { to: string; label: string; icon: IconName }[] }[] = [
  {
    links: [
      { to: '/painel', label: 'Painel', icon: 'home' },
      { to: '/estatisticas', label: 'Estatísticas', icon: 'chart' },
      { to: '/notificacoes', label: 'Notificações', icon: 'bell' },
    ],
  },
  {
    title: 'Pessoas',
    links: [
      { to: '/membros', label: 'Membros', icon: 'users' },
      { to: '/membresia', label: 'Prova de Membresia', icon: 'check' },
      { to: '/servico', label: 'Pedidos de serviço', icon: 'heart' },
      { to: '/mensagens', label: 'Mensagens', icon: 'message' },
      { to: '/eliminacoes', label: 'Pedidos de eliminação', icon: 'userX' },
    ],
  },
  {
    title: 'Conteúdo',
    links: [
      { to: '/eventos', label: 'Eventos', icon: 'calendar' },
      { to: '/anuncios', label: 'Anúncios', icon: 'megaphone' },
      { to: '/multimedia', label: 'Multimédia', icon: 'play' },
    ],
  },
  {
    title: 'Igreja',
    links: [
      { to: '/departamentos', label: 'Departamentos', icon: 'grid' },
      { to: '/filiais', label: 'Filiais', icon: 'building' },
      { to: '/documentos', label: 'Documentos', icon: 'file' },
    ],
  },
  {
    title: 'Sistema',
    links: [
      { to: '/administradores', label: 'Administradores', icon: 'shield' },
      { to: '/configuracoes', label: 'Configurações', icon: 'settings' },
      { to: '/auditoria', label: 'Auditoria', icon: 'history' },
    ],
  },
];

export default function AdminLayout() {
  const { user, unread, refreshUnread, logout } = useAppInfo();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Menu recolhido nos ecrãs pequenos; fecha ao mudar de página
  const [open, setOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  useTableLabels(mainRef);
  const admin = user?.papel === 'ADMIN';
  const groups = admin ? GROUPS : user?.e_servo ? SERVO_GROUPS : FIEL_GROUPS;
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!admin) return;
    void refreshUnread();
    const timer = setInterval(() => void refreshUnread(), 60_000);
    return () => clearInterval(timer);
  }, [refreshUnread, admin]);

  return (
    <div className="admin">
      <aside className={`admin__sidebar ${open ? 'is-open' : ''}`}>
        <NavLink to="/" end className="brand brand--light" title={`Ver o site ${CHURCH_NAME}`}>
          <span className="brand__mark">
            <img src={LOGO_URL} alt="" />
          </span>
          <span className="brand__text">
            {CHURCH_SHORT} <small>{admin ? 'Administração' : 'Área do fiel'}</small>
          </span>
        </NavLink>
        <button type="button" className="admin__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'x' : 'menu'} /> Menu
        </button>
        <nav aria-label={admin ? 'Administração' : 'Menu'}>
          {groups.map((group) => (
            <div key={group.title ?? 'inicio'} className="admin__group">
              {group.title && <span className="admin__group-title">{group.title}</span>}
              {group.links.map((link) => {
                const count = link.to === '/notificacoes' ? unread : 0;
                return (
                  <NavLink key={link.to} to={link.to} end={link.to === '/painel'} aria-label={count ? `${link.label} (${count} por ler)` : undefined}>
                    <Icon name={link.icon} size={19} />
                    {link.label}
                    {count > 0 && <span className="dot-count">{count}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        {user && (
          <div className="admin__user">
            <NavLink to="/perfil" className="admin__profile" title="Ver o meu perfil">
              <Avatar name={user.nome} photo={user.foto} size={44} />
              <span className="admin__identity">
                <strong>{user.nome}</strong>
                <span>{user.login}</span>
              </span>
            </NavLink>
            <button
              type="button"
              className="admin__action"
              onClick={() => {
                logout();
                navigate('/', { replace: true });
              }}
            >
              <Icon name="logout" size={18} /> Sair
            </button>
          </div>
        )}
      </aside>
      <main className="admin__main" ref={mainRef}>
        <Outlet />
      </main>
    </div>
  );
}
