import '@/site.css';
import { minhaArea } from '@/routes/area';
import Avatar from '@/components/Avatar';
import Icon from '@/components/Icon';
import { CHURCH_NAME, CHURCH_SHORT, LOGO_URL } from '@/utils/brand';
import { SITE } from '@/utils/site-content';
import { useAppInfo } from '@/zustand/app-info';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

interface Pagina { to: string; label: string; privada?: boolean; sub?: { to: string; label: string }[] }

export const PAGINAS: Pagina[] = [
  { to: '/', label: 'Início' },
  {
    to: '/sobre', label: 'Sobre Nós',
    sub: [
      { to: '/sobre', label: 'Informação' },
      { to: '/sobre/lideranca', label: 'Liderança' },
      { to: '/sobre/departamentos', label: 'Departamentos' },
      { to: '/sobre/orgaos', label: 'Órgãos' },
      { to: '/sobre/ministerios', label: 'Ministérios' },
    ],
  },
  // Só com sessão: o público não vê a agenda
  { to: '/agenda', label: 'Agenda', privada: true },
  { to: '/pregacoes', label: 'Ministrações' },
  { to: '/postagens', label: 'Postagens' },
  { to: '/contactos', label: 'Contactos' },
];

/**
 * Cabeçalho e rodapé do site público. Com `conta`, mostra as páginas de quem tem sessão e não é administrador
 * (perfil, mensagens, documentos) dentro do site.
 */
export default function SiteLayout({ conta = false }: { conta?: boolean }) {
  const { pathname, hash } = useLocation();
  const { isLogged, user } = useAppInfo();
  const paginas = PAGINAS.filter((p) => !p.privada || isLogged);
  const [menu, setMenu] = useState(false);
  // Submenu aberto no menu do telemóvel (no computador abre ao passar o rato)
  const [sub, setSub] = useState<string | null>(null);
  const [rolou, setRolou] = useState(false);
  useEffect(() => {
    setMenu(false);
    setSub(null);
    if (!hash) window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  useEffect(() => {
    const f = () => setRolou(window.scrollY > 40);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const inicio = pathname === '/';

  return (
    <div className="site">
      <header className={`site__top ${inicio && !rolou && !menu ? 'is-clear' : ''}`}>
        <div className="site__wrap site__bar">
          <Link to="/" className="site__brand" aria-label={`${CHURCH_NAME}, início`}>
            <span className="site__logo"><img src={LOGO_URL} alt="" /></span>
            <span><strong>{CHURCH_SHORT}</strong><small>{CHURCH_NAME}</small></span>
          </Link>
          <nav className={`site__nav ${menu ? 'is-open' : ''}`} aria-label="Páginas do site">
            {paginas.map((p) => p.sub ? (
              <div key={p.to} className={`site__grupo ${sub === p.to ? 'is-open' : ''}`}>
                <NavLink to={p.to} aria-haspopup="true">{p.label} <Icon name="chevronDown" size={14} /></NavLink>
                <button type="button" className="site__sub-toggle" aria-expanded={sub === p.to} aria-label={`${sub === p.to ? 'Fechar' : 'Abrir'} o submenu ${p.label}`} onClick={() => setSub(sub === p.to ? null : p.to)}>
                  <Icon name="chevronDown" size={18} />
                </button>
                <div className="site__sub">
                  {p.sub.map((s) => <NavLink key={s.to} to={s.to} end>{s.label}</NavLink>)}
                </div>
              </div>
            ) : <NavLink key={p.to} to={p.to} end={p.to === '/'}>{p.label}</NavLink>)}
            {!isLogged && <Link to="/registo" className="site__nav-registo">Criar conta</Link>}
          </nav>
          <div className="site__actions">
            {!isLogged && <Link to="/registo" className="site__registo">Criar conta</Link>}
            {!isLogged ? (
              <Link to="/entrar" className="btn btn--accent">Entrar</Link>
            ) : user?.papel === 'ADMIN' ? (
              <Link to={minhaArea(user.papel)} className="btn btn--accent">A minha área</Link>
            ) : (
              <Link to="/perfil" className="btn btn--accent site__perfil" title="O meu perfil">
                <Avatar name={user?.nome ?? ''} photo={user?.foto ?? null} size={26} />
                <span>O meu perfil</span>
              </Link>
            )}
            <button type="button" className="site__menu" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}>
              <Icon name={menu ? 'x' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      <main className="site__main">
        {conta ? (
          <div className="conta">
            <div className="site__wrap"><Outlet /></div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>

      <footer className="site__footer">
        <div className="site__wrap site__footer-grid">
          <div>
            <Link to="/" className="site__brand"><span className="site__logo"><img src={LOGO_URL} alt="" /></span><span><strong>{CHURCH_SHORT}</strong><small>{CHURCH_NAME}</small></span></Link>
            <p className="site__footer-lema">{SITE.lema}</p>
            <p className="site__redes">{SITE.contactos.redes.map((r) => <a key={r.nome} href={r.url} target="_blank" rel="noreferrer">{r.nome}</a>)}</p>
          </div>
          <div>
            <h3>O site</h3>
            <ul>{paginas.slice(1).flatMap((p) => [p, ...(p.sub ?? []).filter((s) => s.to !== p.to)]).map((p) => <li key={p.to}><Link to={p.to}>{p.label}</Link></li>)}</ul>
          </div>
          <div>
            <h3>Cultos</h3>
            <ul>{SITE.cultos.map((c) => <li key={c.dia}>{c.dia}, {c.hora}<br /><span>{c.nome}</span>{c.indisponivel && <em className="site__off"> · por iniciar</em>}</li>)}</ul>
          </div>
          <div>
            <h3>Contactos</h3>
            <ul>
              <li>{SITE.contactos.morada}</li>
              <li>{SITE.contactos.telefone}</li>
              <li>{SITE.contactos.email}</li>
            </ul>
          </div>
        </div>
        <p className="site__wrap site__copy">© {new Date().getFullYear()} {CHURCH_NAME}. Todos os Direitos Reservados.</p>
      </footer>
    </div>
  );
}
