export enum Section {
    AiStudio = 'ai_studio',
    SmartCreator = 'smart_creator',
    Gallery = 'gallery',
}

export interface ImageFile {
    file: File;
    previewUrl: string;
    base64: string;
}

export interface GalleryItem {
    id: string;
    url: string;
    prompt: string;
    timestamp: number;
    source: Section;
}

export type AspectRatio = "1:1" | "16:9" | "9:16";
