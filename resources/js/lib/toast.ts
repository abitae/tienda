import Swal from 'sweetalert2';

const toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (el) => {
        el.addEventListener('mouseenter', Swal.stopTimer);
        el.addEventListener('mouseleave', Swal.resumeTimer);
    },
});

export function toastSuccess(message: string, title = 'Éxito'): void {
    toast.fire({
        icon: 'success',
        title,
        text: message,
    });
}

export function toastError(message: string, title = 'Error'): void {
    toast.fire({
        icon: 'error',
        title,
        text: message,
    });
}

export function toastWarning(message: string, title = 'Aviso'): void {
    toast.fire({
        icon: 'warning',
        title,
        text: message,
    });
}

export function toastInfo(message: string, title = 'Información'): void {
    toast.fire({
        icon: 'info',
        title,
        text: message,
    });
}

/** Confirmación para acciones destructivas (eliminar, etc.) */
export function confirmDestroy(message: string, confirmButtonText = 'Sí, eliminar'): Promise<boolean> {
    return Swal.fire({
        title: '¿Está seguro?',
        text: message,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText,
    }).then((result) => result.isConfirmed);
}
