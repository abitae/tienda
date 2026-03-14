import Swal from 'sweetalert2';

function storefrontColor(variableName: string, fallback: string): string {
    if (typeof window === 'undefined') {
        return fallback;
    }

    const value = getComputedStyle(document.documentElement).getPropertyValue(variableName).trim();

    return value || fallback;
}

function storefrontToast() {
    return Swal.mixin({
        toast: true,
        position: 'top-end',
        timer: 2600,
        timerProgressBar: true,
        showConfirmButton: false,
        didOpen: (el) => {
            el.addEventListener('mouseenter', Swal.stopTimer);
            el.addEventListener('mouseleave', Swal.resumeTimer);
        },
    });
}

export function storefrontSuccess(message: string, title = 'Listo'): Promise<unknown> {
    return storefrontToast().fire({
        icon: 'success',
        title,
        text: message,
    });
}

export function storefrontError(message: string, title = 'No se pudo completar'): Promise<unknown> {
    return storefrontToast().fire({
        icon: 'error',
        title,
        text: message,
    });
}

export function storefrontInfo(message: string, title = 'Informacion'): Promise<unknown> {
    return storefrontToast().fire({
        icon: 'info',
        title,
        text: message,
    });
}

export function storefrontValidation(message: string, title = 'Revisa los datos'): Promise<unknown> {
    return Swal.fire({
        icon: 'warning',
        title,
        text: message,
        confirmButtonColor: storefrontColor('--storefront-accent', '#dc2626'),
    });
}

export function storefrontSuccessModal(message: string, title = 'Operacion completada', confirmButtonText = 'Continuar'): Promise<unknown> {
    return Swal.fire({
        icon: 'success',
        title,
        text: message,
        confirmButtonColor: storefrontColor('--storefront-accent', '#dc2626'),
        confirmButtonText,
    });
}

export function storefrontConfirm(message: string, confirmButtonText = 'Confirmar', title = 'Estas seguro?'): Promise<boolean> {
    return Swal.fire({
        icon: 'question',
        title,
        text: message,
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText: 'Cancelar',
        confirmButtonColor: storefrontColor('--storefront-accent', '#dc2626'),
        cancelButtonColor: storefrontColor('--storefront-accent-soft', '#f97316'),
    }).then((result) => result.isConfirmed);
}
