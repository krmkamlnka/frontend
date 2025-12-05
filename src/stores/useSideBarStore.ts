import {defineStore} from 'pinia';
import {ref} from 'vue';

export const useSideBarStore = defineStore('app', () => {
    const currentTitle = ref('Главная');
    const currentChildTitle = ref('Подраздел');

    function setCurrentTitle(title: string) {
        currentTitle.value = title;
    }

    function setCurrentChildTitle(childTitle: string) {
        currentChildTitle.value = childTitle;
    }

    return { currentTitle, currentChildTitle, setCurrentTitle, setCurrentChildTitle };
});
