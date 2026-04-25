import { BrowserRouter, Route, Routes } from "react-router-dom"
import Home from './Home/Home.jsx'
import Login from './Logins/Login.jsx'

function Navegation() {
    return (
        <BrowserRouter>
        <Routes>
            <Route path="/" element={<Home/>}></Route>
            <Route path="/Login" element={<Login/>}></Route>
            <Route path="*" element={<h1>Not Found</h1>}></Route>
        </Routes>
        </BrowserRouter>
    )
}
export default Navegation