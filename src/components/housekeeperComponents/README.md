# HousekeeperComponents

## Описание
Компоненты для управления заявками на техническое обслуживание в роли "Управляющего/Хозяйка".

## Структура компонентов

### HousekeeperRequestList.vue
**Основной компонент списка заявок**
- Отображает список всех заявок на техническое обслуживание
- Загружает данные при монтировании компонента
- Проверяет аутентификацию пользователя
- Обрабатывает состояния загрузки, ошибок и успеха
- Использует диалог `HousekeeperApproveDialog` для утверждения/отклонения

**Функции:**
- `loadActsShort()` - загрузка списка заявок
- `loadActsItem(id)` - загрузка деталей заявки по ID
- `approveAct(id)` - утверждение заявки
- `rejectAct(id)` - отклонение заявки

### HousekeeperApproveDialog.vue
**Диалог утверждения/отклонения заявки**
- Отображает детали заявки в модальном окне
- Показывает информацию о создателе, утверждающем, диспетчере, дате
- Показывает список работ и материалов
- Две кнопки действия: "Утвердить" и "Отклонить"
- Кнопка "Закрыть" для закрытия диалога без действия

**Props:**
- `item: DefectiveActListItem | null` - данные заявки
- `isOpen: boolean` - состояние открытия диалога
- `isLoading?: boolean` - состояние загрузки при обработке

**Events:**
- `@approve` - событие при утверждении
- `@reject` - событие при отклонении
- `@close` - событие при закрытии диалога

### HousekeeperShowDialog.vue
**Диалог просмотра заявки (опционально)**
- Читаемая версия диалога утверждения без кнопок действия
- Используется для просмотра истории заявок

**Props:**
- `item: DefectiveActListItem | null` - данные заявки
- `isOpen: boolean` - состояние открытия диалога

**Events:**
- `@close` - событие при закрытии диалога

### ListOfRequests.vue
**Wrapper для обратной совместимости**
- Импортирует и переиспользует `HousekeeperRequestList.vue`
- Сохраняет совместимость со старым кодом

## Маршрутизация
- Путь: `/housekeeper/requests`
- Компонент: `HousekeeperRequestList.vue`

## Аналогия с defectiveActComponents
Структура `housekeeperComponents` разработана аналогично `defectiveActComponents`:

| defectiveActComponents | housekeeperComponents |
|---|---|
| DefectiveActList.vue | HousekeeperRequestList.vue |
| ApproveActDialog.vue | HousekeeperApproveDialog.vue |
| ActShowDialog.vue | HousekeeperShowDialog.vue |

## Использование
```vue
<template>
  <HousekeeperRequestList />
</template>

<script setup lang="ts">
import HousekeeperRequestList from '@/components/housekeeperComponents/HousekeeperRequestList.vue';
</script>
```

## API Endpoints
Компоненты используют следующие API endpoints:
- `GET /defectiveActs` - получить список заявок
- `GET /defectiveActs/{id}` - получить детали заявки
- `POST /defectiveActs/approve` - утвердить заявку
- `POST /defectiveActs/reject` - отклонить заявку

## Типы данных
Компоненты работают с типом `DefectiveActListItem` из `@/types/types.ts`

## Статусы заявок
- `PENDING` - ожидание проверки
- `APPROVED` - утверждено
- `REJECTED` - отклонено
