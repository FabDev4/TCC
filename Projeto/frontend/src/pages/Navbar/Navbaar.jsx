import styles from './Navbar.module.css';
import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <><div className={styles.bar}>
    <a>Logo</a>
    <nav className={styles.navbar}>
      <ul>
        <li><Link to="/Login" className={styles.button_Login}>Login</Link></li>
        <li><Link to="/" className={styles.button_Cadastro}>Cadastro</Link></li>
        <li><a href="/" className={styles.button_Sobre}>Sobre</a></li>
      </ul>
      
    </nav>
    </div>
    </>
  );
}
export default Navbar