import {defineStore} from "pinia";
import authorization from "@/api/authorization.ts";
import usersAPI from "@/api/usersAPI.ts";
import type {User} from "@/types/types.ts"

interface UserState {
    authenticated: boolean,
    user: User | null,
}

export const useUserStore = defineStore("user", {

    state: (): UserState => ({
        authenticated: false,
        user: null,
    }),

    getters: {
        isAuthenticated: (state) => state.authenticated,
        getUser: (state) => state.user,
    },

    actions: {

        async loginUser(email: string, password: string) {
            const response = await authorization.login(email, password);

            if(response?.status === 200){
                this.authenticated = true;
                await this.checkAuth();
            }

            return response;
        },

        async refreshToken() {

            const response = await authorization.refresh();

            if (response?.status === 200) {
                this.authenticated = true;
                return response;
            }

            this.authenticated = false;
            this.user = null;
            return response;
        },


        async checkAuth(){
            const response = await usersAPI.getUserSelf();
            if (response?.status === 200) {
                this.authenticated = true;
                this.user = response.data;
            } else {
                this.authenticated = false;
                this.user = null;
            }
            return response;
        },

        async logout() {

            await authorization.logoutUser()
            this.authenticated = false;
            this.user = null;
        },
    }
});

