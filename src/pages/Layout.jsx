import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ScrollToTop from '../services/ScrollToTop'
import SocialFloatButton from '../components/SocialFloatButton'
import ChatBotWidget from '../components/ChatBotWidget'

const Layout = () => {
    return (
        <>
            <ScrollToTop />
            <SocialFloatButton />
            <ChatBotWidget />
            <div className="min-h-screen flex flex-col">
                <Navbar />
                <div className="flex-1 pt-16">
                    <Outlet />
                </div>
            </div>
            <Footer />
        </>
    )
}

export default Layout