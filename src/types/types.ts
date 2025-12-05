export interface User{
    "id": number,
    "email": string,
    "external_id": string,
    "full_name": string,
    "phone": string,
    "role": Role[],
    "created_at": string
}

export interface Role{
    "id": number,
    "createdAt": string,
    "isDeleted": boolean,
    "authority": string
    "description": string,
}

export interface Building {
    id: number,
    title: string,
}

export interface Space {
    id: number,
    title: string,
    //TODO добавить поле номера комнаты и в выводе списка айтемов сделать номер + название
}

export interface MaterialOption {
    id: number,
    code: string,
    name: string,
    unit: string,
    quantity: number,
    itemExternalId: string,
}

export interface MaterialItem {
    materialExternalId: string,
    quantity: number,
}

export interface WorkItem {
    description: string,
    materials: MaterialItem[],
}

export interface FormData {
    spaceId: number,
    createdBy: string,
    dispatcher:string,
    approver: string,
    works: WorkItem[],
}

export interface DefectiveActListShort {
    id: number,
    defectActNumber: string,
    createdBy:string,
    status: string,
    spaceTitle: string,
}

export interface DefectiveActListItem {
    id: number,
    defectActNumber: string,
    createdBy:string,
    createdAt: string,
    updatedAt: string,
    status: string,
    approver: string,
    dispatcher: string,
    space: string,
    works: WorkDefectiveActList[],
}

export interface WorkDefectiveActList {
    id: number,
    description : string,
    materials: MaterialDefectiveActList[]
}

export interface MaterialDefectiveActList {
    name: string,
    type: string,
    quantity: number,
    code: string,
}

export interface approveDefectiveAct {
    requestId: number,
    approver: string,
}

export interface MaterialShort {
    id: number;
    itemExternalId: string;
    name: string;
    code: string;
    unit: string;
    availableQty: number;
    reservedQty: number;
}

export interface MaterialFull {
    id: number;
    itemExternalId: string;
    name: string;
    code: string;
    accountType: string;
    type: string;
    accountingPrice: number;
    availableQty: number;
    reservedQty: number;
    imageUrl: string;
}

export interface TransferActListShort {
    id: number,
    defectActNumber: string,
    createdBy:string,
    status: string,
    spaceTitle: string,
}

export interface RequestFullItem {
    id: number,
    defectActNumber: string,
    createdBy:string,
    createdAt: string,
    updatedAt: string,
    status: string,
    approver: string,
    dispatcher: string,
    space: string,
    materials: MaterialDefectiveActList[],
}

export interface BalanceOfRequestForItem {
    name: string,
    type: string,
    code: string,
    requested: number,
    used: number,
    returned: number,
    remaining: number,
}

