import axios from "axios";

const WareHouseServiceApiUrl = import.meta.env["VITE_WARE_HOUSE_SERVICE_API_URL"] || "http://localhost:8083";

const axiosInstance = axios.create({
    baseURL: WareHouseServiceApiUrl,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 5000,
});

let isRefreshing: boolean = false;

let failedRequestsQueue: any[] = [];

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (axios.isCancel(error)) {
            alert("Запрос отменён сервером: "+ error.message);
            return Promise.reject(error);
        }

        if (error.code === "ECONNABORTED") {
            alert("Сервер не отвечает: "+ error.message);
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedRequestsQueue.push(
                        {
                            resolve,
                            reject,
                            config: originalRequest
                        }
                        );
                });
            }

            isRefreshing = true;

            try {
                const { useUserStore } = await import("@/stores/userStore.ts");
                const userStore = useUserStore();
                const response = await userStore.refreshToken();

                if (response?.status === 200) {
                    isRefreshing = false;

                    failedRequestsQueue.forEach(p => p.resolve(axiosInstance(p.config)));
                    failedRequestsQueue = [];

                    return axiosInstance(originalRequest);
                }
            } catch (refreshError) {
                console.error("Refresh token failed:", refreshError);

                failedRequestsQueue.forEach(p => p.reject(refreshError));
                failedRequestsQueue = [];
                return Promise.reject(refreshError);

            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
