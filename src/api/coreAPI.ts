import axiosInstance from "@/api/coreAxiosInterceptor.ts"
import type {AxiosError} from "axios";
import type {approveDefectiveAct, FormData} from "@/types/types.ts";


async function getBuildings() {
    try {
        const response = await axiosInstance.get(
            "/buildings"
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getSpacesById(id: number) {
    try {
        const response = await axiosInstance.get(
            `buildings/${id}/spaces`
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getDefectiveActs() {
    try {
        const response = await axiosInstance.get(
            "/requests"
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}


async function getDefectiveActsByExternalId(id: string) {
    try {
        const response = await axiosInstance.get(
            `/requests?approver=${id}&status=CREATED`
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getDefectiveActsByExternalIdApproved(id: string) {
    try {
        const response = await axiosInstance.get(
            `/requests?approver=${id}&status=APPROVED_FOR_WRITE_OFF_BY_APPROVER`
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getDispatchersRequests() {
    try {
        const response = await axiosInstance.get(
            "/requests?status=APPROVED_FOR_WRITE_OFF_BY_APPROVER"
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getDispatchersSignedRequests() {
    try {
        const response = await axiosInstance.get(
            "/requests?status=APPROVED_FOR_WRITE_OFF"
        );

        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getDefectiveActsById(id: number) {
    try {
        const response = await axiosInstance.get(
            `/requests/${id}`
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function approveDefectiveActById(approve: approveDefectiveAct) {
    try {
        const response = await axiosInstance.patch(
            `/requests/write-off/approve`,
            approve
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function rejectDefectiveActById(approve: approveDefectiveAct) {
    try {
        const response = await axiosInstance.patch(
            `/requests/write-off/reject`,
            approve
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function createDefectiveAct(formData: FormData) {
    try {
        const response = await axiosInstance.post(
            "/requests",
            formData
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function approveByStoreKeeper(approve: approveDefectiveAct) {
    try {
        const response = await axiosInstance.patch(
            `/requests/movement/approve`,
            approve
        );
        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}



async function getTransferRequests() {
    try {
        const response = await axiosInstance.get(
            "/requests?status=WRITTEN_OFF"
        );

        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getTransferActDetails(id: number) {
    try {
        const response = await axiosInstance.get(
            `/requests/${id}/transfer-act`
        );

        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getInstalledRequests() {
    try {
        const response = await axiosInstance.get(
            "/requests?status=INSTALLATION_ACT_APPROVED"
        );

        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function getBalancesOfRequest(id: number) {
    try {
        const response = await axiosInstance.get(
            `/requests/${id}/materials/balance`
        );

        return response;
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

export default {
    createDefectiveAct,
    getBuildings,
    getDefectiveActs,
    getDefectiveActsById,
    getSpacesById,
    rejectDefectiveActById,
    approveDefectiveActById,
    getDispatchersRequests,
    getDispatchersSignedRequests,
    getTransferRequests,
    getTransferActDetails,
    getInstalledRequests,
    getBalancesOfRequest,
    approveByStoreKeeper,
    getDefectiveActsByExternalId,
    getDefectiveActsByExternalIdApproved
}