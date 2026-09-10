export interface UploadableFile {
  uri: string;
  name: string;
  type: string;
}

export function createUploadFormData(
  file: UploadableFile,
  fieldName = 'file',
  extraFields?: Record<string, string>,
): FormData {
  const formData = new FormData();

  // In React Native, FormData accepts an object with uri, name, and type
  formData.append(fieldName, {
    uri: file.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob);

  if (extraFields) {
    for (const [key, value] of Object.entries(extraFields)) {
      formData.append(key, value);
    }
  }

  return formData;
}
