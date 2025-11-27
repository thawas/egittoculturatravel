
'use server';

// This file is deprecated. The upload logic has been moved to the client-side
// MultiImageUploader component to handle authentication more reliably in the
// development environment.

export async function uploadImageAction(formData: FormData): Promise<{ url?: string; error?: string }> {
    return { error: "This server action is deprecated. Use the client-side uploader." };
}

export async function fetchImageAction(imageUrl: string): Promise<{
  success: boolean;
  buffer?: string;
  contentType?: string;
  error?: string;
}> {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to download image. Status: ${response.status}`);
    }
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer).toString('base64');
    return { success: true, buffer, contentType };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
