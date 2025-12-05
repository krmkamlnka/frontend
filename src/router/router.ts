import {createRouter, createWebHistory} from 'vue-router'
import {useUserStore} from "@/stores/userStore.ts";

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            component: ()=> import("@/views/DashboardParent.vue"),
            meta: {requiresAuth: true},
            children: [
                {
                    path: "/users/list",
                    component: ()=> import("@/components/adminAccessComponents/UsersList.vue"),
                },
                {
                    path: "/users/list_deactivated",
                    component: ()=> import("@/components/adminAccessComponents/DeactivatedUsersList.vue"),
                },
                {
                    path: "/profile",
                    component: ()=> import("@/components/publicAccessComponents/UserProfile.vue"),
                },
                {
                    path: "/telegram",
                    component: ()=> import("@/components/publicAccessComponents/Telegram.vue"),
                },
                {
                    path: "/defective_act",
                    component: () => import("@/components/defectiveActComponents/DefectiveActCreate.vue"),
                },
                {
                    path:"/defective_acts_approve",
                    component: () => import("@/components/defectiveActComponents/DefectiveActApproveList.vue"),
                },
                {
                    path:"/defective_acts_approved",
                    component: () => import("@/components/defectiveActComponents/DefectiveActListApproved.vue"),
                },
                {
                    path:"/defective_acts_list",
                    component: () => import("@/components/defectiveActComponents/DefectiveActList.vue"),
                },
                {
                    path: "/dispatcher/requests",
                    component: ()=> import("@/components/dispatcher/RequestsForSign.vue"),
                },
                {
                    path: "/dispatcher/signed_requests",
                    component: ()=> import("@/components/dispatcher/SignedRequests.vue"),
                },
                {
                    path: "/accountant/all_materials",
                    component: ()=> import("@/components/accountant/MaterialsList.vue"),
                },
                {
                    path: "/accountant/no_codes_materials",
                    component: ()=> import("@/components/accountant/MaterialsNoCodeList.vue"),
                },
                {
                    path: "/accountant/transfers",
                    component: ()=> import("@/components/accountant/TransferOperationsItems.vue"),
                },
                {
                    path: "/accountant/write_offs",
                    component: ()=> import("@/components/accountant/WriteOffOperationsItems.vue"),
                },
                {
                    path: "/housekeeper/requests",
                    component: () => import("@/components/housekeeperComponents/HousekeeperRequestList.vue")
                },
                {
                    path: "/housekeeper/write_off",
                    component: () => import("@/components/housekeeperComponents/HousekeeperRequestList.vue")
                },
            ]
        },
        {
            path: '/login',
            component: () => import("@/views/Login.vue"),
        },
        {
            path: '/register',
            component: () => import("@/views/Register.vue"),
        },
        {
            path: '/verify_email',
            component: () => import("@/views/VerifyEmail.vue"),
        },
        {
            path: '/send_code',
            component: ()=> import("@/views/VerifyEmail.vue"),
        },
        {
            path: '/forgot_password',
            component: ()=> import("@/views/ForgotPassword.vue"),
        },
        {
            path: '/reset_password',
            component: () => import("@/views/ResetPassword.vue"),
        },
        ]
});

router.beforeEach((to, _, next) => {

    const userStore = useUserStore();

    if(to.meta.requiresAuth  && !userStore.isAuthenticated) {
        next({ path: '/login' });
    }
    else {
        next();
    }
});

export default router
