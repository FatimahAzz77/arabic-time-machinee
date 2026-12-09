/** Teks Arab: Unicode, RTL, font Naskh/Amiri, harakat tidak terpotong. */
export default function Ar({ children, className = '', as: Tag = 'span' }) { return <Tag className={`ar ${className}`} lang="ar" dir="rtl">{children}</Tag>; }
export const Txt = ({ lang, children, className = '' }) => (lang === 'ar' ? <Ar className={className}>{children}</Ar> : <span className={className}>{children}</span>);
