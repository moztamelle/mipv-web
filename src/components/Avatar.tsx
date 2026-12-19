import { fileUrl } from '@/api/setup';
import { initials } from '@/utils/format';

/** Cor fixa por nome, para a mesma pessoa ter sempre a mesma cor. */
const hue = (name: string) => [...name].reduce((hash, ch) => (hash * 31 + ch.charCodeAt(0)) % 9973, 7) % 6;

/** Foto de perfil ou, sem foto, as iniciais do nome. */
export default function Avatar({ name, photo, size = 40 }: { name: string; photo?: string | null; size?: number }) {
  const src = fileUrl(photo);
  return src ? (
    <img className="avatar" src={src} alt="" width={size} height={size} style={{ width: size, height: size }} />
  ) : (
    <span className={`avatar avatar--initials avatar--${hue(name)}`} style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
