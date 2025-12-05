<script setup lang="ts">
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  type SidebarProps,
  SidebarRail,
  useSidebar
} from '@/components/ui/sidebar'
import {ChevronRight} from "lucide-vue-next"
import {Collapsible, CollapsibleContent, CollapsibleTrigger,} from '@/components/ui/collapsible'
import {useUserStore} from "@/stores/userStore.ts";
import {computed, onMounted} from "vue";
import {useRouter} from "vue-router";
import {useSideBarStore} from "@/stores/useSideBarStore.ts";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";

const props = defineProps<SidebarProps>();
const { toggleSidebar } = useSidebar()

const sideBarStore = useSideBarStore();
const router = useRouter();

const userStore = useUserStore();

const data = computed(() => {
  switch (userStore.user?.role?.[0]?.authority){
    case "ROLE_ADMIN":
      return {navMain: [{
          title: "Пользователи",
          url: "#",
          items: [{
            title: "Список пользователей",
            url: "/users/list",
            isActive: true,
          },{
            title: "Деактивированные пользователи",
            url: "/users/list_deactivated"
          }
          ],
        },
          {
            title: "Профиль",
            url: "#",
            items: [{
              title: "Информация",
              url: "/profile",
            }, {
              title: "Телеграм",
              url: "/telegram",
            },
            ],
          },

        ],
      };
    case "ROLE_DEPARTMENT_DIRECTOR":
      return {navMain: [{
            title: "Акты",
            url: "#",
            items: [{
                title: "Дефектные акты",
                url: "#",
              }, {
                title: "Акты на перемещение",
                url: "#",
              }, {
                title: "Акты на списание",
                url: "#",
              }, {
                title: "Акты установки",
                url: "#",
              },
            ],
          },
          {
            title: "Профиль",
            url: "#",
            items: [{
                title: "Информация",
                url: "/profile",   isActive: true,
              }, {
                title: "Телеграм",
                url: "/telegram",
              },
            ],
          },
        ],
      };
    case "ROLE_CHIEF_ENGINEER":
      return {navMain: [{
          title: "Акты",
          url: "#",
          items: [{
            title: "Дефектные акты обзор",
            url: "/defective_acts_list",
          }, {
            title: "Акты на подпись",
            url: "/defective_acts_approve",
          }, {
            title: "Подписанные дефектные акты",
            url: "/defective_acts_approved",
          },{
            title: "Создать Дефектный акт",
            url: "/defective_act",
          },
          ],
        }, {
          title: "Профиль",
          url: "#",
          items: [{
            title: "Информация",
            url: "/profile",   isActive: true,
          }, {
            title: "Телеграм",
            url: "/telegram",
          },
          ],
        },
        ],
      };
    case "ROLE_ENGINEER":
      return {navMain: [{
          title: "Акты",
          url: "#",
          items: [{
            title: "Дефектные акты обзор",
            url: "/defective_acts_list",
          }, {
            title: "Акты на подпись",
            url: "/defective_acts_approve",
          }, {
            title: "Подписанные дефектные акты",
            url: "/defective_acts_approved",
          },{
            title: "Создать Дефектный акт",
            url: "/defective_act",
          },
          ],
        }, {
          title: "Профиль",
          url: "#",
          items: [{
            title: "Информация",
            url: "/profile",   isActive: true,
          }, {
            title: "Телеграм",
            url: "/telegram",
          },
          ],
        },
        ],
      };
    case "ROLE_ACCOUNTANT":
      return {navMain: [{
            title: "Материалы",
            url: "#",
            items: [{
              title: "Все материалы",
              url: "/accountant/all_materials"
            },
            {
              title: "Материалы на присвоение кода",
              url: "/accountant/no_codes_materials",
            }, {
              title: "Материалы на перемещение",
              url: "/accountant/transfers",
            }, {
              title: "Материалы на списание",
              url: "/accountant/write_offs",
            },
            ],
          },
          {
            title: "Профиль",
            url: "#",
            items: [{
                title: "Информация",
                url: "/profile",   isActive: true,
              }, {
                title: "Телеграм",
                url: "/telegram",
              },
            ],
          },
        ],
      };
    case "ROLE_WAREHOUSE_MANAGER":
      return {navMain: [{
            title: "Движение материалов",
            url: "#",
            items: [
              {
                title: "Приемка материалов",
                url: "#",
              }, {
                title: "Заявки на выдачу материалов",
                url: "#",
              },
            ],
          },
          {
            title: "Профиль",
            url: "#",
            items: [{
                title: "Информация",
                url: "/profile",   isActive: true,
              }, {
                title: "Телеграм",
                url: "/telegram",
              },
            ],
          },
        ],
      };
    case "ROLE_STOREKEEPER":
      return {navMain: [{
            title: "Движение материалов",
            url: "#",
            items: [
              {
                title: "Заявки",
                url: "/housekeeper/requests",
              }, {
                title: "Списания",
                url: "#",
              },
            ],
          },
          {
            title: "Профиль",
            url: "#",
            items: [{
                title: "Информация",
                url: "/profile",   isActive: true,
              }, {
                title: "Телеграм",
                url: "/telegram",
              },
            ],
          },
        ],
      };
    case "ROLE_DISPATCHER":
      return {navMain: [{
            title: "Заявки",
            url: "#",
            items: [{
                title: "Заявки на подпись",
                url: "/dispatcher/requests",
              }, {
                title: "Подписанные заявки",
                url: "/dispatcher/signed_requests",
              },
            ],
          },
          {
            title: "Профиль",
            url: "#",
            items: [{
                title: "Информация",
                url: "/profile",   isActive: true,
              }, {
                title: "Телеграм",
                url: "/telegram",
              },
            ],
          },
        ],
      };
    case "ROLE_MANAGER":
      return {navMain: [{
          title: "Акты",
          url: "#",
          items: [{
            title: "Дефектные акты обзор",
            url: "/defective_acts_list",
          }, {
            title: "Акты на подпись",
            url: "/defective_acts_approve",
          }, {
            title: "Подписанные дефектные акты",
            url: "/defective_acts_approved",
          },{
            title: "Создать Дефектный акт",
            url: "/defective_act",
          },
          ],
        }, {
          title: "Профиль",
          url: "#",
          items: [{
            title: "Информация",
            url: "/profile",   isActive: true,
          }, {
            title: "Телеграм",
            url: "/telegram",
          },
          ],
        },
        ],
      };
    case "ROLE_BUILDER":
      return {navMain: [{
            title: "Движение материалов",
            url: "#",
            items: [{
                title: "Заявки",
                url: "#",
              }, {
                title: "Списания",
                url: "#",
              },
            ],
          }, {
            title: "Профиль",
            url: "#",
            items: [{
                title: "Информация",
                url: "/profile",   isActive: true,
              }, {
                title: "Телеграм",
                url: "/telegram",
              },
            ],
          },
        ],
      };
    default:
      return {navMain: [{
            title: "Профиль",
            url: "#",
            items: [{
                title: "Информация",
                url: "/profile",   isActive: true,
              }, {
                title: "Телеграм",
                url: "/telegram",
              },
            ],
          },
        ],
      };
  }
});

