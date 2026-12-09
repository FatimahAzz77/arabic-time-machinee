import Icon from './Icon.jsx';
export default function Button({ variant = 'primary', icon, children, className = '', ...rest }) {
  return <button type="button" className={`btn btn-${variant} ${className}`} {...rest}>{icon && <Icon name={icon} size={20} />}<span>{children}</span></button>;
}
export function IconButton({ icon, label, className = '', active, ...rest }) {
  return <button type="button" className={`icon-btn ${active ? 'is-active' : ''} ${className}`} aria-label={label} title={label} {...rest}><Icon name={icon} size={22} /></button>;
}
