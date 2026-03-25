import { Link } from 'react-router-dom'
import styles from './Style.module.css'
import image from '../../imagnes/pexels-roberto-hund-5356226.jpg'

function Login() {
    return (
        <>
            <div className={styles.fundo}>


                <form className={styles.conteiner_login}>
                    <a className={styles.logo}>Logo</a>
                    <div className={styles.titulo_subtitulo}>
                        <h1>Bem-vindo De Volta!</h1>
                        <h2> Por favor Entre em sua conta</h2>
                    </div>

                    <div className={styles.animation_input}>
                        <input className={styles.input_box} type='email' id='Email' required placeholder=''></input>
                        <label className={styles.email_label}>Email</label>
                    </div>
                    <div className={styles.animation_input}>
                        <input className={styles.input_box} type='password' id='Senha' required placeholder=''></input>
                        <label className={styles.senha_label}>Senha</label>
                    </div>


                    <div className={styles.referentes}>
                        <div style={{ display: 'flex', gap: "5px" }}>
                            <input type='checkbox' id='Lembrar'></input>

                            <p>Lembre da senha</p></div>
                        <p>Esqueceu a senha?</p></div>
                    <div className={styles.buttons}>
                        <input type='submit' className={`${styles.button_login} ${styles.button_login_resp}`} value='Entrar'></input>
                        <Link to="/Login" className={styles.button_cadastro}>Cadastre-se</Link>
                    </div>
                </form>
            </div>



        </>
    )
}
export default Login