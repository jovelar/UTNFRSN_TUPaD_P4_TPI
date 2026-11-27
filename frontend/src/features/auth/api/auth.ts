
import {api} from '../../../shared/api/axiosInstance';
import type { MessageResponse, UserCreate, UserPublic } from '../types/auth';

export async function requestLogin(
    username: string,
    password: string,
): Promise<void> {

        await api.post<MessageResponse>('/auth/token', new URLSearchParams({ username, password }));

}

export async function requestMe(): Promise<UserPublic> {
    const { data } = await api.get<UserPublic>('/auth/me');
    return data;
}

export async function requestLogout(): Promise<void> {
    await api.post<MessageResponse>('/auth/logout');
}

export async function requestRegister(datos: UserCreate): Promise<UserPublic> {
    return (await api.post<UserPublic>('/auth/register', datos)).data;
}