const handleMenuItemClick = (itemTitle: string, childItemTitle:string, itemUrl: string) => {
  sideBarStore.setCurrentTitle(itemTitle);
  sideBarStore.setCurrentChildTitle(childItemTitle);
  toggleSidebar();
  if (itemUrl && itemUrl !== '#') {
    router.push(itemUrl);
  }
};
onMounted(()=>{
  toggleSidebar();
})
</script>

<template>
  <Sidebar v-bind="props">
    <SidebarHeader>
      <div class="flex items-center gap-3">
        <Avatar>
          <AvatarImage src="/logo-qyzpu.png" />
          <AvatarFallback>QYZPU</AvatarFallback>
        </Avatar>
        <span class="font-medium">QYZPU</span>
      </div>
    </SidebarHeader>
    <SidebarContent class="gap-0">
      <Collapsible
        v-for="item in data.navMain"
        :key="item.title"
        :title="item.title"
        default-open
        class="group/collapsible"
      >
        <SidebarGroup>
          <SidebarGroupLabel
            as-child
            class="group/label text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <CollapsibleTrigger>
              {{ item.title }}
              <ChevronRight class="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
            </CollapsibleTrigger>
          </SidebarGroupLabel>
          <CollapsibleContent>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem v-for="childItem in item.items" :key="childItem.title">
                  <SidebarMenuButton
                      @click.prevent="handleMenuItemClick(item.title, childItem.title, childItem.url)"
                      as-child
                      :is-active="childItem.isActive">
                    <a :href="childItem.url">{{ childItem.title }}</a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </CollapsibleContent>
        </SidebarGroup>
      </Collapsible>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>
</template>
