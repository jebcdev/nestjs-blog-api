/**
 * Enum que define los roles disponibles para los usuarios del blog
 */
export enum UserRole {
    /** Usuario regular que puede leer contenido */
    READER = "reader",
    /** Autor que puede crear y gestionar sus propios posts */
    AUTHOR = "author",
    /** Editor que puede revisar y editar posts de otros autores */
    EDITOR = "editor",
    /** Moderador que puede gestionar comentarios y contenido */
    MODERATOR = "moderator",
    /** Administrador con permisos completos del blog */
    ADMIN = "admin",
    /** Super administrador con acceso total al sistema */
    SUPER_ADMIN = "super_admin",
}


export const  roleExists=(
    role: UserRole | string,
): boolean=> {
    return (
        typeof role === "string" &&
        Object.values(UserRole).includes(role as UserRole)
    );  

}