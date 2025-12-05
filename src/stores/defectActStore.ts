import {defineStore} from 'pinia';
import {ref, watch} from 'vue';
import type {Building, FormData, MaterialOption, Space} from "@/types/types.ts";
import coreAPI from "@/api/coreAPI.ts";
import wareHouseAPI from "@/api/wareHouseAPI.ts";

const STORAGE_KEY = 'defectActFormData';

export const useDefectActStore = defineStore('defectAct', () => {

    const form = ref<FormData>({

        spaceId: 0,
        createdBy: "",
        dispatcher:"",
        approver: "",
        works: []
    });


    const selectedBuildingId = ref<number|null>(null);
    const selectedSpace = ref<number|null>(null);

    const availableBuildings = ref<Building[]>([]);
    const availableSpaces = ref<Space[]>([]);

    const availableMaterials = ref<MaterialOption[]>([]);


    async function fetchAvailableBuildings() {
        try {
            const response = await coreAPI.getBuildings();
            const data = response?.data;
            if (!data || !Array.isArray(data)) {
                availableBuildings.value = [{ id: 0, title: "Неверный формат данных от API" }];
                return;
            }
            if (data.length === 0) {
                availableBuildings.value = [{ id: 0, title: "Нет данных" }];
            } else {
                availableBuildings.value = data.map(item => ({
                    id: item.id,
                    title: item.title
                }));
            }
            console.log('Список заданий успешно загружен:', availableBuildings.value);
        } catch (error) {
            console.error("Не удалось загрузить список зданий:", error);
        }
    }

    async function fetchAvailableSpaces(id:number) {
        try {
            const response = await coreAPI.getSpacesById(id);
            const data = response?.data;
            if (!data || !Array.isArray(data)) {
                availableSpaces.value = [{ id: 0, title: "Неверный формат данных от API" }];
                return;
            }
            if (data.length === 0) {
                availableSpaces.value = [{ id: 0, title: "Нет данных" }];
            } else {
                availableSpaces.value = data.map(item => ({
                    id: item.id,
                    title: item.title
                }));
            }
            console.log('Список помещений успешно загружен:', availableSpaces.value);
        } catch (error) {
            console.error("Не удалось загрузить список помещений:", error);
        }
    }

    async function fetchAvailableMaterials() {
        try {
            const response = await wareHouseAPI.getAllMaterials();
            const content = response?.data.content;
            console.log(response);
            if (!content || !Array.isArray(content)) {
                availableMaterials.value = [{
                    id: 3,
                    name: "Неверный формат данных от API",
                    code: "Данные не загружены",
                    quantity: 100,
                    unit: "шт",
                    itemExternalId: "Данные не загружены",},];
                return;
            }
            if (content.length === 0) {
                availableMaterials.value = [{
                    id: 3,
                    name: "Данные не загружены",
                    code: "Данные не загружены",
                    quantity: 100,
                    unit: "шт",
                    itemExternalId: "Данные не загружены",},];
            } else {
                availableMaterials.value = content.map(item => ({
                    id: item.id,
                    name: item.name,
                    code: item.code,
                    quantity: item.availableQty,
                    unit: item.unit,
                    itemExternalId: item.itemExternalId
                }));
            }
            console.log('Список материалов успешно загружен:', availableBuildings.value);
        } catch (error) {
            console.error("Не удалось загрузить список материалов:", error);
        }
    }


    function addWork() {
        form.value.works.push({
            description: '',
            materials: [{ materialExternalId: '', quantity: 1}],
        });
    }

    function removeWork(index: number) {
        form.value.works.splice(index, 1);
    }

    function addMaterial(workIndex: number) {
        if (form.value.works[workIndex]) {
            form.value.works[workIndex].materials.push({ materialExternalId: '', quantity: 1 });
        } else {
            console.error(`Ошибка: Попытка добавить материал в несуществующую работу с индексом ${workIndex}`);
        }
    }

    function removeMaterial(workIndex: number, materialIndex: number) {
        if (form.value.works[workIndex]) {
            if (form.value.works[workIndex].materials[materialIndex]) {
                form.value.works[workIndex].materials.splice(materialIndex, 1);
            }
        } else {
            console.error(`Ошибка: Попытка удалить материал из несуществующей работы с индексом ${workIndex}`);
        }
    }

    async function submitForm() {
        console.log(form);
            console.log('Данные валидны, отправка на сервер:', JSON.parse(JSON.stringify(form.value)));
            return await coreAPI.createDefectiveAct(form.value);
    }

    function resetForm() {
        form.value = {
            spaceId: 0,
            createdBy: form.value.createdBy,
            dispatcher:"",
            approver: "",
            works: [
                {
                    description: '',
                    materials: [{ materialExternalId: '', quantity: 1 }],
                },
            ],
        };
    }

    function loadFormFromLocalStorage() {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            if (storedData) {
                form.value = JSON.parse(storedData);
                if (form.value.works.length === 0) {
                    addWork();
                }
                console.log('Данные формы восстановлены из localStorage.');
            } else {
                addWork();
            }
        } catch (error) {
            console.error('Ошибка загрузки формы из localStorage:', error);
            addWork();
        }
    }

    function saveFormToLocalStorage() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(form.value));
        } catch (error) {
            console.error('Ошибка сохранения формы в localStorage:', error);
        }
    }

    function clearLocalStorage() {
        localStorage.removeItem(STORAGE_KEY);
        resetForm();
    }

//загрузка материалов временно
   fetchAvailableMaterials();
//загрузка зданий
    fetchAvailableBuildings();

// загрузка формы из памяти
    loadFormFromLocalStorage();
//авто сохранение формы при изменении
    let timeout: number | undefined;
    watch(
        form,
        () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                saveFormToLocalStorage();
            }, 300);
        },
        { deep: true }
    );

    watch(selectedBuildingId, async (newBuildingId) => {
        availableSpaces.value = [];
        selectedSpace.value = null;
        form.value.spaceId = 0;

        if (newBuildingId && newBuildingId !== 0) {
            await fetchAvailableSpaces(newBuildingId);
        }
    });


    return {
        form,
        availableSpaces,
        availableBuildings,
        selectedBuildingId,
        selectedSpace,
        availableMaterials,
        addWork,
        removeWork,
        addMaterial,
        removeMaterial,
        submitForm,
        resetForm,
        clearLocalStorage,
        fetchAvailableBuildings,
        fetchAvailableSpaces,
        fetchAvailableMaterials
    };
});
