import { apiPostForm, requireData } from '@/lib/api';

export interface UploadedMedia {
    path: string;
    url: string;
    name: string;
}

export async function uploadMedia(file: File, directory?: string): Promise<UploadedMedia> {
    const formData = new FormData();
    formData.append('file', file);

    if (directory) {
        formData.append('directory', directory);
    }

    const response = await apiPostForm<UploadedMedia>('/media', formData);

    return requireData(response, 'No se pudo subir el archivo');
}
