
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";
import {useNavigate} from 'react-router-dom'
import api from "../api/api";
import {toast} from 'react-hot-toast'

const AppContext = createContext(undefined);

export function AppContextProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loadingUser, setLoadingUser] = useState(true);

    const navigate = useNavigate()

    // Check authentication session
    const checkSession = useCallback(async () => {
        try {
            const { data } = await api.get("/api/auth/me");
            setUser(data.user);
        } catch (error) {
            console.log("Session check failed:", error);
            setUser(null);
        } finally {
            setLoadingUser(false);
        }
    }, []);

    useEffect(() => {
        checkSession();
    }, [checkSession]);

    const login = async (email , password)=>{
        try {
            const {data} = await api.post("/api/auth/login" , {email , password});
            setUser(data.user);
            toast.success("Welcome back!")
            navigate("/")
        } catch (error) {
            console.error("Login failed: ", error);
            const errMsg = err?.response?.data?.error || "Invalied email or password";
            toast.error(errMsg);
            throw new Error(errMsg)
        }
    }

    const register = async (name, email , password)=>{
        try {
            const {data} = await api.post("/api/auth/login" , {name, email , password});
            setUser(data.user);
            toast.success("Account created successfully!")
            navigate("/")
        } catch (error) {
            console.error("Registration  failed: ", error);
            const errMsg = err?.response?.data?.error || "Registration failed";
            toast.error(errMsg);
            throw new Error(errMsg)
        }
    }
    return (
        <AppContext.Provider
            value={{
                user,
                setUser,
                loadingUser,
                checkSession,
                login,
                register
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);

    if (context === undefined) {
        throw new Error(
            "useAppContext must be used within an AppContextProvider"
        );
    }

    return context;
}
