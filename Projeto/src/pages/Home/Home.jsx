import { Link } from 'react-router-dom';
import styles from './Style.module.css'
import { useEffect, useRef } from "react";
import { gsap } from "gsap";




function Home() {
  return (
    //html dentro do return, gsap ta foda, n aprendi a usar aqui
    <>
      <h1 className={styles.TCC}>Nosso TCC</h1>
      <Link to="/Login">Voltar para Login</Link>
      
      </>
      
    
  )
}

export default Home
