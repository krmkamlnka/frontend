import axios, {type AxiosError} from "axios"

const userServiceApiUrl = import.meta.env["VITE_USER_SERVICE_API_URL"] || "http://localhost:8080";;

async function register(data: any) {
    try {
        return await axios.post(
            userServiceApiUrl + "/users/register",
            data
        );
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function confirmEmail(email: string, confirm_code: string) {
    try {
        return await axios.post(
            userServiceApiUrl + "/users/confirm_email",
            {email, confirm_code}
        );
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

async function resendCode(email: string) {
    try {
        return await axios.post(
            userServiceApiUrl + "/users/resend_code",
            {email}
        );
    } catch (e) {
        const error =e as AxiosError;
        //todo delete console out
        console.error(error.response);
        return error.response;
    }
}

    async function sendCode(email: string) {
        try {
            console.log("email"+email);
            return await axios.post(
                userServiceApiUrl + "/users/send_code",
                {email}
            );
        } catch (e) {
            const error =e as AxiosError;
            //todo delete console out
            console.error(error.response);
            return error.response;
        }
}

    async function passwordRecovery(email: string, password: string, confirm_code: string) {
        try {
            console.log("email"+email);
            console.log("password"+password);
            console.log("confirm_code"+confirm_code);
            return await axios.post(
                userServiceApiUrl + "/users/password_recovery",
                {email, password, confirm_code}
            );
        } catch (e) {
            const error =e as AxiosError;
            //todo delete console out
            console.error(error.response);
            return error.response;
        }
}

export default {register, confirmEmail, resendCode, sendCode, passwordRecovery};