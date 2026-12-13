import React from 'react'
import {Navigate, Route, Routes} from 'react-router-dom'
import  { AuthLayout, GuestLayout } from './pages/Layout.jsx'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage.jsx'
import BuilderPage from './pages/BuilderPage.jsx'
import PreviewPage from './pages/PreviewPage.jsx'
const App = () => {
  return (
    <Routes>
      {/* Login Routes  */}
      <Route element={<GuestLayout/>}>
      <Route path='/login' element={<AuthPage mode="login"/>}/>
      <Route path='/register' element={<AuthPage mode="register"/>}/>
      </Route>


       {/* protected Routes  */}
      <Route elemant={<AuthLayout/>}>
      <Route path='/' element={<HomePage/>}/>
      <Route path='/builder/:id' element={<BuilderPage/>}/>
      <Route path='/preview/:id' element={<PreviewPage/>}/>
      </Route>

      {/* Catch-all */}
      <Route path='*' element={<Navigate to="/" replace />}/>

    </Routes>
  )
}

export default App
