import { z } from 'zod';
import { ChangeEvent, SubmitEvent, useState } from "react";

type UseFormType<T> = {
    schema: z.ZodSchema,
    defaultValue: T,
};

type UserFormReturnType<T> = {
    values: T,
    setValue: (key: keyof T, value: string) => void;
    handleSubmit: (fn: (data: T) => void) => (e: SubmitEvent<HTMLFormElement>) => void;
    errors: Partial<Record<keyof T, string>> | null,
    register: (key: keyof T) => { value: T[keyof T], onChange: (e: ChangeEvent<HTMLInputElement>) => void };
}


export default function useForm<T>({ schema, defaultValue }: UseFormType<T>): UserFormReturnType<T>{

    const [values, setValues] = useState(defaultValue);
    const [errors, setErrors] = useState<Partial<Record<keyof T, string>> | null>(null);

    const setValueHandler = (key: keyof T, value: string) => {
        setValues(prev => ({
            ...prev,
            [key]: value
        }));
    }

    const handleSubmit = (fn: (data: T) => void) => {
        return function (e: SubmitEvent<HTMLFormElement>){
            e.preventDefault();

            const validate = schema.safeParse(values);

            if (!validate.success){
                const all_errors = validate.error.issues.reduce((acc, i) => {
                    const [path, message] = [i.path[0], i.message];
                    acc[path as keyof T] = message;
                    return acc;
                }, {} as Partial<Record<keyof T, string>>);

                setErrors(all_errors);
                return;
            }

            setErrors(null);
            fn?.(validate.data as T);
        };
    }


    const register = (key: keyof T) => {
        return {
            value: values[key],
            onChange: (e: ChangeEvent<HTMLInputElement>) => {
                const { value } = e.target;
                setValueHandler(key, value);
            }
        };
    }

    return {
        values,
        setValue: setValueHandler,
        handleSubmit,
        errors,
        register
    };


}
