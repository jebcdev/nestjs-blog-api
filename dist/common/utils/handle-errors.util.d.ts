export declare const handleErrors: (error: any, context?: string, customMessages?: Record<string, string>) => never;
export declare const handleAsyncErrors: <T>(operation: () => Promise<T>, context?: string, customMessages?: Record<string, string>) => Promise<T>;
export declare const HandleErrors: (context?: string, customMessages?: Record<string, string>) => (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
