import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { requestLogin, requestLogout, requestMe } from '../features/auth/api/auth'
import type { UserPublic } from '../features/auth/types/auth'

interface AuthState {
    usuario: UserPublic | null
    cargando: boolean
    login: (username: string, password: string) => Promise<void>
    logout: () => Promise<void>
    checkSession: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            usuario: null,
            cargando: true,

            login: async (username, password) => {
                await requestLogin(username, password)
                set({ usuario: await requestMe() })
            },

            logout: async () => {
                try {
                    await requestLogout()
                } finally {
                    set({ usuario: null })
                }
            },

            checkSession: async () => {
                try {
                    set({ usuario: await requestMe() })
                } catch {
                    set({ usuario: null })
                } finally {
                    set({ cargando: false })
                }
            },
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => sessionStorage),
            // Solo guarda el usuario; el token vive en la cookie HttpOnly
            partialize: (state) => ({ usuario: state.usuario }),
        },
    ),
)