import axiosInstance from "@/api/axiosInterceptor.ts";
import type {AxiosError} from "axios";


async function login(email: String, password: String) {
    try {
        return await axiosInstance.post(
            "/users/login",
            {email, password}
        );
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}


async function refresh() {
    try {
        return await axiosInstance.post(
            "/tokens/refresh",
            {},
        );
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}


async function logoutUser() {
    try {
        return await axiosInstance.post(
            "/users/logout",
            {},
            {withCredentials: true}
        );
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

export default {login, refresh, logoutUser}