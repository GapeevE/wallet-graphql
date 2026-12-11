export type UpdateUserDto = {
    name?: string;
}

export type CreateUserDto = {
    name: string;
}

export type RequestQueryParamsUsersDto = {
    search?: string;
    ids?: number[];
}
export type UserResponseDto = {
    id: number;
    name: string;
}