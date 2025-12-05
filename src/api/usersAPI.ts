import axiosInstance from "@/api/axiosInterceptor.ts"
import type {AxiosError} from "axios";


async function getUserSelf() {
    try {
        const response = await axiosInstance.get(
            "/users/owner"
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getUsers() {
    try {
        const response = await axiosInstance.get(
            "/users"
        );
        console.log(response);
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getAllUsers() {
    try {
        const response = await axiosInstance.get(
            "/users/all"
        );
        console.log(response);
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getDeactivatedUsers() {
    try {
        const response = await axiosInstance.get(
            "/users/deactivated"
        );
        console.log(response);
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function activateUser(user_id: number) {
    try {
        const response = await axiosInstance.post(
            `/users/activate/${user_id}`,{}

        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function deactivateUser(user_id: number) {
    try {
        const response = await axiosInstance.delete(
            `/users/deactivate/${user_id}`,{}
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getRoles() {
    try {
        const response = await axiosInstance.get(
            "/users/roles"
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function addRoleUser(user_id: number, role: string) {
    try {
        const response = await axiosInstance.post(
            "/users/roles",
            {user_id, role}
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function deleteRoleUser(user_id: number) {
    try {
        const response = await axiosInstance.delete(
            `/users/roles/${user_id}`,
            {}
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function createTelegramCode() {
    try {
        const response = await axiosInstance.post(
            "/users/telegram",
            {}
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

export default {getUserSelf, getUsers, getAllUsers, getDeactivatedUsers, activateUser, deactivateUser, getRoles, addRoleUser, deleteRoleUser, createTelegramCode}