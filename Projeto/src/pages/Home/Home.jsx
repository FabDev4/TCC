import { Link } from 'react-router-dom';
import { Title } from './Styles.js';
import { useEffect, useRef } from "react";
import { gsap } from "gsap";




function Home() {
  return (
    //html dentro do return, gsap ta foda, n aprendi a usar aqui
    <>
      <Title>Nosso TCC</Title>
      <Link to="/Login">Voltar para Login</Link>
      
      </>
      
    
  )
}

export default Home
