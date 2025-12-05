<script lang="ts">
export const iframeHeight = "800px"
export const description = "A sidebar with collapsible sections."
</script>

<script setup lang="ts">
import AppSidebarMain from "@/components/AppSidebarMain.vue"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import {useRouter} from "vue-router";
import {useUserStore} from "@/stores/userStore.ts";
import {Button} from "@/components/ui/button";
import {useSideBarStore} from "@/stores/useSideBarStore.ts";

const userStore = useUserStore();
const sideBarStore = useSideBarStore();
const router = useRouter();

const handleLogout = () => {
  userStore.logout();
  router.push({ path: '/login' });

};
</script>

<template>
  <SidebarProvider>
    <AppSidebarMain />
    <SidebarInset>
      <header class="flex sticky top-0 bg-background h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem class="hidden md:block">
              <BreadcrumbLink href="#">
                {{sideBarStore.currentTitle }}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator class="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbPage>{{ sideBarStore.currentChildTitle }}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div class="flex flex-col gap-3 ml-auto">
          <Button @click.prevent="handleLogout" type="submit" > Выход </Button>
        </div>
      </header>
      <div class="flex flex-1 flex-col gap-4 p-4">
        <RouterView/>
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
