export const generateSlug=(text: string): string=> {
    return text
    
    
        // Convertir a minúsculas
        .toLowerCase()
        // Normalizar caracteres Unicode (quitar acentos, tildes, etc.)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        // Reemplazar caracteres especiales comunes por su equivalente
        .replace(/[àáäâ]/g, 'a')
        .replace(/[èéëê]/g, 'e')
        .replace(/[ìíïî]/g, 'i')
        .replace(/[òóöô]/g, 'o')
        .replace(/[ùúüû]/g, 'u')
        .replace(/[ñ]/g, 'n')
        .replace(/[ç]/g, 'c')
        .replace(/[ß]/g, 'ss')
        .replace(/[æ]/g, 'ae')
        .replace(/[œ]/g, 'oe')
        // Reemplazar símbolos y caracteres especiales por guiones
        .replace(/[&]/g, 'and')
        .replace(/[@]/g, 'at')
        .replace(/[%]/g, 'percent')
        .replace(/[+]/g, 'plus')
        .replace(/[=]/g, 'equals')
        .replace(/[<]/g, 'less-than')
        .replace(/[>]/g, 'greater-than')
        // Reemplazar espacios en blanco (espacios, tabs, saltos de línea) por guiones
        .replace(/\s+/g, '-')
        // Quitar todos los caracteres que NO sean letras, números o guiones
        .replace(/[^a-z0-9\-]/g, '')
        // Reemplazar múltiples guiones consecutivos por uno solo
        .replace(/-+/g, '-')
        // Quitar guiones al inicio y al final
        .replace(/^-+|-+$/g, '')
        // Limitar longitud (opcional, recomendado máximo 50-60 caracteres)
        .substring(0, 60)
        // Quitar guión final si se cortó en medio de una palabra
        .replace(/-+$/, '');
}