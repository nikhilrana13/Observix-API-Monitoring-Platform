import { getSocket } from '../../config/socket';
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/AuthSlice';
import { resetAllApiCaches } from '@/utils/resetApiCache';


const SocketProvider = () => {
    const user = useSelector((state)=>state.Auth.user)
    const dispatch = useDispatch()

    useEffect(()=>{
        const socket = getSocket()
        if(!user?._id || !localStorage.getItem("token")){
            socket.disconnect()
            return
        }
        const handleConnectError = error => {
            console.error("Socket connection failed:", error.message)
        }
        const handleTokenChange = event => {
            if (event.key !== "token") return
            socket.disconnect()
            dispatch(resetAllApiCaches())
            dispatch(logout())
        }

        socket.on("connect_error", handleConnectError)
        if (socket.connected) socket.disconnect()
        socket.connect()
        window.addEventListener("storage", handleTokenChange)

        return () => {
            socket.off("connect_error", handleConnectError)
            window.removeEventListener("storage", handleTokenChange)
            socket.disconnect()
        }
    },[user, dispatch])

  return null
}

export default SocketProvider;
