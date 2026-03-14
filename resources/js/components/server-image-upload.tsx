import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { uploadMedia } from '@/services/media-upload.service';

type ServerImageUploadProps = {
    label: string;
    directory: string;
    value?: string | null;
    onUploaded: (path: string) => void;
    description?: string;
};

export function ServerImageUpload({ label, directory, value, onUploaded, description }: ServerImageUploadProps) {
    const inputId = useId();
    const [uploading, setUploading] = useState(false);
    const preview = value ? (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/') ? value : `/storage/${value}`) : null;

    async function handleFileSelected(file: File | null) {
        if (!file) {
            return;
        }

        setUploading(true);

        try {
            const uploaded = await uploadMedia(file, directory);
            onUploaded(uploaded.path);
        } finally {
            setUploading(false);
        }
    }

    return (
        <div className="space-y-3">
            <div>
                <p className="text-sm font-medium text-slate-900">{label}</p>
                {description ? <p className="text-sm text-slate-500">{description}</p> : null}
            </div>
            {preview ? (
                <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-50 p-2">
                    <img src={preview} alt={label} className="max-h-40 w-full object-contain" />
                </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
                <input
                    id={inputId}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => void handleFileSelected(event.target.files?.[0] ?? null)}
                />
                <Button type="button" variant="outline" disabled={uploading} onClick={() => document.getElementById(inputId)?.click()}>
                    {uploading ? 'Subiendo...' : 'Subir imagen'}
                </Button>
                {value ? <span className="text-xs text-slate-500">{value}</span> : null}
            </div>
        </div>
    );
}
