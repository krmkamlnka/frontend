import axiosInstance from "@/api/wareHouseAxiosInterceptor.ts"
import type {AxiosError} from "axios";


async function getAllMaterials() {
    try {
        const response = await axiosInstance.get(
            "/items",
            {data:{}
            }
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getAllMaterialsNoCodes() {
    try {
        const response = await axiosInstance.get(
            "/items/unassigned",
            {data:{}
            }
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}


async function getMaterialById(id: number) {
    try {
        const response = await axiosInstance.get(
            `/items/${id}`,
            {data:{}
            }
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}
async function assignCodeForItem(id: number, code: string) {
    try {
        const response = await axiosInstance.post(
            `/items/${id}/inventory-number`,
            { code }
        );
        return response;
    } catch (e) {
        const error = e as AxiosError;
        console.error(error.response);
        return error.response;
    }
}

async function getAllFilteredMaterials(params = {}) {
    return axiosInstance.get("/items", { params });
}


export default {getAllMaterials,getAllMaterialsNoCodes,assignCodeForItem,getMaterialById,getAllFilteredMaterials}